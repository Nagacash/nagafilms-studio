import { eq, and, gte, sql } from 'drizzle-orm';
import { getDb, schema } from './db';
import { usdToCredits } from './pricing';
import { numericParams } from './quote-params.js';

const { creditWallets, creditTransactions, generations } = schema;

export async function ensureWallet(userId) {
  const db = getDb();
  const existing = await db.query.creditWallets.findFirst({
    where: eq(creditWallets.userId, userId),
  });
  if (existing) return existing;
  const [row] = await db
    .insert(creditWallets)
    .values({ userId, balance: 0 })
    .onConflictDoNothing()
    .returning();
  if (row) return row;
  return db.query.creditWallets.findFirst({
    where: eq(creditWallets.userId, userId),
  });
}

export async function getBalance(userId) {
  const wallet = await ensureWallet(userId);
  return wallet?.balance ?? 0;
}

/** Idempotent pack unlock after Stripe Checkout */
export async function creditFromStripeSession({
  userId,
  credits,
  stripeSessionId,
  paymentIntentId,
  packId,
}) {
  const db = getDb();
  await ensureWallet(userId);

  try {
    await db.insert(creditTransactions).values({
      userId,
      amount: credits,
      reason: 'topup',
      stripeSessionId,
      stripePaymentIntentId: paymentIntentId || null,
      metadata: { packId },
    });
  } catch (err) {
    if (
      String(err?.message || err).includes('credit_tx_stripe_session_uniq') ||
      String(err?.code) === '23505'
    ) {
      return { alreadyProcessed: true };
    }
    throw err;
  }

  await db
    .update(creditWallets)
    .set({
      balance: sql`${creditWallets.balance} + ${credits}`,
      updatedAt: new Date(),
    })
    .where(eq(creditWallets.userId, userId));

  return { alreadyProcessed: false, credited: credits };
}

/** Hold credits before calling MuAPI (atomic). Returns false if insufficient. */
export async function holdCredits(userId, amount, generationId) {
  if (amount <= 0) return true;
  const db = getDb();
  await ensureWallet(userId);

  const updated = await db
    .update(creditWallets)
    .set({
      balance: sql`${creditWallets.balance} - ${amount}`,
      updatedAt: new Date(),
    })
    .where(and(eq(creditWallets.userId, userId), gte(creditWallets.balance, amount)))
    .returning();

  if (!updated.length) return false;

  await db.insert(creditTransactions).values({
    userId,
    amount: -amount,
    reason: 'generation',
    generationId,
    metadata: { hold: true },
  });

  return true;
}

/**
 * Restore held credits after failure. Idempotent via heldCredits gate —
 * concurrent release/capture cannot double-credit the wallet.
 */
export async function releaseHold(userId, amount, generationId) {
  if (!generationId) return { released: false };
  const db = getDb();

  const [row] = await db
    .select()
    .from(generations)
    .where(eq(generations.id, generationId))
    .limit(1);

  if (!row || row.heldCredits <= 0) return { released: false };

  const toRestore =
    Number(amount) > 0 ? Number(amount) : Number(row.heldCredits) || 0;
  if (toRestore <= 0) return { released: false };

  // Claim the hold atomically so a parallel capture/release cannot double-restore.
  const cleared = await db
    .update(generations)
    .set({ heldCredits: 0 })
    .where(and(eq(generations.id, generationId), gte(generations.heldCredits, 1)))
    .returning();

  if (!cleared.length) return { released: false };

  await db
    .update(creditWallets)
    .set({
      balance: sql`${creditWallets.balance} + ${toRestore}`,
      updatedAt: new Date(),
    })
    .where(eq(creditWallets.userId, userId));

  // App-credit restore only — NEVER a Stripe money refund.
  await db.insert(creditTransactions).values({
    userId,
    amount: toRestore,
    reason: 'generation_failed',
    generationId,
    metadata: { restoredCredits: true, stripeRefund: false },
  });

  return { released: true, amount: toRestore };
}

