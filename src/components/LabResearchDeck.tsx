import React from 'react';
import { BookOpen, Compass, FlaskConical, Play } from 'lucide-react';
import type {
  GuidedLabExperiment,
  LabInstrumentReading,
  ResearchLabSpec,
} from '../lab/modules/researchLabSpecs';

interface LabResearchDeckProps {
  spec: ResearchLabSpec;
  instruments: readonly LabInstrumentReading[];
  activeExperimentId: string | null;
  onRunExperiment: (experiment: GuidedLabExperiment) => void;
  onOpenReference: () => void;
}

export const LabResearchDeck: React.FC<LabResearchDeckProps> = ({
  spec,
  instruments,
  activeExperimentId,
  onRunExperiment,
  onOpenReference,
}) => {
  const activeExperiment =
    spec.guidedExperiments.find((e) => e.id === activeExperimentId) ?? null;

  return (
    <div
      data-testid="lab-research-deck"
      className="border-t border-slate-200 bg-[#f8fafc] px-4 py-4 sm:px-5"
    >
      {/* Institutional Benchmark & Quick Brief Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0b1220]">
            <Compass className="h-3.5 w-3.5 shrink-0 text-[#0051c3]" aria-hidden="true" />
            <span>{spec.institution}</span>
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-slate-600">{spec.methodology}</span>
        </div>

        <button
          type="button"
          data-testid="lab-deck-brief-btn"
          onClick={onOpenReference}
          className="cf-tap inline-flex min-h-[32px] items-center gap-1.5 text-xs font-semibold text-[#0051c3] hover:underline whitespace-nowrap shrink-0"
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Full Research Brief</span>
        </button>
      </div>

      {/* 4 Live Quantitative Instruments (NASA Eyes / NOAA / PhET Linked Representations) */}
      <div
        data-testid="lab-instruments-grid"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
      >
        {instruments.map((metric) => {
          const valueColor =
            metric.tone === 'caution'
              ? 'text-[#b84e05]'
              : metric.tone === 'accent'
                ? 'text-[#0051c3]'
                : 'text-[#0b1220]';

          return (
            <div
              key={metric.label}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5"
            >
              <div className="text-[11px] font-medium text-slate-500">{metric.label}</div>
              <div className="mt-1 flex flex-wrap items-baseline gap-x-1.5 gap-y-0">
                <span
                  className={`font-mono text-sm font-bold tracking-[-0.02em] tabular-nums sm:text-[15px] ${valueColor}`}
                >
                  {metric.value}
                </span>
                {metric.unit && (
                  <span className="shrink-0 font-mono text-[11px] font-medium text-slate-500">
                    {metric.unit}
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-[11px] leading-snug text-slate-600">
                {metric.interpretation}
              </div>
            </div>
          );
        })}
      </div>

      {/* Plain-Language Intuition + 1-Click Guided Lab Experiments (PhET Guided Discovery) */}
      <div className="mt-3.5 border-t border-slate-200 pt-3.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0b1220]">
            <FlaskConical className="h-3.5 w-3.5 shrink-0 text-[#d45d07]" aria-hidden="true" />
            <span>Guided Lab Experiments</span>
          </span>
          <span className="text-slate-500">· Click any preset to run live</span>
        </div>

        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {spec.guidedExperiments.map((exp) => {
            const isActive = exp.id === activeExperimentId;
            return (
              <button
                key={exp.id}
                type="button"
                data-testid={`guided-exp-${exp.id}`}
                aria-pressed={isActive}
                onClick={() => onRunExperiment(exp)}
                className={`cf-tap group flex min-h-[48px] flex-col items-start justify-between rounded-lg border px-3 py-2 text-left transition-colors ${
                  isActive
                    ? 'border-[#d45d07] bg-orange-50/70 text-[#0b1220]'
                    : 'border-slate-200 bg-white text-[#0b1220] hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-[#0b1220]">
                    {exp.title}
                  </span>
                  <Play
                    className={`h-3 w-3 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                      isActive ? 'text-[#d45d07]' : 'text-slate-400 group-hover:text-[#0051c3]'
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <span className="mt-0.5 font-mono text-[11px] font-medium text-slate-500">
                  {exp.tag}
                </span>
              </button>
            );
          })}
        </div>

        {/* Crisp Contextual Observation Cue */}
        <p
          data-testid="lab-observation-cue"
          className="mt-2.5 text-xs leading-[1.6] text-slate-700"
        >
          <span className="font-semibold text-[#0b1220]">
            {activeExperiment ? `What to watch (${activeExperiment.title}): ` : 'How it works: '}
          </span>
          {activeExperiment ? activeExperiment.observation : spec.plainEnglishIntuition}
        </p>
      </div>
    </div>
  );
};
