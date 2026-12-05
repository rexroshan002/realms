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
      ? 'text-[#19c4b0]'
      : accent === 'light'
        ? 'text-white/90'
        : 'text-[#e69138]';

  return (
    <div>
      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em]">
        <label htmlFor={id} className="text-white/65">
          {label}
        </label>
        <span className={`${accentClass} tabular-nums`}>{valueLabel}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="lab-slider mt-1.5"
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
      ? 'border-[#f43f5e]/60 text-[#fb7185]'
      : selectedGuide.hazardLevel === 'CORROSIVE' || selectedGuide.hazardLevel === 'FLAMMABLE'
        ? 'border-[#e69138]/60 text-[#e69138]'
        : selectedGuide.hazardLevel === 'CRYOGENIC'
          ? 'border-[#22d3ee]/60 text-[#22d3ee]'
          : 'border-[#19c4b0]/50 text-[#19c4b0]';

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
        {/* PANEL 01: 218-CHEMICAL CATALOG BROWSER (COMMON NAMES + GUIDE DRAWER) */}
        <div className="flex flex-col border border-white/15 bg-[#100d0a] p-4">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.18em] text-white/55">
            <span>01. CHEMICAL LIBRARY</span>
            <span data-testid="chemical-count-label" className="text-[#e69138] tabular-nums">
              {visibleChemicals.length} / {CHEMICAL_COUNT} SUBSTANCES
            </span>
          </div>

          {/* Search Field */}
          <div className="relative mt-3">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search common name or formula (Bleach, Vinegar, H2SO4)..."
              aria-label="Search chemical catalog"
              data-testid="chemical-search-input"
              className="w-full border border-white/15 bg-[#0a0806] py-1.5 pl-8 pr-8 font-mono text-[11px] text-[#f5f2ed] placeholder:text-white/35 focus:border-[#19c4b0] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear chemical search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-white/45 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* 12 Scientific Category Tabs */}
          <div
            className="mt-2.5 flex flex-wrap gap-1"
            role="tablist"
            aria-label="Chemical families"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
              className={`border px-2 py-1 font-mono text-[9px] tracking-[0.14em] transition-colors whitespace-nowrap ${
                activeCategory === 'all'
                  ? 'border-[#e69138] bg-[#e69138]/15 text-white'
                  : 'border-white/12 text-white/60 hover:border-white/30 hover:text-white'
              }`}
            >
              ALL ({CHEMICAL_COUNT})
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
                  className={`border px-2 py-1 font-mono text-[9px] tracking-[0.14em] transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#19c4b0] bg-[#19c4b0]/15 text-white'
                      : 'border-white/12 text-white/60 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {cat.short}
                </button>
              );
            })}
          </div>

          {/* Active Selected Chemical Strip with Common Name + Info Drawer Toggle + Wiki Link */}
          <div className="mt-3 border-y border-white/10 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 border border-white/30"
                  style={{ backgroundColor: selectedChem.swatch }}
                  aria-hidden="true"
                />
                <span className="truncate font-mono text-xs font-medium text-[#f5f2ed]">
                  {selectedGuide.commonName}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  data-testid="open-chem-guide-btn"
                  onClick={() => setGuideOpen((v) => !v)}
                  className={`inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] transition-colors ${
                    guideOpen
                      ? 'border-[#19c4b0] bg-[#19c4b0]/18 text-white'
                      : 'border-white/20 text-white/80 hover:border-[#19c4b0] hover:text-white'
                  }`}
                >
                  <BookOpen className="h-3 w-3" />
                  <span>{guideOpen ? 'CLOSE GUIDE' : 'WHAT IS THIS?'}</span>
                </button>
                <a
                  href={selectedGuide.wikiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="chem-wiki-link"
                  title={`Open Wikipedia article for ${selectedGuide.commonName}`}
                  className="inline-flex items-center gap-1 border border-white/15 px-1.5 py-0.5 font-mono text-[9px] tracking-[0.12em] text-[#19c4b0] transition-colors hover:border-[#19c4b0] hover:bg-[#19c4b0]/12"
                >
                  <span>WIKI</span>
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </div>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] text-white/55 tabular-nums">
              <span className="text-white/75">{selectedGuide.scientificName}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#19c4b0]">{selectedChem.formula}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedChem.density} g/cm³</span>
              <span aria-hidden="true">·</span>
              <span>pH {selectedChem.pH.toFixed(1)}</span>
            </div>

            {/* Inline Slide-Down Chemical Encyclopedia & 1-Click Reaction Guide */}
            {guideOpen && (
              <div
                data-testid="chemical-guide-drawer"
                className="mt-2.5 border border-[#19c4b0]/35 bg-[#0a0806] p-3"
              >
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
                  <span className="font-mono text-[10px] tracking-[0.16em] text-[#19c4b0]">
                    CHEMICAL ENCYCLOPEDIA &amp; REACTIONS
                  </span>
                  <span className={`border px-1.5 py-0.5 font-mono text-[9px] tracking-[0.14em] ${hazardTone}`}>
                    {selectedGuide.hazardLevel}
                  </span>
                </div>
                <p className="mt-2 font-sans text-[11px] leading-relaxed text-white/80">
                  {selectedGuide.behaviorSummary}
                </p>
                <p className="mt-1.5 font-sans text-[11px] leading-relaxed text-white/60">
                  <strong className="font-mono text-[10px] tracking-[0.1em] text-white/80">
                    REAL-WORLD USES:{' '}
                  </strong>
                  {selectedGuide.everydayUses}
                </p>

                {selectedGuide.reactivePartners.length > 0 && (
                  <div className="mt-2.5 border-t border-white/10 pt-2">
                    <div className="font-mono text-[9px] tracking-[0.16em] text-[#e69138]">
                      TRY MIXING IN BEAKER (1-CLICK LIVE REACTION):
                    </div>
                    <div className="mt-1.5 space-y-1.5">
                      {selectedGuide.reactivePartners.map((partner) => (
                        <div
                          key={partner.partnerId}
                          className="flex items-center justify-between gap-2 border border-white/10 bg-white/[0.02] px-2 py-1.5"
                        >
                          <div className="min-w-0">
                            <div className="truncate font-mono text-[10px] text-white/90">
                              + {partner.partnerCommonName} — {partner.title}
                            </div>
                            <div className="truncate font-mono text-[9px] text-white/50">
                              {partner.equation}
                            </div>
                          </div>
                          <button
                            type="button"
                            data-testid={`mix-partner-${partner.partnerId}`}
                            onClick={() => onTriggerReactionPair(selectedChem.id, partner.partnerId)}
                            className="inline-flex shrink-0 items-center gap-1 border border-[#e69138]/70 bg-[#e69138]/15 px-2 py-1 font-mono text-[9px] tracking-[0.12em] text-white transition-colors hover:bg-[#e69138]/30"
                          >
                            <FlaskConical className="h-3 w-3" />
                            <span>MIX</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Scrollable High-Density Chemical Selection Matrix (Common Names First!) */}
          <div
            className={`mt-2.5 grid gap-1 overflow-y-auto pr-1 ${
              isFullscreen
                ? 'max-h-[240px] grid-cols-2 sm:grid-cols-3 xl:grid-cols-4'
                : 'max-h-[218px] grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3'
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
                  title={`${common} (${chem.name} · ${chem.formula}) — ${chem.note}`}
                  className={`flex items-center gap-1.5 border px-2 py-1.5 text-left font-mono text-[10px] transition-colors ${
                    active
                      ? 'border-[#e69138] bg-white/[0.11] text-white'
                      : 'border-white/10 text-white/75 hover:border-white/30 hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 border border-white/25"
                    style={{ backgroundColor: chem.swatch }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 truncate">{common}</span>
                </button>
              );
            })}
            {visibleChemicals.length === 0 && (
              <div className="col-span-full py-6 text-center font-mono text-[11px] text-white/45">
                No chemicals match “{searchQuery}”.
              </div>
            )}
          </div>
        </div>

        {/* PANEL 02: APPARATUS TOOLS, OPTICAL BENCH LIGHTING, EXPERIMENTS & LIVE REACTION FEED */}
        <div className="flex flex-col gap-4">
          <div className="border border-white/15 bg-[#100d0a] p-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.18em] text-white/55">
              <span>02. APPARATUS TOOLS</span>
              <span className="text-[#19c4b0]">{settings.toolMode.toUpperCase()}</span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              {TOOL_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = settings.toolMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    data-testid={`ink-tool-${id}`}
                    aria-pressed={active}
                    onClick={() => onChange((s) => ({ ...s, toolMode: id }))}
                    className={`flex items-center justify-center gap-1.5 border px-2 py-2 font-mono text-[10px] tracking-[0.1em] transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#e69138] bg-[#e69138]/16 text-white'
                        : 'border-white/12 text-white/70 hover:border-white/35 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 border-t border-white/10 pt-3">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-white/55">
                <span>OPTICAL VIEWING BENCH</span>
                <span className="text-white/40">2D OPTICS</span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {BACKDROP_ITEMS.map((item) => {
                  const active = settings.backdrop === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-testid={`ink-backdrop-${item.id}`}
                      aria-pressed={active}
                      onClick={() => onChange((s) => ({ ...s, backdrop: item.id }))}
                      className={`border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.1em] transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#19c4b0] bg-[#19c4b0]/14 text-white'
                          : 'border-white/12 text-white/65 hover:border-white/30 hover:text-white'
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
          <div className="border border-white/15 bg-[#100d0a] p-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.18em] text-white/55">
              <span>03. REACTION LAB &amp; PRESETS</span>
              <span className="text-[#e69138]">LIVE FEED</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              {INK_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`ink-preset-${preset.id}`}
                  onClick={() => onTriggerPreset(preset.id)}
                  title={preset.desc}
                  className="border border-white/14 bg-white/[0.02] px-2.5 py-2 text-left font-mono text-[10px] tracking-[0.1em] text-white/80 transition-colors hover:border-[#e69138]/75 hover:bg-[#e69138]/12 hover:text-white whitespace-nowrap truncate"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Live Observed Reactions Log */}
            <div className="mt-3 border-t border-white/10 pt-2.5">
              <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.16em] text-white/50">
                <span>DETECTED REACTIONS</span>
                <span className="text-[#19c4b0] tabular-nums">{reactionLog.length} ACTIVE</span>
              </div>
              {reactionLog.length > 0 ? (
                <div data-testid="ink-reaction-feed" className="mt-1.5 space-y-1">
                  {reactionLog.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 border-l-2 bg-white/[0.02] px-2 py-1 font-mono text-[10px]"
                      style={{ borderLeftColor: item.accent }}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-white/90">{item.title}</div>
                        <div className="truncate text-[9px] text-white/50">{item.equation}</div>
                      </div>
                      <span className="shrink-0 text-[9px] text-white/55 tabular-nums">
                        ×{item.count}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-1.5 font-mono text-[10px] text-white/45">
                  Mix reactive pairs (e.g. Baking Soda + Vinegar, Sodium + Water, Ink + Bleach) or click WHAT IS THIS? for 1-click recipes.
                </p>
              )}
            </div>

            {/* Live Cursor Sample Probe Readout */}
            <div className="mt-3 border-t border-white/10 pt-2.5 font-mono text-[10px] text-white/60 tabular-nums">
              <div className="flex items-center justify-between text-white/45">
                <span>LIVE CELL PROBE</span>
                <span>{probe && !probe.empty ? probe.formula : 'HOVER CANVAS'}</span>
              </div>
              <div data-testid="ink-probe-readout" className="mt-1 truncate text-white/85">
                {probe && !probe.empty
                  ? `${probe.name} · ${Math.round(probe.temp)}°C · pH ${probe.pH.toFixed(1)} · ${probe.density} g/cm³`
                  : 'Empty cuvette · Hover over any sample to inspect'}
              </div>
            </div>
          </div>
        </div>

        {/* PANEL 03: CHAMBER ENVIRONMENT & NATURAL LAWS */}
        <div className="flex flex-col justify-between border border-white/15 bg-[#100d0a] p-4">
          <div>
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.18em] text-white/55">
              <span>04. NATURAL LAWS &amp; ENVIRONMENT</span>
              <span className="text-[#19c4b0]">THERMO · FLUID</span>
            </div>
            <div className="mt-3.5 space-y-3">
              <LabRange
                id="ink-gravity"
                label="GRAVITY FIELD"
                valueLabel={
                  Math.abs(settings.gravity) < 0.08
                    ? '0.00G ZERO-G'
                    : `${settings.gravity.toFixed(2)}G`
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
                label="CHAMBER AMBIENT TEMP"
                valueLabel={`${Math.round(settings.ambientTemp)}°C`}
                min={-180}
                max={400}
                step={5}
                value={settings.ambientTemp}
                onChange={(v) => onChange((s) => ({ ...s, ambientTemp: v }))}
              />
              <LabRange
                id="ink-brush"
                label="NOZZLE / TOOL RADIUS"
                valueLabel={`${settings.brushSize}PX`}
                min={1}
                max={20}
                step={1}
                value={settings.brushSize}
                accent="light"
                onChange={(v) => onChange((s) => ({ ...s, brushSize: v }))}
              />
              <LabRange
                id="ink-diffusion"
                label="DIFFUSION & FLUIDITY"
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
                label="AIR CONVECTION / WIND"
                valueLabel={
                  Math.abs(settings.wind) < 0.05
                    ? 'CALM'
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
                label="SIMULATION RATE"
                valueLabel={`${settings.timeScale.toFixed(2)}X`}
                min={0.25}
                max={2.0}
                step={0.05}
                value={settings.timeScale}
                onChange={(v) => onChange((s) => ({ ...s, timeScale: v }))}
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
            <span className="font-mono text-[10px] tracking-[0.16em] text-white/70">
              AUTO PIPETTE NOZZLE
            </span>
            <button
              type="button"
              aria-pressed={settings.autoPour}
              onClick={() => onChange((s) => ({ ...s, autoPour: !s.autoPour }))}
              className={`border px-3 py-1 font-mono text-[10px] tracking-[0.16em] transition-colors whitespace-nowrap ${
                settings.autoPour
                  ? 'border-[#19c4b0] bg-[#19c4b0]/15 text-[#19c4b0]'
                  : 'border-white/20 text-white/60 hover:border-white/40 hover:text-white'
              }`}
            >
              {settings.autoPour ? 'ACTIVE' : 'MANUAL'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
