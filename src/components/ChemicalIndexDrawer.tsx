import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  ExternalLink,
  FlaskConical,
  Play,
  Search,
  X,
} from 'lucide-react';
import type { ChapterStyleId } from '../data/chapters';
import {
  CHEMICAL_CATALOG,
  getChemicalById,
  type ChemicalDef,
} from '../lab/modules/chemicalCatalog';
import {
  getChemicalEncyclopedia,
  getCommonName,
} from '../lab/modules/chemicalGuide';
import {
  CHEMISTRY_SIM_LIST,
  formatChemicalFormula,
  getLabSimReference,
  searchChemicalIndex,
} from '../lab/modules/chemistryReference';
import {
  ALL_RESEARCH_LAB_LIST,
  getResearchLabSpec,
  type GuidedLabExperiment,
} from '../lab/modules/researchLabSpecs';

interface ChemicalIndexDrawerProps {
  open: boolean;
  onClose: () => void;
  activeStyle: ChapterStyleId;
  activeChemicalId: string;
  onSelectSimulation: (styleId: ChapterStyleId) => void;
  onSelectChemical: (chemicalId: string) => void;
  onTriggerReactionPair: (chemA: string, chemB: string) => void;
  onRunGuidedExperiment?: (styleId: ChapterStyleId, exp: GuidedLabExperiment) => void;
}

type DrawerTab = 'summary' | 'index';
type IndexFilter = 'all-labs' | 'simulations' | 'compounds';

const HAZARD_BADGE: Record<string, string> = {
  SAFE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  IRRITANT: 'bg-amber-50 text-amber-800 border-amber-200',
  CORROSIVE: 'bg-orange-50 text-orange-800 border-orange-200',
  FLAMMABLE: 'bg-red-50 text-red-800 border-red-200',
  EXPLOSIVE: 'bg-rose-50 text-rose-800 border-rose-200',
  CRYOGENIC: 'bg-sky-50 text-sky-800 border-sky-200',
  EXTREME: 'bg-red-100 text-red-900 border-red-300',
};

