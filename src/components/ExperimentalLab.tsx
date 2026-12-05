import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Download,
  Droplets,
  Fish,
  Grid3X3,
  Hammer,
  Hand,
  Layers,
  Maximize2,
  Minimize2,
  Mountain,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  Trash2,
  Upload,
  Zap,
} from 'lucide-react';
import { CHAPTERS, type ChapterStyleId } from '../data/chapters';
import {
  createDefaultLabParams,
  getPaletteById,
  LAB_BOUNDS,
  LAB_PALETTES,
  type LabParams,
} from '../lab/config';
import {
  createSimulationState,
  renderLabFrame,
  type LabSimulationState,
  type PointerState,
} from '../lab/renderers';
import {
  applyInkTool,
  CHEMICAL_COUNT,
  createDefaultInkSettings,
  createInkSimState,
  inspectInkCell,
  renderInkLab,
  stepInkPhysics,
  triggerAlchemyExperiment,
  triggerInkPreset,
  triggerReactionPair,
  type InkCellProbe,
  type InkPresetId,
  type InkSettings,
  type InkSimState,
  type ReactionLogItem,
} from '../lab/modules/inkPhysics';
import { InkLabControls } from './InkLabControls';
import {
  createDefaultMatrixSettings,
  createMatrixSimState,
  MATRIX_THEMES,
  stepAndRenderMatrix,
  triggerMatrixEmp,
  type MatrixCharset,
  type MatrixSettings,
  type MatrixSimState,
} from '../lab/modules/matrixEngine';
import {
  CHROME_ENVS,
  createChromeOrbState,
  createDefaultChromeSettings,
  touchChromeOrb3D,
  type ChromeEnvId,
  type ChromeOrbSettings,
  type ChromeOrbState,
} from '../lab/modules/chromeOrbPhysics';
import {
  buildProceduralWireframeField,
  buildWireframeFieldFromImage,
  createDefaultWireframeSettings,
  createWireframeViewState,
  renderWireframeLab,
  WIREFRAME_INKS,
  WIREFRAME_SPECIMENS,
  type WireframeInkId,
  type WireframeMode,
  type WireframeSettings,
  type WireframeSpecimenId,
  type WireframeViewState,
} from '../lab/modules/wireframeProcessor';
import {
  buildStainedGlassState,
  createDefaultStainedGlassSettings,
  GLASS_TEMPLATES,
  healStainedGlass,
  renderStainedGlassLab,
  stepStainedGlassPhysics,
  strikeStainedGlass,
  type GlassBreakMode,
  type GlassTemplateId,
  type StainedGlassSettings,
  type StainedGlassState,
} from '../lab/modules/stainedGlassEngine';
import {
  createBoidsSimState,
  createDefaultBoidsSettings,
  dropBoidsPellet,
  renderBoidsLab,
  spawnRipple,
  stepBoidsPhysics,
  type BoidsSettings,
  type BoidsSimState,
} from '../lab/modules/boidsLab';
import {
  AURORA_SPECIES,
  createAuroraState,
  createDefaultAuroraSettings,
  renderAuroraLab,
  stepAuroraState,
  triggerAuroraSubstorm,
  type AuroraSettings,
  type AuroraState,
} from '../lab/modules/auroraLab';
import {
  createDefaultLowPolySettings,
  type LowPolySettings,
} from '../lab/modules/lowPolyLab';
import {
  createDefaultOrigamiSettings,
  getOrigamiLesson,
  ORIGAMI_CONTROL_COUNT,
  type OrigamiSettings,
} from '../lab/modules/origamiLab';
import {
  buildPresetVoronoiField,
  buildVoronoiFieldFromImageData,
  createDefaultVoronoiSettings,
  createVoronoiSimState,
  relaxVoronoiSites,
  renderVoronoiLab,
  stepVoronoiState,
  type VoronoiImageField,
  type VoronoiSettings,
  type VoronoiSimState,
} from '../lab/modules/voronoiLab';
import { ChromeOrb3D } from './ChromeOrb3D';
import { LowPoly3D } from './LowPoly3D';
import { Origami3D } from './Origami3D';
import { OrigamiLabControls } from './OrigamiLabControls';
import {
  AuroraLabControls,
  BoidsLabControls,
  LowPolyLabControls,
  VoronoiLabControls,
} from './LabModuleControlsExtra';

interface ExperimentalLabProps {
  activeStyle: ChapterStyleId;
  onSelectStyle: (style: ChapterStyleId) => void;
  reducedMotion: boolean;
  onFullscreenChange?: (fullscreen: boolean) => void;
}

const FLAGSHIP_MODULES: readonly {
  id: ChapterStyleId;
  num: string;
  label: string;
  discipline: string;
  hint: string;
}[] = [
  {
    id: 'ink',
    num: '01',
    label: 'INK',
    discipline: `${CHEMICAL_COUNT} CHEMICALS`,
    hint: 'TOUCH TO POUR & MIX · OPEN "WHAT IS THIS?" FOR WIKI & 1-CLICK REACTIONS',
  },
  {
    id: 'matrix-rain',
    num: '02',
    label: 'MATRIX RAIN',
    discipline: 'HACKER DECK',
    hint: 'SWEEP CURSOR TO DECRYPT · CLICK TO FIRE EMP SHOCKWAVE',
  },
  {
    id: 'chrome',
    num: '03',
    label: 'CHROME ORB',
    discipline: '3D DARK ORB',
    hint: 'PRESS & DRAG ON ORB FOR SOLID-LIQUID MELT · DRAG OUTSIDE TO ORBIT 3D',
  },
  {
    id: 'wireframe',
    num: '04',
    label: 'WIREFRAME',
    discipline: 'WHITE MESH',
    hint: 'DRAG TO ORBIT 3D · UPLOAD ANY IMAGE (AUTO-ISOLATES WHITE BG)',
  },
  {
    id: 'stained-glass',
    num: '05',
    label: 'STAINED GLASS',
    discipline: 'FRACTURE LAB',
    hint: 'CLICK ANYWHERE ON GLASS TO CRACK & SHATTER · UPLOAD ANY IMAGE',
  },
  {
    id: 'boids',
    num: '06',
    label: 'BOIDS',
    discipline: 'FISH ECOLOGY',
    hint: 'CLICK POND TO DROP FOOD PELLETS · SWITCH SPECIES & PREDATOR MODES',
  },
  {
    id: 'aurora',
    num: '07',
    label: 'AURORA',
    discipline: '6 NIGHT SPECIES',
    hint: 'EXPLORE 6 REAL AURORA SPECIES · MOVE CURSOR TO SHIFT MAGNETIC ZENITH',
  },
  {
    id: 'low-poly',
    num: '08',
    label: 'LOW POLY',
    discipline: '3D FRACTURE',
    hint: 'CLICK 3D TERRAIN TO DETONATE SEISMIC SHATTER · DRAG TO ORBIT WORLD',
  },
  {
    id: 'origami',
    num: '09',
    label: 'ORIGAMI',
    discipline: `TEACHER · ${ORIGAMI_CONTROL_COUNT}`,
    hint: 'FOLLOW ANIMATED 3D FOLD ARROWS · DRAG TO ORBIT · 1–5 SHEETS & 30 CONTROLS',
  },
  {
    id: 'voronoi',
    num: '10',
    label: 'VORONOI',
    discipline: 'GRASSHOPPER 2D',
    hint: 'UPLOAD ANY IMAGE FOR MOVING PARAMETRIC VORONOI · DRAG TO WARP CELLS',
  },
] as const;

const FLAGSHIP_IDS = new Set<ChapterStyleId>(FLAGSHIP_MODULES.map((m) => m.id));
const THREE_D_STYLES = new Set<ChapterStyleId>(['chrome', 'low-poly', 'origami']);

interface SliderRowProps {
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

const SliderRow: React.FC<SliderRowProps> = ({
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
      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em]">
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
        className="lab-slider mt-2"
      />
    </div>
  );
};

