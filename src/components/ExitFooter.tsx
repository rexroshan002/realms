import React, { useRef } from 'react';
import { ArrowUp } from 'lucide-react';

interface ExitFooterProps {
  onReturnToSurface: () => void;
  onNavigateTarget: (selector: string) => void;
  reducedMotion: boolean;
}

export const ExitFooter: React.FC<ExitFooterProps> = ({
  onReturnToSurface,
  onNavigateTarget,
  reducedMotion,
}) => {
  const ctaRef = useRef<HTMLButtonElement | null>(null);

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || !ctaRef.current) return;
    const rect = ctaRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.2;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
    ctaRef.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleLeave = () => {
    if (ctaRef.current) {
      ctaRef.current.style.transform = 'translate3d(0, 0, 0)';
    }
  };

  return (
    <>
      {/* Editorial About / Manifesto Band */}
      <section
        id="about"
        aria-labelledby="about-heading"
        className="relative border-t border-white/10 py-24 md:py-32"
      >
        <div className="mx-auto max-w-[1380px] px-6 md:px-10 lg:px-16 xl:px-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div>
              <p className="font-mono text-xs tracking-[0.24em] text-[#19c4b0]">
                ABOUT THE ARCHIVE
              </p>
              <h2
                id="about-heading"
                className="mt-4 font-display text-[clamp(3rem,5.5vw,5.2rem)] font-black uppercase leading-[0.86] tracking-[-0.02em] text-[#f5f2ed]"
              >
                CAVE ARCHITECTURE MEETS COMPUTATIONAL CRAFT.
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              <div className="border-t border-white/12 pt-5">
                <span className="font-mono text-[11px] tracking-[0.2em] text-[#e69138]">
                  01 · CURATORIAL RIGOR
                </span>
                <p className="mt-3 font-sans text-[15px] leading-[1.68] text-white/80">
                  REALMS® catalogs twenty foundational visual languages of generative art—from
                  fluid ink advection and optical symmetry to emergent biological transport networks.
                </p>
              </div>
              <div className="border-t border-white/12 pt-5">
                <span className="font-mono text-[11px] tracking-[0.2em] text-[#19c4b0]">
                  02 · ENGINEERED MOTION
                </span>
                <p className="mt-3 font-sans text-[15px] leading-[1.68] text-white/80">
                  Built with DOM-first typography, GSAP ScrollTrigger choreography, Lenis inertia,
                  and a real-time 2D Canvas playground designed for creative technologists.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Atmospheric Exit Footer: Darkness -> Warm Ascent Horizon */}
      <footer
        aria-label="Expedition exit"
        className="relative overflow-hidden border-t border-white/12 bg-[#0c0a08] pb-14 pt-28 md:pt-36"
      >
        {/* Atmospheric transition from abyssal darkness toward warm torchlight horizon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[78%]"
          style={{
            background:
              'radial-gradient(ellipse 85% 65% at 50% 108%, rgba(230,145,56,0.32) 0%, rgba(25,196,176,0.10) 42%, transparent 72%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1380px] px-6 md:px-10 lg:px-16 xl:px-24">
          <div className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.26em] text-[#e69138] tabular-nums">
                FINAL DEPTH READING · -2000M
              </p>
              <h2 className="mt-5 max-w-[780px] font-display text-[clamp(3.8rem,9vw,8.8rem)] font-black uppercase leading-[0.84] tracking-[-0.025em] text-[#f5f2ed] text-balance">
                YOU HAVE REACHED THE UNKNOWN.
              </h2>
              <p className="mt-6 max-w-[440px] font-sans text-[16px] leading-[1.65] text-white/85">
                Twenty dimensions explored. Infinite possibilities remain.
              </p>
            </div>

            <button
              ref={ctaRef}
              type="button"
              onClick={onReturnToSurface}
              onMouseMove={handleMove}
              onMouseLeave={handleLeave}
              className="liquid-glass liquid-glass-shine inline-flex items-center gap-3 border border-[#e69138]/70 px-7 py-4 font-mono text-xs tracking-[0.24em] text-[#f5f2ed] transition-[transform,border-color,background-color] duration-200 hover:border-[#e69138] hover:bg-[#e69138]/15 whitespace-nowrap shrink-0"
              data-cursor="expand"
            >
              <span>RETURN TO SURFACE</span>
              <ArrowUp className="h-4 w-4 text-[#e69138]" />
            </button>
          </div>

          {/* Bottom Minimal Navigation & Credits */}
          <div className="mt-20 flex flex-col items-start justify-between gap-6 border-t border-white/15 pt-8 font-mono text-[11px] tracking-[0.2em] text-white/55 sm:flex-row sm:items-center">
            <div className="flex items-center gap-6">
              <span className="font-display text-lg font-black tracking-[0.08em] text-[#f5f2ed]">
                REALMS®
              </span>
              <span className="tabular-nums">-2000M / ABYSSAL FLOOR</span>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => onNavigateTarget('#chapter-01')}
                className="transition-colors hover:text-white"
              >
                EXPLORE
              </button>
              <button
                type="button"
                onClick={() => onNavigateTarget('#experiments')}
                className="transition-colors hover:text-white"
              >
                EXPERIMENTS
              </button>
              <button
                type="button"
                onClick={() => onNavigateTarget('#about')}
                className="transition-colors hover:text-white"
              >
                ABOUT
              </button>
            </div>

            <span className="text-white/40">ART DIRECTION · GENERATIVE LAB EDITION</span>
          </div>
        </div>
      </footer>
    </>
  );
};
