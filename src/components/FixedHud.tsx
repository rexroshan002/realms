import React, { useEffect, useRef, useState } from 'react';
import { animate } from 'animejs';
import { CHAPTERS } from '../data/chapters';
import {
  calculateDepthMeters,
  clampUnit,
  formatDepthMeters,
  resolveActiveChapterIndex,
} from '../utils/descent';

interface FixedHudProps {
  activeChapterIndex: number;
  onActiveChapterChange: (chapterIndex: number) => void;
  onSelectChapter: (chapterNumber: string) => void;
  reducedMotion: boolean;
}

export const FixedHud: React.FC<FixedHudProps> = ({
  activeChapterIndex,
  onActiveChapterChange,
  onSelectChapter,
  reducedMotion,
}) => {
  const [hoveredChapter, setHoveredChapter] = useState<number | null>(null);
  const [hasFinePointer, setHasFinePointer] = useState(false);

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const depthFillRef = useRef<HTMLDivElement | null>(null);
  const depthMarkerRef = useRef<HTMLDivElement | null>(null);
  const depthTextRef = useRef<HTMLSpanElement | null>(null);
  const cursorRingRef = useRef<HTMLDivElement | null>(null);
  const cursorDotRef = useRef<HTMLDivElement | null>(null);
  const activeDotRef = useRef<HTMLButtonElement | null>(null);
  const lastChapterRef = useRef<number>(activeChapterIndex);

  // Zero-re-render 60fps scroll HUD updates via direct DOM refs
  useEffect(() => {
    let rafPending = false;

    const syncScrollHud = () => {
      rafPending = false;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = clampUnit(window.scrollY / maxScroll);
      const pct = Math.round(progress * 100);
      const depthLabel = formatDepthMeters(calculateDepthMeters(progress));

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }
      if (depthFillRef.current) {
        depthFillRef.current.style.height = `${pct}%`;
      }
      if (depthMarkerRef.current) {
        depthMarkerRef.current.style.top = `calc(${pct}% - 3px)`;
      }
      if (depthTextRef.current && depthTextRef.current.textContent !== depthLabel) {
        depthTextRef.current.textContent = depthLabel;
      }

      const chapterEls = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter-index]'));
      const tops = chapterEls.map((el) => el.getBoundingClientRect().top);
      const nextChapter = resolveActiveChapterIndex(tops, window.innerHeight * 0.42);
      if (nextChapter !== lastChapterRef.current) {
        lastChapterRef.current = nextChapter;
        onActiveChapterChange(nextChapter);
      }
    };

    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(syncScrollHud);
      }
    };

    syncScrollHud();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [onActiveChapterChange]);

  // Subtle Anime.js micro-animation whenever the active timeline marker changes
  useEffect(() => {
    if (reducedMotion || !activeDotRef.current) return;
    const anim = animate(activeDotRef.current, {
      scale: [1, 1.55, 1.2],
      duration: 360,
      ease: 'outQuad',
    });
    return () => {
      anim.pause();
    };
  }, [activeChapterIndex, reducedMotion]);

  // Custom desktop cursor (strictly disabled on touch devices and reduced motion)
  useEffect(() => {
    if (reducedMotion) {
      setHasFinePointer(false);
      return;
    }
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const updatePointer = () => setHasFinePointer(mq.matches);
    updatePointer();
    mq.addEventListener('change', updatePointer);
    return () => mq.removeEventListener('change', updatePointer);
  }, [reducedMotion]);

  useEffect(() => {
    if (!hasFinePointer || reducedMotion) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let expanded = false;
    let rafId = 0;
    let running = false;

    const tick = () => {
      ringX += (mouseX - ringX) * 0.22;
      ringY += (mouseY - ringY) * 0.22;
      if (cursorRingRef.current) {
        cursorRingRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${expanded ? 1.75 : 1})`;
        cursorRingRef.current.style.borderColor = expanded
          ? 'rgba(230, 145, 56, 0.85)'
          : 'rgba(245, 242, 237, 0.35)';
      }
      if (cursorDotRef.current) {
        cursorDotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
      if (Math.abs(mouseX - ringX) > 0.35 || Math.abs(mouseY - ringY) > 0.35) {
        rafId = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (ringX < 0) {
        ringX = mouseX;
        ringY = mouseY;
      }
      if (cursorRingRef.current) cursorRingRef.current.style.opacity = '1';
      if (cursorDotRef.current) cursorDotRef.current.style.opacity = '1';
      const target = e.target as HTMLElement | null;
      expanded = Boolean(target?.closest('a, button, select, input, [data-cursor="expand"]'));
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onLeave = () => {
      if (cursorRingRef.current) cursorRingRef.current.style.opacity = '0';
      if (cursorDotRef.current) cursorDotRef.current.style.opacity = '0';
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(rafId);
    };
  }, [hasFinePointer, reducedMotion]);

  return (
    <>
      {/* 1. Top Scroll Progress Line (ScaleX teal -> amber) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-0 z-40 h-[2px] bg-white/8"
      >
        <div
          ref={progressBarRef}
          data-testid="scroll-progress-bar"
          className="h-full w-full origin-left bg-gradient-to-r from-[#19c4b0] via-[#8a5cf6] to-[#e69138] will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* 2. Left Vertical Depth Meter (Desktop xl+) */}
      <aside
        aria-label="Cavern depth meter"
        className="pointer-events-none fixed left-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 xl:flex"
      >
        <span className="font-mono text-[9px] tracking-[0.22em] text-white/40">0M</span>
        <div className="relative h-44 w-px bg-white/14">
          <div
            ref={depthFillRef}
            className="absolute left-0 top-0 w-full origin-top bg-gradient-to-b from-[#19c4b0] to-[#e69138]"
            style={{ height: '0%' }}
          />
          <div
            ref={depthMarkerRef}
            className="absolute -left-[3px] h-[7px] w-[7px] border border-[#e69138] bg-[#0c0a08]"
            style={{ top: '-3px' }}
          />
        </div>
        <span
          ref={depthTextRef}
          data-testid="depth-meter-readout"
          className="font-mono text-[10px] tracking-[0.18em] text-[#e69138] tabular-nums"
        >
          0M
        </span>
      </aside>

      {/* 3. Right Floating 20-Chapter Timeline Scrubber (Desktop lg+) */}
      <nav
        aria-label="Chapter timeline scrubber"
        className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-1.5 lg:flex"
      >
        {CHAPTERS.map((chapter) => {
          const isActive = activeChapterIndex === chapter.index;
          const isHovered = hoveredChapter === chapter.index;
          return (
            <div key={chapter.id} className="relative flex items-center">
              {isHovered && (
                <span className="pointer-events-none mr-3 border border-white/15 bg-[#0c0a08]/95 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-[#f5f2ed] whitespace-nowrap shadow-lg">
                  {chapter.number} — {chapter.title}
                </span>
              )}
              <button
                ref={isActive ? activeDotRef : null}
                type="button"
                onClick={() => onSelectChapter(chapter.number)}
                onMouseEnter={() => setHoveredChapter(chapter.index)}
                onMouseLeave={() => setHoveredChapter(null)}
                onFocus={() => setHoveredChapter(chapter.index)}
                onBlur={() => setHoveredChapter(null)}
                aria-label={`Jump to chapter ${chapter.number}: ${chapter.title}`}
                aria-current={isActive ? 'location' : undefined}
                className="group flex h-4 w-5 items-center justify-end focus-visible:outline-1"
              >
                <span
                  className={`block transition-all duration-200 ${
                    isActive
                      ? 'h-2 w-2 rounded-full bg-[#e69138] shadow-[0_0_10px_rgba(230,145,56,0.75)]'
                      : 'h-1.5 w-1.5 rounded-full bg-white/25 group-hover:scale-125 group-hover:bg-[#19c4b0]'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </nav>

      {/* 4. Custom Desktop Cursor */}
      {hasFinePointer && !reducedMotion && (
        <>
          <div
            ref={cursorRingRef}
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-50 h-7 w-7 rounded-full border border-white/35 opacity-0 transition-[border-color,opacity] duration-150 will-change-transform"
          />
          <div
            ref={cursorDotRef}
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-50 h-1 w-1 rounded-full bg-[#e69138] opacity-0 transition-opacity duration-150 will-change-transform"
          />
        </>
      )}
    </>
  );
};
