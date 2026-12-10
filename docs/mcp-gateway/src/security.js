import net from 'node:net';
import dns from 'node:dns';

// Anything that is not a normal public unicast address.
const blocked = new net.BlockList();
for (const [a, p] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15],
  ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
]) blocked.addSubnet(a, p, 'ipv4');
for (const [a, p] of [
  ['::', 128], ['::1', 128], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8], ['2001:db8::', 32],
  ['64:ff9b::', 96], ['2002::', 16], ['100::', 64],
]) blocked.addSubnet(a, p, 'ipv6');

const BLOCKED_NAMES = /^(localhost|.*\.localhost|.*\.local|.*\.internal|.*\.lan|metadata\.google\.internal|metadata\.goog)$/i;

export function isPrivateIp(ip) {
  const v = net.isIP(ip);
  if (!v) return true; // unparseable → treat as unsafe
  if (v === 6) {
    // IPv4-mapped (::ffff:a.b.c.d) → judge the embedded IPv4
    const m = ip.toLowerCase().match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (m) return isPrivateIp(m[1]);
    const h = ip.toLowerCase().match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (h) {
      const hi = parseInt(h[1], 16), lo = parseInt(h[2], 16);
      return isPrivateIp(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`);
    }
  }
  return blocked.check(ip, v === 4 ? 'ipv4' : 'ipv6');
}

/** Syntactic check: https only, no credentials, standard port, no private/IP-literal host. */
export function checkAssetUrl(raw) {
  if (typeof raw !== 'string' || raw.length > 2048) return { ok: false, reason: 'URL missing or too long' };
  let u;
  try { u = new URL(raw); } catch { return { ok: false, reason: 'Invalid URL' }; }
  if (u.protocol !== 'https:') return { ok: false, reason: 'Only https URLs are allowed' };
  if (u.username || u.password) return { ok: false, reason: 'Credentials in URLs are not allowed' };
  if (u.port && u.port !== '443') return { ok: false, reason: 'Only the default https port is allowed' };
  const host = u.hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(host)) return { ok: false, reason: 'IP-address hosts are not allowed' };
  if (BLOCKED_NAMES.test(host) || !host.includes('.')) return { ok: false, reason: 'Host not allowed' };
  return { ok: true, url: u };
}

/** Syntactic check plus DNS: every resolved address must be public. */
export async function assertPublicAssetUrl(raw, resolve = dns.promises.lookup) {
  const c = checkAssetUrl(raw);
  if (!c.ok) throw new Error(c.reason);
  let addrs;
  try { addrs = await resolve(c.url.hostname, { all: true }); } catch { throw new Error('Host does not resolve'); }
  if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) throw new Error('Host resolves to a blocked address');
  return c.url.toString();
}

/**
 * dns.lookup replacement for the gateway's own outbound connection (the Naga API).
 * Runs at connect time, so a host that flips to a private address after validation is still refused.
 */
export function safeLookup(hostname, options, cb) {
  dns.lookup(hostname, { ...options, all: true }, (err, addrs) => {
    if (err) return cb(err);
    const ok = addrs.filter((a) => !isPrivateIp(a.address));
    if (!ok.length || ok.length !== addrs.length) return cb(new Error('Blocked address'));
    if (options?.all) return cb(null, ok);
    cb(null, ok[0].address, ok[0].family);
  });
}
