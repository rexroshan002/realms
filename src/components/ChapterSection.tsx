import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { ChapterData, ChapterStyleId } from '../data/chapters';
import { getZigZagAlignment } from '../utils/descent';
import { GenerativeArtPlate } from './GenerativeArtPlate';

interface ChapterSectionProps {
  chapter: ChapterData;
  onLaunchLab: (styleId: ChapterStyleId) => void;
}

const ASPECT_CLASSES: Record<ChapterData['aspect'], string> = {
  wide: 'aspect-[16/10] lg:aspect-[16/11]',
  editorial: 'aspect-[4/3] lg:aspect-[5/4]',
  portrait: 'aspect-[4/5] lg:aspect-[4/5] lg:max-h-[78vh]',
  square: 'aspect-square lg:aspect-[10/9]',
};

const ACCENT_GLOW: Record<ChapterData['accent'], string> = {
  amber: 'rgba(230, 145, 56, 0.11)',
  teal: 'rgba(25, 196, 176, 0.11)',
  violet: 'rgba(138, 92, 246, 0.12)',
};

const ACCENT_TEXT: Record<ChapterData['accent'], string> = {
  amber: 'text-[#e69138]',
  teal: 'text-[#19c4b0]',
  violet: 'text-[#a78bfa]',
};

export const ChapterSection: React.FC<ChapterSectionProps> = React.memo(({ chapter, onLaunchLab }) => {
  const [imgError, setImgError] = useState(false);
  const alignment = getZigZagAlignment(chapter.index);
  const isOdd = alignment === 'visual-left';

  const visualBlock = (
    <div
      className={`chapter-visual-col relative ${isOdd ? 'lg:order-1' : 'lg:order-2'}`}
      data-chapter-visual={chapter.number}
    >
      <div
        className={`chapter-media-frame group relative w-full overflow-hidden border border-white/12 bg-[#110e0b] ${ASPECT_CLASSES[chapter.aspect]}`}
        data-cursor="expand"
      >
        {/* Parallax inner layer */}
        <div className="chapter-parallax-inner absolute -inset-y-[10%] inset-x-0">
          {chapter.imageSrc && !imgError ? (
            <img
              src={chapter.imageSrc}
              alt={chapter.imageAlt}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="chapter-media-img h-full w-full object-cover"
            />
          ) : (
            <GenerativeArtPlate styleId={chapter.id} title={chapter.imageAlt} />
          )}
        </div>

        {/* Measured vignette scrim for legibility of technical corner stamps */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c0a08]/70 via-transparent to-[#0c0a08]/35" />

        {/* Subtle technical framing ticks */}
        <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-3 font-mono text-[11px] tracking-[0.18em] text-white/75">
          <span>FIG.{chapter.number}</span>
          <span className="h-px w-5 bg-white/30" />
          <span className="hidden sm:inline text-white/55">{chapter.algorithm}</span>
        </div>

        <div className="pointer-events-none absolute bottom-4 right-4 font-mono text-[11px] tracking-[0.18em] text-white/70 tabular-nums">
          {chapter.depthLabel}
        </div>
      </div>

      {/* Subtle below-frame coordinate caption */}
      <div className="mt-3 flex items-center justify-between font-mono text-[11px] tracking-[0.14em] text-white/40">
        <span>{chapter.coordinates}</span>
        <span className="tabular-nums">DIMENSION {chapter.number} / 20</span>
      </div>
    </div>
  );

  const editorialBlock = (
    <div
      className={`chapter-editorial-col flex flex-col justify-center ${
        isOdd ? 'lg:order-2 lg:pl-8 xl:pl-14' : 'lg:order-1 lg:pr-8 xl:pr-14'
      }`}
    >
      <div className="flex items-baseline justify-between border-b border-white/12 pb-4">
        <span
          className={`chapter-num font-display text-[clamp(3.25rem,6vw,5.25rem)] font-black leading-[0.82] tracking-[-0.03em] tabular-nums ${ACCENT_TEXT[chapter.accent]}`}
        >
          {chapter.number}
        </span>
        <span className="font-mono text-xs tracking-[0.2em] text-white/55 tabular-nums">
          DEPTH {chapter.depthLabel}
        </span>
      </div>

      <h2 className="mt-6 font-display text-[clamp(3.6rem,6.8vw,6.8rem)] font-black uppercase leading-[0.84] tracking-[-0.025em] text-[#f5f2ed] text-balance">
        {chapter.title}
      </h2>

      <p className="mt-6 max-w-[430px] font-sans text-[15px] leading-[1.68] tracking-[0.01em] text-white/90 md:text-[16px]">
        {chapter.description}
      </p>

      {/* Distinct WHEN TO USE panel — restrained liquid-glass hairline */}
      <div className="mt-8 max-w-[440px]">
        <div className="inline-block rounded-full border border-white/18 bg-white/[0.06] px-3.5 py-1 font-mono text-[10px] tracking-[0.22em] text-[#f5f2ed]/90">
          WHEN TO USE
        </div>
        <p className="mt-3 font-sans text-sm leading-[1.6] text-white/75">
          {chapter.whenToUse}
        </p>
      </div>

      <div className="mt-9 flex flex-wrap items-center gap-6 border-t border-white/10 pt-6">
        <button
          type="button"
          onClick={() => onLaunchLab(chapter.id)}
          className="liquid-glass liquid-glass-shine group inline-flex items-center gap-2.5 px-5 py-2.5 font-mono text-xs tracking-[0.18em] text-[#f5f2ed] transition-colors hover:border-[#e69138]/60 hover:text-white whitespace-nowrap shrink-0"
          data-cursor="expand"
        >
          <span>TEST IN LAB</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </button>

        <span className="font-mono text-[11px] tracking-[0.16em] text-white/40">
          {chapter.algorithm}
        </span>
      </div>
    </div>
  );

  return (
    <article
      id={`chapter-${chapter.number}`}
      data-chapter-index={chapter.index}
      data-chapter-alignment={alignment}
      className="chapter-section relative py-20 md:py-28 lg:py-36"
    >
      {/* Subtle section-specific localized atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 45% 55% at ${isOdd ? '28%' : '72%'} 50%, ${ACCENT_GLOW[chapter.accent]}, transparent 72%)`,
        }}
      />

      <div className="chapter-animate-wrap relative mx-auto max-w-[1380px] px-6 md:px-10 lg:px-16 xl:px-24">
        <div
          className={`grid grid-cols-1 items-center gap-10 md:gap-14 lg:gap-12 ${
            isOdd
              ? 'lg:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)]'
              : 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.22fr)]'
          }`}
        >
          {visualBlock}
          {editorialBlock}
        </div>
      </div>
    </article>
  );
});

ChapterSection.displayName = 'ChapterSection';
