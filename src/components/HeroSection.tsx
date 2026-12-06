import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ChevronRight, Layers, SlidersHorizontal } from 'lucide-react';
import type { ChapterStyleId } from '../data/chapters';

interface HeroSectionProps {
  onOpenLab: () => void;
  onBrowseDimensions: () => void;
  onLaunchLab: (styleId: ChapterStyleId) => void;
  reducedMotion: boolean;
}

const FEATURED_WORKBENCHES: readonly {
  id: ChapterStyleId;
  num: string;
  title: string;
  subtitle: string;
  tag: string;
}[] = [
  {
    id: 'ink',
    num: '01',
    title: 'Ink Chemistry Bench',
    subtitle: '218 reactive compounds with fluid plumes and thermal diffusion',
    tag: 'Fluid Physics',
  },
  {
    id: 'origami',
    num: '09',
    title: '3D Origami Teacher',
    subtitle: 'Step-by-step multi-sheet paper folding with 25+ tactile controls',
    tag: '3D Interactive',
  },
  {
    id: 'isometric-city',
    num: '15',
    title: 'Isometric City Builder',
    subtitle: 'Orthographic Three.js metropolis with click-to-build plots',
    tag: '3D WebGL',
  },
  {
    id: 'reaction-diffusion',
    num: '16',
    title: 'Gray-Scott Morphogenesis',
    subtitle: 'Live coral, cell mitosis, and Turing stripe reaction PDE',
    tag: 'Bio PDE',
  },
];

const HERO_METRICS = [
  { value: '20', label: 'Interactive visual labs' },
  { value: '218', label: 'Simulated chemical compounds' },
  { value: '60 fps', label: 'Real-time 2D & 3D WebGL' },
  { value: '100%', label: 'Keyboard & touch accessible' },
];

const EASE_SNAPPY = [0.22, 1, 0.36, 1] as const;

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenLab,
  onBrowseDimensions,
  onLaunchLab,
  reducedMotion,
}) => {
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-slate-200 bg-white"
    >
      {/* Subtle Cloudflare architectural dot grid & warm horizon tint */}
      <div
        aria-hidden="true"
        className="cf-dot-grid pointer-events-none absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-[460px] w-[560px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(243,128,32,0.11) 0%, rgba(243,128,32,0.03) 45%, transparent 72%)',
        }}
      />

      <div className="relative mx-auto max-w-[1280px] px-6 pb-14 pt-12 md:px-8 md:pb-16 md:pt-16 lg:pb-20 lg:pt-20">
        {/* 12-Column Split Grid with 32px gutters — designed to read cleanly Above the Fold */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Primary Column (7 cols): Clear 1 -> 2 -> 3 Visual Hierarchy */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: EASE_SNAPPY }}
            className="lg:col-span-7"
          >
            {/* Quiet unboxed text kicker (zero pill clutter) */}
            <p className="text-sm font-semibold tracking-[-0.01em] text-[#d45d07]">
              Interactive Physics &amp; Generative Art Studio
            </p>

            {/* 1st: Dominant Display Headline (tight leading, balanced lines) */}
            <h1
              id="hero-heading"
              className="mt-3 max-w-[16ch] font-display text-[clamp(2.45rem,4.3vw,3.75rem)] font-extrabold leading-[1.07] tracking-[-0.032em] text-[#0b1220]"
            >
              Explore twenty real-time visual laboratories.
            </h1>

            {/* 2nd: Readable Supporting Prose (60–75ch line length, 1.65 line height) */}
            <p className="mt-5 max-w-[62ch] text-[17px] leading-[1.65] text-slate-600 md:text-[18px]">
              Experiment with live fluid chemistry, 3D paper folding, optical prisms, wave
              interference, and biological morphogenesis right in your browser—engineered for speed,
              precision, and effortless control.
            </p>

            {/* 3rd: Clear Primary & Secondary Action Pair */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenLab}
                className="cf-btn-primary group inline-flex items-center gap-2 rounded-lg px-6 py-3 text-[15px] font-semibold whitespace-nowrap shrink-0"
              >
                <span>Launch Interactive Lab</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={onBrowseDimensions}
                className="cf-btn-secondary inline-flex items-center gap-2 rounded-lg px-5 py-3 text-[15px] font-medium whitespace-nowrap shrink-0"
              >
                <Layers className="h-4 w-4 text-slate-500" />
                <span>Browse 20 Dimensions</span>
              </button>
            </div>
          </motion.div>

          {/* Secondary Column (5 cols): High-Utility Quick-Launch Workbench Card */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.08, ease: EASE_SNAPPY }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_14px_38px_-18px_rgba(15,23,42,0.12)] sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h2 className="font-display text-base font-bold tracking-[-0.015em] text-[#0b1220]">
                    Quick-Launch Workbenches
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Jump straight into a featured live simulation
                  </p>
                </div>
                <span className="font-mono text-xs font-medium text-slate-400 tabular-nums">
                  4 / 20
                </span>
              </div>

              <div className="mt-3 divide-y divide-slate-100">
                {FEATURED_WORKBENCHES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onLaunchLab(item.id)}
                    className="cf-tap group flex w-full items-center justify-between gap-4 rounded-xl px-2.5 py-3 text-left transition-colors duration-150 hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-medium text-[#d45d07] tabular-nums">
                          {item.num}
                        </span>
                        <span className="truncate font-display text-sm font-semibold text-[#0b1220] group-hover:text-[#d45d07] transition-colors duration-150">
                          {item.title}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs leading-[1.45] text-slate-600">
                        {item.subtitle}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="hidden font-mono text-[11px] text-slate-400 sm:inline">
                        {item.tag}
                      </span>
                      <ChevronRight className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#d45d07]" />
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-3 border-t border-slate-100 pt-3.5">
                <button
                  type="button"
                  onClick={onOpenLab}
                  className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#0051c3] transition-colors duration-150 hover:text-[#003b8f]"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#f38020]" />
                  <span>Open full 20-module laboratory deck</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Metric Strip Below Hero Split */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.46, delay: 0.14, ease: EASE_SNAPPY }}
          className="mt-12 grid grid-cols-2 gap-6 border-t border-slate-200 pt-8 md:mt-16 md:grid-cols-4 md:gap-8"
        >
          {HERO_METRICS.map((metric) => (
            <div key={metric.label}>
              <div className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#0b1220] tabular-nums md:text-3xl">
                {metric.value}
              </div>
              <div className="mt-1 text-sm leading-[1.45] text-slate-600">{metric.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
