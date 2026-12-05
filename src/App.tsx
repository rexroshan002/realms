import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { CHAPTERS, type ChapterStyleId } from './data/chapters';
import {
  getChapterEntranceVector,
  getMarqueeAfterChapter,
} from './utils/descent';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CavernDivider } from './components/CavernDivider';
import { ChapterSection } from './components/ChapterSection';
import { MarqueeTransition } from './components/MarqueeTransition';
import { ExperimentalLab } from './components/ExperimentalLab';
import { FixedHud } from './components/FixedHud';
import { ExitFooter } from './components/ExitFooter';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [labStyle, setLabStyle] = useState<ChapterStyleId>('ink');
  const [labFullscreen, setLabFullscreen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  const rootRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // Sync prefers-reduced-motion dynamically
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Lenis smooth scrolling synced to GSAP ticker + ScrollTrigger choreography
  useEffect(() => {
    let lenis: Lenis | null = null;
    let tickerFn: ((time: number) => void) | null = null;

    if (!reducedMotion) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      tickerFn = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      if (reducedMotion) return;

      // Hero parallax scale 1.15 -> 1.0
      const heroMedia = document.querySelector('.hero-parallax-media');
      if (heroMedia) {
        gsap.fromTo(
          heroMedia,
          { scale: 1.15 },
          {
            scale: 1.0,
            ease: 'none',
            scrollTrigger: {
              trigger: '.hero-section',
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      }

      // Alternating zig-zag chapter entrances & media parallax (-10% to +10%)
      const sections = gsap.utils.toArray<HTMLElement>('.chapter-section');
      sections.forEach((section) => {
        const idx = Number(section.dataset.chapterIndex || '1');
        const wrap = section.querySelector<HTMLElement>('.chapter-animate-wrap');
        const parallaxInner = section.querySelector<HTMLElement>('.chapter-parallax-inner');
        const { x, rotation } = getChapterEntranceVector(idx);

        if (wrap) {
          gsap.fromTo(
            wrap,
            {
              opacity: 0,
              x,
              rotation,
            },
            {
              opacity: 1,
              x: 0,
              rotation: 0,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: section,
                start: 'top 92%',
                end: 'top 48%',
                scrub: true,
              },
            },
          );
        }

        if (parallaxInner) {
          gsap.fromTo(
            parallaxInner,
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          );
        }
      });
    }, rootRef);

    return () => {
      ctx.revert();
      if (tickerFn) {
        gsap.ticker.remove(tickerFn);
      }
      if (lenis) {
        lenis.destroy();
        lenisRef.current = null;
      }
    };
  }, [reducedMotion]);

  const scrollToTarget = useCallback(
    (selector: string) => {
      if (selector === '#top') {
        if (lenisRef.current && !reducedMotion) {
          lenisRef.current.scrollTo(0, { duration: 1.2 });
        } else {
          window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        }
        return;
      }
      const el = document.querySelector<HTMLElement>(selector);
      if (!el) return;
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(el, { offset: -20, duration: 1.1 });
      } else {
        el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    },
    [reducedMotion],
  );

  const handleLaunchLab = useCallback(
    (styleId: ChapterStyleId) => {
      setLabStyle(styleId);
      scrollToTarget('#experiments');
    },
    [scrollToTarget],
  );

  const handleSelectChapterDot = useCallback(
    (chapterNumber: string) => {
      scrollToTarget(`#chapter-${chapterNumber}`);
    },
    [scrollToTarget],
  );

  return (
    <div ref={rootRef} className="relative min-h-screen bg-[#0c0a08] text-[#f5f2ed]">
      {/* Global Low-Contrast Hacker Grid + Rock Grain + Cavern Vignette */}
      <div aria-hidden="true" className="cavern-grid-layer pointer-events-none fixed inset-0 z-0" />
      <div
        aria-hidden="true"
        className="rock-grain-overlay pointer-events-none fixed inset-0 z-0 opacity-45"
      />
      <div aria-hidden="true" className="cavern-vignette pointer-events-none fixed inset-0 z-0" />

      {/* Minimal Fixed Interface HUD (hidden cleanly while Lab is in Fullscreen) */}
      {!labFullscreen && (
        <FixedHud
          activeChapterIndex={activeChapterIndex}
          onActiveChapterChange={setActiveChapterIndex}
          onSelectChapter={handleSelectChapterDot}
          reducedMotion={reducedMotion}
        />
      )}

      {/* Natural Document Flow Content */}
      <div className={labFullscreen ? 'relative z-[80]' : 'relative z-10'}>
        {/* Non-Sticky Editorial Navbar */}
        <Navbar activeChapterIndex={activeChapterIndex} onNavigateTarget={scrollToTarget} />

        <main>
          {/* Full-Viewport Cinematic Hero */}
          <HeroSection
            onEnterRealms={() => scrollToTarget('#chapter-01')}
            reducedMotion={reducedMotion}
          />

          <CavernDivider variant="stalactite" label="DESCENT THRESHOLD · -000M TO -2000M" />

          {/* 20 Alternating Zig-Zag Generative Art Chapters + Marquees after 05, 10, 15 */}
          <div aria-label="Twenty generative art dimensions">
            {CHAPTERS.map((chapter) => {
              const marquee = getMarqueeAfterChapter(chapter.index);
              return (
                <React.Fragment key={chapter.id}>
                  <ChapterSection chapter={chapter} onLaunchLab={handleLaunchLab} />
                  {marquee && (
                    <MarqueeTransition
                      primary={marquee.primary}
                      secondary={marquee.secondary}
                      chapterIndex={chapter.index}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <CavernDivider variant="ridge" label="LABORATORY CHAMBER · REAL-TIME SYNTHESIS" />

          {/* Prominent Interactive Canvas 2D Playground */}
          <ExperimentalLab
            activeStyle={labStyle}
            onSelectStyle={setLabStyle}
            reducedMotion={reducedMotion}
            onFullscreenChange={setLabFullscreen}
          />
        </main>

        {/* About Band + Atmospheric Exit Footer */}
        <ExitFooter
          onReturnToSurface={() => scrollToTarget('#top')}
          onNavigateTarget={scrollToTarget}
          reducedMotion={reducedMotion}
        />
      </div>
    </div>
  );
}
