import React from 'react';
import { Layers, RotateCw, Trash2, Upload } from 'lucide-react';
import {
  KALEIDO_PRESETS,
  type KaleidoMirrorMode,
  type KaleidoPresetId,
  type KaleidoSettings,
  type KaleidoSourceMode,
} from '../lab/modules/kaleidoscopeLab';
import {
  SPIRO_PRESETS,
  type SpiroCurveType,
  type SpiroInkStyle,
  type SpiroPresetId,
  type SpiroSettings,
} from '../lab/modules/spirographLab';
import {
  FIREWORK_SHELLS,
  PYRO_PALETTES,
  type FireworkShellType,
  type FireworksSettings,
  type PyroChemPalette,
} from '../lab/modules/fireworksLab';
import {
  type SmokeFlowMode,
  type SmokeSettings,
  type SmokeVisualMode,
} from '../lab/modules/smokeLab';
import {
  CITY_THEMES,
  type CityBuildTool,
  type CityThemeId,
  type IsometricCitySettings,
} from '../lab/modules/isometricCityLab';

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
   MODULE 11 — KALEIDOSCOPE OPTICAL CHAMBER CONTROLS
   ========================================================================== */
export const KaleidoscopeLabControls: React.FC<{
  settings: KaleidoSettings;
  onChange: React.Dispatch<React.SetStateAction<KaleidoSettings>>;
  uploadName: string;
  onUploadClick: () => void;
  onClearPaint: () => void;
}> = ({ settings, onChange, uploadName, onUploadClick, onClearPaint }) => (
  <>
    <div className={cardClass}>
      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
        <h3 className="font-display text-sm font-bold text-[#0b1220]">Optical Source</h3>
        <span className="text-xs font-medium text-slate-500">Dihedral Prism</span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {(
          [
            ['gems', 'Tumble Gems'],
            ['paint', 'Mirror Paint'],
            ['image', 'Image Prism'],
          ] as const
        ).map(([id, label]) => {
          const active = settings.sourceMode === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange((s) => ({ ...s, sourceMode: id as KaleidoSourceMode }))}
              className={`cf-tap min-h-[38px] rounded-lg border px-2 py-2 text-xs whitespace-nowrap ${
                active ? activeBlue : idleBtn
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        data-testid="kaleido-upload-btn"
        onClick={onUploadClick}
        className="cf-tap mt-3 flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#d45d07] bg-orange-50/70 px-3 py-2 text-xs font-semibold text-[#9a3412] hover:bg-orange-50"
      >
        <Upload className="h-4 w-4 text-[#d45d07]" />
        <span className="truncate">
          {uploadName ? `Image: ${uploadName}` : 'Upload Photo to Kaleidoscope'}
        </span>
      </button>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {KALEIDO_PRESETS.map((p) => {
          const active = settings.preset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange((s) => ({ ...s, preset: p.id as KaleidoPresetId }))}
              className={`cf-tap min-h-[36px] rounded-lg border px-2.5 py-1.5 text-left text-xs ${
                active ? activeOrange : idleBtn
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
        <h3 className="font-display text-sm font-bold text-[#0b1220]">Mirror Optics</h3>
        <span className="font-mono text-xs font-semibold text-[#b84e05]">
          D{settings.segments} folds
        </span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {(
          [
            ['star', '2-Mirror'],
            ['hex-tile', 'Hex Tile'],
            ['prism', 'Prism Lens'],
          ] as const
        ).map(([id, label]) => {
          const active = settings.mirrorMode === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange((s) => ({ ...s, mirrorMode: id as KaleidoMirrorMode }))}
              className={`cf-tap min-h-[36px] rounded-lg border px-2 py-1.5 text-xs whitespace-nowrap ${
                active ? activeOrange : idleBtn
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
      <div className="mt-4 space-y-3.5">
        <MiniSlider
          id="kaleido-segments"
          label="Mirror Symmetry"
          valueLabel={`${settings.segments} folds`}
          min={4}
          max={24}
          step={2}
          value={settings.segments}
          accent="teal"
          onChange={(v) => onChange((s) => ({ ...s, segments: v }))}
        />
        <MiniSlider
          id="kaleido-rot"
          label="Barrel Spin"
          valueLabel={`${settings.rotationSpeed.toFixed(2)}×`}
          min={-1.5}
          max={1.5}
          step={0.05}
          value={settings.rotationSpeed}
          onChange={(v) => onChange((s) => ({ ...s, rotationSpeed: v }))}
        />
        <MiniSlider
          id="kaleido-zoom"
          label="Optical Zoom"
          valueLabel={`${settings.zoom.toFixed(2)}×`}
          min={0.65}
          max={2.1}
          step={0.05}
          value={settings.zoom}
          accent="light"
          onChange={(v) => onChange((s) => ({ ...s, zoom: v }))}
        />
        <MiniSlider
          id="kaleido-disp"
          label="Prism Dispersion"
          valueLabel={`${Math.round(settings.dispersion * 100)}%`}
          min={0}
          max={1}
          step={0.05}
          value={settings.dispersion}
          accent="teal"
          onChange={(v) => onChange((s) => ({ ...s, dispersion: v }))}
        />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
        <button
          type="button"
          aria-pressed={settings.showMirrorLines}
          onClick={() => onChange((s) => ({ ...s, showMirrorLines: !s.showMirrorLines }))}
          className={`cf-tap min-h-[38px] rounded-lg border px-2 py-1.5 text-xs font-semibold ${
            settings.showMirrorLines ? activeBlue : idleBtn
          }`}
        >
          Mirror Seams
        </button>
        <button
          type="button"
          onClick={onClearPaint}
          className="cf-btn-secondary inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold"
        >
          <Trash2 className="h-3.5 w-3.5 text-slate-600" />
          <span>Clear Ink</span>
        </button>
      </div>
    </div>
  </>
);

/* ==========================================================================
   MODULE 12 — SPIROGRAPH MECHANICAL LATHE CONTROLS
   ========================================================================== */
export const SpirographLabControls: React.FC<{
  settings: SpiroSettings;
  onChange: React.Dispatch<React.SetStateAction<SpiroSettings>>;
  onStampLayer: () => void;
}> = ({ settings, onChange, onStampLayer }) => (
  <>
    <div className={cardClass}>
      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
        <h3 className="font-display text-sm font-bold text-[#0b1220]">Guilloché Gear Presets</h3>
        <span className="text-xs font-medium text-slate-500">Lathe</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {SPIRO_PRESETS.map((p) => {
          const active = settings.preset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={active}
              onClick={() =>
                onChange((s) => ({
                  ...s,
                  preset: p.id as SpiroPresetId,
                  curveType: p.curveType,
                  ringTeeth: p.ringTeeth,
                  gearTeeth: p.gearTeeth,
                  penOffset: p.penOffset,
                  penCount: p.penCount,
                }))
              }
              className={`cf-tap min-h-[36px] rounded-lg border px-2.5 py-1.5 text-left text-xs ${
                active ? activeOrange : idleBtn
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
        {(
          [
            ['hypotrochoid', 'Inner Gear (Hypo)'],
            ['epitrochoid', 'Outer Gear (Epi)'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={settings.curveType === id}
            onClick={() => onChange((s) => ({ ...s, curveType: id as SpiroCurveType }))}
            className={`cf-tap min-h-[36px] rounded-lg border px-2 py-1.5 text-xs ${
              settings.curveType === id ? activeBlue : idleBtn
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
        {(
          [
            ['gold-leaf', 'Gold Leaf'],
            ['banknote', 'Banknote Paper'],
            ['spectral', 'Spectral Ink'],
            ['blueprint', 'Cyan Blueprint'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={settings.inkStyle === id}
            onClick={() => onChange((s) => ({ ...s, inkStyle: id as SpiroInkStyle }))}
            className={`cf-tap min-h-[36px] rounded-lg border px-2 py-1.5 text-xs ${
              settings.inkStyle === id ? activeOrange : idleBtn
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>

    <div className={cardClass}>
      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
        <h3 className="font-display text-sm font-bold text-[#0b1220]">Gear Teeth &amp; Pens</h3>
        <span className="font-mono text-xs font-semibold text-[#0051c3]">
          R:{settings.ringTeeth} / r:{settings.gearTeeth}
        </span>
      </div>
      <div className="mt-4 space-y-3.5">
        <MiniSlider
          id="spiro-ring"
          label="Stator Ring Teeth (R)"
          valueLabel={`${settings.ringTeeth}T`}
          min={36}
          max={144}
          step={1}
          value={settings.ringTeeth}
          onChange={(v) => onChange((s) => ({ ...s, ringTeeth: v }))}
        />
        <MiniSlider
          id="spiro-gear"
          label="Rotor Gear Teeth (r)"
          valueLabel={`${settings.gearTeeth}T`}
          min={12}
          max={84}
          step={1}
          value={settings.gearTeeth}
          accent="teal"
          onChange={(v) => onChange((s) => ({ ...s, gearTeeth: v }))}
        />
        <MiniSlider
          id="spiro-pen"
          label="Pen Arm Offset (d)"
          valueLabel={`${Math.round(settings.penOffset * 100)}%`}
          min={0.18}
          max={1.4}
          step={0.02}
          value={settings.penOffset}
          accent="light"
          onChange={(v) => onChange((s) => ({ ...s, penOffset: v }))}
        />
        <MiniSlider
          id="spiro-pens"
          label="Simultaneous Pens"
          valueLabel={`${settings.penCount} pen${settings.penCount > 1 ? 's' : ''}`}
          min={1}
          max={4}
          step={1}
          value={settings.penCount}
          onChange={(v) => onChange((s) => ({ ...s, penCount: v }))}
        />
        <MiniSlider
          id="spiro-speed"
          label="Lathe Speed"
          valueLabel={`${settings.drawSpeed.toFixed(2)}×`}
          min={0.3}
          max={3.0}
          step={0.1}
          value={settings.drawSpeed}
          accent="teal"
          onChange={(v) => onChange((s) => ({ ...s, drawSpeed: v }))}
        />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
        <button
          type="button"
          aria-pressed={settings.showGears}
          onClick={() => onChange((s) => ({ ...s, showGears: !s.showGears }))}
          className={`cf-tap min-h-[38px] rounded-lg border px-2 py-1.5 text-xs font-semibold ${
            settings.showGears ? activeBlue : idleBtn
          }`}
        >
          Show Gears
        </button>
        <button
          type="button"
          onClick={onStampLayer}
          className="cf-btn-secondary inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-[#9a3412]"
        >
          <Layers className="h-3.5 w-3.5 text-[#d45d07]" />
          <span>Stamp Layer</span>
        </button>
      </div>
    </div>
  </>
);

/* ==========================================================================
   MODULE 13 — FIREWORKS BALLISTIC PYROTECHNICS CONTROLS
   ========================================================================== */
export const FireworksLabControls: React.FC<{
  settings: FireworksSettings;
  onChange: React.Dispatch<React.SetStateAction<FireworksSettings>>;
}> = ({ settings, onChange }) => {
  const activeShell = FIREWORK_SHELLS.find((s) => s.id === settings.shellType) ?? FIREWORK_SHELLS[0];
  return (
    <>
      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">Shell Pattern</h3>
          <span className="text-xs font-medium text-slate-500">Pyrotechnics</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {FIREWORK_SHELLS.map((sh) => {
            const active = settings.shellType === sh.id;
            return (
              <button
                key={sh.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange((s) => ({ ...s, shellType: sh.id as FireworkShellType }))}
                className={`cf-tap min-h-[38px] rounded-lg border px-2.5 py-2 text-left text-xs ${
                  active ? activeOrange : idleBtn
                }`}
              >
                {sh.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{activeShell.desc}</p>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">Metal-Salt Flame Mix</h3>
          <span className="text-xs font-medium text-[#0051c3]">Emission Salts</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {PYRO_PALETTES.map((p) => {
            const active = settings.chemPalette === p.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange((s) => ({ ...s, chemPalette: p.id as PyroChemPalette }))}
                className={`cf-tap min-h-[36px] rounded-lg border px-2.5 py-1.5 text-left text-xs ${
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
          <h3 className="font-display text-sm font-bold text-[#0b1220]">Ballistics &amp; Harbor</h3>
          <span className="font-mono text-xs font-semibold text-[#b84e05]">
            {settings.caliber} stars
          </span>
        </div>
        <div className="mt-4 space-y-3.5">
          <MiniSlider
            id="fw-caliber"
            label="Shell Caliber (Stars)"
            valueLabel={`${settings.caliber}`}
            min={40}
            max={150}
            step={4}
            value={settings.caliber}
            onChange={(v) => onChange((s) => ({ ...s, caliber: v }))}
          />
          <MiniSlider
            id="fw-gravity"
            label="Gravity"
            valueLabel={`${settings.gravity.toFixed(2)} g`}
            min={0.35}
            max={1.8}
            step={0.05}
            value={settings.gravity}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, gravity: v }))}
          />
          <MiniSlider
            id="fw-drag"
            label="Air Drag"
            valueLabel={`${settings.airDrag.toFixed(2)}×`}
            min={0.5}
            max={1.8}
            step={0.05}
            value={settings.airDrag}
            accent="light"
            onChange={(v) => onChange((s) => ({ ...s, airDrag: v }))}
          />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
          <button
            type="button"
            aria-pressed={settings.showReflection}
            onClick={() => onChange((s) => ({ ...s, showReflection: !s.showReflection }))}
            className={`cf-tap min-h-[38px] rounded-lg border px-2 py-1.5 text-xs font-semibold ${
              settings.showReflection ? activeBlue : idleBtn
            }`}
          >
            Harbor Water
          </button>
          <button
            type="button"
            aria-pressed={settings.autoShow}
            onClick={() => onChange((s) => ({ ...s, autoShow: !s.autoShow }))}
            className={`cf-tap min-h-[38px] rounded-lg border px-2 py-1.5 text-xs font-semibold ${
              settings.autoShow ? activeOrange : idleBtn
            }`}
          >
            Auto Show
          </button>
        </div>
      </div>
    </>
  );
};

/* ==========================================================================
   MODULE 14 — NAVIER-STOKES SMOKE & WIND TUNNEL CONTROLS
   ========================================================================== */
export const SmokeLabControls: React.FC<{
  settings: SmokeSettings;
  onChange: React.Dispatch<React.SetStateAction<SmokeSettings>>;
}> = ({ settings, onChange }) => (
  <>
    <div className={cardClass}>
      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
        <h3 className="font-display text-sm font-bold text-[#0b1220]">Wind Tunnel Rig</h3>
        <span className="text-xs font-medium text-[#0051c3]">Navier-Stokes</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {(
          [
            ['cylinder-tunnel', 'Kármán Cylinder'],
            ['airfoil-tunnel', 'Airfoil Wing'],
            ['incense', 'Incense Plume'],
            ['dual-jets', 'Colliding Jets'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={settings.flowMode === id}
            onClick={() => onChange((s) => ({ ...s, flowMode: id as SmokeFlowMode }))}
            className={`cf-tap min-h-[38px] rounded-lg border px-2.5 py-2 text-left text-xs ${
              settings.flowMode === id ? activeBlue : idleBtn
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
        {(
          [
            ['silver-incense', 'Silver Incense'],
            ['torch-ember', 'Torch Ember'],
            ['cyan-vapor', 'Cyan Mist'],
            ['vorticity-schlieren', 'Curl Schlieren'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={settings.visualMode === id}
            onClick={() => onChange((s) => ({ ...s, visualMode: id as SmokeVisualMode }))}
            className={`cf-tap min-h-[36px] rounded-lg border px-2.5 py-1.5 text-left text-xs ${
              settings.visualMode === id ? activeOrange : idleBtn
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>

    <div className={cardClass}>
      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
        <h3 className="font-display text-sm font-bold text-[#0b1220]">Fluid &amp; Vorticity</h3>
        <span className="text-xs font-medium text-slate-500">2D Eulerian</span>
      </div>
      <div className="mt-4 space-y-3.5">
        <MiniSlider
          id="smoke-vort"
          label="Vorticity Confinement"
          valueLabel={`${settings.vorticity.toFixed(1)}`}
          min={0}
          max={16}
          step={0.5}
          value={settings.vorticity}
          accent="teal"
          onChange={(v) => onChange((s) => ({ ...s, vorticity: v }))}
        />
        <MiniSlider
          id="smoke-wind"
          label="Inflow Velocity"
          valueLabel={`${settings.windSpeed.toFixed(2)}×`}
          min={0.35}
          max={2.2}
          step={0.05}
          value={settings.windSpeed}
          onChange={(v) => onChange((s) => ({ ...s, windSpeed: v }))}
        />
        <MiniSlider
          id="smoke-buoy"
          label="Thermal Buoyancy"
          valueLabel={`${settings.buoyancy.toFixed(2)}`}
          min={0}
          max={2.2}
          step={0.05}
          value={settings.buoyancy}
          accent="light"
          onChange={(v) => onChange((s) => ({ ...s, buoyancy: v }))}
        />
        <MiniSlider
          id="smoke-diss"
          label="Smoke Persistence"
          valueLabel={`${Math.round(settings.dissipation * 1000) / 10}%`}
          min={0.965}
          max={0.996}
          step={0.001}
          value={settings.dissipation}
          onChange={(v) => onChange((s) => ({ ...s, dissipation: v }))}
        />
        {settings.flowMode === 'airfoil-tunnel' && (
          <MiniSlider
            id="smoke-aoa"
            label="Airfoil Angle of Attack"
            valueLabel={`${settings.airfoilAngle}°`}
            min={-24}
            max={24}
            step={1}
            value={settings.airfoilAngle}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, airfoilAngle: v }))}
          />
        )}
      </div>
    </div>
  </>
);

/* ==========================================================================
   MODULE 15 — 3D ISOMETRIC CITY METROPOLIS CONTROLS
   ========================================================================== */
export const IsometricCityLabControls: React.FC<{
  settings: IsometricCitySettings;
  onChange: React.Dispatch<React.SetStateAction<IsometricCitySettings>>;
}> = ({ settings, onChange }) => {
  const hh = Math.floor(settings.timeOfDay) % 24;
  const mm = Math.round((settings.timeOfDay - Math.floor(settings.timeOfDay)) * 60) % 60;
  const clockLabel = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;

  return (
    <>
      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">Build Tools</h3>
          <span className="text-xs font-medium text-slate-500">Click any plot</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {(
            [
              ['tower', 'Tower +'],
              ['spire', 'Sky Spire'],
              ['park', 'Civic Park'],
              ['canal', 'Canal'],
              ['bulldoze', 'Clear Plot'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={settings.buildTool === id}
              onClick={() => onChange((s) => ({ ...s, buildTool: id as CityBuildTool }))}
              className={`cf-tap min-h-[36px] rounded-lg border px-2 py-1.5 text-xs whitespace-nowrap ${
                settings.buildTool === id ? activeOrange : idleBtn
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
          {CITY_THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={settings.theme === t.id}
              onClick={() => onChange((s) => ({ ...s, theme: t.id as CityThemeId }))}
              className={`cf-tap min-h-[36px] rounded-lg border px-2.5 py-1.5 text-left text-xs ${
                settings.theme === t.id ? activeBlue : idleBtn
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">
            Atmosphere &amp; Skyline
          </h3>
          <span className="font-mono text-xs font-semibold text-[#b84e05] tabular-nums">
            {clockLabel}
          </span>
        </div>
        <div className="mt-4 space-y-3.5">
          <MiniSlider
            id="city-time"
            label="Time of Day"
            valueLabel={clockLabel}
            min={0}
            max={23.75}
            step={0.25}
            value={settings.timeOfDay}
            onChange={(v) => onChange((s) => ({ ...s, timeOfDay: v }))}
          />
          <MiniSlider
            id="city-skyline"
            label="Skyline Height"
            valueLabel={`${settings.skylineScale.toFixed(2)}×`}
            min={0.5}
            max={1.65}
            step={0.05}
            value={settings.skylineScale}
            accent="teal"
            onChange={(v) => onChange((s) => ({ ...s, skylineScale: v }))}
          />
          <MiniSlider
            id="city-traffic"
            label="Boulevard Traffic"
            valueLabel={`${Math.round(settings.trafficDensity * 100)}%`}
            min={0}
            max={1.5}
            step={0.1}
            value={settings.trafficDensity}
            accent="light"
            onChange={(v) => onChange((s) => ({ ...s, trafficDensity: v }))}
          />
          <MiniSlider
            id="city-zoom"
            label="Isometric Zoom"
            valueLabel={`${settings.zoom.toFixed(2)}×`}
            min={0.75}
            max={1.55}
            step={0.05}
            value={settings.zoom}
            onChange={(v) => onChange((s) => ({ ...s, zoom: v }))}
          />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
          <button
            type="button"
            onClick={() =>
              onChange((s) => ({ ...s, autoOrbit: false, cameraQuarter: (s.cameraQuarter + 1) % 4 }))
            }
            className="cf-btn-secondary inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold"
          >
            <RotateCw className="h-3.5 w-3.5 text-[#d45d07]" />
            <span>Rotate 90°</span>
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
