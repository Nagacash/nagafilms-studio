'use strict';
// Naga render service: joins clips in order with ffmpeg and serves the MP4 for 5 minutes.
const http = require('http');
const https = require('https');
const dns = require('dns');
const net = require('net');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

const PORT = Number(process.env.PORT || 4390);
const TOKEN = process.env.FILMCRAFT_RENDER_TOKEN || '';
const PUBLIC_BASE = (process.env.PUBLIC_BASE_URL || '').replace(/\/$/, '');
const DATA = process.env.DATA_DIR || '/data';
const OUT = path.join(DATA, 'out');
const TTL_MS = 5 * 60 * 1000;
const RENDER_TIMEOUT_MS = 55 * 1000;
const MAX_ASSETS = 20;
const MAX_FILE_BYTES = 300 * 1024 * 1024;
const MAX_TOTAL_BYTES = 800 * 1024 * 1024;
const IMAGE_SECONDS = 3;

if (!TOKEN || TOKEN.length < 32) {
  console.error('FILMCRAFT_RENDER_TOKEN must be set (32+ chars)');
  process.exit(1);
}

const files = new Map(); // id -> { path, name, createdAt }
let busy = false;

function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return (
      a === 0 || a === 10 || a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    );
  }
  const v = ip.toLowerCase();
  if (v === '::1' || v === '::') return true;
  if (v.startsWith('::ffff:')) return isPrivateIp(v.slice(7));
  return v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe8') || v.startsWith('fe9') || v.startsWith('fea') || v.startsWith('feb');
}

// Checks the address at connect time, so DNS rebinding cannot reach private ranges.
function safeLookup(hostname, options, cb) {
  const wantAll = !!(options && options.all);
  dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return cb(err);
    const ok = addresses.filter((a) => !isPrivateIp(a.address));
    if (!ok.length || ok.length !== addresses.length) return cb(new Error('Blocked address'));
    if (wantAll) return cb(null, ok);
    cb(null, ok[0].address, ok[0].family);
  });
}

function download(url, dest, budget, hops = 0) {
  return new Promise((resolve, reject) => {
    let u;
    try { u = new URL(url); } catch { return reject(new Error('Invalid asset URL')); }
    if (u.protocol !== 'https:') return reject(new Error('Asset URL must be https'));
    if (net.isIP(u.hostname) && isPrivateIp(u.hostname)) return reject(new Error('Blocked address'));
    const req = https.get(u, { lookup: safeLookup, timeout: 20000 }, (res) => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
        res.resume();
        if (hops >= 3) return reject(new Error('Too many redirects'));
        return resolve(download(new URL(res.headers.location, u).toString(), dest, budget, hops + 1));
      }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error(`Asset download failed (${res.statusCode})`)); }
      const out = fs.createWriteStream(dest);
      let size = 0;
      res.on('data', (chunk) => {
        size += chunk.length;
        budget.used += chunk.length;
        if (size > MAX_FILE_BYTES || budget.used > MAX_TOTAL_BYTES) {
          req.destroy(new Error('Asset too large'));
          out.destroy();
        }
      });
      res.pipe(out);
      out.on('finish', () => resolve(size));
      out.on('error', reject);
      res.on('error', reject);
    });
    req.on('timeout', () => req.destroy(new Error('Asset download timed out')));
    req.on('error', reject);
  });
}

function run(cmd, args, signal) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { signal, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    p.stdout.on('data', (d) => { out += d; if (out.length > 200000) out = out.slice(-100000); });
    p.stderr.on('data', (d) => { err += d; if (err.length > 20000) err = err.slice(-10000); });
    p.on('error', reject);
    p.on('close', (code) => (code === 0 ? resolve(out) : reject(new Error(`${cmd} failed: ${err.slice(-400)}`))));
  });
}

