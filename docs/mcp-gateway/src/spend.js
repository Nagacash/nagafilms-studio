import fs from 'node:fs';
import path from 'node:path';

const day = (t) => new Date(t).toISOString().slice(0, 10); // UTC day

/**
 * Per-token daily credit counter, persisted to STATE_DIR so a restart does not reset the cap.
 * Keys are token fingerprints, never the token. The website enforces its own cap as well;
 * this one is the gateway's independent ceiling.
 */
export function createSpendTracker({ stateDir, now = Date.now }) {
  const file = stateDir ? path.join(stateDir, 'spend.json') : null;
  let data = {};
  try { if (file) data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { data = {}; }
  let timer = null;

  const prune = () => {
    const today = day(now());
    for (const k of Object.keys(data)) if (data[k].day !== today) delete data[k];
  };
  const flush = () => {
    timer = null;
    if (!file) return;
    try {
      prune();
      const tmp = `${file}.${process.pid}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(data), { mode: 0o600 });
      fs.renameSync(tmp, file);
    } catch (err) {
      console.error(JSON.stringify({ ts: new Date().toISOString(), event: 'spend_persist_failed', error: err.code || 'io' }));
    }
  };
  const schedule = () => { if (!timer) { timer = setTimeout(flush, 500); timer.unref?.(); } };
  const entry = (key) => {
    const today = day(now());
    if (!data[key] || data[key].day !== today) data[key] = { day: today, spent: 0 };
    return data[key];
  };

  return {
    spentToday: (key) => entry(key).spent,
    /** Reserve credits atomically (single-threaded). False if it would pass the cap. */
    reserve(key, credits, cap) {
      const e = entry(key);
      if (!Number.isInteger(credits) || credits < 0 || e.spent + credits > cap) return false;
      e.spent += credits;
      schedule();
      return true;
    },
    refund(key, credits) {
      const e = entry(key);
      e.spent = Math.max(0, e.spent - credits);
      schedule();
    },
    flush,
  };
}
