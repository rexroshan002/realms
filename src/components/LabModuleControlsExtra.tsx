import React from 'react';
import { Sparkles, Upload } from 'lucide-react';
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
      <div className="border border-white/15 bg-[#100d0a] p-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
          <span>01 / CREATURE SPECIES</span>
          <span className="text-[#19c4b0]">{activeSpecies.habitat.toUpperCase()}</span>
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
                className={`border px-2.5 py-2 text-left font-mono text-[10px] tracking-[0.12em] transition-colors ${
                  active
                    ? 'border-[#19c4b0] bg-[#19c4b0]/14 text-white'
                    : 'border-white/12 text-white/65 hover:border-white/30 hover:text-white'
                }`}
              >
                {sp.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 font-sans text-xs leading-[1.55] text-white/60">{activeSpecies.desc}</p>
      </div>

      <div className="border border-white/15 bg-[#100d0a] p-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
          <span>02 / INTERACTION MODE</span>
          <span className="text-[#e69138]">ECOLOGY</span>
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
                className={`border px-2.5 py-2 font-mono text-[10px] tracking-[0.12em] ${
                  active
                    ? 'border-[#e69138] bg-[#e69138]/14 text-white'
                    : 'border-white/12 text-white/65 hover:border-white/30'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border border-white/15 bg-[#100d0a] p-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
          <span>03 / FLOCKING DYNAMICS</span>
          <span className="text-[#19c4b0]">KINEMATICS</span>
        </div>
        <div className="mt-4 space-y-3.5">
          <MiniSlider
            id="boids-count"
            label="SCHOOL POPULATION"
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
            label="COHESION"
            valueLabel={settings.cohesion.toFixed(2)}
            min={0.1}
            max={2.0}
            step={0.05}
            value={settings.cohesion}
            onChange={(v) => onChange((s) => ({ ...s, cohesion: v }))}
          />
          <MiniSlider
            id="boids-alignment"
            label="ALIGNMENT"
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
            label="SEPARATION"
            valueLabel={settings.separation.toFixed(2)}
            min={0.4}
            max={2.4}
            step={0.05}
            value={settings.separation}
            onChange={(v) => onChange((s) => ({ ...s, separation: v }))}
          />
          <MiniSlider
            id="boids-speed"
            label="SWIM SPEED"
            valueLabel={`${settings.speed.toFixed(2)}X`}
            min={0.4}
            max={2.0}
            step={0.05}
            value={settings.speed}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, speed: v }))}
          />
        </div>
        <div className="mt-4 border-t border-white/10 pt-3">
          <button
            type="button"
            aria-pressed={settings.showCaustics}
            onClick={() => onChange((s) => ({ ...s, showCaustics: !s.showCaustics }))}
            className={`w-full border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.14em] ${
              settings.showCaustics
                ? 'border-[#19c4b0] bg-[#19c4b0]/15 text-[#19c4b0]'
                : 'border-white/15 text-white/60'
            }`}
          >
            SUNLIGHT WATER CAUSTICS: {settings.showCaustics ? 'ON' : 'OFF'}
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
      <div className="border border-white/15 bg-[#100d0a] p-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
          <span>01 / AURORA SPECIES</span>
          <span className="text-[#19c4b0]">{activeSpecies.altitude}</span>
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
                className={`border px-2.5 py-2 text-left font-mono text-[10px] tracking-[0.1em] transition-colors ${
                  active
                    ? 'border-[#19c4b0] bg-[#19c4b0]/14 text-white'
                    : 'border-white/12 text-white/65 hover:border-white/30 hover:text-white'
                }`}
              >
                {sp.label}
              </button>
            );
          })}
        </div>
        <div className="mt-3 border-t border-white/10 pt-2.5">
          <p className="font-mono text-[10px] tracking-[0.14em] text-[#e69138]">
            {activeSpecies.emission}
          </p>
          <p className="mt-1 font-sans text-xs leading-[1.55] text-white/65">{activeSpecies.desc}</p>
        </div>
      </div>

      <div className="border border-white/15 bg-[#100d0a] p-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
          <span>02 / GEOMAGNETIC SPACE WEATHER</span>
          <span className="text-[#e69138]">KP {settings.kpIndex.toFixed(1)}</span>
        </div>
        <div className="mt-4 space-y-3.5">
          <MiniSlider
            id="aurora-kp"
            label="KP GEOMAGNETIC INDEX"
            valueLabel={`KP ${settings.kpIndex.toFixed(1)}`}
            min={1.0}
            max={9.0}
            step={0.5}
            value={settings.kpIndex}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, kpIndex: v }))}
          />
          <MiniSlider
            id="aurora-wind"
            label="SOLAR WIND VELOCITY"
            valueLabel={`${Math.round(settings.solarWind)} KM/S`}
            min={300}
            max={950}
            step={10}
            value={settings.solarWind}
            onChange={(v) => onChange((s) => ({ ...s, solarWind: v }))}
          />
          <MiniSlider
            id="aurora-red"
            label="OXYGEN 630NM CRIMSON ALTITUDE"
            valueLabel={`${Math.round(settings.oxygenRedMix * 100)}%`}
            min={0}
            max={1}
            step={0.05}
            value={settings.oxygenRedMix}
            onChange={(v) => onChange((s) => ({ ...s, oxygenRedMix: v }))}
          />
          <MiniSlider
            id="aurora-violet"
            label="NITROGEN 428NM LOWER FRINGE"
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

      <div className="border border-white/15 bg-[#100d0a] p-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
          <span>03 / ARCTIC OBSERVATORY OPTICS</span>
          <span className="text-[#19c4b0]">NIGHT SKY</span>
        </div>
        <div className="mt-4 space-y-3.5">
          <MiniSlider
            id="aurora-stars"
            label="STARFIELD EXPOSURE"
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
            className={`w-full border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.14em] ${
              settings.showLakeReflection
                ? 'border-[#19c4b0] bg-[#19c4b0]/15 text-[#19c4b0]'
                : 'border-white/15 text-white/60'
            }`}
          >
            FJORD LAKE REFLECTION: {settings.showLakeReflection ? 'ON' : 'OFF'}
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
      <div className="border border-white/15 bg-[#100d0a] p-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
          <span>01 / 3D LOW-POLY WORLD</span>
          <span className="text-[#19c4b0]">THREE.JS WEBGL</span>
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
                className={`border px-2.5 py-2 text-left font-mono text-[10px] tracking-[0.11em] ${
                  active
                    ? 'border-[#e69138] bg-[#e69138]/15 text-white'
                    : 'border-white/12 text-white/65 hover:border-white/30 hover:text-white'
                }`}
              >
                {w.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 font-sans text-xs leading-[1.55] text-white/60">{activeWorld.desc}</p>
      </div>

      <div className="border border-white/15 bg-[#100d0a] p-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
          <span>02 / BIOME &amp; MATERIAL FINISH</span>
          <span className="text-[#e69138]">SHADING</span>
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
                className={`border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.12em] ${
                  active
                    ? 'border-[#19c4b0] bg-[#19c4b0]/14 text-white'
                    : 'border-white/12 text-white/65 hover:border-white/30'
                }`}
              >
                {b.label}
              </button>
            );
          })}
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-white/10 pt-2.5">
          {LOW_POLY_FINISHES.map((f) => {
            const active = settings.finish === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange((s) => ({ ...s, finish: f.id as LowPolyFinishId }))}
                className={`border px-2 py-1.5 font-mono text-[10px] tracking-[0.1em] ${
                  active
                    ? 'border-[#e69138] bg-white/[0.08] text-white'
                    : 'border-white/12 text-white/60 hover:border-white/30'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border border-white/15 bg-[#100d0a] p-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
          <span>03 / TERRAIN &amp; SEISMIC FRACTURE</span>
          <span className="text-[#19c4b0]">MESH</span>
        </div>
        <div className="mt-4 space-y-3.5">
          <MiniSlider
            id="lowpoly-subdiv"
            label="SUBDIVISION DETAIL"
            valueLabel={`LVL ${settings.subdivision}`}
            min={1}
            max={4}
            step={1}
            value={settings.subdivision}
            onChange={(v) => onChange((s) => ({ ...s, subdivision: v }))}
          />
          <MiniSlider
            id="lowpoly-relief"
            label="MOUNTAIN RELIEF"
            valueLabel={`${settings.relief.toFixed(2)}X`}
            min={0.15}
            max={1.6}
            step={0.05}
            value={settings.relief}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, relief: v }))}
          />
          <MiniSlider
            id="lowpoly-sea"
            label="SEA / MAGMA LEVEL"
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
            label="SEISMIC BLAST FORCE"
            valueLabel={`${settings.shatterForce.toFixed(2)}X`}
            min={0.25}
            max={2.0}
            step={0.05}
            value={settings.shatterForce}
            onChange={(v) => onChange((s) => ({ ...s, shatterForce: v }))}
          />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
          <button
            type="button"
            aria-pressed={settings.wireframeOverlay}
            onClick={() => onChange((s) => ({ ...s, wireframeOverlay: !s.wireframeOverlay }))}
            className={`border px-2 py-1.5 font-mono text-[10px] tracking-[0.12em] ${
              settings.wireframeOverlay
                ? 'border-[#e69138] bg-[#e69138]/15 text-[#e69138]'
                : 'border-white/15 text-white/60'
            }`}
          >
            WIRE OVERLAY
          </button>
          <button
            type="button"
            aria-pressed={settings.autoOrbit}
            onClick={() => onChange((s) => ({ ...s, autoOrbit: !s.autoOrbit }))}
            className={`border px-2 py-1.5 font-mono text-[10px] tracking-[0.12em] ${
              settings.autoOrbit
                ? 'border-[#19c4b0] bg-[#19c4b0]/15 text-[#19c4b0]'
                : 'border-white/15 text-white/60'
            }`}
          >
            AUTO ORBIT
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
      <div className="border border-white/15 bg-[#100d0a] p-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
          <span>01 / IMAGE SAMPLER</span>
          <span className="text-[#e69138]">GRASSHOPPER 2D</span>
        </div>

        <button
          type="button"
          data-testid="voronoi-upload-btn"
          onClick={onUploadClick}
          className="mt-3 flex w-full items-center justify-center gap-2 border border-dashed border-[#e69138]/70 bg-[#e69138]/10 px-3 py-2.5 font-mono text-[11px] tracking-[0.14em] text-white transition-colors hover:bg-[#e69138]/20"
        >
          <Upload className="h-3.5 w-3.5 text-[#e69138]" />
          <span className="truncate">
            {uploadName ? `IMAGE: ${uploadName}` : 'UPLOAD ANY IMAGE TO VORONOI'}
          </span>
        </button>

        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {VORONOI_PRESETS.map((p) => {
            const active = !uploadName && settings.preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                data-testid={`voronoi-preset-${p.id}`}
                aria-pressed={active}
                onClick={() => onChange((s) => ({ ...s, preset: p.id as VoronoiPresetId }))}
                className={`border px-2.5 py-1.5 text-left font-mono text-[10px] tracking-[0.11em] ${
                  active
                    ? 'border-[#19c4b0] bg-[#19c4b0]/14 text-white'
                    : 'border-white/12 text-white/65 hover:border-white/30'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border border-white/15 bg-[#100d0a] p-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
          <span>02 / CELL ARCHITECTURE &amp; MOTION</span>
          <span className="text-[#19c4b0]">PARAMETRIC</span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-1.5">
          {VORONOI_STYLES.map((st) => {
            const active = settings.style === st.id;
            return (
              <button
                key={st.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange((s) => ({ ...s, style: st.id as VoronoiStyleId }))}
                className={`border px-2 py-1.5 font-mono text-[10px] tracking-[0.1em] ${
                  active
                    ? 'border-[#e69138] bg-[#e69138]/14 text-white'
                    : 'border-white/12 text-white/65 hover:border-white/30'
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-1.5 border-t border-white/10 pt-2.5">
          {VORONOI_MOTIONS.map((m) => {
            const active = settings.motion === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange((s) => ({ ...s, motion: m.id as VoronoiMotionId }))}
                className={`border px-2 py-1.5 font-mono text-[10px] tracking-[0.1em] ${
                  active
                    ? 'border-[#19c4b0] bg-[#19c4b0]/14 text-white'
                    : 'border-white/12 text-white/60 hover:border-white/30'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-1.5 border-t border-white/10 pt-2.5">
          {VORONOI_PALETTES.map((pal) => {
            const active = settings.palette === pal.id;
            return (
              <button
                key={pal.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange((s) => ({ ...s, palette: pal.id as VoronoiPaletteId }))}
                className={`border px-1.5 py-1.5 font-mono text-[9px] tracking-[0.08em] truncate ${
                  active
                    ? 'border-[#e69138] bg-white/[0.08] text-white'
                    : 'border-white/12 text-white/60 hover:border-white/30'
                }`}
              >
                {pal.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border border-white/15 bg-[#100d0a] p-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
          <span>03 / APERTURE &amp; FILLET SOLVER</span>
          <span className="text-[#e69138]">{settings.cellCount} CELLS</span>
        </div>
        <div className="mt-4 space-y-3.5">
          <MiniSlider
            id="voronoi-cells"
            label="CELL DENSITY"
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
            label="CORNER FILLET RADIUS"
            valueLabel={`${Math.round(settings.filletRadius * 100)}%`}
            min={0}
            max={0.46}
            step={0.02}
            value={settings.filletRadius}
            onChange={(v) => onChange((s) => ({ ...s, filletRadius: v }))}
          />
          <MiniSlider
            id="voronoi-contrast"
            label="LUMINANCE APERTURE CONTRAST"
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
            label="CELL RIB GAP"
            valueLabel={`${Math.round(settings.gapWidth * 100)}%`}
            min={0.02}
            max={0.26}
            step={0.01}
            value={settings.gapWidth}
            onChange={(v) => onChange((s) => ({ ...s, gapWidth: v }))}
          />
          <MiniSlider
            id="voronoi-speed"
            label="MOTION TEMPO"
            valueLabel={`${settings.motionSpeed.toFixed(2)}X`}
            min={0}
            max={2.0}
            step={0.05}
            value={settings.motionSpeed}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, motionSpeed: v }))}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
          <button
            type="button"
            onClick={onRelaxClick}
            className="inline-flex items-center justify-center gap-1.5 border border-[#19c4b0]/65 bg-[#19c4b0]/12 px-2 py-1.5 font-mono text-[10px] tracking-[0.12em] text-white hover:bg-[#19c4b0]/22"
          >
            <Sparkles className="h-3 w-3 text-[#19c4b0]" />
            <span>LLOYD RELAX</span>
          </button>
          <button
            type="button"
            aria-pressed={settings.invertLuminance}
            onClick={() => onChange((s) => ({ ...s, invertLuminance: !s.invertLuminance }))}
            className={`border px-2 py-1.5 font-mono text-[10px] tracking-[0.12em] ${
              settings.invertLuminance
                ? 'border-[#e69138] bg-[#e69138]/15 text-[#e69138]'
                : 'border-white/15 text-white/60'
            }`}
          >
            INVERT TONE
          </button>
          <button
            type="button"
            aria-pressed={settings.showNodes}
            onClick={() => onChange((s) => ({ ...s, showNodes: !s.showNodes }))}
            className={`border px-2 py-1.5 font-mono text-[10px] tracking-[0.12em] ${
              settings.showNodes
                ? 'border-[#19c4b0] bg-[#19c4b0]/15 text-[#19c4b0]'
                : 'border-white/15 text-white/60'
            }`}
          >
            SEED NODES
          </button>
          <button
            type="button"
            aria-pressed={settings.showSourceUnderlay}
            onClick={() => onChange((s) => ({ ...s, showSourceUnderlay: !s.showSourceUnderlay }))}
            className={`border px-2 py-1.5 font-mono text-[10px] tracking-[0.12em] ${
              settings.showSourceUnderlay
                ? 'border-[#e69138] bg-[#e69138]/15 text-[#e69138]'
                : 'border-white/15 text-white/60'
            }`}
          >
            IMAGE UNDERLAY
          </button>
        </div>
      </div>
    </>
  );
};
