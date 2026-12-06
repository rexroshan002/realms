import { withBasePath } from '../utils/assetPath';

export type ChapterStyleId =
  | 'ink'
  | 'matrix-rain'
  | 'chrome'
  | 'wireframe'
  | 'stained-glass'
  | 'boids'
  | 'aurora'
  | 'low-poly'
  | 'origami'
  | 'voronoi'
  | 'kaleidoscope'
  | 'spirograph'
  | 'fireworks'
  | 'smoke'
  | 'isometric-city'
  | 'reaction-diffusion'
  | 'water-ripples'
  | 'slime-mold'
  | 'starfield-warp'
  | 'infinite-tunnel';

export type ChapterAccent = 'amber' | 'teal' | 'violet';

export type ChapterAspect = 'wide' | 'portrait' | 'editorial' | 'square';

export interface ChapterData {
  index: number;
  number: string;
  id: ChapterStyleId;
  title: string;
  description: string;
  whenToUse: string;
  depthMeters: number;
  depthLabel: string;
  coordinates: string;
  algorithm: string;
  accent: ChapterAccent;
  aspect: ChapterAspect;
  imageSrc?: string;
  imageAlt: string;
}

export const HERO_IMAGE_SRC = withBasePath('src/assets/images/hero_cavern_descent_1796466860523.jpg');

export const MARQUEE_TRANSITIONS: Record<number, { primary: string; secondary: string }> = {
  5: {
    primary: 'DESCENDING THROUGH GENERATIVE DIMENSIONS',
    secondary: 'STRATUM 05 · DEPTH -500M · FLUID TO EMERGENT SYSTEMS',
  },
  10: {
    primary: 'FORM IS AN ALGORITHM',
    secondary: 'STRATUM 10 · DEPTH -1000M · CELLULAR TO KINETIC SYMMETRY',
  },
  15: {
    primary: 'EXPLORE BEYOND THE VISIBLE',
    secondary: 'STRATUM 15 · DEPTH -1500M · ORGANIC DIFFUSION TO DEEP SPACE',
  },
};

