import React from 'react';
import {
  RD_PALETTES,
  RD_PRESETS,
  type RdBrushMode,
  type RdPaletteId,
  type RdPresetId,
  type ReactionDiffusionSettings,
} from '../lab/modules/reactionDiffusionLab';
import {
  type RippleBedId,
  type RippleExperimentMode,
  type WaterRipplesSettings,
} from '../lab/modules/waterRipplesLab';
import {
  SLIME_PALETTES,
  SLIME_PRESETS,
  type SlimeMoldSettings,
  type SlimePaletteId,
  type SlimePresetId,
  type SlimeToolId,
} from '../lab/modules/slimeMoldLab';
import {
  SPACE_SECTORS,
  type SpaceSectorId,
  type StarfieldSettings,
} from '../lab/modules/starfieldWarpLab';
import {
  TUNNEL_PALETTES,
  TUNNEL_SHAPES,
  type InfiniteTunnelSettings,
  type TunnelPaletteId,
  type TunnelShapeId,
} from '../lab/modules/infiniteTunnelLab';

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
   MODULE 16 — REACTION-DIFFUSION GRAY-SCOTT PDE CONTROLS
   ========================================================================== */
export const ReactionDiffusionLabControls: React.FC<{
  settings: ReactionDiffusionSettings;
  onChange: React.Dispatch<React.SetStateAction<ReactionDiffusionSettings>>;
  onReseed: (pattern: 'center-cluster' | 'scatter' | 'ring') => void;
}> = ({ settings, onChange, onReseed }) => {
  const activePreset = RD_PRESETS.find((p) => p.id === settings.preset) ?? RD_PRESETS[0];

  return (
    <>
      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">Morphogenesis Presets</h3>
          <span className="text-xs font-medium text-[#0051c3]">Gray-Scott PDE</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {RD_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={settings.preset === p.id}
              onClick={() =>
                onChange((s) => ({ ...s, preset: p.id as RdPresetId, feed: p.feed, kill: p.kill }))
              }
              className={`cf-tap min-h-[38px] rounded-lg border px-2.5 py-2 text-left text-xs ${
                settings.preset === p.id ? activeBlue : idleBtn
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{activePreset.desc}</p>

        <div className="mt-3 grid grid-cols-3 gap-1.5 border-t border-slate-200 pt-3">
          {RD_PALETTES.map((pal) => (
            <button
              key={pal.id}
              type="button"
              aria-pressed={settings.palette === pal.id}
              onClick={() => onChange((s) => ({ ...s, palette: pal.id as RdPaletteId }))}
              className={`cf-tap min-h-[34px] truncate rounded-lg border px-2 py-1 text-[11px] ${
                settings.palette === pal.id ? activeOrange : idleBtn
              }`}
            >
              {pal.label}
            </button>
          ))}
        </div>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">Reaction Rates</h3>
          <span className="font-mono text-xs font-semibold text-[#b84e05] tabular-nums">
            F:{settings.feed.toFixed(4)} k:{settings.kill.toFixed(4)}
          </span>
        </div>
        <div className="mt-4 space-y-3.5">
          <MiniSlider
            id="rd-feed"
            label="Feed Rate (F)"
            valueLabel={settings.feed.toFixed(4)}
            min={0.01}
            max={0.085}
            step={0.0005}
            value={settings.feed}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, feed: v }))}
          />
          <MiniSlider
            id="rd-kill"
            label="Kill Rate (k)"
            valueLabel={settings.kill.toFixed(4)}
            min={0.042}
            max={0.072}
            step={0.0005}
            value={settings.kill}
            onChange={(v) => onChange((s) => ({ ...s, kill: v }))}
          />
          <MiniSlider
            id="rd-emboss"
            label="3D Surface Relief"
            valueLabel={`${Math.round(settings.embossLight * 100)}%`}
            min={0}
            max={1.5}
            step={0.05}
            value={settings.embossLight}
            accent="light"
            onChange={(v) => onChange((s) => ({ ...s, embossLight: v }))}
          />
          <MiniSlider
            id="rd-iters"
            label="Reaction Speed"
            valueLabel={`${settings.iterationsPerFrame}×`}
            min={4}
            max={20}
            step={1}
            value={settings.iterationsPerFrame}
            onChange={(v) => onChange((s) => ({ ...s, iterationsPerFrame: v }))}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
          {(
            [
              ['seed-v', 'Paint Activator V'],
              ['erase-u', 'Erase Inhibitor U'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={settings.brushMode === id}
              onClick={() => onChange((s) => ({ ...s, brushMode: id as RdBrushMode }))}
              className={`cf-tap min-h-[38px] rounded-lg border px-2 py-1.5 text-xs ${
                settings.brushMode === id ? activeBlue : idleBtn
              }`}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onReseed('scatter')}
            className="cf-btn-secondary min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-semibold"
          >
            Scatter Seed
          </button>
          <button
            type="button"
            onClick={() => onReseed('ring')}
            className="cf-btn-secondary min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-semibold"
          >
            Ring Seed
          </button>
        </div>
      </div>
    </>
  );
};

/* ==========================================================================
   MODULE 17 — WATER RIPPLES & DOUBLE-SLIT WAVE TANK CONTROLS
   ========================================================================== */
export const WaterRipplesLabControls: React.FC<{
  settings: WaterRipplesSettings;
  onChange: React.Dispatch<React.SetStateAction<WaterRipplesSettings>>;
}> = ({ settings, onChange }) => (
  <>
    <div className={cardClass}>
      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
        <h3 className="font-display text-sm font-bold text-[#0b1220]">Wave Tank Experiment</h3>
        <span className="text-xs font-medium text-[#0051c3]">2D Wave PDE</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {(
          [
            ['pond', 'Interactive Pond'],
            ['rain', 'Rainstorm'],
            ['double-slit', 'Double-Slit Lab'],
            ['dual-oscillator', 'Interference'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={settings.mode === id}
            onClick={() => onChange((s) => ({ ...s, mode: id as RippleExperimentMode }))}
            className={`cf-tap min-h-[38px] rounded-lg border px-2.5 py-2 text-left text-xs ${
              settings.mode === id ? activeBlue : idleBtn
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
        {(
          [
            ['pool-tiles', 'Pool Caustics'],
            ['pebbles', 'River Pebbles'],
            ['koi-mosaic', 'Koi Mosaic'],
            ['obsidian-mirror', 'Obsidian Mirror'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={settings.bed === id}
            onClick={() => onChange((s) => ({ ...s, bed: id as RippleBedId }))}
            className={`cf-tap min-h-[36px] rounded-lg border px-2.5 py-1.5 text-left text-xs ${
              settings.bed === id ? activeOrange : idleBtn
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>

    <div className={cardClass}>
      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
        <h3 className="font-display text-sm font-bold text-[#0b1220]">Optical &amp; Wave Physics</h3>
        <span className="text-xs font-medium text-slate-500">Snell Optics</span>
      </div>
      <div className="mt-4 space-y-3.5">
        <MiniSlider
          id="rip-refract"
          label="Refraction Depth"
          valueLabel={`${settings.refraction.toFixed(1)}×`}
          min={1.0}
          max={12.0}
          step={0.5}
          value={settings.refraction}
          accent="teal"
          onChange={(v) => onChange((s) => ({ ...s, refraction: v }))}
        />
        <MiniSlider
          id="rip-speed"
          label="Wave Velocity (c)"
          valueLabel={settings.waveSpeed.toFixed(2)}
          min={0.18}
          max={0.46}
          step={0.02}
          value={settings.waveSpeed}
          onChange={(v) => onChange((s) => ({ ...s, waveSpeed: v }))}
        />
        <MiniSlider
          id="rip-damp"
          label="Surface Persistence"
          valueLabel={`${(settings.damping * 100).toFixed(1)}%`}
          min={0.94}
          max={0.994}
          step={0.002}
          value={settings.damping}
          accent="light"
          onChange={(v) => onChange((s) => ({ ...s, damping: v }))}
        />
        {(settings.mode === 'double-slit' || settings.mode === 'dual-oscillator') && (
          <MiniSlider
            id="rip-freq"
            label="Oscillator Frequency"
            valueLabel={`${settings.oscFrequency.toFixed(1)} Hz`}
            min={1.5}
            max={7.5}
            step={0.2}
            value={settings.oscFrequency}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, oscFrequency: v }))}
          />
        )}
        {settings.mode === 'rain' && (
          <MiniSlider
            id="rip-rain"
            label="Rainfall Rate"
            valueLabel={`${settings.rainRate.toFixed(2)}×`}
            min={0.2}
            max={2.2}
            step={0.1}
            value={settings.rainRate}
            onChange={(v) => onChange((s) => ({ ...s, rainRate: v }))}
          />
        )}
      </div>
    </div>
  </>
);

/* ==========================================================================
   MODULE 18 — PHYSARUM SLIME MOLD CHEMOTAXIS CONTROLS
   ========================================================================== */
export const SlimeMoldLabControls: React.FC<{
  settings: SlimeMoldSettings;
  onChange: React.Dispatch<React.SetStateAction<SlimeMoldSettings>>;
}> = ({ settings, onChange }) => {
  const activePreset = SLIME_PRESETS.find((p) => p.id === settings.preset) ?? SLIME_PRESETS[0];

  return (
    <>
      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">Bio-Network Presets</h3>
          <span className="text-xs font-medium text-[#b84e05]">Physarum</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {SLIME_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={settings.preset === p.id}
              onClick={() => onChange((s) => ({ ...s, preset: p.id as SlimePresetId }))}
              className={`cf-tap min-h-[38px] rounded-lg border px-2.5 py-1.5 text-left text-xs ${
                settings.preset === p.id ? activeOrange : idleBtn
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{activePreset.desc}</p>

        <div className="mt-3 grid grid-cols-3 gap-1.5 border-t border-slate-200 pt-3">
          {(
            [
              ['food', '+ Oat Food'],
              ['repellent', '+ UV Light'],
              ['spores', '+ Spores'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={settings.tool === id}
              onClick={() => onChange((s) => ({ ...s, tool: id as SlimeToolId }))}
              className={`cf-tap min-h-[36px] rounded-lg border px-2 py-1.5 text-xs whitespace-nowrap ${
                settings.tool === id ? activeBlue : idleBtn
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">Chemotaxis Sensors</h3>
          <span className="font-mono text-xs font-semibold text-[#0051c3] tabular-nums">
            {settings.agentCount} agents
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {SLIME_PALETTES.map((pal) => (
            <button
              key={pal.id}
              type="button"
              aria-pressed={settings.palette === pal.id}
              onClick={() => onChange((s) => ({ ...s, palette: pal.id as SlimePaletteId }))}
              className={`cf-tap min-h-[36px] rounded-lg border px-2 py-1.5 text-xs ${
                settings.palette === pal.id ? activeOrange : idleBtn
              }`}
            >
              {pal.label}
            </button>
          ))}
        </div>
        <div className="mt-4 space-y-3.5">
          <MiniSlider
            id="slime-angle"
            label="Sensor Angle"
            valueLabel={`${settings.sensorAngleDeg}°`}
            min={12}
            max={72}
            step={2}
            value={settings.sensorAngleDeg}
            onChange={(v) => onChange((s) => ({ ...s, sensorAngleDeg: v }))}
          />
          <MiniSlider
            id="slime-dist"
            label="Sensor Reach"
            valueLabel={`${settings.sensorDist} px`}
            min={4}
            max={20}
            step={1}
            value={settings.sensorDist}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, sensorDist: v }))}
          />
          <MiniSlider
            id="slime-turn"
            label="Steering Turn Rate"
            valueLabel={`${settings.turnSpeedDeg}°`}
            min={12}
            max={74}
            step={2}
            value={settings.turnSpeedDeg}
            accent="light"
            onChange={(v) => onChange((s) => ({ ...s, turnSpeedDeg: v }))}
          />
          <MiniSlider
            id="slime-decay"
            label="Pheromone Persistence"
            valueLabel={`${Math.round(settings.decayRate * 100)}%`}
            min={0.88}
            max={0.985}
            step={0.005}
            value={settings.decayRate}
            onChange={(v) => onChange((s) => ({ ...s, decayRate: v }))}
          />
        </div>
      </div>
    </>
  );
};

/* ==========================================================================
   MODULE 19 — STARFIELD WARP RELATIVISTIC HYPERSPACE CONTROLS
   ========================================================================== */
export const StarfieldWarpLabControls: React.FC<{
  settings: StarfieldSettings;
  onChange: React.Dispatch<React.SetStateAction<StarfieldSettings>>;
}> = ({ settings, onChange }) => {
  const activeSector = SPACE_SECTORS.find((s) => s.id === settings.sector) ?? SPACE_SECTORS[0];

  return (
    <>
      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">Galactic Sector</h3>
          <span className="text-xs font-medium text-[#0051c3]">Relativistic</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {SPACE_SECTORS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              aria-pressed={settings.sector === sec.id}
              onClick={() => onChange((s) => ({ ...s, sector: sec.id as SpaceSectorId }))}
              className={`cf-tap min-h-[38px] rounded-lg border px-2.5 py-2 text-left text-xs ${
                settings.sector === sec.id ? activeBlue : idleBtn
              }`}
            >
              {sec.label}
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{activeSector.desc}</p>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">
            Warp Drive &amp; Doppler
          </h3>
          <span className="font-mono text-xs font-semibold text-[#b84e05] tabular-nums">
            Warp {settings.warpFactor.toFixed(1)}
          </span>
        </div>
        <div className="mt-4 space-y-3.5">
          <MiniSlider
            id="star-warp"
            label="Warp Factor"
            valueLabel={`Warp ${settings.warpFactor.toFixed(1)}`}
            min={0.3}
            max={10.0}
            step={0.1}
            value={settings.warpFactor}
            onChange={(v) => onChange((s) => ({ ...s, warpFactor: v }))}
          />
          <MiniSlider
            id="star-count"
            label="Stellar Density"
            valueLabel={`${settings.starCount} stars`}
            min={240}
            max={1200}
            step={40}
            value={settings.starCount}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, starCount: v }))}
          />
          <MiniSlider
            id="star-streak"
            label="Hyperspace Streak"
            valueLabel={`${settings.streakLength.toFixed(2)}×`}
            min={0.3}
            max={2.2}
            step={0.05}
            value={settings.streakLength}
            accent="light"
            onChange={(v) => onChange((s) => ({ ...s, streakLength: v }))}
          />
          <MiniSlider
            id="star-doppler"
            label="Doppler Blue-Shift"
            valueLabel={`${Math.round(settings.dopplerShift * 100)}%`}
            min={0}
            max={1}
            step={0.05}
            value={settings.dopplerShift}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, dopplerShift: v }))}
          />
        </div>
        <div className="mt-4 border-t border-slate-200 pt-3">
          <button
            type="button"
            aria-pressed={settings.showHudReticle}
            onClick={() => onChange((s) => ({ ...s, showHudReticle: !s.showHudReticle }))}
            className={`cf-tap min-h-[38px] w-full rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              settings.showHudReticle ? activeBlue : idleBtn
            }`}
          >
            Flight Heading Reticle: {settings.showHudReticle ? 'On' : 'Off'}
          </button>
        </div>
      </div>
    </>
  );
};

/* ==========================================================================
   MODULE 20 — INFINITE TUNNEL WORMHOLE CONTROLS
   ========================================================================== */
export const InfiniteTunnelLabControls: React.FC<{
  settings: InfiniteTunnelSettings;
  onChange: React.Dispatch<React.SetStateAction<InfiniteTunnelSettings>>;
}> = ({ settings, onChange }) => (
  <>
    <div className={cardClass}>
      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
        <h3 className="font-display text-sm font-bold text-[#0b1220]">Shaft Architecture</h3>
        <span className="text-xs font-medium text-slate-500">Recursive 3D</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {TUNNEL_SHAPES.map((sh) => (
          <button
            key={sh.id}
            type="button"
            aria-pressed={settings.shape === sh.id}
            onClick={() => onChange((s) => ({ ...s, shape: sh.id as TunnelShapeId }))}
            className={`cf-tap min-h-[36px] rounded-lg border px-2.5 py-1.5 text-left text-xs ${
              settings.shape === sh.id ? activeOrange : idleBtn
            }`}
          >
            {sh.label}
          </button>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-1.5 border-t border-slate-200 pt-3">
        {TUNNEL_PALETTES.map((pal) => (
          <button
            key={pal.id}
            type="button"
            aria-pressed={settings.palette === pal.id}
            onClick={() => onChange((s) => ({ ...s, palette: pal.id as TunnelPaletteId }))}
            className={`cf-tap min-h-[34px] truncate rounded-lg border px-2 py-1 text-[11px] ${
              settings.palette === pal.id ? activeBlue : idleBtn
            }`}
          >
            {pal.label}
          </button>
        ))}
      </div>
    </div>

    <div className={cardClass}>
      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
        <h3 className="font-display text-sm font-bold text-[#0b1220]">Descent Kinematics</h3>
        <span className="font-mono text-xs font-semibold text-[#0051c3]">
          {settings.ringCount} ribs
        </span>
      </div>
      <div className="mt-4 space-y-3.5">
        <MiniSlider
          id="tun-speed"
          label="Travel Velocity"
          valueLabel={`${settings.speed.toFixed(2)}×`}
          min={-2.5}
          max={3.5}
          step={0.1}
          value={settings.speed}
          onChange={(v) => onChange((s) => ({ ...s, speed: v }))}
        />
        <MiniSlider
          id="tun-twist"
          label="Spiral Twist"
          valueLabel={`${settings.twist.toFixed(2)}`}
          min={-1.5}
          max={1.5}
          step={0.05}
          value={settings.twist}
          accent="teal"
          onChange={(v) => onChange((s) => ({ ...s, twist: v }))}
        />
        <MiniSlider
          id="tun-curve"
          label="Wormhole Curvature"
          valueLabel={`${settings.curvature.toFixed(2)}×`}
          min={0}
          max={1.5}
          step={0.05}
          value={settings.curvature}
          accent="light"
          onChange={(v) => onChange((s) => ({ ...s, curvature: v }))}
        />
        <MiniSlider
          id="tun-rings"
          label="Rib Density"
          valueLabel={`${settings.ringCount}`}
          min={18}
          max={54}
          step={2}
          value={settings.ringCount}
          onChange={(v) => onChange((s) => ({ ...s, ringCount: v }))}
        />
      </div>
      <div className="mt-4 border-t border-slate-200 pt-3">
        <button
          type="button"
          aria-pressed={settings.showStruts}
          onClick={() => onChange((s) => ({ ...s, showStruts: !s.showStruts }))}
          className={`cf-tap min-h-[38px] w-full rounded-lg border px-3 py-1.5 text-xs font-semibold ${
            settings.showStruts ? activeOrange : idleBtn
          }`}
        >
          Longitudinal Struts: {settings.showStruts ? 'On' : 'Off'}
        </button>
      </div>
    </div>
  </>
);
