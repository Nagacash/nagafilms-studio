const CHARGES_KEY = 'naga_generation_charges';
const MAX_CHARGES = 300;

/** Remember what each generation was charged, so gallery cards can show it. */
function recordCharge(detail) {
  const { generationId, costCredits, restoredCredits } = detail;
  if (!generationId || !(costCredits > 0) || restoredCredits > 0) return;
  try {
    const charges = JSON.parse(localStorage.getItem(CHARGES_KEY) || '{}');
    charges[generationId] = costCredits;
    const ids = Object.keys(charges);
    if (ids.length > MAX_CHARGES) {
      for (const id of ids.slice(0, ids.length - MAX_CHARGES)) delete charges[id];
    }
    localStorage.setItem(CHARGES_KEY, JSON.stringify(charges));
  } catch {
    /* storage full or blocked: the card just shows no amount */
  }
}

/** Credits charged for a generation, or null if not recorded. */
export function getGenerationCharge(generationId) {
  if (typeof window === 'undefined' || generationId == null) return null;
  try {
    const charges = JSON.parse(localStorage.getItem(CHARGES_KEY) || '{}');
    return charges[generationId] ?? null;
  } catch {
    return null;
  }
}

/** Broadcast wallet updates from API responses to the studio shell. */
export function emitWalletUpdate(detail) {
  if (typeof window === 'undefined' || !detail) return;
  recordCharge(detail);
  window.dispatchEvent(new CustomEvent('naga:wallet', { detail }));
}

export function parseNagaWalletPayload(data) {
  if (!data?.naga) return null;
  return {
    phase: data.naga.phase || 'hold',
    costCredits: data.naga.costCredits,
    walletBalance: data.naga.walletBalance,
    restoredCredits: data.naga.restoredCredits,
    generationId: data.naga.generationId,
  };
}
