export type OrigamiLessonId = 'crane' | 'airplane' | 'kabuto' | 'shuriken' | 'kusudama';
export type PaperStockId = 'kami' | 'washi' | 'kraft' | 'foil' | 'metallic' | 'parchment';
export type PaperPatternId = 'solid' | 'asanoha' | 'sakura' | 'blueprint' | 'goldleaf' | 'ombre';
export type SheetHarmonyId = 'festival' | 'sakura-set' | 'ocean' | 'monochrome' | 'autumn';
export type PaperAspectId = 'square' | 'a4' | 'letter' | 'strip';
export type OrigamiCameraId = 'teacher' | 'overhead' | 'side' | 'isometric' | 'under';

export interface OrigamiStepDef {
  stepNumber: number;
  title: string;
  foldType: 'valley' | 'mountain' | 'reverse' | 'assemble' | 'open';
  teacherScript: string;
  tip: string;
  /** Active animated arrow hint in paper-local normalized coordinates */
  arrowFrom: readonly [number, number, number];
  arrowTo: readonly [number, number, number];
}

export interface OrigamiLessonMeta {
  id: OrigamiLessonId;
  label: string;
  japaneseName: string;
  recommendedSheets: number; // 1 .. 5
  difficulty: 'Beginner' | 'Intermediate' | 'Modular Craft';
  steps: readonly OrigamiStepDef[];
}

/** 30 distinct functional paper & teaching controls */
export interface OrigamiSettings {
  // Group 1: Teaching & Playback (6)
  lessonId: OrigamiLessonId;
  sheetCount: number; // 1 .. 5
  currentStep: number; // 0 .. steps.length - 1
  stepProgress: number; // 0 .. 1 live fold angle scrubber
  autoTeach: boolean;
  foldSpeed: number; // 0.25 .. 2.5

  // Group 2: Paper Material & Stock (7)
  paperStock: PaperStockId;
  paperGsm: number; // 40 .. 300 gsm
  fiberGrain: number; // 0 .. 1
  surfaceSheen: number; // 0 .. 1
  translucency: number; // 0 .. 1
  stiffness: number; // 0 .. 1
  edgeWear: number; // 0 .. 1

  // Group 3: Color & Surface Print (6)
  frontColor: string;
  backColor: string;
  printPattern: PaperPatternId;
  patternScale: number; // 0.5 .. 2.5
  sheetHarmony: SheetHarmonyId;
  creaseInkOpacity: number; // 0 .. 1

  // Group 4: Folding Geometry & Guides (6)
  showValleyMountain: boolean;
  showFoldArrows: boolean;
  creaseSharpness: number; // 0 .. 1
  explodeAssembly: number; // 0 .. 1
  aspectRatio: PaperAspectId;
  xrayCreasePattern: boolean;

  // Group 5: Camera & Studio Desk (5)
  cameraPreset: OrigamiCameraId;
  autoTurntable: boolean;
  lightWarmth: number; // 0 .. 1
  shadowDepth: number; // 0 .. 1
  showCuttingMat: boolean;
}

export const ORIGAMI_CONTROL_COUNT = 30;

