import Link from 'next/link';
import { auth } from '@/lib/auth';
import StyleStudio from './StyleStudio';

export const metadata = {
  title: 'Style Studio — Naga Films',
  description: 'Turn reference clips into a style card, then your script into shots in that style.',
};

export default async function StyleStudioPage() {
  const session = await auth();
  const editorEnabled = ['true', '1'].includes(process.env.NEXT_PUBLIC_FILMCRAFT_ENABLED);

  return (
    <main className="min-h-screen bg-[#050505] text-white px-6 py-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#00ff88]/70">Beta</p>
            <h1 className="text-3xl font-black tracking-tight">Style Studio</h1>
            <p className="mt-2 text-sm text-white/45">
              Learn the editing rules from reference clips, then make your script in that style.
              Videos are AI generated.
            </p>
          </div>
          <Link href="/" className="shrink-0 text-xs text-white/40 hover:text-[#00ff88]">
            ← Studio
          </Link>
        </div>
        {session?.user?.id ? (
          <StyleStudio editorEnabled={editorEnabled} />
        ) : (
          <p className="text-sm text-white/50">
            <Link href="/login?callbackUrl=/style-studio" className="text-[#00ff88]">
              Log in
            </Link>{' '}
            to use Style Studio.
          </p>
        )}
      </div>
    </main>
  );
}
