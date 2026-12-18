import { z } from 'zod';
import { assertPublicAssetUrl } from './security.js';

const MODEL_RE = /^[a-z0-9][a-z0-9._-]{0,99}$/i; // a slug, never a path
const BLOCKED_PARAMS = new Set(['endpoint', 'webhook_url', 'webhook', 'callback_url', 'api_key', 'apikey', 'x-api-key']);
const CATEGORIES = ['t2i', 'i2i', 't2v', 'i2v', 'v2v', 'lipsync'];

const model = z.string().regex(MODEL_RE, 'model must be a model id from list_models');
const paramsSchema = z
  .record(z.string().regex(/^[a-z0-9_]{1,40}$/i), z.union([z.string().max(2000), z.number().finite(), z.boolean()]))
  .refine((p) => Object.keys(p).length <= 20, 'at most 20 params')
  .refine((p) => !Object.keys(p).some((k) => BLOCKED_PARAMS.has(k.toLowerCase())), 'param not allowed')
  .optional();
const generateShape = {
  model,
  prompt: z.string().min(1).max(4000),
  image_url: z.string().max(2048).optional().describe('Optional https URL of a public source image (image-to-image / image-to-video)'),
  params: paramsSchema.describe('Optional model parameters (scalars only), e.g. aspect_ratio, duration'),
  confirm_credits: z.number().int().min(1).max(100000).optional()
    .describe('Credits you accept to spend. Call estimate_cost first and pass its estimated_credits here. Without it nothing is generated.'),
};

const text = (obj, isError = false) => ({
  content: [{ type: 'text', text: JSON.stringify(obj) }],
  ...(isError ? { isError: true } : {}),
});
const fail = (message, extra = {}) => text({ error: message, ...extra }, true);

function mapUpstreamError(res) {
  const msg = res.json?.error || `Request failed (${res.status})`;
  if (res.status === 402) return fail('Insufficient credits in your Naga wallet', { code: 'insufficient_credits' });
  if (res.status === 409) return fail(msg, { code: 'price_changed' });
  if (res.status === 429) return fail('Rate limited by Naga Films, retry later', { code: 'rate_limited' });
  if (res.status === 401 || res.status === 403) return fail('Token rejected', { code: 'unauthorized' });
  if (res.status === 404) return fail('Not found', { code: 'not_found' });
  if (res.status >= 500) return fail('Naga Films is temporarily unavailable', { code: 'upstream_error' });
  return fail(String(msg).slice(0, 300), { code: 'rejected' });
}

