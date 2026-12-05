import React from 'react';

interface MarqueeTransitionProps {
  primary: string;
  secondary: string;
  chapterIndex: number;
}

export const MarqueeTransition: React.FC<MarqueeTransitionProps> = ({
  primary,
  secondary,
  chapterIndex,
}) => {
  const repeatedPrimary = Array.from({ length: 6 }, (_, i) => i);
  const repeatedSecondary = Array.from({ length: 6 }, (_, i) => i);

  return (
    <section
      aria-label={`Dimension transition after chapter ${chapterIndex}`}
      className="relative my-16 overflow-hidden border-y border-white/10 bg-[#0f0c0a]/80 py-14 md:my-24 md:py-20"
    >
      {/* Subtle atmospheric light streak */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            chapterIndex === 5
              ? 'radial-gradient(ellipse 65% 80% at 50% 50%, rgba(230,145,56,0.09), transparent 70%)'
              : chapterIndex === 10
                ? 'radial-gradient(ellipse 65% 80% at 50% 50%, rgba(25,196,176,0.09), transparent 70%)'
                : 'radial-gradient(ellipse 65% 80% at 50% 50%, rgba(138,92,246,0.10), transparent 70%)',
        }}
      />

      <div className="relative space-y-5">
        <div className="marquee-track-forward flex items-center gap-12">
          {repeatedPrimary.map((idx) => (
            <div key={idx} className="flex shrink-0 items-center gap-12">
              <span className="font-display text-[clamp(3.6rem,8vw,7.5rem)] font-black uppercase leading-[0.84] tracking-[-0.02em] text-[#f5f2ed]">
                {primary}
              </span>
              <span
                aria-hidden="true"
                className="font-mono text-sm tracking-[0.25em] text-[#e69138]"
              >
                +
              </span>
            </div>
          ))}
        </div>

        <div className="marquee-track-reverse flex items-center gap-10">
          {repeatedSecondary.map((idx) => (
            <div key={idx} className="flex shrink-0 items-center gap-10">
              <span className="font-mono text-xs tracking-[0.26em] text-white/45">
                {secondary}
              </span>
              <span aria-hidden="true" className="h-px w-10 bg-white/20" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
