/** muapi's estimator silently ignores numbers sent as strings ("10" prices as the default length). */
export function numericParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).map(([k, v]) =>
      k !== 'prompt' && typeof v === 'string' && /^\d+(\.\d+)?$/.test(v) ? [k, Number(v)] : [k, v],
    ),
  );
}
