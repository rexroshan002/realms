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
  { id: 'teach', label: 'Teach', count: 6 },
  { id: 'paper', label: 'Paper', count: 7 },
  { id: 'print', label: 'Print', count: 6 },
  { id: 'geometry', label: 'Folding', count: 6 },
  { id: 'studio', label: 'Studio', count: 5 },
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
    <div className="flex items-center justify-between gap-2 text-xs">
      <label htmlFor={id} className="font-medium text-slate-700">
        {label}
      </label>
      <span
        className={`font-mono text-xs font-semibold tabular-nums ${
          accent === 'teal' ? 'text-[#0051c3]' : 'text-[#b84e05]'
        }`}
      >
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
      className="lab-slider mt-2"
    />
  </div>
);

const ToggleControl: React.FC<{
  label: string;
  checked: boolean;
  onToggle: () => void;
}> = ({ label, checked, onToggle }) => (
  <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/75 px-3 py-2">
    <span className="text-xs font-medium text-slate-700">{label}</span>
    <button
      type="button"
      aria-pressed={checked}
      onClick={onToggle}
      className={`cf-tap min-h-[32px] rounded-md border px-3 py-1 text-xs font-semibold transition-colors ${
        checked
          ? 'border-[#0051c3] bg-blue-50 text-[#0051c3]'
          : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-100'
      }`}
    >
      {checked ? 'On' : 'Off'}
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
        isFullscreen ? 'grid grid-cols-1 gap-4 lg:grid-cols-3' : 'flex flex-col gap-3'
      }
    >
      <div
        className={`rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${
          isFullscreen ? 'lg:col-span-3' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">
            Origami Teacher Workbench
          </h3>
          <span
            data-testid="origami-control-count"
            className="font-mono text-xs font-semibold text-[#0051c3] tabular-nums"
          >
            {ORIGAMI_CONTROL_COUNT} Controls · {settings.sheetCount} Sheet
            {settings.sheetCount > 1 ? 's' : ''}
          </span>
        </div>

        {/* 5 Paper-Craft Control Tabs */}
        <div
          className="mt-3 grid grid-cols-5 gap-1.5"
          role="tablist"
          aria-label="Origami control categories"
        >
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
                className={`cf-tap min-h-[36px] rounded-lg border py-1.5 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-[#d45d07] bg-orange-50 text-[#9a3412]'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0b1220]'
                }`}
              >
                {t.label} ({t.count})
              </button>
            );
          })}
        </div>

        {/* GROUP 1: TEACH & PLAYBACK (6 CONTROLS) */}
        {(activeTab === 'teach' || isFullscreen) && (
          <div className="mt-4 space-y-3.5 border-t border-slate-200 pt-3.5">
            <div className="text-xs font-bold text-[#d45d07]">
              Lessons &amp; Fold Teaching (6 Controls)
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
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
                    className={`cf-tap min-h-[44px] rounded-lg border px-2.5 py-2 text-left transition-colors ${
                      active
                        ? 'border-[#0051c3] bg-blue-50 text-[#0b1220]'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="truncate text-xs font-semibold">{item.label}</div>
                    <div className="truncate text-[11px] text-slate-500">{item.japaneseName}</div>
                  </button>
                );
              })}
            </div>

            <RangeControl
              id="origami-sheets"
              label="2. Paper Sheets (1 – 5 max)"
              valueText={`${settings.sheetCount} sheet${settings.sheetCount > 1 ? 's' : ''}`}
              min={1}
              max={5}
              step={1}
              value={settings.sheetCount}
              accent="teal"
              onChange={(v) => onChange((s) => ({ ...s, sheetCount: Math.round(v) }))}
            />

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">3. Lesson Steps</span>
                <span className="font-mono text-xs font-semibold text-[#b84e05]">
                  Step {settings.currentStep + 1} of {lesson.steps.length}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {lesson.steps.map((st, idx) => (
                  <button
                    key={st.stepNumber}
                    type="button"
                    onClick={() =>
                      onChange((s) => ({ ...s, currentStep: idx, stepProgress: 0.85, autoTeach: false }))
                    }
                    className={`cf-tap min-h-[34px] min-w-[34px] rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold ${
                      settings.currentStep === idx
                        ? 'border-[#d45d07] bg-orange-50 text-[#9a3412]'
                        : idx < settings.currentStep
                          ? 'border-blue-200 bg-blue-50 text-[#0051c3]'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {st.stepNumber}
                  </button>
                ))}
              </div>
              <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-700">
                <strong className="font-semibold text-[#0051c3]">Tip: </strong>
                {stepDef.tip}
              </p>
            </div>

            <RangeControl
              id="origami-scrub"
              label="4. Live Fold Angle Scrubber"
              valueText={`${Math.round(settings.stepProgress * 100)}%`}
              min={0}
              max={1}
              step={0.01}
              value={settings.stepProgress}
              onChange={(v) => onChange((s) => ({ ...s, stepProgress: v, autoTeach: false }))}
            />

            <RangeControl
              id="origami-speed"
              label="5. Teacher Fold Pace"
              valueText={`${settings.foldSpeed.toFixed(2)}×`}
              min={0.25}
              max={2.5}
              step={0.05}
              value={settings.foldSpeed}
              accent="teal"
              onChange={(v) => onChange((s) => ({ ...s, foldSpeed: v }))}
            />

            <ToggleControl
              label="6. Auto-Play Step Teacher"
              checked={settings.autoTeach}
              onToggle={() => onChange((s) => ({ ...s, autoTeach: !s.autoTeach }))}
            />
          </div>
        )}

        {/* GROUP 2: PAPER MATERIAL & STOCK (7 CONTROLS) */}
        {(activeTab === 'paper' || isFullscreen) && (
          <div className="mt-4 space-y-3.5 border-t border-slate-200 pt-3.5">
            <div className="text-xs font-bold text-[#0051c3]">
              Paper Stock &amp; Physics (7 Controls)
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {PAPER_STOCKS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() =>
                    onChange((s) => ({ ...s, paperStock: st.id, paperGsm: st.defaultGsm }))
                  }
                  className={`cf-tap min-h-[38px] rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                    settings.paperStock === st.id
                      ? 'border-[#d45d07] bg-orange-50 font-semibold text-[#9a3412]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <RangeControl
              id="origami-gsm"
              label="8. Paper Weight / Thickness"
              valueText={`${settings.paperGsm} gsm`}
              min={40}
              max={300}
              step={5}
              value={settings.paperGsm}
              onChange={(v) => onChange((s) => ({ ...s, paperGsm: Math.round(v) }))}
            />
            <RangeControl
              id="origami-grain"
              label="9. Pulp Fiber Grain"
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
              label="10. Surface Gloss / Sheen"
              valueText={`${Math.round(settings.surfaceSheen * 100)}%`}
              min={0}
              max={1}
              step={0.05}
              value={settings.surfaceSheen}
              onChange={(v) => onChange((s) => ({ ...s, surfaceSheen: v }))}
            />
            <RangeControl
              id="origami-translucency"
              label="11. Backlit Translucency"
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
              label="12. Paper Stiffness / Memory"
              valueText={`${Math.round(settings.stiffness * 100)}%`}
              min={0}
              max={1}
              step={0.05}
              value={settings.stiffness}
              onChange={(v) => onChange((s) => ({ ...s, stiffness: v }))}
            />
            <RangeControl
              id="origami-edge"
              label="13. Deckled Edge Wear"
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
          <div className="mt-4 space-y-3.5 border-t border-slate-200 pt-3.5">
            <div className="text-xs font-bold text-[#d45d07]">
              Color &amp; Surface Print (6 Controls)
            </div>

            <div>
              <div className="text-xs font-medium text-slate-700">14. Front Sheet Color</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {FRONT_COLOR_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    title={sw.label}
                    aria-label={`Front color ${sw.label}`}
                    onClick={() => onChange((s) => ({ ...s, frontColor: sw.hex }))}
                    className={`h-7 w-7 rounded-lg border-2 transition-transform ${
                      settings.frontColor === sw.hex
                        ? 'scale-110 border-[#0b1220] shadow-xs'
                        : 'border-slate-300 hover:scale-105'
                    }`}
                    style={{ backgroundColor: sw.hex }}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-700">15. Duo-Tone Back Color</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {BACK_COLOR_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    title={sw.label}
                    aria-label={`Back color ${sw.label}`}
                    onClick={() => onChange((s) => ({ ...s, backColor: sw.hex }))}
                    className={`h-7 w-7 rounded-lg border-2 transition-transform ${
                      settings.backColor === sw.hex
                        ? 'scale-110 border-[#0051c3] shadow-xs'
                        : 'border-slate-300 hover:scale-105'
                    }`}
                    style={{ backgroundColor: sw.hex }}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-700">16. Traditional Print Pattern</div>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {PAPER_PATTERNS.map((pat) => (
                  <button
                    key={pat.id}
                    type="button"
                    onClick={() => onChange((s) => ({ ...s, printPattern: pat.id }))}
                    className={`cf-tap min-h-[36px] rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                      settings.printPattern === pat.id
                        ? 'border-[#0051c3] bg-blue-50 font-semibold text-[#0051c3]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {pat.label}
                  </button>
                ))}
              </div>
            </div>

            <RangeControl
              id="origami-pat-scale"
              label="17. Print Motif Scale"
              valueText={`${settings.patternScale.toFixed(2)}×`}
              min={0.5}
              max={2.5}
              step={0.1}
              value={settings.patternScale}
              onChange={(v) => onChange((s) => ({ ...s, patternScale: v }))}
            />

            <div>
              <div className="text-xs font-medium text-slate-700">
                18. Multi-Sheet Palette (2–5 Sheets)
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(Object.keys(SHEET_HARMONIES) as SheetHarmonyId[]).map((hId) => (
                  <button
                    key={hId}
                    type="button"
                    onClick={() => onChange((s) => ({ ...s, sheetHarmony: hId }))}
                    className={`cf-tap min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-medium capitalize ${
                      settings.sheetHarmony === hId
                        ? 'border-[#d45d07] bg-orange-50 font-semibold text-[#9a3412]'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {hId}
                  </button>
                ))}
              </div>
            </div>

            <RangeControl
              id="origami-crease-ink"
              label="19. Crease Guide Ink Opacity"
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
          <div className="mt-4 space-y-3 border-t border-slate-200 pt-3.5">
            <div className="text-xs font-bold text-[#0051c3]">
              Folding Geometry &amp; Guides (6 Controls)
            </div>
            <ToggleControl
              label="20. Valley / Mountain Crease Lines"
              checked={settings.showValleyMountain}
              onToggle={() => onChange((s) => ({ ...s, showValleyMountain: !s.showValleyMountain }))}
            />
            <ToggleControl
              label="21. 3D Animated Fold Arrows"
              checked={settings.showFoldArrows}
              onToggle={() => onChange((s) => ({ ...s, showFoldArrows: !s.showFoldArrows }))}
            />
            <RangeControl
              id="origami-sharpness"
              label="22. Crease Sharpness"
              valueText={`${Math.round(settings.creaseSharpness * 100)}%`}
              min={0}
              max={1}
              step={0.05}
              value={settings.creaseSharpness}
              onChange={(v) => onChange((s) => ({ ...s, creaseSharpness: v }))}
            />
            <RangeControl
              id="origami-explode"
              label="23. Explode Multi-Sheet Assembly"
              valueText={`${Math.round(settings.explodeAssembly * 100)}%`}
              min={0}
              max={1}
              step={0.05}
              value={settings.explodeAssembly}
              accent="teal"
              onChange={(v) => onChange((s) => ({ ...s, explodeAssembly: v }))}
            />
            <div>
              <div className="text-xs font-medium text-slate-700">24. Paper Aspect Ratio</div>
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {(['square', 'a4', 'letter', 'strip'] as PaperAspectId[]).map((asp) => (
                  <button
                    key={asp}
                    type="button"
                    onClick={() => onChange((s) => ({ ...s, aspectRatio: asp }))}
                    className={`cf-tap min-h-[34px] rounded-lg border py-1 text-xs font-medium capitalize ${
                      settings.aspectRatio === asp
                        ? 'border-[#d45d07] bg-orange-50 font-semibold text-[#9a3412]'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {asp}
                  </button>
                ))}
              </div>
            </div>
            <ToggleControl
              label="25. X-Ray Flat Crease Pattern (CP)"
              checked={settings.xrayCreasePattern}
              onToggle={() => onChange((s) => ({ ...s, xrayCreasePattern: !s.xrayCreasePattern }))}
            />
          </div>
        )}

        {/* GROUP 5: CAMERA & STUDIO DESK (5 CONTROLS) */}
        {(activeTab === 'studio' || isFullscreen) && (
          <div className="mt-4 space-y-3 border-t border-slate-200 pt-3.5">
            <div className="text-xs font-bold text-[#d45d07]">
              Camera &amp; Studio Desk (5 Controls)
            </div>
            <div>
              <div className="text-xs font-medium text-slate-700">26. Studio Camera Angle</div>
              <div className="mt-2 grid grid-cols-5 gap-1.5">
                {(['teacher', 'overhead', 'side', 'isometric', 'under'] as OrigamiCameraId[]).map(
                  (cam) => (
                    <button
                      key={cam}
                      type="button"
                      onClick={() => onChange((s) => ({ ...s, cameraPreset: cam }))}
                      className={`cf-tap min-h-[34px] rounded-lg border py-1 text-[11px] font-medium capitalize ${
                        settings.cameraPreset === cam
                          ? 'border-[#0051c3] bg-blue-50 font-semibold text-[#0051c3]'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {cam}
                    </button>
                  ),
                )}
              </div>
            </div>
            <ToggleControl
              label="27. Auto-Turntable Orbit"
              checked={settings.autoTurntable}
              onToggle={() => onChange((s) => ({ ...s, autoTurntable: !s.autoTurntable }))}
            />
            <RangeControl
              id="origami-warmth"
              label="28. Lamp Warmth (Cool – Warm)"
              valueText={`${Math.round(settings.lightWarmth * 100)}%`}
              min={0}
              max={1}
              step={0.05}
              value={settings.lightWarmth}
              onChange={(v) => onChange((s) => ({ ...s, lightWarmth: v }))}
            />
            <RangeControl
              id="origami-shadow"
              label="29. Studio Shadow Depth"
              valueText={`${Math.round(settings.shadowDepth * 100)}%`}
              min={0}
              max={1}
              step={0.05}
              value={settings.shadowDepth}
              accent="teal"
              onChange={(v) => onChange((s) => ({ ...s, shadowDepth: v }))}
            />
            <ToggleControl
              label="30. Architect Cutting Mat Grid"
              checked={settings.showCuttingMat}
              onToggle={() => onChange((s) => ({ ...s, showCuttingMat: !s.showCuttingMat }))}
            />
          </div>
        )}
      </div>
    </div>
  );
};
