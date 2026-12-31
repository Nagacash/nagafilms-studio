/** Poll a pending upscale until it has a url. Pending replies carry no token, so keep the first one. */
export async function pollUpscale(start, { fetch, sleep }) {
  let data = start;
  const { token } = start;
  for (let i = 0; !data.url && i < 120; i++) {
    await sleep(3000);
    const poll = await fetch(`/api/upscale?token=${encodeURIComponent(token)}`, { credentials: "include" });
    data = await poll.json().catch(() => ({}));
    if (poll.status !== 202 && !poll.ok) throw new Error(data.error || `Upscale failed (${poll.status})`);
  }
  if (!data.url) throw new Error("Still processing after several minutes. Try this again shortly.");
  return data.url;
}