async function probe(file, signal) {
  const raw = await run('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file], signal);
  const j = JSON.parse(raw);
  const v = (j.streams || []).find((s) => s.codec_type === 'video');
  const a = (j.streams || []).find((s) => s.codec_type === 'audio');
  if (!v) throw new Error('Asset has no video or image stream');
  const fmt = String(j.format?.format_name || '');
  const isImage = /image2|_pipe|png|jpeg|webp|gif/.test(fmt) && !a && !(Number(j.format?.duration) > 0.5 && Number(v.nb_frames) > 1);
  return { w: v.width, h: v.height, hasAudio: !!a, isImage, duration: Number(j.format?.duration) || 0 };
}

const even = (n) => Math.max(2, Math.round(n / 2) * 2);

async function render(assets, workDir, signal) {
  const budget = { used: 0 };
  const inputs = [];
  for (let i = 0; i < assets.length; i++) {
    const dest = path.join(workDir, `in-${i}`);
    await download(assets[i].sourceUrl, dest, budget);
    inputs.push({ file: dest, info: await probe(dest, signal), asset: assets[i] });
  }

  let W = 1280, H = 720;
  const first = inputs[0].info;
  const scale = Math.min(1, 1920 / Math.max(first.w, first.h));
  W = even(first.w * scale);
  H = even(first.h * scale);

  const parts = [];
  for (let i = 0; i < inputs.length; i++) {
    const { file, info, asset } = inputs[i];
    const part = path.join(workDir, `part-${i}.mp4`);
    const vf = `scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,format=yuv420p`;
    const args = ['-y', '-hide_banner', '-loglevel', 'error', '-threads', '2'];
    if (info.isImage) {
      const secs = Math.min(15, Math.max(1, (Number(asset.durationMs) || IMAGE_SECONDS * 1000) / 1000));
      args.push('-loop', '1', '-t', String(secs), '-i', file, '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
        '-vf', vf, '-map', '0:v', '-map', '1:a', '-shortest');
    } else if (info.hasAudio) {
      args.push('-i', file, '-vf', vf, '-map', '0:v:0', '-map', '0:a:0', '-af', 'aresample=48000,aformat=channel_layouts=stereo');
    } else {
      args.push('-i', file, '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-vf', vf, '-map', '0:v:0', '-map', '1:a', '-shortest');
    }
    args.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-ac', '2', part);
    await run('nice', ['-n', '10', 'ffmpeg', ...args], signal);
    parts.push(part);
  }

  const list = path.join(workDir, 'list.txt');
  await fsp.writeFile(list, parts.map((p) => `file '${p}'`).join('\n'));
  const id = crypto.randomBytes(16).toString('hex');
  const outPath = path.join(OUT, `${id}.mp4`);
  await run('nice', ['-n', '10', 'ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list,
    '-c', 'copy', '-movflags', '+faststart', outPath], signal);
  return { id, outPath };
}

function safeName(name) {
  return String(name || 'naga-export').replace(/[^A-Za-z0-9 _.-]/g, '').trim().slice(0, 60) || 'naga-export';
}

function json(res, code, body) {
  const s = JSON.stringify(body);
  res.writeHead(code, { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(s) });
  res.end(s);
}

function authOk(req) {
  const h = req.headers.authorization || '';
  const given = Buffer.from(h.startsWith('Bearer ') ? h.slice(7) : '');
  const want = Buffer.from(TOKEN);
  return given.length === want.length && crypto.timingSafeEqual(given, want);
}

function readBody(req, limit = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('Body too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');

    if (req.method === 'GET' && url.pathname === '/health') return json(res, 200, { ok: true, busy });

    const m = url.pathname.match(/^\/files\/([a-f0-9]{32})\.mp4$/);
    if (req.method === 'GET' && m) {
      const f = files.get(m[1]);
      if (!f) return json(res, 404, { error: 'Expired or not found' });
      const st = await fsp.stat(f.path).catch(() => null);
      if (!st) { files.delete(m[1]); return json(res, 404, { error: 'Expired or not found' }); }
      res.writeHead(200, {
        'Content-Type': 'video/mp4',
        'Content-Length': st.size,
        'Content-Disposition': `attachment; filename="${f.name}.mp4"`,
        'Cache-Control': 'no-store',
      });
      return fs.createReadStream(f.path).pipe(res);
    }

    if (req.method === 'POST' && url.pathname === '/export') {
      if (!authOk(req)) return json(res, 401, { error: 'Unauthorized' });
      if (busy) return json(res, 429, { error: 'Renderer is busy, try again in a minute' });
      let body;
      try { body = JSON.parse(await readBody(req)); } catch { return json(res, 400, { error: 'Invalid JSON' }); }
      const assets = Array.isArray(body.assets) ? body.assets : [];
      if (!assets.length) return json(res, 400, { error: 'No assets to render' });
      if (assets.length > MAX_ASSETS) return json(res, 400, { error: `Too many assets (max ${MAX_ASSETS})` });
      if (!assets.every((a) => a && typeof a.sourceUrl === 'string')) return json(res, 400, { error: 'Each asset needs a sourceUrl' });

      busy = true;
      const workDir = await fsp.mkdtemp(path.join(DATA, 'work-'));
      const ac = new AbortController();
      const timer = setTimeout(() => ac.abort(), RENDER_TIMEOUT_MS);
      try {
        const { id, outPath } = await render(assets, workDir, ac.signal);
        const name = safeName(body.name);
        files.set(id, { path: outPath, name, createdAt: Date.now() });
        const st = await fsp.stat(outPath);
        return json(res, 200, {
          exportUrl: `${PUBLIC_BASE || ''}/files/${id}.mp4`,
          expiresAt: new Date(Date.now() + TTL_MS).toISOString(),
          sizeBytes: st.size,
        });
      } catch (err) {
        const timedOut = ac.signal.aborted || err.name === 'AbortError';
        console.error('[render] failed:', timedOut ? 'timeout' : err.message);
        return json(res, timedOut ? 504 : 500, {
          error: timedOut ? 'Render took too long. Use fewer or shorter clips, or Download package.' : String(err.message || 'Render failed').slice(0, 300),
        });
      } finally {
        clearTimeout(timer);
        busy = false;
        fsp.rm(workDir, { recursive: true, force: true }).catch(() => {});
      }
    }

    return json(res, 404, { error: 'Not found' });
  } catch (err) {
    console.error('[server]', err);
    if (!res.headersSent) json(res, 500, { error: 'Server error' });
  }
});

// Delete every output older than 5 minutes, including strays from earlier runs.
async function sweep() {
  const now = Date.now();
  for (const [id, f] of files) {
    if (now - f.createdAt > TTL_MS) {
      files.delete(id);
      fsp.rm(f.path, { force: true }).catch(() => {});
    }
  }
  try {
    for (const name of await fsp.readdir(OUT)) {
      const p = path.join(OUT, name);
      const st = await fsp.stat(p).catch(() => null);
      if (st && now - st.mtimeMs > TTL_MS) fsp.rm(p, { force: true }).catch(() => {});
    }
    for (const name of await fsp.readdir(DATA)) {
      if (!name.startsWith('work-')) continue;
      const p = path.join(DATA, name);
      const st = await fsp.stat(p).catch(() => null);
      if (st && now - st.mtimeMs > 10 * 60 * 1000) fsp.rm(p, { recursive: true, force: true }).catch(() => {});
    }
  } catch { /* ignore */ }
}

fs.mkdirSync(OUT, { recursive: true });
sweep();
setInterval(sweep, 20 * 1000).unref();
server.listen(PORT, '0.0.0.0', () => console.log(`render service on :${PORT}`));