export const ORIGAMI_LESSONS: readonly OrigamiLessonMeta[] = [
  {
    id: 'crane',
    label: 'Paper Crane',
    japaneseName: 'Orizuru · 1 Sheet',
    recommendedSheets: 1,
    difficulty: 'Intermediate',
    steps: [
      {
        stepNumber: 1,
        title: 'Place Square Sheet Colored Side Down',
        foldType: 'valley',
        teacherScript: 'Start with your square sheet diamond-up, colored side facing the cutting mat. Align corners sharply before making your first crease.',
        tip: 'Crisp first creases make the final crane wings symmetrical.',
        arrowFrom: [0.85, 0.08, 0.85],
        arrowTo: [-0.85, 0.08, -0.85],
      },
      {
        stepNumber: 2,
        title: 'Diagonal Valley Fold',
        foldType: 'valley',
        teacherScript: 'Fold the right corner across to meet the left corner along the center vertical diagonal. Press firmly with your fingernail.',
        tip: 'Scrub the Fold Progress slider to watch the crease hinge in slow motion.',
        arrowFrom: [0.95, 0.12, 0],
        arrowTo: [-0.95, 0.12, 0],
      },
      {
        stepNumber: 3,
        title: 'Collapse Into Preliminary Square Base',
        foldType: 'mountain',
        teacherScript: 'Fold both side flaps inward along the mountain diagonals so the paper collapses into a compact layered diamond.',
        tip: 'All four loose corners should point toward the bottom.',
        arrowFrom: [-0.8, 0.18, 0.25],
        arrowTo: [0, 0.24, -0.15],
      },
      {
        stepNumber: 4,
        title: 'Kite-Fold Left & Right Flaps',
        foldType: 'valley',
        teacherScript: 'Valley-fold the outer left and right edges inward so they meet neatly along the central spine like an ice-cream cone.',
        tip: 'Leave a 1mm hairline gap at the center spine so thick Washi paper does not bunch.',
        arrowFrom: [0.75, 0.2, 0.1],
        arrowTo: [0.05, 0.26, 0.1],
      },
      {
        stepNumber: 5,
        title: 'Lift & Open Petal Fold',
        foldType: 'open',
        teacherScript: 'Lift the lower point upward while tucking the left and right edges inward to create the elongated Bird Base diamond.',
        tip: 'This classic Bird Base unlocks cranes, flapping birds, and lilies.',
        arrowFrom: [0, 0.15, 0.9],
        arrowTo: [0, 0.55, -0.85],
      },
      {
        stepNumber: 6,
        title: 'Reverse-Fold Neck & Tail Upward',
        foldType: 'reverse',
        teacherScript: 'Inside-reverse fold the slender front leg upward at 55° for the neck, and the rear leg upward at 45° for the tail.',
        tip: 'Pinch the base of the neck lightly so the crane stands gracefully.',
        arrowFrom: [0, 0.2, 0.7],
        arrowTo: [0, 0.85, 0.55],
      },
      {
        stepNumber: 7,
        title: 'Pinch Beak & Sculpt Head',
        foldType: 'reverse',
        teacherScript: 'Make a tiny downward reverse fold at the tip of the neck to form the crane head and sharp beak.',
        tip: 'Keep the head fold subtle — roughly one-quarter of the neck length.',
        arrowFrom: [0, 0.88, 0.55],
        arrowTo: [0, 0.72, 0.82],
      },
      {
        stepNumber: 8,
        title: 'Spread Wings & Inflate Body',
        foldType: 'open',
        teacherScript: 'Gently pull both large triangular wings downward and outward so the crane back puffs open into full 3D flight!',
        tip: 'Turn on Auto-Turntable or drag to admire your finished 3D Orizuru.',
        arrowFrom: [0.15, 0.65, 0],
        arrowTo: [1.05, 0.28, 0],
      },
    ],
  },
  {
    id: 'airplane',
    label: 'Dart Airplane',
    japaneseName: 'Kamihikouki · 1 Sheet',
    recommendedSheets: 1,
    difficulty: 'Beginner',
    steps: [
      {
        stepNumber: 1,
        title: 'Establish Centerline Valley Crease',
        foldType: 'valley',
        teacherScript: 'Place a crisp sheet flat on the mat and valley-fold it lengthwise to mark the aerodynamic centerline, then unfold flat.',
        tip: 'Try switching Aspect Ratio to A4 for the most authentic dart proportions.',
        arrowFrom: [0.85, 0.1, 0],
        arrowTo: [-0.85, 0.1, 0],
      },
      {
        stepNumber: 2,
        title: 'Fold Nose Corners to Centerline',
        foldType: 'valley',
        teacherScript: 'Bring both top-left and top-right nose corners neatly down to meet along the center crease, forming a crisp triangular nose.',
        tip: 'Keep the nose point needle-sharp for straight glide stability.',
        arrowFrom: [0.75, 0.14, -0.85],
        arrowTo: [0.05, 0.16, -0.35],
      },
      {
        stepNumber: 3,
        title: 'Second Tapered Dart Fold',
        foldType: 'valley',
        teacherScript: 'Fold the angled nose edges inward a second time toward the center line to build weight at the front nose.',
        tip: 'Forward mass shifts the center of gravity ahead of the wing lift.',
        arrowFrom: [0.72, 0.18, -0.2],
        arrowTo: [0.06, 0.2, -0.2],
      },
      {
        stepNumber: 4,
        title: 'Center Mountain Keel Fold',
        foldType: 'mountain',
        teacherScript: 'Fold the entire plane in half along the central spine so the layered nose folds are locked neatly inside the fuselage.',
        tip: 'Check that both wing edges align flush before creasing.',
        arrowFrom: [0.65, 0.22, 0.1],
        arrowTo: [-0.65, 0.22, 0.1],
      },
      {
        stepNumber: 5,
        title: 'Fold Main Swept Wings Down',
        foldType: 'valley',
        teacherScript: 'Fold both left and right wings downward along a shallow diagonal leaving a 2cm grip keel underneath.',
        tip: 'Keep a slight upward dihedral V-angle so the plane self-stabilizes in roll.',
        arrowFrom: [0.1, 0.52, 0.1],
        arrowTo: [0.95, 0.22, 0.1],
      },
      {
        stepNumber: 6,
        title: 'Add Wingtip Winglets',
        foldType: 'valley',
        teacherScript: 'Fold the outer wing tips slightly upward to form vertical winglets that reduce vortex drag and keep flight arrow-straight.',
        tip: 'Your dart is ready — inspect the dihedral profile from the Side camera!',
        arrowFrom: [0.95, 0.22, 0.25],
        arrowTo: [0.9, 0.44, 0.25],
      },
    ],
  },
  {
    id: 'kabuto',
    label: 'Samurai Helmet',
    japaneseName: 'Kabuto · 1 Sheet',
    recommendedSheets: 1,
    difficulty: 'Beginner',
    steps: [
      {
        stepNumber: 1,
        title: 'Fold Square Into Large Triangle',
        foldType: 'valley',
        teacherScript: 'Start with your square sheet rotated as a diamond, then fold the top point straight down to the bottom corner.',
        tip: 'Use Kami duo-color paper so the helmet crest contrasts sharply.',
        arrowFrom: [0, 0.12, -0.95],
        arrowTo: [0, 0.14, 0.95],
      },
      {
        stepNumber: 2,
        title: 'Fold Side Points Down to Center',
        foldType: 'valley',
        teacherScript: 'Bring both left and right triangle corners downward so they meet at the bottom tip, forming a smaller square.',
        tip: 'Press both creases flat with your thumb.',
        arrowFrom: [0.95, 0.14, 0],
        arrowTo: [0.08, 0.18, 0.9],
      },
      {
        stepNumber: 3,
        title: 'Fold Lower Flaps Straight Up',
        foldType: 'valley',
        teacherScript: 'Take the two triangular flaps you just folded down and valley-fold them straight back up to the top peak.',
        tip: 'These two overlapping points will become the iconic samurai horns.',
        arrowFrom: [0.22, 0.18, 0.85],
        arrowTo: [0.22, 0.24, -0.85],
      },
      {
        stepNumber: 4,
        title: 'Flare Samurai Horns Outward',
        foldType: 'valley',
        teacherScript: 'Angle the upper left and right tips outward at 35° to sweep out the ceremonial Kuwagata crescent horns.',
        tip: 'Notice how the back paper color reveals itself inside the horn fold!',
        arrowFrom: [0.18, 0.24, -0.65],
        arrowTo: [0.82, 0.34, -0.72],
      },
      {
        stepNumber: 5,
        title: 'Fold Front Visor Brim Up',
        foldType: 'valley',
        teacherScript: 'Lift the top single layer of the bottom corner two-thirds of the way up, then fold its lower rim up once more for the brow plate.',
        tip: 'That double cuff gives the Kabuto its armored forehead band.',
        arrowFrom: [0, 0.14, 0.92],
        arrowTo: [0, 0.32, 0.22],
      },
      {
        stepNumber: 6,
        title: 'Open Helmet Crown in 3D',
        foldType: 'open',
        teacherScript: 'Tuck the rear tail neatly inside the pocket and gently puff the center open so the Samurai Kabuto stands upright!',
        tip: 'Switch Paper Stock to Metallic or Gold-Leaf print for museum armor.',
        arrowFrom: [0, 0.12, 0.4],
        arrowTo: [0, 0.62, 0],
      },
    ],
  },
  {
    id: 'shuriken',
    label: 'Ninja Shuriken',
    japaneseName: '2-Sheet Modular Star',
    recommendedSheets: 2,
    difficulty: 'Modular Craft',
    steps: [
      {
        stepNumber: 1,
        title: 'Prepare Two Contrasting Paper Sheets',
        foldType: 'assemble',
        teacherScript: 'Place Sheet 1 (left) and Sheet 2 (right) side by side. Classic shuriken uses two opposite colors for the interlocking blades.',
        tip: 'Use Sheet Harmony in the Print tab to change the duo-sheet palette!',
        arrowFrom: [-0.65, 0.15, 0],
        arrowTo: [0.65, 0.15, 0],
      },
      {
        stepNumber: 2,
        title: 'Fold Both Sheets Into Slim Strips',
        foldType: 'valley',
        teacherScript: 'Fold each sheet in half twice lengthwise so you have two strong, crisp rectangular paper beams.',
        tip: 'Multiple layers give the throwing star structural stiffness.',
        arrowFrom: [-0.95, 0.14, 0],
        arrowTo: [-0.45, 0.18, 0],
      },
      {
        stepNumber: 3,
        title: 'Fold Mirror-Opposite 45° Elbows',
        foldType: 'valley',
        teacherScript: 'Fold Sheet 1 top end to the RIGHT and bottom end to the LEFT. On Sheet 2, mirror it: top to LEFT, bottom to RIGHT!',
        tip: 'Mirroring the two halves is the secret that lets them lock together.',
        arrowFrom: [-0.55, 0.18, -0.75],
        arrowTo: [-0.15, 0.22, -0.55],
      },
      {
        stepNumber: 4,
        title: 'Crease Sharp Triangular Blade Tips',
        foldType: 'valley',
        teacherScript: 'Fold all four protruding ends diagonally into sharp right-triangle blades forming Z-shaped and S-shaped halves.',
        tip: 'Press firmly with high Crease Sharpness for razor-crisp star points.',
        arrowFrom: [0.55, 0.2, 0.72],
        arrowTo: [0.22, 0.26, 0.45],
      },
      {
        stepNumber: 5,
        title: 'Stack Sheet 2 Crosswise Over Sheet 1',
        foldType: 'assemble',
        teacherScript: 'Rotate Sheet 2 by 90° and lay its center square directly across the center of Sheet 1 like a plus sign.',
        tip: 'Slide Explode Assembly to inspect how the two interlocking sheets align!',
        arrowFrom: [0.65, 0.35, 0],
        arrowTo: [0, 0.24, 0],
      },
      {
        stepNumber: 6,
        title: 'Tuck & Lock All Four Blades Into Pockets',
        foldType: 'assemble',
        teacherScript: 'Fold each blade tip over and slide it firmly underneath the diagonal pocket flap of the partner sheet until all 4 points lock tight!',
        tip: 'Zero glue needed — pure geometric friction holds the Shuriken together.',
        arrowFrom: [0, 0.32, -0.82],
        arrowTo: [0, 0.2, -0.25],
      },
    ],
  },
  {
    id: 'kusudama',
    label: '5-Sheet Lotus',
    japaneseName: 'Kusudama · 5 Sheets',
    recommendedSheets: 5,
    difficulty: 'Modular Craft',
    steps: [
      {
        stepNumber: 1,
        title: 'Arrange 5 Square Sheets Radially',
        foldType: 'assemble',
        teacherScript: 'Lay out 5 square sheets of Washi paper in a pentagonal blossom circle. Each sheet will become one sculptural lotus petal.',
        tip: 'You can adjust Sheet Count from 1 to 5 sheets anytime in the Teach tab.',
        arrowFrom: [0, 0.2, 1.15],
        arrowTo: [0, 0.2, 0.4],
      },
      {
        stepNumber: 2,
        title: 'Diagonal Valley Fold All 5 Petals',
        foldType: 'valley',
        teacherScript: 'Fold every sheet diagonally into a crisp isosceles triangle, keeping the colored pattern facing outward.',
        tip: 'Consistent folding across all 5 units creates seamless rotational symmetry.',
        arrowFrom: [0.85, 0.16, 0.85],
        arrowTo: [0.35, 0.24, 0.35],
      },
      {
        stepNumber: 3,
        title: 'Fold Side Wings Up to Apex',
        foldType: 'valley',
        teacherScript: 'Bring the left and right corners of each triangle up to meet at the central tip, creating 5 compact diamond buds.',
        tip: 'Notice each petal now forms a 3D hollow cone pocket.',
        arrowFrom: [0.65, 0.22, 0.65],
        arrowTo: [0.42, 0.36, 0.42],
      },
      {
        stepNumber: 4,
        title: 'Curl Outer Petal Flaps Outward',
        foldType: 'mountain',
        teacherScript: 'Fold the upper wing edges halfway back outward to sculpt curved botanical ridges along every petal.',
        tip: 'Increase Translucency & Light Warmth to make the Washi petals glow!',
        arrowFrom: [0.45, 0.38, 0.45],
        arrowTo: [0.78, 0.42, 0.78],
      },
      {
        stepNumber: 5,
        title: 'Cup Petals Into 3D Cones',
        foldType: 'open',
        teacherScript: 'Roll and join the side seams of each diamond unit so all 5 petals stand upright like sculpted tulips.',
        tip: 'Use Explode Assembly to inspect each individual petal module.',
        arrowFrom: [0.7, 0.2, 0.7],
        arrowTo: [0.38, 0.55, 0.38],
      },
      {
        stepNumber: 6,
        title: 'Unite All 5 Sheets Into Blooming Lotus',
        foldType: 'assemble',
        teacherScript: 'Bring all 5 petals together at the center receptacle and bloom them open into a 5-sheet Kusudama Lotus sculpture!',
        tip: 'Try Sakura or Gold-Leaf prints with Auto-Turntable enabled.',
        arrowFrom: [0.75, 0.45, 0.75],
        arrowTo: [0.18, 0.42, 0.18],
      },
    ],
  },
] as const;

