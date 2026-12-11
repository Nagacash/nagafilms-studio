import { eq } from 'drizzle-orm';
import { getDb, schema } from '@/lib/db';
import { isProviderUrl } from '@/lib/gateway-media';

// Streams a finished generation's file from the provider under our own domain.
// The generation id is an unguessable UUID, like the provider's own file URLs.
export const runtime = 'nodejs';
export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SAFE_TYPE = /^(image\/(png|jpe?g|webp|gif|avif)|video\/(mp4|webm|quicktime)|audio\/(mpeg|mp4|wav|ogg|webm))$/i;
const notFound = () => new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });

export async function GET(request, { params }) {
  const { id, n } = await params;
  const index = Number(n);
  if (!UUID.test(id) || !Number.isInteger(index) || index < 0 || index > 19) return notFound();

  const [row] = await getDb().select({ status: schema.generations.status, resultUrls: schema.generations.resultUrls })
    .from(schema.generations).where(eq(schema.generations.id, id)).limit(1);
  const source = row?.status === 'completed' && Array.isArray(row.resultUrls) ? row.resultUrls[index] : null;
  if (!isProviderUrl(source)) return notFound();

  const headers = {};
  const range = request.headers.get('range');
  if (range && /^bytes=\d*-\d*$/.test(range)) headers.Range = range;

  let upstream;
  try {
    upstream = await fetch(source, { headers, redirect: 'manual' });
  } catch {
    return new Response('Bad gateway', { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
  if ((upstream.status !== 200 && upstream.status !== 206) || !upstream.body) {
    return new Response('Bad gateway', { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }

  // Only media types are served inline from our origin; anything else is forced to download.
  const type = (upstream.headers.get('content-type') || '').split(';')[0].trim();
  const out = new Headers({
    'Content-Type': SAFE_TYPE.test(type) ? type : 'application/octet-stream',
    'Content-Disposition': SAFE_TYPE.test(type) ? 'inline' : 'attachment',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=3600',
    'Accept-Ranges': 'bytes',
  });
  for (const h of ['content-length', 'content-range']) {
    const v = upstream.headers.get(h);
    if (v) out.set(h, v);
  }
  return new Response(upstream.body, { status: upstream.status, headers: out });
}
