/** Fixed-window counter, in memory. Bounded so a flood of keys cannot grow it without limit. */
export function createLimiter({ limit, windowMs, maxKeys = 20000, now = Date.now }) {
  const buckets = new Map();
  return {
    /** Count one hit. Returns { ok } or { ok:false, retryAfter } (seconds). */
    hit(key) {
      const t = now();
      let b = buckets.get(key);
      if (!b || t - b.start >= windowMs) {
        if (buckets.size >= maxKeys) {
          for (const [k, v] of buckets) if (t - v.start >= windowMs) buckets.delete(k);
          if (buckets.size >= maxKeys) buckets.delete(buckets.keys().next().value);
        }
        b = { start: t, count: 0 };
        buckets.set(key, b);
      }
      b.count += 1;
      if (b.count > limit) return { ok: false, retryAfter: Math.max(1, Math.ceil((windowMs - (t - b.start)) / 1000)) };
      return { ok: true };
    },
    /** Read-only: is this key already over the limit? */
    blocked(key) {
      const b = buckets.get(key);
      return !!b && now() - b.start < windowMs && b.count >= limit;
    },
  };
}
