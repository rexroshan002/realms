import React, { useEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import { ArrowDown } from 'lucide-react';
import { HERO_IMAGE_SRC } from '../data/chapters';

interface HeroSectionProps {
  onEnterRealms: () => void;
  reducedMotion: boolean;
}

const HEADLINE_LINES = ['IMMERSIVE', 'DIGITAL', 'REALMS.'];

export const HeroSection: React.FC<HeroSectionProps> = ({ onEnterRealms, reducedMotion }) => {
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const ctaRef = useRef<HTMLButtonElement | null>(null);
  const [heroImgError, setHeroImgError] = useState(false);

  // Staggered letter-by-letter hero reveal using Anime.js
  useEffect(() => {
    const container = headlineRef.current;
    if (!container || reducedMotion) return;

    const chars = container.querySelectorAll<HTMLElement>('.hero-char');
    if (chars.length === 0) return;

    const anim = animate(chars, {
      opacity: [0, 1],
      translateY: [32, 0],
      duration: 720,
      delay: stagger(28, { start: 80 }),
      ease: 'outExpo',
    });

    return () => {
      anim.pause();
    };
  }, [reducedMotion]);

  // Subtle magnetic CTA response on desktop
  const handleCtaMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || !ctaRef.current) return;
    const rect = ctaRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    ctaRef.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleCtaLeave = () => {
    if (!ctaRef.current) return;
    ctaRef.current.style.transform = 'translate3d(0, 0, 0)';
  };

  return (
    <section
      id="top"
      aria-label="Immersive Digital Realms entry"
      className="hero-section relative flex min-h-[calc(100vh-76px)] w-full flex-col justify-between overflow-hidden px-6 pb-10 pt-12 md:px-10 md:pt-16 lg:px-16 xl:px-24"
    >
      {/* Background Cavern Artwork with GSAP ScrollTrigger scale 1.15 -> 1.0 */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="hero-parallax-media h-full w-full scale-[1.12] will-change-transform">
          {!heroImgError ? (
            <img
              src={HERO_IMAGE_SRC}
              alt="Monumental obsidian cavern shaft illuminated by torch amber and electric teal light"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="h-full w-full object-cover opacity-48"
            />
          ) : (
            <div className="h-full w-full bg-[#120e0b]" />
          )}
        </div>

        {/* ShaderGradient-inspired CSS Mesh Lighting (Amber, Teal, Violet) — filter-free soft radial gradients */}
        <div
          aria-hidden="true"
          className="hero-mesh-amber absolute -left-[14%] top-[2%] h-[78vh] w-[66vw] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(230,145,56,0.34) 0%, rgba(230,145,56,0.12) 38%, transparent 72%)',
          }}
        />
        <div
          aria-hidden="true"
          className="hero-mesh-teal absolute -right-[12%] bottom-[2%] h-[72vh] w-[62vw] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(25,196,176,0.28) 0%, rgba(25,196,176,0.09) 40%, transparent 72%)',
          }}
        />
        <div
          aria-hidden="true"
          className="hero-mesh-violet absolute left-[28%] top-[18%] h-[60vh] w-[54vw] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(138,92,246,0.20) 0%, rgba(138,92,246,0.06) 42%, transparent 72%)',
          }}
        />

        {/* Editorial Contrast Scrim */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0c0a08]/65 via-[#0c0a08]/45 to-[#0c0a08]" />
      </div>

      {/* Top Technical Metadata Strip */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-wrap items-center justify-between gap-4 font-mono text-[11px] tracking-[0.22em] text-white/55">
        <span>EXPEDITION 01 · GENERATIVE ART ARCHIVE</span>
        <span className="hidden sm:inline tabular-nums">64.1466° N / 21.9426° W</span>
        <span className="tabular-nums">ELEVATION 0000M</span>
      </div>

      {/* Main Monumental Headline Composition */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-[1380px] py-8 md:py-10">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.85fr)]">
          <div>
            <h1
              ref={headlineRef}
              className="font-display text-[clamp(3.8rem,10.6vw,9.8rem)] font-black uppercase leading-[0.83] tracking-[-0.025em] text-[#f5f2ed]"
            >
              {HEADLINE_LINES.map((line, lineIdx) => (
                <span key={line} className="block overflow-hidden pb-1 whitespace-nowrap">
                  {line.split('').map((ch, charIdx) => (
                    <span
                      key={`${lineIdx}-${charIdx}`}
                      className="hero-char inline-block will-change-transform"
                    >
                      {ch}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
          </div>

          <div className="flex flex-col items-start lg:pb-3">
            <p className="max-w-[390px] font-sans text-[16px] leading-[1.65] tracking-[0.01em] text-white/90 md:text-[17px]">
              Twenty dimensions of generative art. One descent into the unknown.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                ref={ctaRef}
                type="button"
                onClick={onEnterRealms}
                onMouseMove={handleCtaMove}
                onMouseLeave={handleCtaLeave}
                className="liquid-glass liquid-glass-shine inline-flex items-center gap-3 border border-[#e69138]/65 px-7 py-3.5 font-mono text-xs tracking-[0.24em] text-[#f5f2ed] transition-[transform,border-color,background-color] duration-200 hover:border-[#e69138] hover:bg-[#e69138]/15 whitespace-nowrap shrink-0"
                data-cursor="expand"
              >
                <span>ENTER THE REALMS</span>
                <ArrowDown className="h-3.5 w-3.5 text-[#e69138]" />
              </button>
            </div>

            <div className="mt-8 flex items-center gap-4 font-mono text-[11px] tracking-[0.18em] text-white/45">
              <span className="tabular-nums">20 CHAPTERS</span>
              <span aria-hidden="true">·</span>
              <span>LIVE 2D LAB</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">-2000M</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Indicator */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1380px] items-center justify-between border-t border-white/10 pt-5 font-mono text-[11px] tracking-[0.24em] text-white/55">
        <button
          type="button"
          onClick={onEnterRealms}
          className="group inline-flex items-center gap-3 text-white/75 transition-colors hover:text-[#e69138]"
          data-cursor="expand"
        >
          <span className="h-px w-8 bg-[#e69138] transition-all duration-300 group-hover:w-14" />
          <span>DESCEND TO EXPLORE</span>
        </button>
        <span className="hidden sm:inline text-white/40">SCROLL TO DESCEND</span>
      </div>
    </section>
  );
};