export const PAPER_STOCKS: readonly {
  id: PaperStockId;
  label: string;
  roughness: number;
  metalness: number;
  defaultGsm: number;
}[] = [
  { id: 'kami', label: 'Kami Standard', roughness: 0.78, metalness: 0.02, defaultGsm: 65 },
  { id: 'washi', label: 'Japanese Washi', roughness: 0.9, metalness: 0.0, defaultGsm: 85 },
  { id: 'kraft', label: 'Kraft Natural', roughness: 0.94, metalness: 0.0, defaultGsm: 110 },
  { id: 'foil', label: 'Tissue Foil', roughness: 0.32, metalness: 0.62, defaultGsm: 55 },
  { id: 'metallic', label: 'Brushed Metal', roughness: 0.22, metalness: 0.88, defaultGsm: 140 },
  { id: 'parchment', label: 'Vellum Parchment', roughness: 0.62, metalness: 0.04, defaultGsm: 95 },
] as const;

export const PAPER_PATTERNS: readonly { id: PaperPatternId; label: string }[] = [
  { id: 'solid', label: 'Solid Matte' },
  { id: 'asanoha', label: 'Asanoha Hemp' },
  { id: 'sakura', label: 'Sakura Blossom' },
  { id: 'blueprint', label: 'Crease Blueprint' },
  { id: 'goldleaf', label: 'Gold Leaf Foil' },
  { id: 'ombre', label: 'Sunset Ombre' },
] as const;

