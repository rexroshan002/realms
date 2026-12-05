import React, { useState } from 'react';
import {
  BACK_COLOR_SWATCHES,
  FRONT_COLOR_SWATCHES,
  getOrigamiLesson,
  ORIGAMI_CONTROL_COUNT,
  ORIGAMI_LESSONS,
  PAPER_PATTERNS,
  PAPER_STOCKS,
  SHEET_HARMONIES,
  type OrigamiCameraId,
  type OrigamiSettings,
  type PaperAspectId,
  type SheetHarmonyId,
} from '../lab/modules/origamiLab';

interface OrigamiLabControlsProps {
  settings: OrigamiSettings;
  onChange: React.Dispatch<React.SetStateAction<OrigamiSettings>>;
  isFullscreen: boolean;
}

type OrigamiTabId = 'teach' | 'paper' | 'print' | 'geometry' | 'studio';

const TABS: readonly { id: OrigamiTabId; label: string; count: number }[] = [
  { id: 'teach', label: 'TEACH', count: 6 },
  { id: 'paper', label: 'PAPER', count: 7 },
  { id: 'print', label: 'PRINT', count: 6 },
  { id: 'geometry', label: 'FOLDING', count: 6 },
  { id: 'studio', label: 'STUDIO', count: 5 },
];

const RangeControl: React.FC<{
  id: string;
  label: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  accent?: 'amber' | 'teal';
  onChange: (v: number) => void;
}> = ({ id, label, valueText, min, max, step, value, accent = 'amber', onChange }) => (
  <div>
    <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em]">
      <label htmlFor={id} className="text-white/65">
        {label}
      </label>
      <span className={accent === 'teal' ? 'text-[#19c4b0] tabular-nums' : 'text-[#e69138] tabular-nums'}>
        {valueText}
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
      className="lab-slider mt-1.5"
    />
  </div>
);

const ToggleControl: React.FC<{
  label: string;
  checked: boolean;
  onToggle: () => void;
}> = ({ label, checked, onToggle }) => (
  <div className="flex items-center justify-between border border-white/10 bg-white/[0.02] px-2.5 py-2">
    <span className="font-mono text-[10px] tracking-[0.12em] text-white/75">{label}</span>
    <button
      type="button"
      aria-pressed={checked}
      onClick={onToggle}
      className={`border px-2.5 py-0.5 font-mono text-[9px] tracking-[0.16em] ${
        checked
          ? 'border-[#19c4b0] bg-[#19c4b0]/18 text-[#19c4b0]'
          : 'border-white/20 text-white/55 hover:border-white/40'
      }`}
    >
      {checked ? 'ON' : 'OFF'}
    </button>
  </div>
);

