/** Poll a pending upscale until it has a url. Pending replies carry no token, so keep the first one. */
export async function pollUpscale(start, { fetch, sleep }) {
  let data = start;
  const { token } = start;
  for (let i = 0; !data.url && i < 120; i++) {
    await sleep(3000);
    const poll = await fetch(`/api/upscale?token=${encodeURIComponent(token)}`, { credentials: "include" });
    data = await poll.json().catch(() => ({}));
    if (poll.status !== 202 && !poll.ok) {
      throw Object.assign(new Error(data.error || `Upscale failed (${poll.status})`), { status: poll.status });
    }
  }
  if (!data.url) throw new Error("Still processing. Choose this again later to pick it up, at no extra charge.");
  return data.url;
}

const KEEP_MS = 24 * 60 * 60 * 1000;

/**
 * Upscale a file. The paid job's token is kept in storage, so a retry resumes it
 * instead of being charged again. Call forget() once the file is saved.
 */
export async function upscale({ kind, url, factor }, { fetch, sleep, storage }) {
  const key = `naga_upscale:${kind}:${factor}:${url}`;
  const forget = () => storage.removeItem(key);
  let job = null;
  try {
    job = JSON.parse(storage.getItem(key));
  } catch { /* unreadable entry: start over */ }

  if (!job?.token || Date.now() - job.at > KEEP_MS) {
    const res = await fetch("/api/upscale", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ kind, url, factor }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Upscale failed (${res.status})`);
    job = { token: data.token, at: Date.now() };
    storage.setItem(key, JSON.stringify(job));
  }

  try {
    return { url: await pollUpscale({ token: job.token }, { fetch, sleep }), forget };
  } catch (err) {
    // 502: the job failed and was refunded. 400: the token is no good. Anything else may still finish.
    if (err.status === 502 || err.status === 400) forget();
    throw err;
  }
}
