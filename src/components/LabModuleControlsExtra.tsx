import React from 'react';
import { RefreshCw, Upload } from 'lucide-react';
import {
  BOIDS_SPECIES,
  type BoidsCursorMode,
  type BoidsSettings,
  type BoidsSpeciesId,
} from '../lab/modules/boidsLab';
import {
  AURORA_SPECIES,
  type AuroraSettings,
  type AuroraSpeciesId,
} from '../lab/modules/auroraLab';
import {
  LOW_POLY_BIOMES,
  LOW_POLY_FINISHES,
  LOW_POLY_WORLDS,
  type LowPolyBiomeId,
  type LowPolyFinishId,
  type LowPolySettings,
  type LowPolyWorldId,
} from '../lab/modules/lowPolyLab';
import {
  VORONOI_MOTIONS,
  VORONOI_PALETTES,
  VORONOI_PRESETS,
  VORONOI_STYLES,
  type VoronoiMotionId,
  type VoronoiPaletteId,
  type VoronoiPresetId,
  type VoronoiSettings,
  type VoronoiStyleId,
} from '../lab/modules/voronoiLab';

interface MiniSliderProps {
  id: string;
  label: string;
  valueLabel: string;
  min: number;
  max: number;
  step: number;
  value: number;
  accent?: 'amber' | 'teal' | 'light';
  onChange: (val: number) => void;
}