export const ChemicalIndexDrawer: React.FC<ChemicalIndexDrawerProps> = ({
  open,
  onClose,
  activeStyle,
  activeChemicalId,
  onSelectSimulation,
  onSelectChemical,
  onTriggerReactionPair,
  onRunGuidedExperiment,
}) => {
  const [tab, setTab] = useState<DrawerTab>('summary');
  const [indexFilter, setIndexFilter] = useState<IndexFilter>('all-labs');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedSimId, setInspectedSimId] = useState<ChapterStyleId>(activeStyle);
  const [inspectedChemId, setInspectedChemId] = useState<string | null>(
    activeStyle === 'ink' ? activeChemicalId : null,
  );
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  // Sync inspected context whenever drawer opens or active module/chemical changes
  useEffect(() => {
    if (open) {
      setInspectedSimId(activeStyle);
      setInspectedChemId(activeStyle === 'ink' ? activeChemicalId : null);
      setTab('summary');
    }
  }, [open, activeStyle, activeChemicalId]);

  // Keyboard Escape dismissal & initial focus for accessibility
  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const simRef = useMemo(() => getLabSimReference(inspectedSimId), [inspectedSimId]);
  const researchSpec = useMemo(() => getResearchLabSpec(inspectedSimId), [inspectedSimId]);

  const inspectedChem: ChemicalDef | null = useMemo(() => {
    if (!inspectedChemId) return null;
    return getChemicalById(inspectedChemId) ?? null;
  }, [inspectedChemId]);

  const inspectedChemGuide = useMemo(() => {
    if (!inspectedChem) return null;
    return getChemicalEncyclopedia(inspectedChem);
  }, [inspectedChem]);

  const searchResults = useMemo(() => searchChemicalIndex(searchQuery), [searchQuery]);
  const filteredResearchLabs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ALL_RESEARCH_LAB_LIST;
    return ALL_RESEARCH_LAB_LIST.filter(
      (lab) =>
        lab.fullName.toLowerCase().includes(q) ||
        lab.shortLabel.toLowerCase().includes(q) ||
        lab.institution.toLowerCase().includes(q) ||
        lab.methodology.toLowerCase().includes(q) ||
        lab.formula.toLowerCase().includes(q) ||
        lab.tooltipDescription.toLowerCase().includes(q) ||
        lab.number.includes(q),
    );
  }, [searchQuery]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chemical-index-title"
      data-testid="chemical-index-drawer"
    >
      {/* Backdrop scrim */}
      <button
        type="button"
        aria-label="Close Chemical Index"
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/40 transition-opacity"
      />

      {/* Slide-out Side Panel */}
      <aside className="drawer-slide-in relative z-10 flex h-full w-full max-w-[540px] flex-col border-l border-slate-200 bg-white text-[#0b1220] shadow-2xl">
        {/* Sticky Drawer Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 text-[#d45d07]">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="chemical-index-title"
                className="font-display text-lg font-bold tracking-[-0.02em] text-[#0b1220]"
              >
                Research Lab &amp; Chemical Index
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                {ALL_RESEARCH_LAB_LIST.length} research labs · {CHEMISTRY_SIM_LIST.length} chemistry
                sims · {CHEMICAL_CATALOG.length} compounds
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            data-testid="chemical-index-close"
            onClick={onClose}
            aria-label="Close Chemical Index panel"
            className="cf-tap inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0b1220]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Clean Two-Tab Switcher */}
        <div
          className="flex border-b border-slate-200 bg-slate-50/75 px-6 pt-3"
          role="tablist"
          aria-label="Chemical Index views"
        >
          <button
            type="button"
            role="tab"
            data-testid="chem-index-tab-summary"
            aria-selected={tab === 'summary'}
            onClick={() => setTab('summary')}
            className={`relative mr-6 pb-3 text-sm font-semibold transition-colors ${
              tab === 'summary'
                ? 'text-[#0b1220]'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Research Brief
            {tab === 'summary' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-[#d45d07]"
              />
            )}
          </button>
          <button
            type="button"
            role="tab"
            data-testid="chem-index-tab-browse"
            aria-selected={tab === 'index'}
            onClick={() => setTab('index')}
            className={`relative pb-3 text-sm font-semibold transition-colors ${
              tab === 'index'
                ? 'text-[#0b1220]'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Browse All ({ALL_RESEARCH_LAB_LIST.length} Labs · {CHEMICAL_CATALOG.length} Compounds)
            {tab === 'index' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-[#d45d07]"
              />
            )}
          </button>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {tab === 'summary' && (
            <div className="space-y-6">
              {/* If a specific compound is inspected (or Ink Lab is active), show its compound wiki card first */}
              {inspectedChem && inspectedChemGuide && (
                <section
                  aria-label="Selected chemical compound reference"
                  className="rounded-xl border border-slate-200 bg-slate-50/80 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span
                        className="mt-1 h-4 w-4 shrink-0 rounded-full border border-slate-300 shadow-xs"
                        style={{ backgroundColor: inspectedChem.swatch }}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-xs font-semibold text-[#d45d07]">
                          Selected Compound · {inspectedChem.category}
                        </p>
                        <h3 className="mt-0.5 font-display text-base font-bold text-[#0b1220]">
                          {inspectedChemGuide.commonName}
                        </h3>
                        <p className="text-xs text-slate-600">
                          {inspectedChemGuide.scientificName}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        HAZARD_BADGE[inspectedChemGuide.hazardLevel] ??
                        'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {inspectedChemGuide.hazardLevel}
                    </span>
                  </div>

                  {/* Formula + Physical Specs Grid */}
                  <div className="mt-3.5 grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-white p-3">
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">Formula</div>
                      <div className="mt-0.5 font-mono text-xs font-semibold text-[#0b1220]">
                        {formatChemicalFormula(inspectedChem.formula)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">Density</div>
                      <div className="mt-0.5 font-mono text-xs font-semibold text-[#0b1220] tabular-nums">
                        {inspectedChem.density.toFixed(2)} g/cm³
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">Acidity (pH)</div>
                      <div className="mt-0.5 font-mono text-xs font-semibold text-[#0b1220] tabular-nums">
                        pH {inspectedChem.pH.toFixed(1)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3.5 space-y-2.5 text-[13.5px] leading-[1.6] text-slate-700">
                    <p>{inspectedChemGuide.behaviorSummary}</p>
                    <p className="text-xs text-slate-600">
                      <span className="font-semibold text-[#0b1220]">Everyday uses: </span>
                      {inspectedChemGuide.everydayUses}
                    </p>
                  </div>

                  {/* 1-Click Live Reaction Recipes */}
                  {inspectedChemGuide.reactivePartners.length > 0 && (
                    <div className="mt-4 border-t border-slate-200 pt-3">
                      <p className="text-xs font-semibold text-[#0b1220]">
                        Try mixing live in the Ink Lab
                      </p>
                      <div className="mt-2 space-y-1.5">
                        {inspectedChemGuide.reactivePartners.slice(0, 3).map((tip) => (
                          <button
                            key={tip.partnerId}
                            type="button"
                            onClick={() => {
                              if (activeStyle !== 'ink') {
                                onSelectSimulation('ink');
                              }
                              onTriggerReactionPair(inspectedChem.id, tip.partnerId);
                              onClose();
                            }}
                            className="cf-tap flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs transition-colors hover:border-[#d45d07] hover:bg-orange-50/40"
                          >
                            <div>
                              <div className="font-semibold text-[#0b1220]">
                                + {tip.partnerCommonName} → {tip.title}
                              </div>
                              <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                                {formatChemicalFormula(tip.equation)}
                              </div>
                            </div>
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#d45d07]" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectChemical(inspectedChem.id);
                        if (activeStyle !== 'ink') {
                          onSelectSimulation('ink');
                        }
                        onClose();
                      }}
                      className="cf-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
                    >
                      <FlaskConical className="h-3.5 w-3.5" />
                      <span>Pour {inspectedChemGuide.commonName} in Lab</span>
                    </button>
                    <a
                      href={inspectedChemGuide.wikiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0051c3] hover:underline"
                    >
                      <span>Wikipedia</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </section>
              )}

              {/* Active Simulation Encyclopedia Article */}
              <article aria-label="Simulation wiki summary" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#d45d07]">
                    <span className="font-mono tabular-nums">Module {simRef.number}</span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span>{simRef.discipline}</span>
                  </div>
                  {inspectedSimId !== activeStyle && (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSimulation(inspectedSimId);
                        onClose();
                      }}
                      className="cf-btn-secondary inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold"
                    >
                      <span>Load in Workbench</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div>
                  <h3 className="font-display text-xl font-bold leading-snug tracking-[-0.02em] text-[#0b1220]">
                    {simRef.fullName}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0051c3]">
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{researchSpec.institution}</span>
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span>{researchSpec.methodology}</span>
                  </div>
                  <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                      Governing Formula
                    </div>
                    <div
                      data-testid="chem-index-formula"
                      className="mt-1 font-mono text-sm font-semibold text-[#0b1220]"
                    >
                      {simRef.formula}
                    </div>
                  </div>
                </div>

                {/* Plain-English Intuition Callout (NASA Eyes / PhET Guided Mental Model) */}
                <div className="rounded-xl border border-blue-200/80 bg-blue-50/45 p-4">
                  <h4 className="font-display text-sm font-bold text-[#0b1220]">
                    How to Think About It
                  </h4>
                  <p className="mt-1.5 text-[13.5px] leading-[1.65] text-slate-700">
                    {researchSpec.plainEnglishIntuition}
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-display text-sm font-bold text-[#0b1220]">
                    The Science Behind It
                  </h4>
                  <p className="text-[14px] leading-[1.68] text-slate-700">
                    {simRef.wikiSummary}
                  </p>
                </div>

                {/* Clickable Guided Lab Experiments right inside the Research Brief */}
                <div className="space-y-2.5">
                  <h4 className="font-display text-sm font-bold text-[#0b1220]">
                    Guided Experiments You Can Run Live
                  </h4>
                  <div className="space-y-2">
                    {researchSpec.guidedExperiments.map((exp) => (
                      <button
                        key={exp.id}
                        type="button"
                        onClick={() => {
                          if (onRunGuidedExperiment) {
                            onRunGuidedExperiment(inspectedSimId, exp);
                          } else {
                            onSelectSimulation(inspectedSimId);
                          }
                          onClose();
                        }}
                        className="cf-tap flex w-full items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left transition-colors hover:border-[#d45d07] hover:bg-orange-50/40"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-[#0b1220]">{exp.title}</span>
                            <span className="font-mono text-[11px] font-medium text-[#d45d07]">
                              {exp.tag}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {exp.observation}
                          </p>
                        </div>
                        <Play className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d45d07]" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <h4 className="font-display text-sm font-bold text-[#0b1220]">
                    What You’ll Observe in the Lab
                  </h4>
                  <p className="mt-1.5 text-[13.5px] leading-[1.65] text-slate-600">
                    {simRef.whatYouSee}
                  </p>
                </div>

                {researchSpec.keyParameters.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="font-display text-sm font-bold text-[#0b1220]">
                      Key Controls Explained
                    </h4>
                    <dl className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                      {researchSpec.keyParameters.map((param) => (
                        <div key={param.name} className="px-4 py-3">
                          <dt className="text-xs font-semibold text-[#0b1220]">
                            {param.name}
                          </dt>
                          <dd className="mt-0.5 text-xs leading-relaxed text-slate-600">
                            {param.explanation}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                <div className="space-y-2">
                  <h4 className="font-display text-sm font-bold text-[#0b1220]">
                    Real-World Examples
                  </h4>
                  <ul className="space-y-1.5 text-[13.5px] leading-[1.6] text-slate-700">
                    {simRef.realWorldExamples.map((example) => (
                      <li key={example} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d45d07]"
                        />
                        <span>{example}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Related Chemicals Quick Chips */}
                {simRef.isChemistryThemed && simRef.relatedChemicalIds.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="font-display text-sm font-bold text-[#0b1220]">
                      Related Compounds in the Index
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {simRef.relatedChemicalIds.map((chemId) => {
                        const c = getChemicalById(chemId);
                        if (!c) return null;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setInspectedChemId(c.id)}
                            className="cf-tap inline-flex min-h-[36px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#0b1220] hover:border-[#d45d07] hover:bg-orange-50/40"
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-slate-300"
                              style={{ backgroundColor: c.swatch }}
                              aria-hidden="true"
                            />
                            <span>{getCommonName(c)}</span>
                            <span className="font-mono text-[11px] text-slate-500">
                              {formatChemicalFormula(c.formula)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <a
                      href={simRef.wikiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="chem-index-wiki-link"
                      className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#0051c3] hover:underline"
                    >
                      <span>Wikipedia</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    {researchSpec.referenceSourceUrl !== simRef.wikiUrl && (
                      <a
                        href={researchSpec.referenceSourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#d45d07] hover:underline"
                      >
                        <span>{researchSpec.referenceSourceLabel}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setTab('index')}
                    className="cf-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
                  >
                    <span>Browse all 20 labs</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            </div>
          )}

          {tab === 'index' && (
            <div className="space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  data-testid="chem-index-search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search simulations, compounds, or formulas (e.g. H2O, Gray-Scott)..."
                  aria-label="Search Chemical Index"
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white pr-4 pl-10 text-sm text-[#0b1220] placeholder:text-slate-400 focus:border-[#0051c3]"
                />
              </div>

              {/* Filter Switcher */}
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setIndexFilter('all-labs')}
                  className={`cf-tap min-h-[38px] rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    indexFilter === 'all-labs'
                      ? 'bg-white text-[#0b1220] shadow-xs'
                      : 'text-slate-600 hover:text-[#0b1220]'
                  }`}
                >
                  All 20 Labs ({filteredResearchLabs.length})
                </button>
                <button
                  type="button"
                  onClick={() => setIndexFilter('simulations')}
                  className={`cf-tap min-h-[38px] rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    indexFilter === 'simulations'
                      ? 'bg-white text-[#0b1220] shadow-xs'
                      : 'text-slate-600 hover:text-[#0b1220]'
                  }`}
                >
                  Chemistry ({searchResults.simulations.length})
                </button>
                <button
                  type="button"
                  onClick={() => setIndexFilter('compounds')}
                  className={`cf-tap min-h-[38px] rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    indexFilter === 'compounds'
                      ? 'bg-white text-[#0b1220] shadow-xs'
                      : 'text-slate-600 hover:text-[#0b1220]'
                  }`}
                >
                  Compounds ({searchResults.compounds.length})
                </button>
              </div>

              {/* All 20 Research Labs Directory */}
              {indexFilter === 'all-labs' && (
                <div className="space-y-2.5">
                  {filteredResearchLabs.length === 0 ? (
                    <p className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-600">
                      No research labs match “{searchQuery}”. Try searching in Compounds.
                    </p>
                  ) : (
                    filteredResearchLabs.map((lab) => {
                      const isActive = lab.id === activeStyle;
                      return (
                        <div
                          key={lab.id}
                          className={`rounded-xl border p-4 transition-colors ${
                            isActive
                              ? 'border-[#d45d07] bg-orange-50/40'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#d45d07]">
                              <span className="font-mono tabular-nums">{lab.number}</span> ·{' '}
                              {lab.shortLabel}
                            </span>
                            <span className="font-medium text-[#0051c3]">{lab.shortInstitution}</span>
                          </div>
                          <h4 className="mt-1 font-display text-sm font-bold text-[#0b1220]">
                            {lab.fullName}
                          </h4>
                          <p className="mt-1 font-mono text-xs text-slate-600">
                            {lab.shortFormula}
                          </p>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                            {lab.tooltipDescription}
                          </p>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setInspectedSimId(lab.id);
                                setInspectedChemId(lab.id === 'ink' ? activeChemicalId : null);
                                setTab('summary');
                              }}
                              className="cf-btn-secondary inline-flex min-h-[36px] items-center rounded-lg px-3 py-1.5 text-xs font-semibold"
                            >
                              Read Research Brief
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onSelectSimulation(lab.id);
                                onClose();
                              }}
                              className="cf-btn-primary inline-flex min-h-[36px] items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold"
                            >
                              <span>{isActive ? 'Currently Open' : 'Open Lab'}</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* Chemistry Simulations List */}
              {indexFilter === 'simulations' && (
                <div className="space-y-2.5">
                  {searchResults.simulations.length === 0 ? (
                    <p className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-600">
                      No chemistry simulations match “{searchQuery}”. Try searching in All Compounds.
                    </p>
                  ) : (
                    searchResults.simulations.map((sim) => {
                      const isActive = sim.id === activeStyle;
                      return (
                        <div
                          key={sim.id}
                          className={`rounded-xl border p-4 transition-colors ${
                            isActive
                              ? 'border-[#d45d07] bg-orange-50/40'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 text-xs font-semibold text-[#d45d07]">
                                <span className="font-mono tabular-nums">{sim.number}</span>
                                <span>{sim.shortLabel}</span>
                              </div>
                              <h4 className="mt-0.5 font-display text-sm font-bold text-[#0b1220]">
                                {sim.fullName}
                              </h4>
                              <p className="mt-1 font-mono text-xs text-slate-600">
                                {sim.shortFormula}
                              </p>
                            </div>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-slate-600">
                            {sim.tooltipDescription}
                          </p>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setInspectedSimId(sim.id);
                                setInspectedChemId(sim.id === 'ink' ? activeChemicalId : null);
                                setTab('summary');
                              }}
                              className="cf-btn-secondary inline-flex min-h-[36px] items-center rounded-lg px-3 py-1.5 text-xs font-semibold"
                            >
                              Read Wiki Summary
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onSelectSimulation(sim.id);
                                onClose();
                              }}
                              className="cf-btn-primary inline-flex min-h-[36px] items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold"
                            >
                              <span>{isActive ? 'Currently Open' : 'Open Simulation'}</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* 218 Compounds List */}
              {indexFilter === 'compounds' && (
                <div className="space-y-2">
                  {searchResults.compounds.length === 0 ? (
                    <p className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-600">
                      No compounds match “{searchQuery}”.
                    </p>
                  ) : (
                    searchResults.compounds.slice(0, 80).map((chem) => {
                      const common = getCommonName(chem);
                      return (
                        <button
                          key={chem.id}
                          type="button"
                          onClick={() => {
                            setInspectedSimId('ink');
                            setInspectedChemId(chem.id);
                            setTab('summary');
                          }}
                          className="cf-tap flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left hover:border-[#d45d07] hover:bg-orange-50/30"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-300"
                              style={{ backgroundColor: chem.swatch }}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <div className="truncate text-sm font-semibold text-[#0b1220]">
                                {common}
                              </div>
                              <div className="truncate text-xs text-slate-500">
                                {chem.name} · pH {chem.pH.toFixed(1)}
                              </div>
                            </div>
                          </div>
                          <span className="shrink-0 font-mono text-xs font-medium text-slate-600">
                            {formatChemicalFormula(chem.formula)}
                          </span>
                        </button>
                      );
                    })
                  )}
                  {searchResults.compounds.length > 80 && (
                    <p className="pt-2 text-center text-xs text-slate-500">
                      Showing 80 of {searchResults.compounds.length} compounds. Type above to filter.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
