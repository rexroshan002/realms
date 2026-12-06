import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Droplets,
  Eraser,
  ExternalLink,
  Flame,
  FlaskConical,
  Pipette,
  Search,
  Snowflake,
  Wind,
  X,
} from 'lucide-react';
import {
  CHEMICAL_CATALOG,
  CHEMICAL_CATEGORIES,
  CHEMICAL_COUNT,
  getChemicalById,
  type ChemicalCategory,
} from '../lab/modules/chemicalCatalog';
import {
  getChemicalEncyclopedia,
  getCommonName,
} from '../lab/modules/chemicalGuide';
import { formatChemicalFormula } from '../lab/modules/chemistryReference';
import {
  INK_PRESETS,
  type InkCellProbe,
  type InkPresetId,
  type InkSettings,
  type InkToolMode,
  type OpticalBackdrop,
  type ReactionLogItem,
} from '../lab/modules/inkPhysics';

interface InkLabControlsProps {
  settings: InkSettings;
  onChange: React.Dispatch<React.SetStateAction<InkSettings>>;
  onTriggerPreset: (preset: InkPresetId) => void;
  onTriggerReactionPair: (chemAId: string, chemBId: string) => void;
  onOpenChemicalIndex?: () => void;
  probe: InkCellProbe | null;
  reactionLog: readonly ReactionLogItem[];
  isFullscreen: boolean;
}

interface LabRangeProps {
  id: string;
  label: string;
  valueLabel: string;
  min: number;
  max: number;
  step: number;
  value: number;
  accent?: 'amber' | 'teal' | 'light';
  onChange: (v: number) => void;
}

const LabRange: React.FC<LabRangeProps> = ({
  id,
  label,
  valueLabel,
  min,
  max,
  step,
  value,
  accent = 'amber',
  onChange,
}) => {
  const accentClass =
    accent === 'teal'
      ? 'text-[#0051c3]'
      : accent === 'light'
        ? 'text-[#0b1220]'
        : 'text-[#b84e05]';

  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-xs">
        <label htmlFor={id} className="font-medium text-slate-700">
          {label}
        </label>
        <span className={`font-mono text-xs font-semibold tabular-nums ${accentClass}`}>
          {valueLabel}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="lab-slider mt-2"
      />
    </div>
  );
};

const TOOL_ITEMS: readonly {
  id: InkToolMode;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'pour', label: 'Pour', icon: Droplets },
  { id: 'pipette', label: 'Pipette', icon: Pipette },
  { id: 'stir', label: 'Stir', icon: Wind },
  { id: 'heat', label: 'Heat', icon: Flame },
  { id: 'cool', label: 'Freeze', icon: Snowflake },
  { id: 'vacuum', label: 'Vacuum', icon: Eraser },
];

const BACKDROP_ITEMS: readonly { id: OpticalBackdrop; label: string }[] = [
  { id: 'backlit', label: 'Backlit Quartz' },
  { id: 'lighttable', label: 'Light Table' },
  { id: 'obsidian', label: 'Dark Lab' },
  { id: 'thermal', label: 'Thermal IR' },
];