/** Mark hold as captured (debit kept). Idempotent. */
export async function captureHold(generationId) {
  if (!generationId) return { captured: false };
  const db = getDb();
  const updated = await db
    .update(generations)
    .set({ heldCredits: 0 })
    .where(and(eq(generations.id, generationId), gte(generations.heldCredits, 1)))
    .returning();
  return { captured: updated.length > 0 };
}

export class PriceUnavailableError extends Error {
  constructor(message) {
    super(message);
    this.name = 'PriceUnavailableError';
    this.code = 'price_unavailable';
  }
}

const QUOTE_TTL_MS = 10 * 60 * 1000;
const QUOTE_CACHE_MAX = 500;
const quoteCache = new Map();
// Some estimators fail without these. Audio on is the dearer option, so omitting it never undercharges.
const QUOTE_FALLBACKS = { num_images: 1, generate_audio: true, sound: true, audio: true, multi_clip: true };

/**
 * Ask muapi what one generation costs with these params (free, keyless endpoint).
 * Returns USD, or null when the model has no estimator (404). Throws PriceUnavailableError otherwise.
 */
async function quoteUsd(estimateEndpoint, params) {
  const key = `${estimateEndpoint}|${JSON.stringify(params)}`;
  const hit = quoteCache.get(key);
  if (hit && Date.now() - hit.at < QUOTE_TTL_MS) return hit.usd;

  let res;
  try {
    res = await fetch(`https://api.muapi.ai${estimateEndpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: AbortSignal.timeout(8000),
    });
  } catch (err) {
    throw new PriceUnavailableError(`Price lookup failed: ${err.message}`);
  }
  if (res.status === 404) return null;
  const data = await res.json().catch(() => null);
  const usd = Number(data?.cost);
  if (!res.ok || !Number.isFinite(usd) || usd < 0) {
    const reason = String(data?.detail?.error?.message || res.status).slice(0, 80);
    throw new PriceUnavailableError(`Could not price this request: ${reason}`);
  }
  if (quoteCache.size >= QUOTE_CACHE_MAX) quoteCache.clear();
  quoteCache.set(key, { usd, at: Date.now() });
  return usd;
}

/**
 * Credit price of one generation. Dynamic models (duration, resolution, ...) are quoted by muapi
 * with the request params merged over the model's static defaults. Throws PriceUnavailableError
 * when that quote (or the price list) is unavailable. Endpoints muapi lists no price for keep the
 * flat DEFAULT_IMAGE_USD_COST price.
 */
export async function estimateModelCredits(modelOrEndpoint, params = {}) {
  const { getModelPricing, getStaticModelDefaults, UNPRICED_ENDPOINTS } = await import('./model-catalog');
  if (UNPRICED_ENDPOINTS.has(modelOrEndpoint)) throw new PriceUnavailableError('This model is not available');
  const priced = modelOrEndpoint ? await getModelPricing(modelOrEndpoint) : null;
  if (priced?.catalogDown) throw new PriceUnavailableError('Price list unavailable, try again shortly');

  if (priced?.dynamicPricing && priced.estimateEndpoint) {
    const usd = await quoteUsd(
      priced.estimateEndpoint,
      numericParams({ ...QUOTE_FALLBACKS, ...getStaticModelDefaults(modelOrEndpoint), ...params }),
    );
    if (usd != null) return usdToCredits(usd);
  }
  if (priced?.costCredits != null) return priced.costCredits;
  if (priced?.costUsd != null) return usdToCredits(priced.costUsd);
  return usdToCredits(Number(process.env.DEFAULT_IMAGE_USD_COST || 0.04)) ?? 1;
}

/** @deprecated use estimateModelCredits */
export async function estimateImageCredits({ model, params } = {}) {
  return estimateModelCredits(model, params);
}
