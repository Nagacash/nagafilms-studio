'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import LandingShowreel from '@/components/LandingShowreel';

// Mock-up: one portrait, three states (reference, lit still, moving). Swap in real footage later.
export default function CharacterScroll({ eyebrow, title, steps, cta, ctaClassName, eyebrowClassName }) {
  const [active, setActive] = useState(0);
  const refs = useRef([]);

  useEffect(() => {
    // A step becomes active when it crosses a line 70% down the screen.
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number(e.target.dataset.step))),
      { rootMargin: '-70% 0px -29% 0px' },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="relative z-10 border-t border-white/[0.06] py-24">
      <div className="mx-auto max-w-6xl px-6">
        <p className={eyebrowClassName}>{eyebrow}</p>
        <h2 className="mt-3 max-w-xl text-2xl font-bold tracking-tight md:text-3xl">{title}</h2>
        <div className="mt-10 md:grid md:grid-cols-2 md:gap-14">
          <div className="sticky top-0 z-10 bg-[#050505] py-3 md:top-[10svh] md:order-2 md:self-start md:py-0">
            <div className="relative mx-auto aspect-square w-full max-w-[55svh] overflow-hidden border border-white/10 bg-[#080808] md:max-w-[80svh]">
              <img
                src="/hero.jpg"
                alt=""
                className={`h-full w-full object-cover object-top transition duration-700 motion-reduce:transition-none ${active === 0 ? 'brightness-75 grayscale' : ''}`}
              />
              <div className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${active === 2 ? 'opacity-100' : 'opacity-0'}`}>
                <LandingShowreel poster="/hero.jpg" className="aspect-square w-full object-cover object-top" compact />
              </div>
            </div>
          </div>
          <ol>
            {steps.map((s, i) => (
              <li
                key={s.title}
                ref={(el) => (refs.current[i] = el)}
                data-step={i}
                className="flex min-h-[55svh] flex-col justify-start pt-6 md:min-h-[80svh] md:justify-center md:pt-0"
              >
                <h3 className={`text-3xl font-black tracking-tight transition-colors md:text-4xl ${active === i ? 'text-white' : 'text-white/30'}`}>{s.title}</h3>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/45">{s.body}</p>
                {i === steps.length - 1 && (
                  <Link href="/studio/video" className={`mt-8 self-start ${ctaClassName}`}>
                    {cta}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