export const CHAPTERS: readonly ChapterData[] = [
  {
    index: 1,
    number: '01',
    id: 'ink',
    title: 'INK',
    description:
      'Organic ink diffusion, fluid pigment movement, and expressive black-and-white compositions.',
    whenToUse: 'Editorial identities, artistic portfolios, experimental branding.',
    depthMeters: -100,
    depthLabel: '-100M',
    coordinates: 'SEC 01 · 64.14°N / 21.94°W',
    algorithm: 'NAVIER-STOKES ADVECTION',
    accent: 'amber',
    aspect: 'editorial',
    imageSrc: withBasePath('src/assets/images/chapter_01_ink_1796466860978.jpg'),
    imageAlt: 'High-contrast organic black ink and gold-amber pigment diffusing in dark water',
  },
  {
    index: 2,
    number: '02',
    id: 'matrix-rain',
    title: 'MATRIX RAIN',
    description:
      'Cascading digital glyphs, cryptic data streams, and computational atmospheres.',
    whenToUse: 'Cybersecurity, developer tools, technology identities.',
    depthMeters: -200,
    depthLabel: '-200M',
    coordinates: 'SEC 02 · 64.12°N / 21.88°W',
    algorithm: 'STOCHASTIC GLYPH STREAMS',
    accent: 'teal',
    aspect: 'wide',
    imageAlt: 'Cascading luminescent matrix rain glyph columns descending in obsidian darkness',
  },
  {
    index: 3,
    number: '03',
    id: 'chrome',
    title: 'CHROME',
    description:
      'Reflective metallic surfaces, liquid chrome, and futuristic material explorations.',
    whenToUse: 'Premium technology, fashion, futuristic product launches.',
    depthMeters: -300,
    depthLabel: '-300M',
    coordinates: 'SEC 03 · 64.09°N / 21.81°W',
    algorithm: 'SPECULAR METABALL FIELD',
    accent: 'amber',
    aspect: 'portrait',
    imageSrc: withBasePath('src/assets/images/chapter_03_chrome_1796466859690.jpg'),
    imageAlt: 'Sculptural liquid chrome monolith reflecting torch amber and electric teal light',
  },
  {
    index: 4,
    number: '04',
    id: 'wireframe',
    title: 'WIREFRAME',
    description:
      'Minimal geometric structures, architectural grids, and skeletal 3D-inspired forms.',
    whenToUse: 'Architecture, engineering, digital product visualization.',
    depthMeters: -400,
    depthLabel: '-400M',
    coordinates: 'SEC 04 · 64.05°N / 21.74°W',
    algorithm: 'ORTHOGRAPHIC POLYHEDRA',
    accent: 'teal',
    aspect: 'editorial',
    imageAlt: 'Architectural wireframe geodesic topology suspended over a perspective grid',
  },
  {
    index: 5,
    number: '05',
    id: 'stained-glass',
    title: 'STAINED GLASS',
    description:
      'Translucent colored geometry, fragmented light, and intricate glass-like compositions.',
    whenToUse: 'Cultural identities, creative studios, immersive storytelling.',
    depthMeters: -500,
    depthLabel: '-500M',
    coordinates: 'SEC 05 · 64.01°N / 21.66°W',
    algorithm: 'REFRACTIVE TESSELLATION',
    accent: 'violet',
    aspect: 'wide',
    imageSrc: withBasePath('src/assets/images/chapter_05_stained_glass_1796466859783.jpg'),
    imageAlt: 'Brutalist dark basalt stained glass monolith radiating amber, teal, and violet shards',
  },
  {
    index: 6,
    number: '06',
    id: 'boids',
    title: 'BOIDS',
    description:
      'Emergent movement through flocking particles and collective behavioral systems.',
    whenToUse: 'Interactive installations, motion identities, data visualization.',
    depthMeters: -600,
    depthLabel: '-600M',
    coordinates: 'SEC 06 · 63.98°N / 21.59°W',
    algorithm: 'REYNOLDS FLOCKING VECTORS',
    accent: 'teal',
    aspect: 'editorial',
    imageAlt: 'Emergent swarm of luminous vector boid agents tracing sweeping orbital flight curves',
  },
  {
    index: 7,
    number: '07',
    id: 'aurora',
    title: 'AURORA',
    description:
      'Atmospheric flowing light, luminous gradients, and ethereal color transitions.',
    whenToUse: 'Premium digital experiences, music, wellness, creative portfolios.',
    depthMeters: -700,
    depthLabel: '-700M',
    coordinates: 'SEC 07 · 63.94°N / 21.52°W',
    algorithm: 'HARMONIC WAVE CURTAINS',
    accent: 'violet',
    aspect: 'wide',
    imageAlt: 'Ethereal ribbons of teal, violet, and warm amber aurora flowing across subterranean space',
  },
  {
    index: 8,
    number: '08',
    id: 'low-poly',
    title: 'LOW POLY',
    description:
      'Faceted geometry, angular surfaces, and sculptural polygonal compositions.',
    whenToUse: 'Gaming, digital collectibles, 3D illustration.',
    depthMeters: -800,
    depthLabel: '-800M',
    coordinates: 'SEC 08 · 63.90°N / 21.46°W',
    algorithm: 'DELAUNAY TRIANGULATION',
    accent: 'amber',
    aspect: 'square',
    imageAlt: 'Sculptural low-poly faceted obsidian mountain ridge lit with sharp geometric highlights',
  },
  {
    index: 9,
    number: '09',
    id: 'origami',
    title: 'ORIGAMI',
    description:
      'Folded geometric surfaces, paper-inspired structures, and sharp dimensional forms.',
    whenToUse: 'Editorial illustration, architecture, minimalist branding.',
    depthMeters: -900,
    depthLabel: '-900M',
    coordinates: 'SEC 09 · 63.86°N / 21.39°W',
    algorithm: 'MIURA-ORI CREASE MESH',
    accent: 'amber',
    aspect: 'editorial',
    imageSrc: withBasePath('src/assets/images/chapter_09_origami_1796466861095.jpg'),
    imageAlt: 'Folded dark matte charcoal and burnished bronze paper origami sculpture in raking light',
  },
  {
    index: 10,
    number: '10',
    id: 'voronoi',
    title: 'VORONOI',
    description:
      'Organic cellular divisions, irregular geometric networks, and fragmented structures.',
    whenToUse: 'Scientific visualization, experimental graphics, generative identities.',
    depthMeters: -1000,
    depthLabel: '-1000M',
    coordinates: 'SEC 10 · 63.81°N / 21.31°W',
    algorithm: 'NEAREST-SITE PARTITIONING',
    accent: 'teal',
    aspect: 'wide',
    imageAlt: 'Voronoi cellular network with glowing nuclei and precision mineral fracture boundaries',
  },
  {
    index: 11,
    number: '11',
    id: 'kaleidoscope',
    title: 'KALEIDOSCOPE',
    description:
      'Symmetrical patterns, mirrored geometry, and evolving optical compositions.',
    whenToUse: 'Music visuals, immersive experiences, motion graphics.',
    depthMeters: -1100,
    depthLabel: '-1100M',
    coordinates: 'SEC 11 · 63.77°N / 21.24°W',
    algorithm: 'DIHEDRAL MIRROR SYMMETRY',
    accent: 'violet',
    aspect: 'square',
    imageAlt: 'Twelve-fold mirrored kaleidoscope prism radiating amber and violet optical geometry',
  },
  {
    index: 12,
    number: '12',
    id: 'spirograph',
    title: 'SPIROGRAPH',
    description:
      'Mathematical curves, intricate rotational patterns, and precise geometric repetition.',
    whenToUse: 'Luxury identities, generative posters, decorative systems.',
    depthMeters: -1200,
    depthLabel: '-1200M',
    coordinates: 'SEC 12 · 63.72°N / 21.18°W',
    algorithm: 'HYPOTROCHOID EPICYCLES',
    accent: 'amber',
    aspect: 'portrait',
    imageAlt: 'Precision engraved hypotrochoid spirograph rosette drawn in hairline amber gold',
  },
  {
    index: 13,
    number: '13',
    id: 'fireworks',
    title: 'FIREWORKS',
    description:
      'Explosive particle formations, luminous trails, and celebratory kinetic compositions.',
    whenToUse: 'Event visuals, campaigns, interactive storytelling.',
    depthMeters: -1300,
    depthLabel: '-1300M',
    coordinates: 'SEC 13 · 63.68°N / 21.10°W',
    algorithm: 'BALLISTIC RADIAL EMITTERS',
    accent: 'amber',
    aspect: 'wide',
    imageAlt: 'Radial burst of amber and teal incandescent particle trails blooming in volcanic darkness',
  },
  {
    index: 14,
    number: '14',
    id: 'smoke',
    title: 'SMOKE',
    description:
      'Volumetric-inspired organic forms, drifting particles, and atmospheric movement.',
    whenToUse: 'Cinematic identities, fashion, editorial campaigns.',
    depthMeters: -1400,
    depthLabel: '-1400M',
    coordinates: 'SEC 14 · 63.64°N / 21.02°W',
    algorithm: 'CURL-NOISE TURBULENCE',
    accent: 'amber',
    aspect: 'portrait',
    imageSrc: withBasePath('src/assets/images/chapter_14_smoke_1796466861772.jpg'),
    imageAlt: 'Volumetric silver-white and torch-amber smoke plumes curling in pitch-black space',
  },
  {
    index: 15,
    number: '15',
    id: 'isometric-city',
    title: 'ISOMETRIC CITY',
    description:
      'Modular architectural landscapes, miniature urban systems, and geometric city structures.',
    whenToUse: 'Architecture, urban planning, digital storytelling.',
    depthMeters: -1500,
    depthLabel: '-1500M',
    coordinates: 'SEC 15 · 63.59°N / 20.95°W',
    algorithm: 'AXONOMETRIC BLOCK MATRIX',
    accent: 'teal',
    aspect: 'wide',
    imageAlt: 'Modular brutalist isometric city towers with glowing amber and teal architectural apertures',
  },
  {
    index: 16,
    number: '16',
    id: 'reaction-diffusion',
    title: 'REACTION DIFFUSION',
    description:
      'Organic pattern formation inspired by chemical reactions and natural systems.',
    whenToUse: 'Scientific aesthetics, experimental identities, generative backgrounds.',
    depthMeters: -1600,
    depthLabel: '-1600M',
    coordinates: 'SEC 16 · 63.54°N / 20.88°W',
    algorithm: 'GRAY-SCOTT MORPHOGENESIS',
    accent: 'teal',
    aspect: 'editorial',
    imageAlt: 'Organic Turing reaction-diffusion coral labyrinth contours etched in monochrome and teal',
  },
  {
    index: 17,
    number: '17',
    id: 'water-ripples',
    title: 'WATER RIPPLES',
    description:
      'Concentric wave patterns, liquid distortion, and fluid surface interactions.',
    whenToUse: 'Luxury brands, interactive campaigns, immersive storytelling.',
    depthMeters: -1700,
    depthLabel: '-1700M',
    coordinates: 'SEC 17 · 63.49°N / 20.80°W',
    algorithm: '2D WAVE INTERFERENCE',
    accent: 'teal',
    aspect: 'wide',
    imageAlt: 'Dual-source concentric liquid ripples creating interference rings across dark subterranean water',
  },
  {
    index: 18,
    number: '18',
    id: 'slime-mold',
    title: 'SLIME MOLD',
    description:
      'Organic branching networks, adaptive structures, and nature-inspired computational patterns.',
    whenToUse: 'Data visualization, scientific projects, experimental identities.',
    depthMeters: -1800,
    depthLabel: '-1800M',
    coordinates: 'SEC 18 · 63.44°N / 20.72°W',
    algorithm: 'PHYSARUM TRANSPORT GRAPH',
    accent: 'amber',
    aspect: 'square',
    imageAlt: 'Bioluminescent physarum slime mold branching transport veins connecting nutrient nodes',
  },
  {
    index: 19,
    number: '19',
    id: 'starfield-warp',
    title: 'STARFIELD WARP',
    description:
      'Deep-space particles, high-speed motion, and cinematic cosmic perspectives.',
    whenToUse: 'Space technology, gaming, futuristic storytelling.',
    depthMeters: -1900,
    depthLabel: '-1900M',
    coordinates: 'SEC 19 · 63.39°N / 20.64°W',
    algorithm: 'PROJECTIVE Z-VELOCITY',
    accent: 'violet',
    aspect: 'wide',
    imageAlt: 'High-velocity radial starfield warp streaks accelerating toward a deep obsidian vanishing point',
  },
  {
    index: 20,
    number: '20',
    id: 'infinite-tunnel',
    title: 'INFINITE TUNNEL',
    description:
      'Repeating geometric structures, recursive depth, and hypnotic infinite-perspective compositions.',
    whenToUse: 'Digital installations, music visuals, immersive experiences.',
    depthMeters: -2000,
    depthLabel: '-2000M',
    coordinates: 'SEC 20 · 63.33°N / 20.55°W',
    algorithm: 'RECURSIVE LOG-POLAR DEPTH',
    accent: 'violet',
    aspect: 'editorial',
    imageAlt: 'Recursive octagonal infinite tunnel descending endlessly with amber and violet depth ribs',
  },
] as const;