export const OrigamiLabControls: React.FC<OrigamiLabControlsProps> = ({
  settings,
  onChange,
  isFullscreen,
}) => {
  const [activeTab, setActiveTab] = useState<OrigamiTabId>('teach');
  const lesson = getOrigamiLesson(settings.lessonId);
  const stepDef = lesson.steps[Math.min(lesson.steps.length - 1, Math.max(0, settings.currentStep))];

  return (
    <div
      data-testid="origami-controls-root"
      className={
        isFullscreen
          ? 'grid grid-cols-1 gap-4 lg:grid-cols-3'
          : 'flex flex-col gap-3'
      }
    >
      {/* Always-accessible Teacher Step Header + 5-Tab Paper Craft Switcher (30 Controls Total) */}
      <div className={`border border-white/15 bg-[#100d0a] p-4 ${isFullscreen ? 'lg:col-span-3' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.18em]">
          <span className="text-white/60">ORIGAMI TEACHER WORKBENCH</span>
          <span data-testid="origami-control-count" className="text-[#19c4b0] tabular-nums">
            {ORIGAMI_CONTROL_COUNT} PAPER CONTROLS · {settings.sheetCount} SHEET{settings.sheetCount > 1 ? 'S' : ''}
          </span>
        </div>

        {/* 5 Paper-Craft Control Tabs */}
        <div className="mt-3 grid grid-cols-5 gap-1" role="tablist" aria-label="Origami control categories">
          {TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                data-testid={`origami-tab-${t.id}`}
                aria-selected={active}
                onClick={() => setActiveTab(t.id)}
                className={`border py-1.5 font-mono text-[9px] tracking-[0.12em] transition-colors ${
                  active
                    ? 'border-[#e69138] bg-[#e69138]/16 text-white'
                    : 'border-white/12 text-white/60 hover:border-white/35 hover:text-white'
                }`}
              >
                {t.label} ({t.count})
              </button>
            );
          })}
        </div>

        {/* GROUP 1: TEACH & PLAYBACK (6 CONTROLS) */}
        {(activeTab === 'teach' || isFullscreen) && (
          <div className="mt-4 space-y-3 border-t border-white/10 pt-3">
            <div className="font-mono text-[9px] tracking-[0.16em] text-[#e69138]">
              01. LESSONS &amp; FOLD TEACHING (6 CONTROLS)
            </div>

            {/* 1. Lesson Selector (1 to 5 sheets) */}
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {ORIGAMI_LESSONS.map((item) => {
                const active = settings.lessonId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`origami-lesson-${item.id}`}
                    onClick={() =>
                      onChange((s) => ({
                        ...s,
                        lessonId: item.id,
                        sheetCount: item.recommendedSheets,
                        currentStep: Math.min(2, item.steps.length - 1),
                        stepProgress: 0.78,
                        autoTeach: false,
                      }))
                    }
                    className={`border px-2 py-1.5 text-left font-mono transition-colors ${
                      active
                        ? 'border-[#19c4b0] bg-[#19c4b0]/15 text-white'
                        : 'border-white/12 text-white/70 hover:border-white/35 hover:text-white'
                    }`}
                  >
                    <div className="truncate text-[10px]">{item.label}</div>
                    <div className="truncate text-[9px] text-white/45">{item.japaneseName}</div>
                  </button>
                );
              })}
            </div>

            {/* 2. Sheet Count (1 to 5 sheets) */}
            <RangeControl
              id="origami-sheets"
              label="2. PAPER SHEETS (1 – 5 MAX)"
              valueText={`${settings.sheetCount} SHEET${settings.sheetCount > 1 ? 'S' : ''}`}
              min={1}
              max={5}
              step={1}
              value={settings.sheetCount}
              accent="teal"
              onChange={(v) => onChange((s) => ({ ...s, sheetCount: Math.round(v) }))}
            />

            {/* 3. Step Chips */}
            <div>
              <div className="flex items-center justify-between font-mono text-[10px] text-white/60">
                <span>3. LESSON STEPS</span>
                <span className="text-[#e69138]">
                  STEP {settings.currentStep + 1} OF {lesson.steps.length}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {lesson.steps.map((st, idx) => (
                  <button
                    key={st.stepNumber}
                    type="button"
                    onClick={() =>
                      onChange((s) => ({ ...s, currentStep: idx, stepProgress: 0.85, autoTeach: false }))
                    }
                    className={`border px-2 py-1 font-mono text-[10px] ${
                      settings.currentStep === idx
                        ? 'border-[#e69138] bg-[#e69138]/20 text-white'
                        : idx < settings.currentStep
                          ? 'border-[#19c4b0]/45 text-[#19c4b0]'
                          : 'border-white/12 text-white/55 hover:border-white/30'
                    }`}
                  >
                    {st.stepNumber}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 font-sans text-[11px] text-white/65">
                <strong className="font-mono text-[10px] text-[#19c4b0]">TIP:</strong> {stepDef.tip}
              </p>
            </div>

            {/* 4. Live Fold Scrubber */}
            <RangeControl
              id="origami-scrub"
              label="4. LIVE FOLD ANGLE SCRUBBER"
              valueText={`${Math.round(settings.stepProgress * 100)}%`}
              min={0}
              max={1}
              step={0.01}
              value={settings.stepProgress}
              onChange={(v) => onChange((s) => ({ ...s, stepProgress: v, autoTeach: false }))}
            />

            {/* 5. Fold Animation Speed */}
            <RangeControl
              id="origami-speed"
              label="5. TEACHER FOLD PACE"
              valueText={`${settings.foldSpeed.toFixed(2)}X`}
              min={0.25}
              max={2.5}
              step={0.05}
              value={settings.foldSpeed}
              accent="teal"
              onChange={(v) => onChange((s) => ({ ...s, foldSpeed: v }))}
            />

            {/* 6. Auto-Play Teacher Toggle */}
            <ToggleControl
              label="6. AUTO-PLAY YOUTUBE TEACHER"
              checked={settings.autoTeach}
              onToggle={() => onChange((s) => ({ ...s, autoTeach: !s.autoTeach }))}
            />
          </div>
        )}

        {/* GROUP 2: PAPER MATERIAL & STOCK (7 CONTROLS) */}
        {(activeTab === 'paper' || isFullscreen) && (
          <div className="mt-4 space-y-3 border-t border-white/10 pt-3">
            <div className="font-mono text-[9px] tracking-[0.16em] text-[#19c4b0]">
              02. PAPER STOCK &amp; PHYSICS (7 CONTROLS)
            </div>

            {/* 7. Paper Stock Type */}
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {PAPER_STOCKS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() =>
                    onChange((s) => ({ ...s, paperStock: st.id, paperGsm: st.defaultGsm }))
                  }
                  className={`border px-2 py-1.5 font-mono text-[10px] ${
                    settings.paperStock === st.id
                      ? 'border-[#e69138] bg-[#e69138]/16 text-white'
                      : 'border-white/12 text-white/65 hover:border-white/35'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {/* 8–13. Physical Paper Sliders */}
            <RangeControl
              id="origami-gsm"
              label="8. PAPER WEIGHT / THICKNESS"
              valueText={`${settings.paperGsm} GSM`}
              min={40}
              max={300}
              step={5}
              value={settings.paperGsm}
              onChange={(v) => onChange((s) => ({ ...s, paperGsm: Math.round(v) }))}
            />
            <RangeControl
              id="origami-grain"
              label="9. PULP FIBER GRAIN"
              valueText={`${Math.round(settings.fiberGrain * 100)}%`}
              min={0}
              max={1}
              step={0.05}
              value={settings.fiberGrain}
              accent="teal"
              onChange={(v) => onChange((s) => ({ ...s, fiberGrain: v }))}
            />
            <RangeControl
              id="origami-sheen"
              label="10. SURFACE GLOSS / SHEEN"
              valueText={`${Math.round(settings.surfaceSheen * 100)}%`}
              min={0}
              max={1}
              step={0.05}
              value={settings.surfaceSheen}
              onChange={(v) => onChange((s) => ({ ...s, surfaceSheen: v }))}
            />
            <RangeControl
              id="origami-translucency"
              label="11. BACKLIT TRANSLUCENCY"
              valueText={`${Math.round(settings.translucency * 100)}%`}
              min={0}
              max={1}
              step={0.05}
              value={settings.translucency}
              accent="teal"
              onChange={(v) => onChange((s) => ({ ...s, translucency: v }))}
            />
            <RangeControl
              id="origami-stiffness"
              label="12. PAPER STIFFNESS / MEMORY"
              valueText={`${Math.round(settings.stiffness * 100)}%`}
              min={0}
              max={1}
              step={0.05}
              value={settings.stiffness}
              onChange={(v) => onChange((s) => ({ ...s, stiffness: v }))}
            />
            <RangeControl
              id="origami-edge"
              label="13. DECKLED EDGE WEAR"
              valueText={`${Math.round(settings.edgeWear * 100)}%`}
              min={0}
              max={1}
              step={0.05}
              value={settings.edgeWear}
              accent="teal"
              onChange={(v) => onChange((s) => ({ ...s, edgeWear: v }))}
            />
          </div>
        )}

        {/* GROUP 3: COLOR & SURFACE PRINT (6 CONTROLS) */}
        {(activeTab === 'print' || isFullscreen) && (
          <div className="mt-4 space-y-3 border-t border-white/10 pt-3">
            <div className="font-mono text-[9px] tracking-[0.16em] text-[#e69138]">
              03. COLOR &amp; SURFACE PRINT (6 CONTROLS)
            </div>

            {/* 14. Front Paper Swatches */}
            <div>
              <div className="font-mono text-[10px] text-white/60">14. FRONT SHEET COLOR</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {FRONT_COLOR_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    title={sw.label}
                    aria-label={`Front color ${sw.label}`}
                    onClick={() => onChange((s) => ({ ...s, frontColor: sw.hex }))}
                    className={`h-6 w-6 border ${
                      settings.frontColor === sw.hex ? 'border-white scale-110' : 'border-white/25'
                    }`}
                    style={{ backgroundColor: sw.hex }}
                  />
                ))}
              </div>
            </div>

            {/* 15. Back Kami Backing Swatches */}
            <div>
              <div className="font-mono text-[10px] text-white/60">15. DUO-TONE BACK COLOR</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {BACK_COLOR_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    title={sw.label}
                    aria-label={`Back color ${sw.label}`}
                    onClick={() => onChange((s) => ({ ...s, backColor: sw.hex }))}
                    className={`h-6 w-6 border ${
                      settings.backColor === sw.hex ? 'border-[#19c4b0] scale-110' : 'border-white/25'
                    }`}
                    style={{ backgroundColor: sw.hex }}
                  />
                ))}
              </div>
            </div>

            {/* 16. Print Pattern */}
            <div>
              <div className="font-mono text-[10px] text-white/60">16. TRADITIONAL PRINT PATTERN</div>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {PAPER_PATTERNS.map((pat) => (
                  <button
                    key={pat.id}
                    type="button"
                    onClick={() => onChange((s) => ({ ...s, printPattern: pat.id }))}
                    className={`border px-2 py-1.5 font-mono text-[10px] ${
                      settings.printPattern === pat.id
                        ? 'border-[#19c4b0] bg-[#19c4b0]/16 text-white'
                        : 'border-white/12 text-white/65 hover:border-white/35'
                    }`}
                  >
                    {pat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 17. Pattern Scale */}
            <RangeControl
              id="origami-pat-scale"
              label="17. PRINT MOTIF SCALE"
              valueText={`${settings.patternScale.toFixed(2)}X`}
              min={0.5}
              max={2.5}
              step={0.1}
              value={settings.patternScale}
              onChange={(v) => onChange((s) => ({ ...s, patternScale: v }))}
            />

            {/* 18. Multi-Sheet Palette Harmony */}
            <div>
              <div className="font-mono text-[10px] text-white/60">18. MULTI-SHEET PALETTE (2–5 SHEETS)</div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {(Object.keys(SHEET_HARMONIES) as SheetHarmonyId[]).map((hId) => (
                  <button
                    key={hId}
                    type="button"
                    onClick={() => onChange((s) => ({ ...s, sheetHarmony: hId }))}
                    className={`border px-2 py-1 font-mono text-[9px] uppercase ${
                      settings.sheetHarmony === hId
                        ? 'border-[#e69138] bg-[#e69138]/16 text-white'
                        : 'border-white/12 text-white/60'
                    }`}
                  >
                    {hId}
                  </button>
                ))}
              </div>
            </div>

            {/* 19. Crease Ink Opacity */}
            <RangeControl
              id="origami-crease-ink"
              label="19. CREASE GUIDE INK OPACITY"
              valueText={`${Math.round(settings.creaseInkOpacity * 100)}%`}
              min={0}
              max={1}
              step={0.05}
              value={settings.creaseInkOpacity}
              accent="teal"
              onChange={(v) => onChange((s) => ({ ...s, creaseInkOpacity: v }))}
            />
          </div>
        )}

        {/* GROUP 4: FOLDING GEOMETRY & GUIDES (6 CONTROLS) */}
        {(activeTab === 'geometry' || isFullscreen) && (
          <div className="mt-4 space-y-2.5 border-t border-white/10 pt-3">
            <div className="font-mono text-[9px] tracking-[0.16em] text-[#19c4b0]">
              04. FOLDING GEOMETRY &amp; GUIDES (6 CONTROLS)
            </div>
            <ToggleControl
              label="20. VALLEY / MOUNTAIN CREASE LINES"
              checked={settings.showValleyMountain}
              onToggle={() => onChange((s) => ({ ...s, showValleyMountain: !s.showValleyMountain }))}
            />
            <ToggleControl
              label="21. 3D ANIMATED FOLD ARROWS"
              checked={settings.showFoldArrows}
              onToggle={() => onChange((s) => ({ ...s, showFoldArrows: !s.showFoldArrows }))}
            />
            <RangeControl
              id="origami-sharpness"
              label="22. CREASE SHARPNESS"
              valueText={`${Math.round(settings.creaseSharpness * 100)}%`}
              min={0}
              max={1}
              step={0.05}
              value={settings.creaseSharpness}
              onChange={(v) => onChange((s) => ({ ...s, creaseSharpness: v }))}
            />
            <RangeControl
              id="origami-explode"
              label="23. EXPLODE MULTI-SHEET ASSEMBLY"
              valueText={`${Math.round(settings.explodeAssembly * 100)}%`}
              min={0}
              max={1}
              step={0.05}
              value={settings.explodeAssembly}
              accent="teal"
              onChange={(v) => onChange((s) => ({ ...s, explodeAssembly: v }))}
            />
            <div>
              <div className="font-mono text-[10px] text-white/60">24. PAPER ASPECT RATIO</div>
              <div className="mt-1.5 grid grid-cols-4 gap-1">
                {(['square', 'a4', 'letter', 'strip'] as PaperAspectId[]).map((asp) => (
                  <button
                    key={asp}
                    type="button"
                    onClick={() => onChange((s) => ({ ...s, aspectRatio: asp }))}
                    className={`border py-1 font-mono text-[9px] uppercase ${
                      settings.aspectRatio === asp
                        ? 'border-[#e69138] bg-[#e69138]/16 text-white'
                        : 'border-white/12 text-white/60'
                    }`}
                  >
                    {asp}
                  </button>
                ))}
              </div>
            </div>
            <ToggleControl
              label="25. X-RAY FLAT CREASE PATTERN (CP)"
              checked={settings.xrayCreasePattern}
              onToggle={() => onChange((s) => ({ ...s, xrayCreasePattern: !s.xrayCreasePattern }))}
            />
          </div>
        )}

        {/* GROUP 5: CAMERA & STUDIO DESK (5 CONTROLS) */}
        {(activeTab === 'studio' || isFullscreen) && (
          <div className="mt-4 space-y-2.5 border-t border-white/10 pt-3">
            <div className="font-mono text-[9px] tracking-[0.16em] text-[#e69138]">
              05. CAMERA &amp; STUDIO DESK (5 CONTROLS)
            </div>
            <div>
              <div className="font-mono text-[10px] text-white/60">26. STUDIO CAMERA ANGLE</div>
              <div className="mt-1.5 grid grid-cols-5 gap-1">
                {(['teacher', 'overhead', 'side', 'isometric', 'under'] as OrigamiCameraId[]).map((cam) => (
                  <button
                    key={cam}
                    type="button"
                    onClick={() => onChange((s) => ({ ...s, cameraPreset: cam }))}
                    className={`border py-1 font-mono text-[9px] uppercase ${
                      settings.cameraPreset === cam
                        ? 'border-[#19c4b0] bg-[#19c4b0]/16 text-white'
                        : 'border-white/12 text-white/60'
                    }`}
                  >
                    {cam}
                  </button>
                ))}
              </div>
            </div>
            <ToggleControl
              label="27. AUTO-TURNTABLE ORBIT"
              checked={settings.autoTurntable}
              onToggle={() => onChange((s) => ({ ...s, autoTurntable: !s.autoTurntable }))}
            />
            <RangeControl
              id="origami-warmth"
              label="28. LAMP WARMTH (COOL – TUNGSTEN)"
              valueText={`${Math.round(settings.lightWarmth * 100)}%`}
              min={0}
              max={1}
              step={0.05}
              value={settings.lightWarmth}
              onChange={(v) => onChange((s) => ({ ...s, lightWarmth: v }))}
            />
            <RangeControl
              id="origami-shadow"
              label="29. STUDIO SHADOW DEPTH"
              valueText={`${Math.round(settings.shadowDepth * 100)}%`}
              min={0}
              max={1}
              step={0.05}
              value={settings.shadowDepth}
              accent="teal"
              onChange={(v) => onChange((s) => ({ ...s, shadowDepth: v }))}
            />
            <ToggleControl
              label="30. ARCHITECT CUTTING MAT GRID"
              checked={settings.showCuttingMat}
              onToggle={() => onChange((s) => ({ ...s, showCuttingMat: !s.showCuttingMat }))}
            />
          </div>
        )}
      </div>
    </div>
  );
};