export const FRONT_COLOR_SWATCHES: readonly { label: string; hex: string }[] = [
  { label: 'Vermilion', hex: '#d9483b' },
  { label: 'Indigo', hex: '#284b7a' },
  { label: 'Sakura', hex: '#e57a95' },
  { label: 'Jade', hex: '#258a76' },
  { label: 'Ochre', hex: '#d99132' },
  { label: 'Plum', hex: '#753c7c' },
  { label: 'Charcoal', hex: '#2a2d34' },
  { label: 'Ivory', hex: '#ede4d3' },
] as const;

export const BACK_COLOR_SWATCHES: readonly { label: string; hex: string }[] = [
  { label: 'Cream Kami', hex: '#f4efe6' },
  { label: 'Gold Backing', hex: '#e2bc6b' },
  { label: 'Silver Backing', hex: '#cfd6de' },
  { label: 'Warm Kraft', hex: '#b68d60' },
  { label: 'Obsidian', hex: '#1d1f24' },
] as const;

export const SHEET_HARMONIES: Record<SheetHarmonyId, readonly string[]> = {
  festival: ['#d9483b', '#e69138', '#258a76', '#284b7a', '#8c4799'],
  'sakura-set': ['#e57a95', '#f2a4b6', '#d94862', '#f7ccd6', '#a83c5e'],
  ocean: ['#19c4b0', '#284b7a', '#3b82f6', '#0f766e', '#6366f1'],
  monochrome: ['#f4efe6', '#d6cfc2', '#9c9589', '#57534e', '#292524'],
  autumn: ['#b91c1c', '#d97706', '#ca8a04', '#9a3412', '#4d7c0f'],
};

