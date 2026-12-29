import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';

/** Share preview image (1200×630), rendered once at build time. */
export const dynamic = 'force-static';

export async function GET() {
  const hero = await readFile(path.join(process.cwd(), 'public', 'hero.jpg'));

  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', background: '#050505', color: '#fff' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: 640, padding: 60 }}>
          <div style={{ fontSize: 28, color: '#bef264', letterSpacing: 6 }}>NAGA FILMS</div>
          <div style={{ fontSize: 62, lineHeight: 1.1, marginTop: 24 }}>AI video and image studio</div>
          <div style={{ fontSize: 32, color: '#a3a3a3', marginTop: 28 }}>200+ models, no subscription</div>
        </div>
        <img src={`data:image/jpeg;base64,${hero.toString('base64')}`} width={560} height={630} style={{ objectFit: 'cover' }} />
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