const MiniSlider: React.FC<MiniSliderProps> = ({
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

const cardClass =
  'rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]';
const activeOrange = 'border-[#d45d07] bg-orange-50 font-semibold text-[#9a3412]';
const activeBlue = 'border-[#0051c3] bg-blue-50 font-semibold text-[#0051c3]';
const idleBtn =
  'border-slate-200 bg-white font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0b1220]';

/* ==========================================================================
   MODULE 06 — ARTICULATED BOIDS ECOSYSTEM CONTROLS
   ========================================================================== */
export const BoidsLabControls: React.FC<{
  settings: BoidsSettings;
  onChange: React.Dispatch<React.SetStateAction<BoidsSettings>>;
}> = ({ settings, onChange }) => {
  const activeSpecies = BOIDS_SPECIES.find((s) => s.id === settings.species) ?? BOIDS_SPECIES[0];

  return (
    <>
      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">Creature Species</h3>
          <span className="text-xs font-medium text-[#0051c3]">{activeSpecies.habitat}</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {BOIDS_SPECIES.map((sp) => {
            const active = settings.species === sp.id;
            return (
              <button
                key={sp.id}
                type="button"
                data-testid={`boids-species-${sp.id}`}
                aria-pressed={active}
                onClick={() => onChange((s) => ({ ...s, species: sp.id as BoidsSpeciesId }))}
                className={`cf-tap min-h-[38px] rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                  active ? activeBlue : idleBtn
                }`}
              >
                {sp.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{activeSpecies.desc}</p>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">Interaction Mode</h3>
          <span className="text-xs font-medium text-slate-500">Ecology</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {(
            [
              ['feed', 'Feed Pellets'],
              ['predator', 'Predator Scatter'],
              ['vortex', 'Vortex Current'],
              ['observe', 'Observe Wild'],
            ] as const
          ).map(([modeId, label]) => {
            const active = settings.cursorMode === modeId;
            return (
              <button
                key={modeId}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChange((s) => ({ ...s, cursorMode: modeId as BoidsCursorMode }))
                }
                className={`cf-tap min-h-[38px] rounded-lg border px-2.5 py-2 text-xs ${
                  active ? activeOrange : idleBtn
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">Flocking Dynamics</h3>
          <span className="text-xs font-medium text-slate-500">Kinematics</span>
        </div>
        <div className="mt-4 space-y-3.5">
          <MiniSlider
            id="boids-count"
            label="School Population"
            valueLabel={`${settings.count}`}
            min={20}
            max={110}
            step={2}
            value={settings.count}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, count: v }))}
          />
          <MiniSlider
            id="boids-cohesion"
            label="Cohesion"
            valueLabel={settings.cohesion.toFixed(2)}
            min={0.1}
            max={2.0}
            step={0.05}
            value={settings.cohesion}
            onChange={(v) => onChange((s) => ({ ...s, cohesion: v }))}
          />
          <MiniSlider
            id="boids-alignment"
            label="Alignment"
            valueLabel={settings.alignment.toFixed(2)}
            min={0.1}
            max={2.0}
            step={0.05}
            value={settings.alignment}
            accent="light"
            onChange={(v) => onChange((s) => ({ ...s, alignment: v }))}
          />
          <MiniSlider
            id="boids-separation"
            label="Separation"
            valueLabel={settings.separation.toFixed(2)}
            min={0.4}
            max={2.4}
            step={0.05}
            value={settings.separation}
            onChange={(v) => onChange((s) => ({ ...s, separation: v }))}
          />
          <MiniSlider
            id="boids-speed"
            label="Swim Speed"
            valueLabel={`${settings.speed.toFixed(2)}×`}
            min={0.4}
            max={2.0}
            step={0.05}
            value={settings.speed}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, speed: v }))}
          />
        </div>
        <div className="mt-4 border-t border-slate-200 pt-3">
          <button
            type="button"
            aria-pressed={settings.showCaustics}
            onClick={() => onChange((s) => ({ ...s, showCaustics: !s.showCaustics }))}
            className={`cf-tap min-h-[38px] w-full rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              settings.showCaustics ? activeBlue : idleBtn
            }`}
          >
            Sunlight Water Caustics: {settings.showCaustics ? 'On' : 'Off'}
          </button>
        </div>
      </div>
    </>
  );
};

/* ==========================================================================
   MODULE 07 — REALISTIC NIGHT SKY AURORA SPECIES EXPLORER CONTROLS
   ========================================================================== */
export const AuroraLabControls: React.FC<{
  settings: AuroraSettings;
  onChange: React.Dispatch<React.SetStateAction<AuroraSettings>>;
}> = ({ settings, onChange }) => {
  const activeSpecies = AURORA_SPECIES.find((s) => s.id === settings.species) ?? AURORA_SPECIES[0];

  return (
    <>
      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">Aurora Species</h3>
          <span className="font-mono text-xs font-semibold text-[#0051c3]">
            {activeSpecies.altitude}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {AURORA_SPECIES.map((sp) => {
            const active = settings.species === sp.id;
            return (
              <button
                key={sp.id}
                type="button"
                data-testid={`aurora-species-${sp.id}`}
                aria-pressed={active}
                onClick={() => onChange((s) => ({ ...s, species: sp.id as AuroraSpeciesId }))}
                className={`cf-tap min-h-[38px] rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                  active ? activeBlue : idleBtn
                }`}
              >
                {sp.label}
              </button>
            );
          })}
        </div>
        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="font-mono text-xs font-semibold text-[#b84e05]">
            {activeSpecies.emission}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">{activeSpecies.desc}</p>
        </div>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">Geomagnetic Weather</h3>
          <span className="font-mono text-xs font-semibold text-[#b84e05]">
            Kp {settings.kpIndex.toFixed(1)}
          </span>
        </div>
        <div className="mt-4 space-y-3.5">
          <MiniSlider
            id="aurora-kp"
            label="Kp Geomagnetic Index"
            valueLabel={`Kp ${settings.kpIndex.toFixed(1)}`}
            min={1.0}
            max={9.0}
            step={0.5}
            value={settings.kpIndex}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, kpIndex: v }))}
          />
          <MiniSlider
            id="aurora-wind"
            label="Solar Wind Speed"
            valueLabel={`${Math.round(settings.solarWind)} km/s`}
            min={300}
            max={950}
            step={10}
            value={settings.solarWind}
            onChange={(v) => onChange((s) => ({ ...s, solarWind: v }))}
          />
          <MiniSlider
            id="aurora-red"
            label="Oxygen 630 nm Crimson"
            valueLabel={`${Math.round(settings.oxygenRedMix * 100)}%`}
            min={0}
            max={1}
            step={0.05}
            value={settings.oxygenRedMix}
            onChange={(v) => onChange((s) => ({ ...s, oxygenRedMix: v }))}
          />
          <MiniSlider
            id="aurora-violet"
            label="Nitrogen 428 nm Lower Fringe"
            valueLabel={`${Math.round(settings.nitrogenVioletMix * 100)}%`}
            min={0}
            max={1}
            step={0.05}
            value={settings.nitrogenVioletMix}
            accent="light"
            onChange={(v) => onChange((s) => ({ ...s, nitrogenVioletMix: v }))}
          />
        </div>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">Observatory Optics</h3>
          <span className="text-xs font-medium text-slate-500">Night Sky</span>
        </div>
        <div className="mt-4 space-y-3.5">
          <MiniSlider
            id="aurora-stars"
            label="Starfield Exposure"
            valueLabel={`${settings.starExposure.toFixed(2)} EV`}
            min={0.3}
            max={1.6}
            step={0.05}
            value={settings.starExposure}
            accent="light"
            onChange={(v) => onChange((s) => ({ ...s, starExposure: v }))}
          />
          <button
            type="button"
            aria-pressed={settings.showLakeReflection}
            onClick={() => onChange((s) => ({ ...s, showLakeReflection: !s.showLakeReflection }))}
            className={`cf-tap min-h-[38px] w-full rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              settings.showLakeReflection ? activeBlue : idleBtn
            }`}
          >
            Fjord Lake Reflection: {settings.showLakeReflection ? 'On' : 'Off'}
          </button>
        </div>
      </div>
    </>
  );
};

/* ==========================================================================
   MODULE 08 — 3D LOW POLY SEISMIC FRACTURE WORLD CONTROLS
   ========================================================================== */
export const LowPolyLabControls: React.FC<{
  settings: LowPolySettings;
  onChange: React.Dispatch<React.SetStateAction<LowPolySettings>>;
}> = ({ settings, onChange }) => {
  const activeWorld = LOW_POLY_WORLDS.find((w) => w.id === settings.world) ?? LOW_POLY_WORLDS[0];

  return (
    <>
      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">3D Low-Poly World</h3>
          <span className="text-xs font-medium text-slate-500">Three.js WebGL</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {LOW_POLY_WORLDS.map((w) => {
            const active = settings.world === w.id;
            return (
              <button
                key={w.id}
                type="button"
                data-testid={`lowpoly-world-${w.id}`}
                aria-pressed={active}
                onClick={() => onChange((s) => ({ ...s, world: w.id as LowPolyWorldId }))}
                className={`cf-tap min-h-[38px] rounded-lg border px-2.5 py-2 text-left text-xs ${
                  active ? activeOrange : idleBtn
                }`}
              >
                {w.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{activeWorld.desc}</p>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">Biome &amp; Finish</h3>
          <span className="text-xs font-medium text-slate-500">Shading</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {LOW_POLY_BIOMES.map((b) => {
            const active = settings.biome === b.id;
            return (
              <button
                key={b.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange((s) => ({ ...s, biome: b.id as LowPolyBiomeId }))}
                className={`cf-tap min-h-[36px] rounded-lg border px-2.5 py-1.5 text-xs ${
                  active ? activeBlue : idleBtn
                }`}
              >
                {b.label}
              </button>
            );
          })}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
          {LOW_POLY_FINISHES.map((f) => {
            const active = settings.finish === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange((s) => ({ ...s, finish: f.id as LowPolyFinishId }))}
                className={`cf-tap min-h-[36px] rounded-lg border px-2 py-1.5 text-xs ${
                  active ? activeOrange : idleBtn
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">
            Terrain &amp; Fracture
          </h3>
          <span className="text-xs font-medium text-slate-500">Mesh</span>
        </div>
        <div className="mt-4 space-y-3.5">
          <MiniSlider
            id="lowpoly-subdiv"
            label="Subdivision Detail"
            valueLabel={`Level ${settings.subdivision}`}
            min={1}
            max={4}
            step={1}
            value={settings.subdivision}
            onChange={(v) => onChange((s) => ({ ...s, subdivision: v }))}
          />
          <MiniSlider
            id="lowpoly-relief"
            label="Mountain Relief"
            valueLabel={`${settings.relief.toFixed(2)}×`}
            min={0.15}
            max={1.6}
            step={0.05}
            value={settings.relief}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, relief: v }))}
          />
          <MiniSlider
            id="lowpoly-sea"
            label="Sea / Magma Level"
            valueLabel={settings.seaLevel.toFixed(2)}
            min={-0.25}
            max={0.35}
            step={0.02}
            value={settings.seaLevel}
            accent="light"
            onChange={(v) => onChange((s) => ({ ...s, seaLevel: v }))}
          />
          <MiniSlider
            id="lowpoly-shatter"
            label="Seismic Blast Force"
            valueLabel={`${settings.shatterForce.toFixed(2)}×`}
            min={0.25}
            max={2.0}
            step={0.05}
            value={settings.shatterForce}
            onChange={(v) => onChange((s) => ({ ...s, shatterForce: v }))}
          />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
          <button
            type="button"
            aria-pressed={settings.wireframeOverlay}
            onClick={() => onChange((s) => ({ ...s, wireframeOverlay: !s.wireframeOverlay }))}
            className={`cf-tap min-h-[38px] rounded-lg border px-2 py-1.5 text-xs font-semibold ${
              settings.wireframeOverlay ? activeOrange : idleBtn
            }`}
          >
            Wire Overlay
          </button>
          <button
            type="button"
            aria-pressed={settings.autoOrbit}
            onClick={() => onChange((s) => ({ ...s, autoOrbit: !s.autoOrbit }))}
            className={`cf-tap min-h-[38px] rounded-lg border px-2 py-1.5 text-xs font-semibold ${
              settings.autoOrbit ? activeBlue : idleBtn
            }`}
          >
            Auto Orbit
          </button>
        </div>
      </div>
    </>
  );
};

/* ==========================================================================
   MODULE 10 — GRASSHOPPER IMAGE-TO-VORONOI MOVING ART CONTROLS
   ========================================================================== */
export const VoronoiLabControls: React.FC<{
  settings: VoronoiSettings;
  onChange: React.Dispatch<React.SetStateAction<VoronoiSettings>>;
  uploadName: string;
  onUploadClick: () => void;
  onRelaxClick: () => void;
}> = ({ settings, onChange, uploadName, onUploadClick, onRelaxClick }) => {
  return (
    <>
      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">Image Sampler</h3>
          <span className="text-xs font-medium text-slate-500">Parametric 2D</span>
        </div>

        <button
          type="button"
          data-testid="voronoi-upload-btn"
          onClick={onUploadClick}
          className="cf-tap mt-3 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#d45d07] bg-orange-50/70 px-3 py-2 text-xs font-semibold text-[#9a3412] transition-colors hover:bg-orange-50"
        >
          <Upload className="h-4 w-4 text-[#d45d07]" />
          <span className="truncate">
            {uploadName ? `Image: ${uploadName}` : 'Upload Image to Voronoi'}
          </span>
        </button>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {VORONOI_PRESETS.map((p) => {
            const active = !uploadName && settings.preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                data-testid={`voronoi-preset-${p.id}`}
                aria-pressed={active}
                onClick={() => onChange((s) => ({ ...s, preset: p.id as VoronoiPresetId }))}
                className={`cf-tap min-h-[38px] rounded-lg border px-2.5 py-1.5 text-left text-xs ${
                  active ? activeBlue : idleBtn
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">
            Cell Style &amp; Motion
          </h3>
          <span className="text-xs font-medium text-slate-500">Tessellation</span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {VORONOI_STYLES.map((st) => {
            const active = settings.style === st.id;
            return (
              <button
                key={st.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange((s) => ({ ...s, style: st.id as VoronoiStyleId }))}
                className={`cf-tap min-h-[36px] rounded-lg border px-2.5 py-1.5 text-xs ${
                  active ? activeOrange : idleBtn
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
          {VORONOI_MOTIONS.map((m) => {
            const active = settings.motion === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange((s) => ({ ...s, motion: m.id as VoronoiMotionId }))}
                className={`cf-tap min-h-[36px] rounded-lg border px-2.5 py-1.5 text-xs ${
                  active ? activeBlue : idleBtn
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-3 gap-1.5 border-t border-slate-200 pt-3">
          {VORONOI_PALETTES.map((pal) => {
            const active = settings.palette === pal.id;
            return (
              <button
                key={pal.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange((s) => ({ ...s, palette: pal.id as VoronoiPaletteId }))}
                className={`cf-tap min-h-[34px] truncate rounded-lg border px-2 py-1 text-[11px] ${
                  active ? activeOrange : idleBtn
                }`}
              >
                {pal.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">
            Aperture &amp; Fillet Solver
          </h3>
          <span className="font-mono text-xs font-semibold text-[#b84e05]">
            {settings.cellCount} cells
          </span>
        </div>
        <div className="mt-4 space-y-3.5">
          <MiniSlider
            id="voronoi-cells"
            label="Cell Density"
            valueLabel={`${settings.cellCount}`}
            min={70}
            max={400}
            step={10}
            value={settings.cellCount}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, cellCount: v }))}
          />
          <MiniSlider
            id="voronoi-fillet"
            label="Corner Fillet Radius"
            valueLabel={`${Math.round(settings.filletRadius * 100)}%`}
            min={0}
            max={0.46}
            step={0.02}
            value={settings.filletRadius}
            onChange={(v) => onChange((s) => ({ ...s, filletRadius: v }))}
          />
          <MiniSlider
            id="voronoi-contrast"
            label="Luminance Contrast"
            valueLabel={`${Math.round(settings.apertureContrast * 100)}%`}
            min={0.15}
            max={1.0}
            step={0.05}
            value={settings.apertureContrast}
            accent="light"
            onChange={(v) => onChange((s) => ({ ...s, apertureContrast: v }))}
          />
          <MiniSlider
            id="voronoi-gap"
            label="Cell Rib Gap"
            valueLabel={`${Math.round(settings.gapWidth * 100)}%`}
            min={0.02}
            max={0.26}
            step={0.01}
            value={settings.gapWidth}
            onChange={(v) => onChange((s) => ({ ...s, gapWidth: v }))}
          />
          <MiniSlider
            id="voronoi-speed"
            label="Motion Tempo"
            valueLabel={`${settings.motionSpeed.toFixed(2)}×`}
            min={0}
            max={2.0}
            step={0.05}
            value={settings.motionSpeed}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, motionSpeed: v }))}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
          <button
            type="button"
            onClick={onRelaxClick}
            className="cf-btn-secondary inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#0051c3]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Lloyd Relax</span>
          </button>
          <button
            type="button"
            aria-pressed={settings.invertLuminance}
            onClick={() => onChange((s) => ({ ...s, invertLuminance: !s.invertLuminance }))}
            className={`cf-tap min-h-[38px] rounded-lg border px-2 py-1.5 text-xs font-semibold ${
              settings.invertLuminance ? activeOrange : idleBtn
            }`}
          >
            Invert Tone
          </button>
          <button
            type="button"
            aria-pressed={settings.showNodes}
            onClick={() => onChange((s) => ({ ...s, showNodes: !s.showNodes }))}
            className={`cf-tap min-h-[38px] rounded-lg border px-2 py-1.5 text-xs font-semibold ${
              settings.showNodes ? activeBlue : idleBtn
            }`}
          >
            Seed Nodes
          </button>
          <button
            type="button"
            aria-pressed={settings.showSourceUnderlay}
            onClick={() => onChange((s) => ({ ...s, showSourceUnderlay: !s.showSourceUnderlay }))}
            className={`cf-tap min-h-[38px] rounded-lg border px-2 py-1.5 text-xs font-semibold ${
              settings.showSourceUnderlay ? activeOrange : idleBtn
            }`}
          >
            Image Underlay
          </button>
        </div>
      </div>
    </>
  );
};