/** Registers the tools on a per-request McpServer. `ctx` carries the authenticated principal. */
export function registerTools(server, ctx) {
  const { principal, upstream, spend, genLimiter, config, requestId } = ctx;
  const call = (method, path, body) => upstream.call(method, path, { token: principal.token, body, requestId });

  server.registerTool('list_models', {
    description: 'List Naga Films models for a category (t2i text-to-image, i2i image-to-image, t2v text-to-video, i2v image-to-video, v2v, lipsync) with approximate credit prices.',
    inputSchema: { category: z.enum(CATEGORIES) },
    annotations: { readOnlyHint: true, openWorldHint: true },
  }, async ({ category }) => {
    const res = await upstream.call('GET', `/api/models?category=${category}`, { requestId });
    if (res.status !== 200 || !Array.isArray(res.json?.models)) return mapUpstreamError(res);
    return text({
      category,
      models: res.json.models.slice(0, 100).map((m) => ({
        id: m.id, name: m.name, credits: m.costCredits ?? null, dynamic_pricing: !!m.dynamicPricing,
      })),
    });
  });

  server.registerTool('check_credits', {
    description: 'Show your Naga credit balance and today\'s spending limit for this API token.',
    inputSchema: {},
    annotations: { readOnlyHint: true, openWorldHint: true },
  }, async () => {
    const res = await call('GET', '/api/gateway/me');
    if (res.status !== 200) return mapUpstreamError(res);
    return text({
      balance_credits: res.json.wallet?.balance ?? null,
      daily_cap_credits: principal.dailyCap,
      spent_today_credits: Math.max(spend.spentToday(principal.key), Number(res.json.token?.spentTodayCredits ?? 0)),
    });
  });

  async function estimate(m, params) {
    const res = await call('POST', '/api/gateway/estimate', { model: m, params: params || {} });
    if (res.status !== 200 || !Number.isInteger(res.json?.costCredits)) return { err: mapUpstreamError(res) };
    return { credits: res.json.costCredits, dynamic: !!res.json.dynamicPricing };
  }

  server.registerTool('estimate_cost', {
    description: 'Estimate the credit cost of one generation with a model. Free. Call this before generate_image or generate_video.',
    inputSchema: { model, params: paramsSchema },
    annotations: { readOnlyHint: true, openWorldHint: true },
  }, async ({ model: m, params }) => {
    const e = await estimate(m, params);
    if (e.err) return e.err;
    return text({ model: m, estimated_credits: e.credits, dynamic_pricing: e.dynamic });
  });

  async function generate(kind, args) {
    const lim = genLimiter.hit(principal.key);
    if (!lim.ok) return fail('Too many generations, slow down', { code: 'rate_limited', retry_after_seconds: lim.retryAfter });

    let imageUrl;
    if (args.image_url) {
      try { imageUrl = await assertPublicAssetUrl(args.image_url); }
      catch (err) { return fail(`image_url rejected: ${err.message}`, { code: 'invalid_url' }); }
    }
    for (const [k, v] of Object.entries(args.params || {})) {
      if (typeof v === 'string' && /^[a-z][a-z0-9+.-]*:/i.test(v)) {
        try { args.params[k] = await assertPublicAssetUrl(v); }
        catch (err) { return fail(`params.${k} rejected: ${err.message}`, { code: 'invalid_url' }); }
      }
    }

    const e = await estimate(args.model, args.params);
    if (e.err) return e.err;
    if (e.credits > config.maxSingleCredits) {
      return fail(`Estimated ${e.credits} credits exceeds the per-generation limit of ${config.maxSingleCredits}`, { code: 'too_expensive' });
    }
    // Confirmation step: nothing is spent until the caller echoes back an amount that covers the estimate.
    if (!args.confirm_credits || args.confirm_credits < e.credits) {
      return text({
        submitted: false, requires_confirmation: true, estimated_credits: e.credits, dynamic_pricing: e.dynamic,
        next: `Ask the user to approve ${e.credits} credits, then call again with confirm_credits=${e.credits}.`,
      });
    }
    if (!spend.reserve(principal.key, e.credits, principal.dailyCap)) {
      return fail(`Daily spending limit of ${principal.dailyCap} credits reached for this token`, { code: 'daily_cap' });
    }

    let res;
    try {
      res = await call('POST', '/api/gateway/generate', {
        kind, model: args.model, prompt: args.prompt,
        ...(imageUrl ? { imageUrl } : {}), params: args.params || {}, expectedCredits: e.credits,
      });
    } catch {
      spend.refund(principal.key, e.credits);
      return fail('Naga Films did not respond; nothing was submitted', { code: 'upstream_error' });
    }
    if (res.status !== 200 || !res.json?.taskId) {
      spend.refund(principal.key, e.credits);
      return mapUpstreamError(res);
    }
    return text({ submitted: true, task_id: res.json.taskId, status: res.json.status, charged_credits: e.credits, next: 'Poll get_task with this task_id.' });
  }

  const genAnnotations = { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true };
  server.registerTool('generate_image', {
    description: 'Generate an image. SPENDS CREDITS from the caller\'s Naga wallet. Flow: estimate_cost, get the user\'s approval, then call with confirm_credits. Returns a task_id; poll get_task.',
    inputSchema: generateShape, annotations: genAnnotations,
  }, (args) => generate('image', args));
  server.registerTool('generate_video', {
    description: 'Generate a video. SPENDS CREDITS from the caller\'s Naga wallet. Flow: estimate_cost, get the user\'s approval, then call with confirm_credits. Returns a task_id; poll get_task (videos take minutes).',
    inputSchema: generateShape, annotations: genAnnotations,
  }, (args) => generate('video', args));

  server.registerTool('get_task', {
    description: 'Get the status and result URLs of a generation started with generate_image or generate_video.',
    inputSchema: { task_id: z.string().uuid() },
    annotations: { readOnlyHint: true, openWorldHint: true },
  }, async ({ task_id }) => {
    const res = await call('GET', `/api/gateway/tasks/${task_id}`);
    if (res.status !== 200) return mapUpstreamError(res);
    const t = res.json;
    return text({ task_id, status: t.status, result_urls: t.resultUrls ?? null, error: t.errorMessage ?? null, credits: t.costCredits ?? null });
  });
}