export const InkLabControls: React.FC<InkLabControlsProps> = ({
  settings,
  onChange,
  onTriggerPreset,
  onTriggerReactionPair,
  onOpenChemicalIndex,
  probe,
  reactionLog,
  isFullscreen,
}) => {
  const [activeCategory, setActiveCategory] = useState<ChemicalCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [guideOpen, setGuideOpen] = useState<boolean>(false);

  const selectedChem = useMemo(
    () => getChemicalById(settings.chemicalId),
    [settings.chemicalId],
  );

  const selectedGuide = useMemo(
    () => getChemicalEncyclopedia(selectedChem),
    [selectedChem],
  );

  const visibleChemicals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CHEMICAL_CATALOG.filter((c) => {
      if (activeCategory !== 'all' && c.category !== activeCategory) return false;
      if (!q) return true;
      const common = getCommonName(c).toLowerCase();
      return (
        common.includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.formula.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.note.toLowerCase().includes(q) ||
        c.tags.some((t) => t.includes(q))
      );
    });
  }, [activeCategory, searchQuery]);

  const hazardTone =
    selectedGuide.hazardLevel === 'EXTREME' || selectedGuide.hazardLevel === 'EXPLOSIVE'
      ? 'border-rose-200 bg-rose-50 text-rose-800'
      : selectedGuide.hazardLevel === 'CORROSIVE' || selectedGuide.hazardLevel === 'FLAMMABLE'
        ? 'border-orange-200 bg-orange-50 text-orange-800'
        : selectedGuide.hazardLevel === 'CRYOGENIC'
          ? 'border-sky-200 bg-sky-50 text-sky-800'
          : 'border-emerald-200 bg-emerald-50 text-emerald-800';

  return (
    <div className="relative">
      <div
        data-testid="ink-controls-root"
        className={
          isFullscreen
            ? 'grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]'
            : 'flex flex-col gap-4'
        }
      >
        {/* PANEL 01: 218-CHEMICAL CATALOG BROWSER (COMMON NAMES + GUIDE + INDEX) */}
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
            <h3 className="font-display text-sm font-bold text-[#0b1220]">
              Chemical Library
            </h3>
            <span
              data-testid="chemical-count-label"
              className="font-mono text-xs font-semibold text-[#b84e05] tabular-nums"
            >
              {visibleChemicals.length} / {CHEMICAL_COUNT}
            </span>
          </div>

          {/* Search Field */}
          <div className="relative mt-3">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name or formula (Bleach, Vinegar, H2SO4)..."
              aria-label="Search chemical catalog"
              data-testid="chemical-search-input"
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-8 text-xs text-[#0b1220] placeholder:text-slate-400 focus:border-[#0051c3]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear chemical search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0b1220]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* 12 Scientific Category Filters */}
          <div
            className="mt-2.5 flex flex-wrap gap-1.5"
            role="tablist"
            aria-label="Chemical families"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
              className={`cf-tap rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                activeCategory === 'all'
                  ? 'border-[#d45d07] bg-orange-50 text-[#9a3412]'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0b1220]'
              }`}
            >
              All ({CHEMICAL_COUNT})
            </button>
            {CHEMICAL_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  data-testid={`chem-cat-${cat.id}`}
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`cf-tap rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#0051c3] bg-blue-50 font-semibold text-[#0051c3]'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0b1220]'
                  }`}
                >
                  {cat.short}
                </button>
              );
            })}
          </div>

          {/* Active Selected Chemical Strip with Common Name + Info Drawer Toggle + Wiki Link */}
          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-300"
                  style={{ backgroundColor: selectedChem.swatch }}
                  aria-hidden="true"
                />
                <span className="truncate font-display text-sm font-bold text-[#0b1220]">
                  {selectedGuide.commonName}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  data-testid="open-chem-guide-btn"
                  onClick={() => {
                    if (onOpenChemicalIndex) {
                      onOpenChemicalIndex();
                    } else {
                      setGuideOpen((v) => !v);
                    }
                  }}
                  className="cf-btn-secondary inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#d45d07]" />
                  <span>Chemical Index</span>
                </button>
                <a
                  href={selectedGuide.wikiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="chem-wiki-link"
                  title={`Open Wikipedia article for ${selectedGuide.commonName}`}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0051c3] transition-colors hover:border-[#0051c3] hover:bg-blue-50"
                >
                  <span>Wiki</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 tabular-nums">
              <span className="font-medium text-slate-700">{selectedGuide.scientificName}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-mono font-semibold text-[#0051c3]">
                {formatChemicalFormula(selectedChem.formula)}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-mono">{selectedChem.density} g/cm³</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-mono">pH {selectedChem.pH.toFixed(1)}</span>
            </div>

            {/* Quick Inline Toggle for 1-Click Reactions */}
            <div className="mt-2 flex items-center justify-between border-t border-slate-200/80 pt-2">
              <button
                type="button"
                onClick={() => setGuideOpen((v) => !v)}
                className="text-xs font-semibold text-[#d45d07] hover:underline"
              >
                {guideOpen ? 'Hide quick reaction recipes' : 'Show quick reaction recipes'}
              </button>
              <span className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${hazardTone}`}>
                {selectedGuide.hazardLevel}
              </span>
            </div>

            {/* Inline Slide-Down Chemical Encyclopedia & 1-Click Reaction Guide */}
            {guideOpen && (
              <div
                data-testid="chemical-guide-drawer"
                className="mt-2.5 rounded-lg border border-slate-200 bg-white p-3"
              >
                <p className="text-xs leading-relaxed text-slate-700">
                  {selectedGuide.behaviorSummary}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  <strong className="font-semibold text-[#0b1220]">Real-world uses: </strong>
                  {selectedGuide.everydayUses}
                </p>

                {selectedGuide.reactivePartners.length > 0 && (
                  <div className="mt-3 border-t border-slate-200 pt-2.5">
                    <div className="text-xs font-semibold text-[#0b1220]">
                      1-Click Live Reactions
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {selectedGuide.reactivePartners.map((partner) => (
                        <div
                          key={partner.partnerId}
                          className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-semibold text-[#0b1220]">
                              + {partner.partnerCommonName} — {partner.title}
                            </div>
                            <div className="truncate font-mono text-[11px] text-slate-500">
                              {formatChemicalFormula(partner.equation)}
                            </div>
                          </div>
                          <button
                            type="button"
                            data-testid={`mix-partner-${partner.partnerId}`}
                            onClick={() => onTriggerReactionPair(selectedChem.id, partner.partnerId)}
                            className="cf-btn-primary inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold"
                          >
                            <FlaskConical className="h-3 w-3" />
                            <span>Mix</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Scrollable Chemical Selection Grid */}
          <div
            className={`mt-3 grid gap-1.5 overflow-y-auto pr-1 ${
              isFullscreen
                ? 'max-h-[250px] grid-cols-2 sm:grid-cols-3 xl:grid-cols-4'
                : 'max-h-[224px] grid-cols-2'
            }`}
          >
            {visibleChemicals.map((chem) => {
              const active = settings.chemicalId === chem.id;
              const common = getCommonName(chem);
              return (
                <button
                  key={chem.id}
                  type="button"
                  data-testid={`chem-${chem.id}`}
                  onClick={() =>
                    onChange((s) => ({
                      ...s,
                      chemicalId: chem.id,
                      toolMode: s.toolMode === 'vacuum' ? 'pour' : s.toolMode,
                    }))
                  }
                  aria-pressed={active}
                  title={`${common} (${chem.name} · ${formatChemicalFormula(chem.formula)}) — ${chem.note}`}
                  className={`cf-tap flex min-h-[36px] items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors ${
                    active
                      ? 'border-[#d45d07] bg-orange-50 font-semibold text-[#9a3412]'
                      : 'border-slate-200 bg-white font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0b1220]'
                  }`}
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-full border border-slate-300"
                    style={{ backgroundColor: chem.swatch }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 truncate">{common}</span>
                </button>
              );
            })}
            {visibleChemicals.length === 0 && (
              <div className="col-span-full py-6 text-center text-xs text-slate-500">
                No chemicals match “{searchQuery}”.
              </div>
            )}
          </div>
        </div>

        {/* PANEL 02: APPARATUS TOOLS, VIEWING BENCH, PRESETS & REACTION FEED */}
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <h3 className="font-display text-sm font-bold text-[#0b1220]">
                Apparatus Tools
              </h3>
              <span className="text-xs font-semibold capitalize text-[#0051c3]">
                {settings.toolMode}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {TOOL_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = settings.toolMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    data-testid={`ink-tool-${id}`}
                    aria-pressed={active}
                    onClick={() => onChange((s) => ({ ...s, toolMode: id }))}
                    className={`cf-tap flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#d45d07] bg-orange-50 text-[#9a3412]'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 border-t border-slate-200 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0b1220]">Viewing Stage</span>
                <span className="text-xs text-slate-500">2D Optics</span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {BACKDROP_ITEMS.map((item) => {
                  const active = settings.backdrop === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-testid={`ink-backdrop-${item.id}`}
                      aria-pressed={active}
                      onClick={() => onChange((s) => ({ ...s, backdrop: item.id }))}
                      className={`cf-tap min-h-[36px] rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#0051c3] bg-blue-50 font-semibold text-[#0051c3]'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Curated Experiments + Live Chemical Reaction Feed */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <h3 className="font-display text-sm font-bold text-[#0b1220]">
                Reaction Experiments
              </h3>
              <span className="text-xs font-semibold text-[#b84e05]">1-Click Presets</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {INK_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`ink-preset-${preset.id}`}
                  onClick={() => onTriggerPreset(preset.id)}
                  title={preset.desc}
                  className="cf-tap min-h-[38px] truncate rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-800 transition-colors hover:border-[#d45d07] hover:bg-orange-50/50 hover:text-[#9a3412]"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Live Observed Reactions Log */}
            <div className="mt-3.5 border-t border-slate-200 pt-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0b1220]">Detected Reactions</span>
                <span className="font-mono text-xs font-semibold text-[#0051c3] tabular-nums">
                  {reactionLog.length} active
                </span>
              </div>
              {reactionLog.length > 0 ? (
                <div data-testid="ink-reaction-feed" className="mt-2 space-y-1.5">
                  {reactionLog.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 border-l-4 bg-slate-50 px-2.5 py-1.5 text-xs"
                      style={{ borderLeftColor: item.accent }}
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-[#0b1220]">{item.title}</div>
                        <div className="truncate font-mono text-[11px] text-slate-500">
                          {formatChemicalFormula(item.equation)}
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] font-semibold text-slate-600 tabular-nums">
                        ×{item.count}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  Mix reactive pairs (such as Baking Soda + Vinegar or Sodium + Water), or open the
                  Chemical Index for guided recipes.
                </p>
              )}
            </div>

            {/* Live Cursor Sample Probe Readout */}
            <div className="mt-3.5 border-t border-slate-200 pt-3 text-xs tabular-nums">
              <div className="flex items-center justify-between text-slate-500">
                <span className="font-semibold text-slate-700">Live Sample Probe</span>
                <span className="font-mono font-medium">
                  {probe && !probe.empty ? formatChemicalFormula(probe.formula) : 'Hover canvas'}
                </span>
              </div>
              <div data-testid="ink-probe-readout" className="mt-1 truncate font-mono text-xs text-[#0b1220]">
                {probe && !probe.empty
                  ? `${probe.name} · ${Math.round(probe.temp)}°C · pH ${probe.pH.toFixed(1)} · ${probe.density} g/cm³`
                  : 'Empty vessel — hover over any sample to inspect'}
              </div>
            </div>
          </div>
        </div>

        {/* PANEL 03: CHAMBER ENVIRONMENT & NATURAL LAWS */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div>
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <h3 className="font-display text-sm font-bold text-[#0b1220]">
                Environment &amp; Physics
              </h3>
              <span className="text-xs font-medium text-slate-500">Thermo · Fluid</span>
            </div>
            <div className="mt-4 space-y-3.5">
              <LabRange
                id="ink-gravity"
                label="Gravity Field"
                valueLabel={
                  Math.abs(settings.gravity) < 0.08
                    ? '0.00 g (Zero-G)'
                    : `${settings.gravity.toFixed(2)} g`
                }
                min={-1.0}
                max={2.2}
                step={0.1}
                value={settings.gravity}
                accent="teal"
                onChange={(v) => onChange((s) => ({ ...s, gravity: v }))}
              />
              <LabRange
                id="ink-temp"
                label="Chamber Temperature"
                valueLabel={`${Math.round(settings.ambientTemp)}°C`}
                min={-180}
                max={400}
                step={5}
                value={settings.ambientTemp}
                onChange={(v) => onChange((s) => ({ ...s, ambientTemp: v }))}
              />
              <LabRange
                id="ink-brush"
                label="Dropper Radius"
                valueLabel={`${settings.brushSize} px`}
                min={1}
                max={20}
                step={1}
                value={settings.brushSize}
                accent="light"
                onChange={(v) => onChange((s) => ({ ...s, brushSize: v }))}
              />
              <LabRange
                id="ink-diffusion"
                label="Diffusion & Fluidity"
                valueLabel={`${Math.round(settings.diffusion * 100)}%`}
                min={0.15}
                max={1.6}
                step={0.05}
                value={settings.diffusion}
                accent="teal"
                onChange={(v) => onChange((s) => ({ ...s, diffusion: v }))}
              />
              <LabRange
                id="ink-wind"
                label="Air Convection"
                valueLabel={
                  Math.abs(settings.wind) < 0.05
                    ? 'Calm'
                    : `${settings.wind > 0 ? '+' : ''}${settings.wind.toFixed(2)}`
                }
                min={-1.0}
                max={1.0}
                step={0.05}
                value={settings.wind}
                accent="light"
                onChange={(v) => onChange((s) => ({ ...s, wind: v }))}
              />
              <LabRange
                id="ink-timescale"
                label="Simulation Speed"
                valueLabel={`${settings.timeScale.toFixed(2)}×`}
                min={0.25}
                max={2.0}
                step={0.05}
                value={settings.timeScale}
                onChange={(v) => onChange((s) => ({ ...s, timeScale: v }))}
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3">
            <span className="text-xs font-semibold text-slate-700">Auto-Pour Nozzle</span>
            <button
              type="button"
              aria-pressed={settings.autoPour}
              onClick={() => onChange((s) => ({ ...s, autoPour: !s.autoPour }))}
              className={`cf-tap min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                settings.autoPour
                  ? 'border-[#0051c3] bg-blue-50 text-[#0051c3]'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {settings.autoPour ? 'Active' : 'Manual'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