export function getOrigamiLesson(id: OrigamiLessonId): OrigamiLessonMeta {
  return ORIGAMI_LESSONS.find((l) => l.id === id) ?? ORIGAMI_LESSONS[0];
}

export function createDefaultOrigamiSettings(): OrigamiSettings {
  return {
    lessonId: 'crane',
    sheetCount: 1,
    currentStep: 2,
    stepProgress: 0.72,
    autoTeach: false,
    foldSpeed: 1.0,

    paperStock: 'washi',
    paperGsm: 85,
    fiberGrain: 0.65,
    surfaceSheen: 0.18,
    translucency: 0.35,
    stiffness: 0.72,
    edgeWear: 0.25,

    frontColor: '#d9483b',
    backColor: '#f4efe6',
    printPattern: 'asanoha',
    patternScale: 1.15,
    sheetHarmony: 'festival',
    creaseInkOpacity: 0.75,

    showValleyMountain: true,
    showFoldArrows: true,
    creaseSharpness: 0.85,
    explodeAssembly: 0.0,
    aspectRatio: 'square',
    xrayCreasePattern: false,

    cameraPreset: 'teacher',
    autoTurntable: false,
    lightWarmth: 0.55,
    shadowDepth: 0.75,
    showCuttingMat: true,
  };
}

/** Smooth cubic ease for realistic paper crease mechanics */
export function easePaperFold(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/** Returns exact continuous step progress across the whole lesson (0 .. totalSteps) */
export function getContinuousFoldPhase(settings: OrigamiSettings): number {
  if (settings.xrayCreasePattern) return 0;
  return settings.currentStep + easePaperFold(settings.stepProgress);
}

/** Returns exact width/length scale factors for selected paper stock aspect ratio */
export function getPaperDimensions(aspect: PaperAspectId): [number, number] {
  if (aspect === 'a4') return [1.0, 1.414];
  if (aspect === 'letter') return [1.0, 1.294];
  if (aspect === 'strip') return [0.58, 1.45];
  return [1.0, 1.0];
}