export const ExperimentalLab: React.FC<ExperimentalLabProps> = ({
  activeStyle,
  onSelectStyle,
  reducedMotion,
  onFullscreenChange,
}) => {
  const [params, setParams] = useState<LabParams>(() => ({
    ...createDefaultLabParams(activeStyle),
    paused: reducedMotion,
  }));
  const [telemetry, setTelemetry] = useState<string>('READY');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Module 01: Ink / 218-Chemical Physical Chemistry Lab + Live Reactions
  const [inkSettings, setInkSettings] = useState<InkSettings>(() => createDefaultInkSettings());
  const [inkProbe, setInkProbe] = useState<InkCellProbe | null>(null);
  const [inkReactionLog, setInkReactionLog] = useState<ReactionLogItem[]>([]);
  // Module 02: Matrix Rain Hacker & VFX Deck
  const [matrixSettings, setMatrixSettings] = useState<MatrixSettings>(() =>
    createDefaultMatrixSettings(),
  );
  // Module 03: True 3D Three.js Dark Chrome Orb
  const [chromeSettings, setChromeSettings] = useState<ChromeOrbSettings>(() =>
    createDefaultChromeSettings(),
  );
  // Module 04: Wireframe (pure white background)
  const [wireSettings, setWireSettings] = useState<WireframeSettings>(() =>
    createDefaultWireframeSettings(),
  );
  const [wireUploadName, setWireUploadName] = useState<string>('');
  const [wireVersion, setWireVersion] = useState<number>(0);

  // Module 05: Stained Glass + Natural Fracture
  const [glassSettings, setGlassSettings] = useState<StainedGlassSettings>(() =>
    createDefaultStainedGlassSettings(),
  );
  const [glassUploadName, setGlassUploadName] = useState<string>('');
  const [glassVersion, setGlassVersion] = useState<number>(0);

  // Module 06: Articulated Boids Fish & Creature Ecosystem
  const [boidsSettings, setBoidsSettings] = useState<BoidsSettings>(() =>
    createDefaultBoidsSettings(),
  );
  // Module 07: Authentic Night Aurora Species Explorer
  const [auroraSettings, setAuroraSettings] = useState<AuroraSettings>(() =>
    createDefaultAuroraSettings(),
  );
  // Module 08: 3D Three.js Low Poly World & Seismic Fracture
  const [lowPolySettings, setLowPolySettings] = useState<LowPolySettings>(() =>
    createDefaultLowPolySettings(),
  );
  const [lowPolyShatterTrigger, setLowPolyShatterTrigger] = useState<number>(0);
  // Module 09: 3D Three.js Origami Teacher (1-5 Sheets, 30 Controls)
  const [origamiSettings, setOrigamiSettings] = useState<OrigamiSettings>(() =>
    createDefaultOrigamiSettings(),
  );
  // Module 10: Grasshopper Image-to-Voronoi Moving Parametric Art
  const [voronoiSettings, setVoronoiSettings] = useState<VoronoiSettings>(() =>
    createDefaultVoronoiSettings(),
  );
  const [voronoiUploadName, setVoronoiUploadName] = useState<string>('');
  const [voronoiVersion, setVoronoiVersion] = useState<number>(0);

  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wireFileInputRef = useRef<HTMLInputElement | null>(null);
  const glassFileInputRef = useRef<HTMLInputElement | null>(null);
  const voronoiFileInputRef = useRef<HTMLInputElement | null>(null);

  const paramsRef = useRef<LabParams>(params);
  const inkSettingsRef = useRef<InkSettings>(inkSettings);
  const matrixSettingsRef = useRef<MatrixSettings>(matrixSettings);
  const chromeSettingsRef = useRef<ChromeOrbSettings>(chromeSettings);
  const wireSettingsRef = useRef<WireframeSettings>(wireSettings);
  const glassSettingsRef = useRef<StainedGlassSettings>(glassSettings);
  const boidsSettingsRef = useRef<BoidsSettings>(boidsSettings);
  const auroraSettingsRef = useRef<AuroraSettings>(auroraSettings);
  const voronoiSettingsRef = useRef<VoronoiSettings>(voronoiSettings);

  const legacySimRef = useRef<LabSimulationState | null>(null);
  const inkStateRef = useRef<InkSimState | null>(null);
  const matrixStateRef = useRef<MatrixSimState | null>(null);
  const chromeStateRef = useRef<ChromeOrbState>(createChromeOrbState());
  const wireViewRef = useRef<WireframeViewState>(createWireframeViewState());
  const wireImageRef = useRef<HTMLImageElement | null>(null);
  const wireObjectUrlRef = useRef<string | null>(null);

  const glassStateRef = useRef<StainedGlassState | null>(null);
  const glassImageRef = useRef<HTMLImageElement | null>(null);
  const glassObjectUrlRef = useRef<string | null>(null);

  const boidsStateRef = useRef<BoidsSimState | null>(null);
  const auroraStateRef = useRef<AuroraState | null>(null);
  const voronoiStateRef = useRef<VoronoiSimState | null>(null);
  const voronoiCustomFieldRef = useRef<VoronoiImageField | null>(null);
  const voronoiBuiltKeyRef = useRef<string>('');

  const pointerRef = useRef<PointerState & { down: boolean; lastX: number; lastY: number }>({
    x: 0,
    y: 0,
    active: false,
    pulse: 0,
    down: false,
    lastX: 0,
    lastY: 0,
  });
  const isVisibleRef = useRef<boolean>(true);
  const timeRef = useRef<number>(0);
  const hudTimerRef = useRef<number>(0);

  // Sync incoming activeStyle prop when clicking "TEST IN LAB" from a chapter
  useEffect(() => {
    setParams((prev) => ({
      ...prev,
      style: activeStyle,
      paused: reducedMotion ? prev.paused : false,
    }));
  }, [activeStyle, reducedMotion]);

  useEffect(() => {
    paramsRef.current = params;
  }, [params]);
  useEffect(() => {
    inkSettingsRef.current = inkSettings;
  }, [inkSettings]);
  useEffect(() => {
    matrixSettingsRef.current = matrixSettings;
  }, [matrixSettings]);
  useEffect(() => {
    chromeSettingsRef.current = chromeSettings;
  }, [chromeSettings]);
  useEffect(() => {
    wireSettingsRef.current = wireSettings;
  }, [wireSettings]);
  useEffect(() => {
    glassSettingsRef.current = glassSettings;
  }, [glassSettings]);
  useEffect(() => {
    boidsSettingsRef.current = boidsSettings;
  }, [boidsSettings]);
  useEffect(() => {
    auroraSettingsRef.current = auroraSettings;
  }, [auroraSettings]);
  useEffect(() => {
    voronoiSettingsRef.current = voronoiSettings;
  }, [voronoiSettings]);

  useEffect(() => {
    return () => {
      if (wireObjectUrlRef.current) URL.revokeObjectURL(wireObjectUrlRef.current);
      if (glassObjectUrlRef.current) URL.revokeObjectURL(glassObjectUrlRef.current);
    };
  }, []);

  // Fullscreen keyboard escape, parent HUD sync & smooth scroll lock
  useEffect(() => {
    onFullscreenChange?.(isFullscreen);
    if (!isFullscreen) return;
    isVisibleRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullscreen, onFullscreenChange]);

  // Load built-in image asset for Wireframe when an asset specimen is chosen
  useEffect(() => {
    const spec = WIREFRAME_SPECIMENS.find((s) => s.id === wireSettings.specimenId);
    if (!spec?.assetUrl) {
      if (wireSettings.specimenId !== 'custom') {
        wireImageRef.current = null;
        setWireVersion((v) => v + 1);
      }
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) {
        wireImageRef.current = img;
        setWireVersion((v) => v + 1);
      }
    };
    img.src = spec.assetUrl;
    return () => {
      cancelled = true;
    };
  }, [wireSettings.specimenId]);

  // Load built-in image asset for Stained Glass when an asset template is chosen
  useEffect(() => {
    const tmpl = GLASS_TEMPLATES.find((t) => t.id === glassSettings.templateId);
    if (!tmpl?.assetUrl) {
      if (glassSettings.templateId !== 'custom') {
        glassImageRef.current = null;
        setGlassVersion((v) => v + 1);
      }
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) {
        glassImageRef.current = img;
        setGlassVersion((v) => v + 1);
      }
    };
    img.src = tmpl.assetUrl;
    return () => {
      cancelled = true;
    };
  }, [glassSettings.templateId]);

  const ensureWireframeField = useCallback(() => {
    const ws = wireSettingsRef.current;
    const cols = ws.resolution;
    const rows = Math.max(16, Math.round(cols * 0.68));
    const key = `${ws.specimenId}:${cols}:${rows}:${ws.invertRelief}:${wireVersion}`;
    if (wireViewRef.current.fieldKey === key && wireViewRef.current.field) {
      return;
    }
    if (
      (ws.specimenId === 'custom' || ws.specimenId === 'origami-asset' || ws.specimenId === 'chrome-asset') &&
      wireImageRef.current &&
      wireImageRef.current.complete &&
      wireImageRef.current.naturalWidth > 0
    ) {
      const label =
        ws.specimenId === 'custom'
          ? wireUploadName || 'UPLOADED IMAGE'
          : (WIREFRAME_SPECIMENS.find((s) => s.id === ws.specimenId)?.name.toUpperCase() ?? 'SPECIMEN');
      wireViewRef.current.field = buildWireframeFieldFromImage(
        wireImageRef.current,
        cols,
        rows,
        ws.invertRelief,
        label,
      );
    } else {
      const procId = ws.specimenId === 'alpine-terrain' ? 'alpine-terrain' : 'torus-knot';
      wireViewRef.current.field = buildProceduralWireframeField(
        procId,
        cols,
        rows,
        ws.invertRelief,
      );
    }
    wireViewRef.current.fieldKey = key;
  }, [wireUploadName, wireVersion]);

  const ensureStainedGlass = useCallback(
    (width: number, height: number, force = false) => {
      const gs = glassSettingsRef.current;
      const label =
        gs.templateId === 'custom'
          ? glassUploadName || 'UPLOADED IMAGE'
          : (GLASS_TEMPLATES.find((t) => t.id === gs.templateId)?.name.toUpperCase() ?? 'FOX');
      const key = `${width}x${height}:${gs.paneDensity}:${gs.templateId}:${glassVersion}:${label}`;
      if (!force && glassStateRef.current && glassStateRef.current.builtKey === key) {
        return;
      }
      const img =
        gs.templateId === 'custom' || gs.templateId === 'stained-asset' || gs.templateId === 'origami-asset'
          ? glassImageRef.current
          : null;
      const built = buildStainedGlassState(width, height, gs, img, label);
      built.builtKey = key;
      glassStateRef.current = built;
    },
    [glassUploadName, glassVersion],
  );

  const ensureVoronoiState = useCallback(() => {
    const vs = voronoiSettingsRef.current;
    const isCustom = Boolean(voronoiCustomFieldRef.current);
    const key = `${isCustom ? 'custom' : vs.preset}:${vs.cellCount}:${voronoiVersion}`;
    if (voronoiStateRef.current && voronoiBuiltKeyRef.current === key) {
      return;
    }
    const field = voronoiCustomFieldRef.current ?? buildPresetVoronoiField(vs.preset);
    voronoiStateRef.current = createVoronoiSimState(vs, field);
    voronoiBuiltKeyRef.current = key;
  }, [voronoiVersion]);

  // Core 2D canvas renderer (Chrome 03, Low Poly 08, Origami 09 use dedicated Three.js WebGL components)
  const drawSingleFrame = useCallback(
    (dt: number, forceTelemetry = false) => {
      const current = paramsRef.current;
      const style = current.style;
      if (THREE_D_STYLES.has(style)) return;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;

      let nextTelemetry = '';

      if (style === 'ink') {
        if (!inkStateRef.current) {
          inkStateRef.current = createInkSimState(400, 240, false);
        }
        if (pointerRef.current.down && pointerRef.current.active) {
          const gx = Math.floor((pointerRef.current.x / Math.max(1, w)) * inkStateRef.current.cols);
          const gy = Math.floor((pointerRef.current.y / Math.max(1, h)) * inkStateRef.current.rows);
          applyInkTool(inkStateRef.current, gx, gy, gx, gy, inkSettingsRef.current);
        }
        stepInkPhysics(inkStateRef.current, dt, inkSettingsRef.current);
        renderInkLab(ctx, inkStateRef.current, w, h, inkSettingsRef.current.backdrop);
        nextTelemetry = `ATOMS ${inkStateRef.current.particleCount} · RXN ${inkStateRef.current.reactionCount} · ${Math.round(inkStateRef.current.avgTemp)}°C`;
      } else if (style === 'matrix-rain') {
        if (!matrixStateRef.current) {
          matrixStateRef.current = createMatrixSimState(w, h);
        }
        stepAndRenderMatrix(
          ctx,
          matrixStateRef.current,
          w,
          h,
          dt,
          matrixSettingsRef.current,
          pointerRef.current,
        );
        nextTelemetry = `STREAMS ${matrixStateRef.current.streams.length} · DECRYPTED ${matrixStateRef.current.decryptedCount}`;
      } else if (style === 'wireframe') {
        ensureWireframeField();
        renderWireframeLab(ctx, wireViewRef.current, w, h, dt, wireSettingsRef.current);
        const vc = wireViewRef.current.field?.vertexCount ?? 0;
        const bgTag = wireViewRef.current.field?.hasWhiteBg ? 'WHITE BG ISOLATED' : 'WHITE STUDIO';
        nextTelemetry = `VERTICES ${vc} · ${bgTag}`;
      } else if (style === 'stained-glass') {
        ensureStainedGlass(w, h);
        if (glassStateRef.current) {
          stepStainedGlassPhysics(glassStateRef.current, dt, glassSettingsRef.current);
          renderStainedGlassLab(ctx, glassStateRef.current, glassSettingsRef.current);
          nextTelemetry = `PANES ${glassStateRef.current.shards.length} · CRACKS ${glassStateRef.current.totalCracks} · SHATTERED ${glassStateRef.current.detachedCount}`;
        }
      } else if (style === 'boids') {
        if (!boidsStateRef.current) {
          boidsStateRef.current = createBoidsSimState(w, h, boidsSettingsRef.current.count);
        }
        boidsStateRef.current.width = w;
        boidsStateRef.current.height = h;
        stepBoidsPhysics(boidsStateRef.current, dt, boidsSettingsRef.current, pointerRef.current);
        renderBoidsLab(ctx, w, h, boidsStateRef.current, boidsSettingsRef.current, pointerRef.current);
        nextTelemetry = `SCHOOL ${boidsStateRef.current.agents.length} · PELLETS ${boidsStateRef.current.pellets.length} · FED ${boidsStateRef.current.eatenCount}`;
      } else if (style === 'aurora') {
        if (!auroraStateRef.current) {
          auroraStateRef.current = createAuroraState();
        }
        stepAuroraState(auroraStateRef.current, dt, auroraSettingsRef.current);
        renderAuroraLab(ctx, w, h, auroraStateRef.current, auroraSettingsRef.current, {
          nx: pointerRef.current.x / Math.max(1, w),
          ny: pointerRef.current.y / Math.max(1, h),
          active: pointerRef.current.active,
        });
        const spMeta = AURORA_SPECIES.find((s) => s.id === auroraSettingsRef.current.species);
        nextTelemetry = `KP ${auroraSettingsRef.current.kpIndex.toFixed(1)} · ${Math.round(auroraSettingsRef.current.solarWind)} KM/S · ${(spMeta?.label ?? 'AURORA').toUpperCase()}`;
      } else if (style === 'voronoi') {
        ensureVoronoiState();
        if (voronoiStateRef.current) {
          const normPtr = {
            x: pointerRef.current.x / Math.max(1, w),
            y: pointerRef.current.y / Math.max(1, h),
            active: pointerRef.current.active,
            down: pointerRef.current.down,
          };
          stepVoronoiState(voronoiStateRef.current, voronoiSettingsRef.current, dt, normPtr);
          const stats = renderVoronoiLab(
            ctx,
            w,
            h,
            voronoiStateRef.current,
            voronoiSettingsRef.current,
            normPtr,
          );
          nextTelemetry = `CELLS ${stats.cellCount} · AVG APERTURE ${Math.round(stats.avgAperture * 100)}% · ${voronoiStateRef.current.field.label.toUpperCase()}`;
        }
      } else {
        if (!legacySimRef.current || legacySimRef.current.style !== style) {
          legacySimRef.current = createSimulationState(style, w, h);
        }
        timeRef.current += dt * current.speed;
        renderLabFrame(legacySimRef.current, {
          ctx,
          width: w,
          height: h,
          time: timeRef.current,
          dt,
          intensity: current.intensity,
          speed: current.speed,
          density: current.density,
          palette: getPaletteById(current.paletteId),
          pointer: pointerRef.current,
        });
        if (pointerRef.current.pulse > 0) {
          pointerRef.current.pulse = Math.max(0, pointerRef.current.pulse - 0.55);
        }
        nextTelemetry = `SPEED ${current.speed.toFixed(1)}X · INTENSITY ${current.intensity.toFixed(1)}`;
      }

      hudTimerRef.current += dt;
      if (forceTelemetry || hudTimerRef.current >= 0.2) {
        hudTimerRef.current = 0;
        setTelemetry(nextTelemetry);
        if (style === 'ink' && inkStateRef.current) {
          setInkReactionLog([...inkStateRef.current.reactionLog]);
        }
      }
    },
    [ensureStainedGlass, ensureVoronoiState, ensureWireframeField],
  );

  // Immediately re-render when switching style or changing static-heavy parameters
  useEffect(() => {
    if (THREE_D_STYLES.has(params.style)) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (params.style === 'matrix-rain' && matrixStateRef.current) {
      matrixStateRef.current.needsClear = true;
    }
    if (params.style === 'wireframe') {
      ensureWireframeField();
    }
    if (params.style === 'stained-glass') {
      ensureStainedGlass(canvas.width, canvas.height);
    }
    if (params.style === 'voronoi') {
      ensureVoronoiState();
    }
    if (!FLAGSHIP_IDS.has(params.style)) {
      legacySimRef.current = createSimulationState(params.style, canvas.width, canvas.height);
    }
    for (let i = 0; i < 3; i += 1) {
      drawSingleFrame(0.016, i === 2);
    }
  }, [
    params.style,
    params.paletteId,
    inkSettings.backdrop,
    wireSettings,
    wireVersion,
    glassSettings.paneDensity,
    glassSettings.templateId,
    glassSettings.leadWidth,
    glassVersion,
    boidsSettings.species,
    auroraSettings.species,
    voronoiSettings,
    voronoiVersion,
    isFullscreen,
    drawSingleFrame,
    ensureStainedGlass,
    ensureVoronoiState,
    ensureWireframeField,
  ]);

  // Size 2D canvas cleanly to container and manage visibility-aware rAF loop
  useEffect(() => {
    if (THREE_D_STYLES.has(params.style)) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!container || !canvas || !section) return;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      const targetW = Math.max(320, Math.round(rect.width));
      const targetH = Math.max(260, Math.round(rect.height));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        matrixStateRef.current = createMatrixSimState(targetW, targetH);
        glassStateRef.current = null;
        if (boidsStateRef.current) {
          boidsStateRef.current.width = targetW;
          boidsStateRef.current.height = targetH;
        }
        legacySimRef.current = createSimulationState(paramsRef.current.style, targetW, targetH);
        for (let i = 0; i < 3; i += 1) {
          drawSingleFrame(0.016, i === 2);
        }
      }
    };

    resizeCanvas();
    const ro = new ResizeObserver(resizeCanvas);
    ro.observe(container);

    let rafId = 0;
    let lastTs = performance.now();
    let loopActive = false;

    const tick = (now: number) => {
      const dt = Math.min(0.045, Math.max(0.006, (now - lastTs) / 1000));
      lastTs = now;
      if (!isVisibleRef.current) {
        loopActive = false;
        return;
      }
      if (!paramsRef.current.paused) {
        drawSingleFrame(dt);
      }
      rafId = requestAnimationFrame(tick);
    };

    const startLoopIfNeeded = () => {
      if (!loopActive && isVisibleRef.current) {
        loopActive = true;
        lastTs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    // Always kick off loop immediately so visible or fullscreen canvases never stall waiting on IO
    isVisibleRef.current = true;
    startLoopIfNeeded();

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting || isFullscreen;
        if (isVisibleRef.current) {
          startLoopIfNeeded();
        }
      },
      { threshold: 0.01 },
    );
    io.observe(section);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [drawSingleFrame, params.style, isFullscreen]);

  const handleStyleChange = (nextStyle: ChapterStyleId) => {
    onSelectStyle(nextStyle);
    setParams((prev) => ({ ...prev, style: nextStyle }));
  };

  const handleReset = () => {
    const canvas = canvasRef.current;
    const w = canvas?.width ?? 760;
    const h = canvas?.height ?? 440;
    const st = paramsRef.current.style;

    if (st === 'ink') {
      setInkSettings(createDefaultInkSettings());
      inkStateRef.current = createInkSimState(400, 240, false);
      setInkProbe(null);
      setInkReactionLog([]);
    } else if (st === 'matrix-rain') {
      setMatrixSettings(createDefaultMatrixSettings());
      matrixStateRef.current = createMatrixSimState(w, h);
    } else if (st === 'chrome') {
      setChromeSettings(createDefaultChromeSettings());
      chromeStateRef.current = createChromeOrbState();
    } else if (st === 'wireframe') {
      setWireSettings(createDefaultWireframeSettings());
      wireViewRef.current = createWireframeViewState();
      setWireVersion((v) => v + 1);
    } else if (st === 'stained-glass') {
      setGlassSettings(createDefaultStainedGlassSettings());
      if (glassStateRef.current) healStainedGlass(glassStateRef.current);
      setGlassVersion((v) => v + 1);
    } else if (st === 'boids') {
      const def = createDefaultBoidsSettings();
      setBoidsSettings(def);
      boidsStateRef.current = createBoidsSimState(w, h, def.count);
    } else if (st === 'aurora') {
      setAuroraSettings(createDefaultAuroraSettings());
      auroraStateRef.current = createAuroraState();
    } else if (st === 'low-poly') {
      setLowPolySettings(createDefaultLowPolySettings());
    } else if (st === 'origami') {
      setOrigamiSettings(createDefaultOrigamiSettings());
    } else if (st === 'voronoi') {
      voronoiCustomFieldRef.current = null;
      setVoronoiUploadName('');
      setVoronoiSettings(createDefaultVoronoiSettings());
      voronoiBuiltKeyRef.current = '';
      setVoronoiVersion((v) => v + 1);
    } else {
      setParams({ ...createDefaultLabParams(st), paused: false });
      legacySimRef.current = createSimulationState(st, w, h);
    }

    setParams((p) => ({ ...p, paused: false }));
    requestAnimationFrame(() => drawSingleFrame(0.016, true));
  };

  const handleClearInkVessel = () => {
    inkStateRef.current = createInkSimState(400, 240, false);
    setInkProbe(null);
    setInkReactionLog([]);
    drawSingleFrame(0.016, true);
  };

  const handleTriggerInkPreset = (preset: InkPresetId) => {
    if (!inkStateRef.current) {
      inkStateRef.current = createInkSimState(400, 240, false);
    }
    triggerInkPreset(inkStateRef.current, preset);
    setParams((p) => ({ ...p, paused: false }));
    drawSingleFrame(0.016, true);
  };

  const handleTriggerInkReactionPair = (chemAId: string, chemBId: string) => {
    if (!inkStateRef.current) {
      inkStateRef.current = createInkSimState(400, 240, false);
    }
    triggerReactionPair(inkStateRef.current, chemAId, chemBId);
    setParams((p) => ({ ...p, paused: false }));
    for (let i = 0; i < 4; i += 1) {
      drawSingleFrame(0.016, i === 3);
    }
  };

  const handleWireframeImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (wireObjectUrlRef.current) URL.revokeObjectURL(wireObjectUrlRef.current);
    const url = URL.createObjectURL(file);
    wireObjectUrlRef.current = url;
    const img = new Image();
    img.onload = () => {
      wireImageRef.current = img;
      setWireUploadName(file.name.slice(0, 24));
      setWireSettings((prev) => ({ ...prev, specimenId: 'custom' }));
      setWireVersion((v) => v + 1);
    };
    img.src = url;
    e.target.value = '';
  };

  const handleGlassImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (glassObjectUrlRef.current) URL.revokeObjectURL(glassObjectUrlRef.current);
    const url = URL.createObjectURL(file);
    glassObjectUrlRef.current = url;
    const img = new Image();
    img.onload = () => {
      glassImageRef.current = img;
      setGlassUploadName(file.name.slice(0, 24));
      setGlassSettings((prev) => ({ ...prev, templateId: 'custom' }));
      setGlassVersion((v) => v + 1);
    };
    img.src = url;
    e.target.value = '';
  };

  const handleVoronoiImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const sampleW = 160;
      const sampleH = 106;
      const off = document.createElement('canvas');
      off.width = sampleW;
      off.height = sampleH;
      const octx = off.getContext('2d');
      if (octx) {
        octx.fillStyle = '#ffffff';
        octx.fillRect(0, 0, sampleW, sampleH);
        const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        const boxAspect = sampleW / sampleH;
        let dw = sampleW;
        let dh = sampleH;
        let dx = 0;
        let dy = 0;
        if (aspect > boxAspect) {
          dh = sampleW / aspect;
          dy = (sampleH - dh) * 0.5;
        } else {
          dw = sampleH * aspect;
          dx = (sampleW - dw) * 0.5;
        }
        octx.drawImage(img, dx, dy, dw, dh);
        const imgData = octx.getImageData(0, 0, sampleW, sampleH);
        voronoiCustomFieldRef.current = buildVoronoiFieldFromImageData(
          imgData.data,
          sampleW,
          sampleH,
          file.name.slice(0, 20),
        );
        setVoronoiUploadName(file.name.slice(0, 22));
        setVoronoiSettings((prev) => ({ ...prev, palette: 'source' }));
        voronoiBuiltKeyRef.current = '';
        setVoronoiVersion((v) => v + 1);
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
    e.target.value = '';
  };

  const handleRelaxVoronoi = () => {
    ensureVoronoiState();
    if (voronoiStateRef.current) {
      relaxVoronoiSites(voronoiStateRef.current, 0.72);
      drawSingleFrame(0.016, true);
    }
  };

  const handleExportCanvasPng = (prefix: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `realms-${prefix}-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = getCanvasPoint(e);
    const dx = x - pointerRef.current.lastX;
    const dy = y - pointerRef.current.lastY;
    pointerRef.current.x = x;
    pointerRef.current.y = y;
    pointerRef.current.active = true;

    if (paramsRef.current.style === 'ink' && inkStateRef.current) {
      const canvas = canvasRef.current;
      const w = canvas?.width ?? 760;
      const h = canvas?.height ?? 440;
      const x0 = Math.floor((pointerRef.current.lastX / Math.max(1, w)) * inkStateRef.current.cols);
      const y0 = Math.floor((pointerRef.current.lastY / Math.max(1, h)) * inkStateRef.current.rows);
      const x1 = Math.floor((x / Math.max(1, w)) * inkStateRef.current.cols);
      const y1 = Math.floor((y / Math.max(1, h)) * inkStateRef.current.rows);
      if (pointerRef.current.down) {
        applyInkTool(inkStateRef.current, x0, y0, x1, y1, inkSettingsRef.current);
      }
      setInkProbe(inspectInkCell(inkStateRef.current, x1, y1));
    } else if (paramsRef.current.style === 'wireframe' && pointerRef.current.down) {
      wireViewRef.current.yaw += dx * 0.008;
      wireViewRef.current.pitch = Math.max(-1.2, Math.min(1.45, wireViewRef.current.pitch + dy * 0.008));
      if (paramsRef.current.paused) drawSingleFrame(0.016);
    }

    pointerRef.current.lastX = x;
    pointerRef.current.lastY = y;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = getCanvasPoint(e);
    pointerRef.current.x = x;
    pointerRef.current.y = y;
    pointerRef.current.lastX = x;
    pointerRef.current.lastY = y;
    pointerRef.current.active = true;
    pointerRef.current.down = true;
    pointerRef.current.pulse = 1;

    const canvas = canvasRef.current;
    const w = canvas?.width ?? 760;
    const h = canvas?.height ?? 440;
    const st = paramsRef.current.style;

    if (st === 'ink' && inkStateRef.current) {
      const gx = Math.floor((x / Math.max(1, w)) * inkStateRef.current.cols);
      const gy = Math.floor((y / Math.max(1, h)) * inkStateRef.current.rows);
      applyInkTool(inkStateRef.current, gx, gy, gx, gy, inkSettingsRef.current);
      setInkProbe(inspectInkCell(inkStateRef.current, gx, gy));
    } else if (st === 'matrix-rain' && matrixStateRef.current) {
      triggerMatrixEmp(matrixStateRef.current, x, y, w);
    } else if (st === 'stained-glass' && glassStateRef.current) {
      strikeStainedGlass(glassStateRef.current, x, y, glassSettingsRef.current);
    } else if (st === 'boids' && boidsStateRef.current) {
      if (boidsSettingsRef.current.cursorMode === 'feed') {
        dropBoidsPellet(boidsStateRef.current, x, y);
      } else {
        spawnRipple(boidsStateRef.current, x, y, 76);
      }
    } else if (st === 'aurora' && auroraStateRef.current) {
      triggerAuroraSubstorm(auroraStateRef.current);
    }

    drawSingleFrame(0.016, true);
  };

  const handlePointerUp = () => {
    pointerRef.current.down = false;
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    pointerRef.current.down = false;
    setInkProbe(null);
  };

  const triggerPrimaryAction = () => {
    const canvas = canvasRef.current;
    const w = canvas?.width ?? 760;
    const h = canvas?.height ?? 440;
    const st = paramsRef.current.style;

    if (st === 'ink' && inkStateRef.current) {
      triggerAlchemyExperiment(inkStateRef.current);
    } else if (st === 'matrix-rain' && matrixStateRef.current) {
      triggerMatrixEmp(matrixStateRef.current, w * 0.5, h * 0.5, w);
    } else if (st === 'chrome') {
      // Gentle physical touch on the front-facing hemisphere of the 3D Dark Chrome Orb (no shock)
      const theta = (Math.random() - 0.5) * 0.9;
      const phi = (Math.random() - 0.5) * 0.7;
      touchChromeOrb3D(
        chromeStateRef.current,
        Math.sin(theta) * Math.cos(phi),
        Math.sin(phi),
        Math.cos(theta) * Math.cos(phi),
        1.35,
      );
      return;
    } else if (st === 'wireframe') {
      handleExportCanvasPng('wireframe-white');
      return;
    } else if (st === 'stained-glass' && glassStateRef.current) {
      strikeStainedGlass(
        glassStateRef.current,
        w * (0.38 + Math.random() * 0.24),
        h * (0.36 + Math.random() * 0.24),
        glassSettingsRef.current,
      );
    } else if (st === 'boids' && boidsStateRef.current) {
      for (let i = 0; i < 3; i += 1) {
        dropBoidsPellet(
          boidsStateRef.current,
          w * (0.28 + Math.random() * 0.44),
          h * (0.28 + Math.random() * 0.44),
        );
      }
    } else if (st === 'aurora' && auroraStateRef.current) {
      triggerAuroraSubstorm(auroraStateRef.current);
    } else if (st === 'low-poly') {
      setLowPolyShatterTrigger((t) => t + 1);
      return;
    } else if (st === 'origami') {
      setOrigamiSettings((s) => {
        const lesson = getOrigamiLesson(s.lessonId);
        const nextStep = (s.currentStep + 1) % lesson.steps.length;
        return { ...s, currentStep: nextStep, stepProgress: 0, autoTeach: true };
      });
      return;
    } else if (st === 'voronoi') {
      handleExportCanvasPng('voronoi-grasshopper');
      return;
    }

    drawSingleFrame(0.016, true);
  };

  const handleHealGlass = () => {
    if (glassStateRef.current) {
      healStainedGlass(glassStateRef.current);
      drawSingleFrame(0.016, true);
    }
  };

  const activeChapter = CHAPTERS.find((c) => c.id === params.style) ?? CHAPTERS[0];
  const activeFlagship = FLAGSHIP_MODULES.find((m) => m.id === params.style);
  const isLightStage =
    params.style === 'wireframe' ||
    (params.style === 'ink' && inkSettings.backdrop === 'lighttable') ||
    (params.style === 'voronoi' &&
      (voronoiSettings.palette === 'blueprint' || voronoiSettings.palette === 'terracotta'));

  return (
    <section
      id="experiments"
      ref={sectionRef}
      data-testid="lab-section"
      data-fullscreen={String(isFullscreen)}
      aria-labelledby="lab-heading"
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 overflow-y-auto bg-[#080706] py-4'
          : 'relative border-y border-white/12 bg-[#0a0806]/95 py-16 md:py-24'
      }
    >
      <div
        className={
          isFullscreen
            ? 'mx-auto w-full max-w-[1920px] px-4 md:px-6'
            : 'mx-auto max-w-[1640px] px-4 md:px-8 lg:px-10'
        }
      >
        {/* Top Editorial Title Frame (hidden in Fullscreen so canvas dominates immediately) */}
        {!isFullscreen && (
          <div className="flex flex-col justify-between gap-6 border-b border-white/12 pb-7 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.26em] text-[#e69138]">
                INTERACTIVE PHYSICS &amp; 3D VFX LABORATORY · 01–10 FLAGSHIP MODULES
              </p>
              <h2
                id="lab-heading"
                className="mt-3 font-display text-[clamp(3.0rem,6.2vw,5.8rem)] font-black uppercase leading-[0.84] tracking-[-0.025em] text-[#f5f2ed]"
              >
                THE EXPERIMENTAL LAB
              </h2>
            </div>
            <p className="max-w-[480px] font-sans text-[15px] leading-[1.6] text-white/80">
              Mix {CHEMICAL_COUNT} real chemicals with live reactions, feed articulated koi &amp;
              manta schools, explore 6 arctic aurora species, shatter 3D low-poly planets, learn
              step-by-step 3D origami, or convert any photo into moving Grasshopper Voronoi art.
            </p>
          </div>
        )}

        {/* FRAME 01: ORGANIZED 10-MODULE FLAGSHIP BAR (2x5 GRID + ALL 20 DIMENSIONS) */}
        <div className={`${isFullscreen ? 'mt-0' : 'mt-6'} border border-white/15 bg-[#0f0c09]`}>
          <div className="grid grid-cols-2 divide-x divide-y divide-white/10 sm:grid-cols-5">
            {FLAGSHIP_MODULES.map((mod) => {
              const selected = params.style === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  data-testid={`lab-tab-${mod.id}`}
                  aria-pressed={selected}
                  onClick={() => handleStyleChange(mod.id)}
                  className={`group flex flex-col items-start justify-between px-3.5 ${
                    isFullscreen ? 'py-2' : 'py-3'
                  } text-left transition-colors ${
                    selected
                      ? 'bg-white/[0.07] text-white ring-1 ring-inset ring-[#e69138]/75'
                      : 'bg-transparent text-white/65 hover:bg-white/[0.03] hover:text-white'
                  }`}
                  data-cursor="expand"
                >
                  <div className="flex w-full items-center justify-between gap-2 font-mono text-[9px] tracking-[0.18em]">
                    <span className={selected ? 'text-[#e69138]' : 'text-white/45'}>{mod.num}</span>
                    <span className={`truncate ${selected ? 'text-[#19c4b0]' : 'text-white/35'}`}>
                      {mod.discipline}
                    </span>
                  </div>
                  <span className="mt-1 font-mono text-[11px] font-medium tracking-[0.14em] whitespace-nowrap">
                    {mod.label}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0b0907] px-4 py-2">
            <label
              htmlFor="lab-style-select"
              className="font-mono text-[10px] tracking-[0.2em] text-white/50"
            >
              JUMP TO ANY OF THE 20 DIMENSIONS
            </label>
            <select
              id="lab-style-select"
              value={params.style}
              onChange={(e) => handleStyleChange(e.target.value as ChapterStyleId)}
              className="w-full max-w-[280px] border border-white/18 bg-[#0a0806] px-2.5 py-1 font-mono text-[11px] tracking-[0.1em] text-[#f5f2ed] focus:border-[#e69138] focus:outline-none"
            >
              {CHAPTERS.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#0c0a08] text-[#f5f2ed]">
                  {c.number} — {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* FRAME 02 & FRAME 03: BIGGER SPLIT WORKBENCH OR FULLSCREEN CANVAS + BOTTOM CONTROLS */}
        <div
          className={
            isFullscreen
              ? 'mt-4 flex flex-col gap-5'
              : 'mt-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,2.05fr)_minmax(350px,0.95fr)]'
          }
        >
          {/* FRAME 02: SPECIMEN VIEWPORT */}
          <div className="flex flex-col border border-white/15 bg-[#0c0a08]">
            {/* Viewport Header Frame with Split / Fullscreen Switch */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 bg-[#110e0b] px-4 py-2.5 font-mono text-[11px] tracking-[0.16em]">
              <div className="flex items-center gap-2.5">
                <span className="text-[#e69138] tabular-nums">
                  {activeChapter.number} — {activeChapter.title}
                </span>
                <span className="hidden text-white/25 sm:inline">|</span>
                <span className="hidden text-white/55 sm:inline">
                  {params.style === 'ink'
                    ? `${CHEMICAL_COUNT}-CHEMICAL OPTICAL PHYSICS BENCH`
                    : params.style === 'chrome'
                      ? 'THREE.JS 3D VISCOELASTIC FIELD'
                      : params.style === 'low-poly'
                        ? 'THREE.JS 3D SEISMIC FRACTURE MESH'
                        : params.style === 'origami'
                          ? `THREE.JS 3D PAPER TEACHER · ${ORIGAMI_CONTROL_COUNT} CONTROLS`
                          : params.style === 'voronoi'
                            ? 'GRASSHOPPER IMAGE-SAMPLER VORONOI'
                            : activeChapter.algorithm}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span
                  data-testid="lab-telemetry"
                  className="text-[10px] text-white/65 tabular-nums"
                >
                  {telemetry}
                </span>
                <span
                  data-testid="lab-status"
                  className={`border px-2 py-0.5 text-[10px] tracking-[0.18em] ${
                    params.paused
                      ? 'border-white/20 text-white/60'
                      : 'border-[#19c4b0]/55 text-[#19c4b0]'
                  }`}
                >
                  {params.paused ? 'PAUSED' : 'LIVE'}
                </span>
                <button
                  type="button"
                  data-testid="lab-fullscreen-toggle"
                  aria-pressed={isFullscreen}
                  onClick={() => setIsFullscreen((f) => !f)}
                  className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] tracking-[0.16em] transition-colors whitespace-nowrap ${
                    isFullscreen
                      ? 'border-[#e69138] bg-[#e69138]/18 text-white hover:bg-[#e69138]/28'
                      : 'border-white/25 bg-white/[0.04] text-white/85 hover:border-[#19c4b0] hover:text-white'
                  }`}
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="h-3 w-3 text-[#e69138]" />
                      <span>SPLIT VIEW</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="h-3 w-3 text-[#19c4b0]" />
                      <span>FULLSCREEN</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Interactive Canvas Stage (Bigger default + Full-width cinema stage in Fullscreen) */}
            <div
              ref={containerRef}
              data-testid="lab-canvas-stage"
              className={`relative w-full overflow-hidden ${
                isFullscreen
                  ? 'h-[72vh] min-h-[480px] max-h-[820px]'
                  : 'aspect-[16/10] min-h-[420px] lg:min-h-[560px] xl:min-h-[620px]'
              } ${isLightStage ? 'bg-[#f1f3f6]' : 'bg-[#080707]'}`}
            >
              {params.style === 'chrome' ? (
                <ChromeOrb3D
                  orbStateRef={chromeStateRef}
                  settings={chromeSettings}
                  paused={params.paused}
                  onTelemetry={setTelemetry}
                />
              ) : params.style === 'low-poly' ? (
                <LowPoly3D
                  settings={lowPolySettings}
                  paused={params.paused}
                  shatterTrigger={lowPolyShatterTrigger}
                  onTelemetry={setTelemetry}
                />
              ) : params.style === 'origami' ? (
                <Origami3D
                  settings={origamiSettings}
                  onChange={setOrigamiSettings}
                  paused={params.paused}
                  onTelemetry={setTelemetry}
                />
              ) : (
                <canvas
                  ref={canvasRef}
                  data-testid="lab-canvas"
                  data-style={params.style}
                  data-running={String(!params.paused)}
                  aria-label={`Interactive laboratory canvas for ${activeChapter.title}`}
                  onPointerMove={handlePointerMove}
                  onPointerDown={handlePointerDown}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  onPointerLeave={handlePointerLeave}
                  className={`block h-full w-full touch-none ${
                    params.style === 'wireframe'
                      ? 'cursor-grab active:cursor-grabbing'
                      : 'cursor-crosshair'
                  }`}
                />
              )}

              {/* Precision corner reticles */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t ${
                  isLightStage ? 'border-black/25' : 'border-white/30'
                }`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t ${
                  isLightStage ? 'border-black/25' : 'border-white/30'
                }`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l ${
                  isLightStage ? 'border-black/25' : 'border-white/30'
                }`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r ${
                  isLightStage ? 'border-black/25' : 'border-white/30'
                }`}
              />
            </div>

            {/* Viewport Footer Action Frame */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/12 bg-[#110e0b] px-4 py-3">
              <span className="font-mono text-[10px] tracking-[0.15em] text-white/55">
                {activeFlagship?.hint ?? 'CLICK OR DRAG CANVAS TO PERTURB FIELD'}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                {activeFlagship && (
                  <button
                    type="button"
                    data-testid="lab-primary-action"
                    onClick={triggerPrimaryAction}
                    className="inline-flex items-center gap-1.5 border border-[#e69138]/70 bg-[#e69138]/12 px-3 py-1.5 font-mono text-[11px] tracking-[0.14em] text-[#f5f2ed] transition-colors hover:bg-[#e69138]/25 whitespace-nowrap"
                    data-cursor="expand"
                  >
                    {params.style === 'ink' && (
                      <>
                        <Droplets className="h-3.5 w-3.5 text-[#e69138]" />
                        <span>ALCHEMY DROP</span>
                      </>
                    )}
                    {params.style === 'matrix-rain' && (
                      <>
                        <Terminal className="h-3.5 w-3.5 text-[#19c4b0]" />
                        <span>EMP PULSE</span>
                      </>
                    )}
                    {params.style === 'chrome' && (
                      <>
                        <Hand className="h-3.5 w-3.5 text-[#19c4b0]" />
                        <span>TOUCH ORB</span>
                      </>
                    )}
                    {params.style === 'wireframe' && (
                      <>
                        <Download className="h-3.5 w-3.5 text-[#e69138]" />
                        <span>EXPORT PNG</span>
                      </>
                    )}
                    {params.style === 'stained-glass' && (
                      <>
                        <Hammer className="h-3.5 w-3.5 text-[#e69138]" />
                        <span>STRIKE GLASS</span>
                      </>
                    )}
                    {params.style === 'boids' && (
                      <>
                        <Fish className="h-3.5 w-3.5 text-[#19c4b0]" />
                        <span>FEED SCHOOL</span>
                      </>
                    )}
                    {params.style === 'aurora' && (
                      <>
                        <Zap className="h-3.5 w-3.5 text-[#19c4b0]" />
                        <span>SUBSTORM BURST</span>
                      </>
                    )}
                    {params.style === 'low-poly' && (
                      <>
                        <Mountain className="h-3.5 w-3.5 text-[#e69138]" />
                        <span>SEISMIC SHATTER</span>
                      </>
                    )}
                    {params.style === 'origami' && (
                      <>
                        <Layers className="h-3.5 w-3.5 text-[#19c4b0]" />
                        <span>NEXT FOLD STEP</span>
                      </>
                    )}
                    {params.style === 'voronoi' && (
                      <>
                        <Download className="h-3.5 w-3.5 text-[#e69138]" />
                        <span>EXPORT PNG</span>
                      </>
                    )}
                  </button>
                )}

                {params.style === 'ink' && (
                  <button
                    type="button"
                    onClick={handleClearInkVessel}
                    className="inline-flex items-center gap-1.5 border border-white/18 px-3 py-1.5 font-mono text-[11px] tracking-[0.14em] text-white/80 transition-colors hover:border-white/45 hover:text-white whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>CLEAR</span>
                  </button>
                )}

                {params.style === 'stained-glass' && (
                  <button
                    type="button"
                    data-testid="lab-heal-glass"
                    onClick={handleHealGlass}
                    className="inline-flex items-center gap-1.5 border border-[#19c4b0]/55 bg-[#19c4b0]/10 px-3 py-1.5 font-mono text-[11px] tracking-[0.14em] text-[#f5f2ed] transition-colors hover:bg-[#19c4b0]/22 whitespace-nowrap"
                    data-cursor="expand"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#19c4b0]" />
                    <span>HEAL GLASS</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setParams((p) => ({ ...p, paused: !p.paused }))}
                  className="inline-flex items-center gap-1.5 border border-white/18 px-3 py-1.5 font-mono text-[11px] tracking-[0.14em] text-white/85 transition-colors hover:border-[#19c4b0] hover:text-white whitespace-nowrap"
                  data-cursor="expand"
                >
                  {params.paused ? (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>PLAY</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>PAUSE</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 font-mono text-[11px] tracking-[0.14em] text-white/75 transition-colors hover:border-[#e69138] hover:text-white whitespace-nowrap"
                  data-cursor="expand"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>RESET</span>
                </button>
              </div>
            </div>
          </div>

          {/* FRAME 03: ORGANIZED PER-MODULE CONTROL CONSOLE (RIGHT IN SPLIT, BELOW IN FULLSCREEN) */}
          <div
            data-testid="lab-controls-deck"
            className={
              isFullscreen && params.style !== 'ink' && params.style !== 'origami'
                ? 'grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'
                : 'flex flex-col gap-4'
            }
          >
            {/* MODULE 01: 218-CHEMICAL OPTICAL INK & CHEMISTRY LAB */}
            {params.style === 'ink' && (
              <InkLabControls
                settings={inkSettings}
                onChange={setInkSettings}
                onTriggerPreset={handleTriggerInkPreset}
                onTriggerReactionPair={handleTriggerInkReactionPair}
                probe={inkProbe}
                reactionLog={inkReactionLog}
                isFullscreen={isFullscreen}
              />
            )}

            {/* MODULE 02: MATRIX RAIN HACKER & VIDEO EDITOR VFX DECK */}
            {params.style === 'matrix-rain' && (
              <>
                <div className="border border-white/15 bg-[#100d0a] p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
                    <span>01 / CIPHER &amp; HIDDEN PAYLOAD</span>
                    <span className="text-[#19c4b0]">HACKER DECK</span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {(
                      [
                        ['katakana', 'Katakana'],
                        ['binary-hex', 'Binary / Hex'],
                        ['cyber', 'Cyber Ops'],
                        ['custom', 'Custom Stream'],
                      ] as const
                    ).map(([id, label]) => {
                      const active = matrixSettings.charset === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() =>
                            setMatrixSettings((s) => ({ ...s, charset: id as MatrixCharset }))
                          }
                          aria-pressed={active}
                          className={`border px-2.5 py-2 font-mono text-[10px] tracking-[0.14em] transition-colors ${
                            active
                              ? 'border-[#19c4b0] bg-[#19c4b0]/12 text-white'
                              : 'border-white/12 text-white/65 hover:border-white/30'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3">
                    <label
                      htmlFor="matrix-custom-text"
                      className="block font-mono text-[10px] tracking-[0.16em] text-white/55"
                    >
                      CUSTOM STREAM TEXT
                    </label>
                    <input
                      id="matrix-custom-text"
                      type="text"
                      value={matrixSettings.customText}
                      onChange={(e) =>
                        setMatrixSettings((s) => ({
                          ...s,
                          customText: e.target.value.toUpperCase(),
                          charset: 'custom',
                        }))
                      }
                      placeholder="TYPE STREAM PAYLOAD..."
                      className="mt-1.5 w-full border border-white/18 bg-[#0a0806] px-3 py-2 font-mono text-xs tracking-[0.14em] text-[#19c4b0] focus:border-[#19c4b0] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="border border-white/15 bg-[#100d0a] p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
                    <span>02 / COLOR GRADE LUT</span>
                    <span className="text-[#e69138]">VIDEO VFX</span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {MATRIX_THEMES.map((theme) => {
                      const active = matrixSettings.themeId === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => setMatrixSettings((s) => ({ ...s, themeId: theme.id }))}
                          aria-pressed={active}
                          className={`flex items-center gap-2 border px-2.5 py-2 font-mono text-[10px] tracking-[0.12em] ${
                            active
                              ? 'border-[#e69138] bg-white/[0.08] text-white'
                              : 'border-white/12 text-white/65 hover:border-white/30'
                          }`}
                        >
                          <span
                            className="h-2.5 w-2.5 shrink-0"
                            style={{ backgroundColor: theme.body }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{theme.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border border-white/15 bg-[#100d0a] p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
                    <span>03 / STREAM PARAMETERS</span>
                    <span className="text-[#19c4b0]">SIGNAL</span>
                  </div>
                  <div className="mt-4 space-y-3.5">
                    <SliderRow
                      id="matrix-speed"
                      label="CASCADE VELOCITY"
                      valueLabel={`${matrixSettings.speed.toFixed(2)}X`}
                      min={0.3}
                      max={2.4}
                      step={0.05}
                      value={matrixSettings.speed}
                      accent="teal"
                      onChange={(v) => setMatrixSettings((s) => ({ ...s, speed: v }))}
                    />
                    <SliderRow
                      id="matrix-density"
                      label="STREAM DENSITY"
                      valueLabel={`${matrixSettings.density.toFixed(2)}X`}
                      min={0.6}
                      max={1.9}
                      step={0.05}
                      value={matrixSettings.density}
                      onChange={(v) => setMatrixSettings((s) => ({ ...s, density: v }))}
                    />
                    <SliderRow
                      id="matrix-glitch"
                      label="SCANLINE GLITCH"
                      valueLabel={`${Math.round(matrixSettings.glitchIntensity * 100)}%`}
                      min={0}
                      max={1}
                      step={0.05}
                      value={matrixSettings.glitchIntensity}
                      accent="light"
                      onChange={(v) => setMatrixSettings((s) => ({ ...s, glitchIntensity: v }))}
                    />
                    <SliderRow
                      id="matrix-lens"
                      label="DECRYPT LENS RADIUS"
                      valueLabel={`${matrixSettings.decryptRadius}PX`}
                      min={60}
                      max={220}
                      step={10}
                      value={matrixSettings.decryptRadius}
                      onChange={(v) => setMatrixSettings((s) => ({ ...s, decryptRadius: v }))}
                    />
                  </div>
                </div>
              </>
            )}

            {/* MODULE 03: TRUE 3D DARK-MATTER VISCOELASTIC CHROME ORB */}
            {params.style === 'chrome' && (
              <>
                <div className="border border-white/15 bg-[#100d0a] p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
                    <span>01 / CHAMBER ALLOY</span>
                    <span className="text-[#19c4b0]">THREE.JS PBR 3D</span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {CHROME_ENVS.map((env) => {
                      const active = chromeSettings.envId === env.id;
                      return (
                        <button
                          key={env.id}
                          type="button"
                          onClick={() =>
                            setChromeSettings((s) => ({ ...s, envId: env.id as ChromeEnvId }))
                          }
                          aria-pressed={active}
                          className={`flex items-center gap-2 border px-2.5 py-2 font-mono text-[10px] tracking-[0.12em] ${
                            active
                              ? 'border-[#19c4b0] bg-white/[0.08] text-white'
                              : 'border-white/12 text-white/65 hover:border-white/30'
                          }`}
                        >
                          <span
                            className="h-2.5 w-2.5 shrink-0 border border-white/25"
                            style={{ backgroundColor: env.rimLightHex }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{env.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border border-white/15 bg-[#100d0a] p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
                    <span>02 / SOLID ↔ LIQUID PHYSICS</span>
                    <span className="text-[#e69138]">NON-NEWTONIAN</span>
                  </div>
                  <div className="mt-4 space-y-4">
                    <SliderRow
                      id="chrome-solidify"
                      label="SOLIDIFICATION RECOVERY"
                      valueLabel={`${chromeSettings.solidificationRate.toFixed(2)}X`}
                      min={0.35}
                      max={1.6}
                      step={0.05}
                      value={chromeSettings.solidificationRate}
                      accent="teal"
                      onChange={(v) => setChromeSettings((s) => ({ ...s, solidificationRate: v }))}
                    />
                    <SliderRow
                      id="chrome-viscosity"
                      label="FERROFLUID VISCOSITY"
                      valueLabel={`${chromeSettings.viscosity.toFixed(2)}`}
                      min={0.45}
                      max={2.0}
                      step={0.05}
                      value={chromeSettings.viscosity}
                      onChange={(v) => setChromeSettings((s) => ({ ...s, viscosity: v }))}
                    />
                    <SliderRow
                      id="chrome-hover"
                      label="LEVITATION DRIFT"
                      valueLabel={`${chromeSettings.hoverFloat.toFixed(2)}X`}
                      min={0}
                      max={1.8}
                      step={0.05}
                      value={chromeSettings.hoverFloat}
                      accent="teal"
                      onChange={(v) => setChromeSettings((s) => ({ ...s, hoverFloat: v }))}
                    />
                  </div>
                </div>

                <div className="border border-white/15 bg-[#100d0a] p-4 font-sans text-xs leading-[1.6] text-white/65">
                  The 3D dark-chrome sphere rests completely calm until you press or drag directly
                  on its surface—yielding into a heavy semi-liquid ferrofluid state before slowly
                  solidifying back into mirror chrome. Drag outside the orb to orbit the 3D chamber.
                </div>
              </>
            )}

            {/* MODULE 04: WIREFRAME (PURE WHITE STUDIO BACKGROUND) */}
            {params.style === 'wireframe' && (
              <>
                <div className="border border-white/15 bg-[#100d0a] p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
                    <span>01 / SOURCE IMAGE</span>
                    <span className="text-[#e69138]">PURE WHITE CANVAS</span>
                  </div>

                  <input
                    ref={wireFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleWireframeImageUpload}
                    className="sr-only"
                    aria-label="Upload image to convert into white-background wireframe"
                  />
                  <button
                    type="button"
                    data-testid="wireframe-upload-btn"
                    onClick={() => wireFileInputRef.current?.click()}
                    className="mt-3 flex w-full items-center justify-center gap-2 border border-dashed border-[#e69138]/70 bg-[#e69138]/10 px-3 py-2.5 font-mono text-[11px] tracking-[0.16em] text-white transition-colors hover:bg-[#e69138]/20"
                  >
                    <Upload className="h-3.5 w-3.5 text-[#e69138]" />
                    <span>
                      {wireSettings.specimenId === 'custom' && wireUploadName
                        ? `IMAGE: ${wireUploadName}`
                        : 'UPLOAD ANY IMAGE TO WIREFRAME'}
                    </span>
                  </button>

                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {WIREFRAME_SPECIMENS.map((spec) => {
                      const active = wireSettings.specimenId === spec.id;
                      return (
                        <button
                          key={spec.id}
                          type="button"
                          onClick={() =>
                            setWireSettings((s) => ({
                              ...s,
                              specimenId: spec.id as WireframeSpecimenId,
                            }))
                          }
                          aria-pressed={active}
                          className={`border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.12em] ${
                            active
                              ? 'border-[#e69138] bg-white/[0.08] text-white'
                              : 'border-white/12 text-white/65 hover:border-white/30'
                          }`}
                        >
                          {spec.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border border-white/15 bg-[#100d0a] p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
                    <span>02 / MESH ARCHITECTURE</span>
                    <span className="text-[#19c4b0]">TOPOLOGY</span>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ['heightfield', '3D Mesh'],
                        ['triangulated', 'Triangulate'],
                        ['contours', 'Contours'],
                      ] as const
                    ).map(([modeId, label]) => {
                      const active = wireSettings.mode === modeId;
                      return (
                        <button
                          key={modeId}
                          type="button"
                          onClick={() =>
                            setWireSettings((s) => ({ ...s, mode: modeId as WireframeMode }))
                          }
                          aria-pressed={active}
                          className={`border px-2 py-2 font-mono text-[10px] tracking-[0.1em] whitespace-nowrap ${
                            active
                              ? 'border-[#19c4b0] bg-[#19c4b0]/12 text-white'
                              : 'border-white/12 text-white/65 hover:border-white/30'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                    {WIREFRAME_INKS.map((ink) => {
                      const active = wireSettings.inkId === ink.id;
                      return (
                        <button
                          key={ink.id}
                          type="button"
                          onClick={() =>
                            setWireSettings((s) => ({ ...s, inkId: ink.id as WireframeInkId }))
                          }
                          aria-pressed={active}
                          className={`flex items-center justify-center gap-1.5 border px-2 py-1.5 font-mono text-[10px] tracking-[0.08em] ${
                            active
                              ? 'border-[#e69138] bg-white/[0.08] text-white'
                              : 'border-white/12 text-white/60 hover:border-white/30'
                          }`}
                        >
                          <span
                            className="h-2 w-2 shrink-0 border border-white/40"
                            style={{ backgroundColor: ink.stroke }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{ink.name.split(' ')[0]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border border-white/15 bg-[#100d0a] p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
                    <span>03 / GEOMETRY PARAMETERS</span>
                    <Grid3X3 className="h-3.5 w-3.5 text-white/40" />
                  </div>
                  <div className="mt-4 space-y-3.5">
                    <SliderRow
                      id="wire-res"
                      label="MESH RESOLUTION"
                      valueLabel={`${wireSettings.resolution} COLS`}
                      min={24}
                      max={62}
                      step={2}
                      value={wireSettings.resolution}
                      onChange={(v) => setWireSettings((s) => ({ ...s, resolution: v }))}
                    />
                    <SliderRow
                      id="wire-relief"
                      label="3D DEPTH RELIEF"
                      valueLabel={`${wireSettings.relief.toFixed(2)}X`}
                      min={0}
                      max={1.8}
                      step={0.05}
                      value={wireSettings.relief}
                      accent="teal"
                      onChange={(v) => setWireSettings((s) => ({ ...s, relief: v }))}
                    />
                    <SliderRow
                      id="wire-edge"
                      label="SOBEL EDGE THRESHOLD"
                      valueLabel={wireSettings.edgeThreshold.toFixed(2)}
                      min={0.05}
                      max={0.65}
                      step={0.02}
                      value={wireSettings.edgeThreshold}
                      accent="light"
                      onChange={(v) => setWireSettings((s) => ({ ...s, edgeThreshold: v }))}
                    />
                    <SliderRow
                      id="wire-stroke"
                      label="STROKE WEIGHT"
                      valueLabel={`${wireSettings.lineWidth.toFixed(1)}PX`}
                      min={0.5}
                      max={2.0}
                      step={0.1}
                      value={wireSettings.lineWidth}
                      onChange={(v) => setWireSettings((s) => ({ ...s, lineWidth: v }))}
                    />
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
                    <button
                      type="button"
                      aria-pressed={wireSettings.invertRelief}
                      onClick={() =>
                        setWireSettings((s) => ({ ...s, invertRelief: !s.invertRelief }))
                      }
                      className={`border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.14em] ${
                        wireSettings.invertRelief
                          ? 'border-[#e69138] bg-[#e69138]/15 text-[#e69138]'
                          : 'border-white/15 text-white/60'
                      }`}
                    >
                      INVERT RELIEF
                    </button>
                    <button
                      type="button"
                      aria-pressed={wireSettings.autoRotate}
                      onClick={() =>
                        setWireSettings((s) => ({ ...s, autoRotate: !s.autoRotate }))
                      }
                      className={`border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.14em] ${
                        wireSettings.autoRotate
                          ? 'border-[#19c4b0] bg-[#19c4b0]/15 text-[#19c4b0]'
                          : 'border-white/15 text-white/60'
                      }`}
                    >
                      AUTO ORBIT
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* MODULE 05: STAINED GLASS IMAGE & NATURAL FRACTURE LAB */}
            {params.style === 'stained-glass' && (
              <>
                <div className="border border-white/15 bg-[#100d0a] p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
                    <span>01 / GLASS ARTWORK</span>
                    <span className="text-[#e69138]">VORONOI LEADED</span>
                  </div>

                  <input
                    ref={glassFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleGlassImageUpload}
                    className="sr-only"
                    aria-label="Upload any image to turn into breakable stained glass"
                  />
                  <button
                    type="button"
                    data-testid="glass-upload-btn"
                    onClick={() => glassFileInputRef.current?.click()}
                    className="mt-3 flex w-full items-center justify-center gap-2 border border-dashed border-[#19c4b0]/70 bg-[#19c4b0]/10 px-3 py-2.5 font-mono text-[11px] tracking-[0.16em] text-white transition-colors hover:bg-[#19c4b0]/20"
                  >
                    <Upload className="h-3.5 w-3.5 text-[#19c4b0]" />
                    <span>
                      {glassSettings.templateId === 'custom' && glassUploadName
                        ? `GLASS: ${glassUploadName}`
                        : 'UPLOAD ANY IMAGE TO GLASS'}
                    </span>
                  </button>

                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {GLASS_TEMPLATES.map((tmpl) => {
                      const active = glassSettings.templateId === tmpl.id;
                      return (
                        <button
                          key={tmpl.id}
                          type="button"
                          onClick={() =>
                            setGlassSettings((s) => ({
                              ...s,
                              templateId: tmpl.id as GlassTemplateId,
                            }))
                          }
                          aria-pressed={active}
                          className={`border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.12em] ${
                            active
                              ? 'border-[#e69138] bg-white/[0.08] text-white'
                              : 'border-white/12 text-white/65 hover:border-white/30'
                          }`}
                        >
                          {tmpl.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border border-white/15 bg-[#100d0a] p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
                    <span>02 / FRACTURE BEHAVIOR</span>
                    <span className="text-[#19c4b0]">BREAK MODE</span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {(
                      [
                        ['spiderweb', 'Spiderweb Cracks'],
                        ['impact-crater', 'Impact Crater'],
                        ['gravity-shatter', 'Gravity Shatter'],
                        ['radial-burst', 'Radial Burst'],
                      ] as const
                    ).map(([modeId, label]) => {
                      const active = glassSettings.breakMode === modeId;
                      return (
                        <button
                          key={modeId}
                          type="button"
                          data-testid={`glass-mode-${modeId}`}
                          onClick={() =>
                            setGlassSettings((s) => ({
                              ...s,
                              breakMode: modeId as GlassBreakMode,
                            }))
                          }
                          aria-pressed={active}
                          className={`border px-2.5 py-2 font-mono text-[10px] tracking-[0.1em] ${
                            active
                              ? 'border-[#19c4b0] bg-[#19c4b0]/12 text-white'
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
                    <span>03 / CRACK &amp; SHARD PHYSICS</span>
                    <span className="text-[#e69138]">STRESS WAVE</span>
                  </div>
                  <div className="mt-4 space-y-3.5">
                    <SliderRow
                      id="glass-force"
                      label="IMPACT FORCE"
                      valueLabel={`${glassSettings.impactForce.toFixed(2)}X`}
                      min={0.45}
                      max={2.0}
                      step={0.05}
                      value={glassSettings.impactForce}
                      onChange={(v) => setGlassSettings((s) => ({ ...s, impactForce: v }))}
                    />
                    <SliderRow
                      id="glass-branching"
                      label="NATURAL CRACK BRANCHING"
                      valueLabel={`${Math.round(glassSettings.crackBranching * 100)}%`}
                      min={0.25}
                      max={1.6}
                      step={0.05}
                      value={glassSettings.crackBranching}
                      accent="teal"
                      onChange={(v) => setGlassSettings((s) => ({ ...s, crackBranching: v }))}
                    />
                    <SliderRow
                      id="glass-panes"
                      label="VORONOI PANE COUNT"
                      valueLabel={`${glassSettings.paneDensity}`}
                      min={40}
                      max={140}
                      step={8}
                      value={glassSettings.paneDensity}
                      accent="light"
                      onChange={(v) => setGlassSettings((s) => ({ ...s, paneDensity: v }))}
                    />
                    <SliderRow
                      id="glass-lead"
                      label="LEAD CAME WIDTH"
                      valueLabel={`${glassSettings.leadWidth.toFixed(1)}PX`}
                      min={1.0}
                      max={5.0}
                      step={0.2}
                      value={glassSettings.leadWidth}
                      onChange={(v) => setGlassSettings((s) => ({ ...s, leadWidth: v }))}
                    />
                    <SliderRow
                      id="glass-gravity"
                      label="SHARD GRAVITY"
                      valueLabel={`${glassSettings.gravity.toFixed(2)}G`}
                      min={0.3}
                      max={2.0}
                      step={0.05}
                      value={glassSettings.gravity}
                      accent="teal"
                      onChange={(v) => setGlassSettings((s) => ({ ...s, gravity: v }))}
                    />
                  </div>
                </div>
              </>
            )}

            {/* MODULE 06: ARTICULATED BOIDS ECOSYSTEM */}
            {params.style === 'boids' && (
              <BoidsLabControls settings={boidsSettings} onChange={setBoidsSettings} />
            )}

            {/* MODULE 07: AUTHENTIC NIGHT SKY AURORA SPECIES */}
            {params.style === 'aurora' && (
              <AuroraLabControls settings={auroraSettings} onChange={setAuroraSettings} />
            )}

            {/* MODULE 08: 3D LOW POLY SEISMIC FRACTURE WORLD */}
            {params.style === 'low-poly' && (
              <LowPolyLabControls settings={lowPolySettings} onChange={setLowPolySettings} />
            )}

            {/* MODULE 09: 3D ORIGAMI TEACHER (1-5 SHEETS & 30 PAPER CONTROLS) */}
            {params.style === 'origami' && (
              <OrigamiLabControls
                settings={origamiSettings}
                onChange={setOrigamiSettings}
                isFullscreen={isFullscreen}
              />
            )}

            {/* MODULE 10: GRASSHOPPER IMAGE-TO-VORONOI MOVING ART */}
            {params.style === 'voronoi' && (
              <>
                <input
                  ref={voronoiFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleVoronoiImageUpload}
                  className="sr-only"
                  aria-label="Upload any image to transform into moving Grasshopper Voronoi art"
                />
                <VoronoiLabControls
                  settings={voronoiSettings}
                  onChange={(updater) => {
                    voronoiCustomFieldRef.current =
                      typeof updater === 'function'
                        ? voronoiCustomFieldRef.current
                        : voronoiCustomFieldRef.current;
                    setVoronoiSettings((prev) => {
                      const next = typeof updater === 'function' ? updater(prev) : updater;
                      if (next.preset !== prev.preset) {
                        voronoiCustomFieldRef.current = null;
                        setVoronoiUploadName('');
                        voronoiBuiltKeyRef.current = '';
                      }
                      return next;
                    });
                  }}
                  uploadName={voronoiUploadName}
                  onUploadClick={() => voronoiFileInputRef.current?.click()}
                  onRelaxClick={handleRelaxVoronoi}
                />
              </>
            )}

            {/* CLASSIC DIMENSIONS 11-20 CONSOLE */}
            {!FLAGSHIP_IDS.has(params.style) && (
              <>
                <div className="border border-white/15 bg-[#100d0a] p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
                    <span>01 / COLOR PALETTE</span>
                    <span className="text-[#e69138]">SPECTRUM</span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {LAB_PALETTES.map((pal) => {
                      const selected = pal.id === params.paletteId;
                      return (
                        <button
                          key={pal.id}
                          type="button"
                          onClick={() => setParams((p) => ({ ...p, paletteId: pal.id }))}
                          aria-pressed={selected}
                          className={`flex items-center gap-2 border px-2.5 py-2 text-left font-mono text-[10px] tracking-[0.12em] transition-colors whitespace-nowrap ${
                            selected
                              ? 'border-[#e69138] bg-white/[0.08] text-white'
                              : 'border-white/12 bg-transparent text-white/65 hover:border-white/30 hover:text-white'
                          }`}
                        >
                          <span className="flex shrink-0 items-center gap-0.5" aria-hidden="true">
                            <span className="h-2.5 w-2.5" style={{ backgroundColor: pal.primary }} />
                            <span
                              className="h-2.5 w-2.5"
                              style={{ backgroundColor: pal.secondary }}
                            />
                          </span>
                          <span className="truncate">{pal.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border border-white/15 bg-[#100d0a] p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/55">
                    <span>02 / FIELD PARAMETERS</span>
                    <span className="text-[#19c4b0]">GENERATIVE</span>
                  </div>
                  <div className="mt-4 space-y-4">
                    <SliderRow
                      id="slider-intensity"
                      label="INTENSITY"
                      valueLabel={params.intensity.toFixed(2)}
                      min={LAB_BOUNDS.intensity.min}
                      max={LAB_BOUNDS.intensity.max}
                      step={LAB_BOUNDS.intensity.step}
                      value={params.intensity}
                      onChange={(v) => setParams((p) => ({ ...p, intensity: v }))}
                    />
                    <SliderRow
                      id="slider-speed"
                      label="SPEED"
                      valueLabel={`${params.speed.toFixed(2)}X`}
                      min={LAB_BOUNDS.speed.min}
                      max={LAB_BOUNDS.speed.max}
                      step={LAB_BOUNDS.speed.step}
                      value={params.speed}
                      accent="teal"
                      onChange={(v) => setParams((p) => ({ ...p, speed: v }))}
                    />
                    <SliderRow
                      id="slider-density"
                      label="DENSITY"
                      valueLabel={params.density.toFixed(2)}
                      min={LAB_BOUNDS.density.min}
                      max={LAB_BOUNDS.density.max}
                      step={LAB_BOUNDS.density.step}
                      value={params.density}
                      accent="light"
                      onChange={(v) => setParams((p) => ({ ...p, density: v }))}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
