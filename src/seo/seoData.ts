import { CHAPTERS, type ChapterStyleId } from '../data/chapters';
import { getResearchLabSpec } from '../lab/modules/researchLabSpecs';

export interface AeoFaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export const SITE_SEO_META = {
  brandName: 'REALMS®',
  title: 'REALMS® — Immersive Digital Realms',
  description:
    'Explore 20 interactive physics, chemistry, optics, and 3D generative laboratories in your browser—with 218 chemicals, live telemetry, and guided experiments.',
  canonicalBase: 'https://ais-pre-ifp77hu2r7ua7oxboosayq-191352478492.asia-southeast1.run.app',
  ogImagePath: '/og-card.jpg',
  ogImageAlt:
    'REALMS interactive physics, chemistry, and generative art workbench preview showing real-time visual simulations',
  locale: 'en_US',
  themeColor: '#ffffff',
  lastModified: '2026-12-06',
} as const;

export const AEO_FAQ_ITEMS: readonly AeoFaqItem[] = [
  {
    id: 'what-is-realms',
    category: 'Platform Overview',
    question: 'What is REALMS and how many interactive laboratories does it include?',
    answer:
      'REALMS is a browser-based interactive science and generative art workbench featuring 20 real-time 2D Canvas and Three.js laboratories. Modules span fluid chemistry (218 reactive compounds), geomagnetic auroras, articulated fish flocking, Gray-Scott reaction-diffusion PDEs, double-slit water waves, Physarum slime mold networks, 3D paper folding, and relativistic starfield optics.',
  },
  {
    id: 'how-ink-chemistry-works',
    category: 'Chemistry & Fluids',
    question: 'How does the Ink Chemistry Laboratory simulate reactions across 218 compounds?',
    answer:
      'Module 01 (Ink) couples multi-species fluid advection and density buoyancy with a 218-compound chemical catalog. When you pour two reactive reagents together—such as acids, bases, oxidizers, or alkali metals—the engine computes real-time exothermic temperature spikes, precipitation, gas bubbles, and reaction equations, backed by the slide-out Chemical Index.',
  },
  {
    id: 'upload-custom-images',
    category: 'Image Tools',
    question: 'Which REALMS laboratories let you upload and transform your own images?',
    answer:
      'Four modules accept custom image uploads directly in your browser: Wireframe (04) isolates subjects from white backgrounds into 3D elevation meshes, Stained Glass (05) converts photos into shatterable leaded glass facets, Voronoi (10) turns images into animated cellular mosaics, and Kaleidoscope (11) folds textures through multi-mirror dihedral prisms.',
  },
  {
    id: 'origami-teacher',
    category: '3D Paper Craft',
    question: 'How does the 3D Origami module teach paper folding?',
    answer:
      'Module 09 (Origami) acts as an interactive 3D instructor with step-by-step folding lessons including Crane, Kabuto Helmet, Lotus, and Kusudama. It supports 1 to 5 interlocking paper sheets, animated mountain and valley crease lines, real-time orbit inspection, and 25+ paper, fold-angle, lighting, and texture controls.',
  },
  {
    id: 'research-instruments-guided',
    category: 'Scientific Rigor',
    question: 'What are the live instruments and guided experiments below each simulation?',
    answer:
      'Every one of the 20 labs includes a Deep Research Bench modeled after NASA JPL, NOAA SWPC, MIT, and PhET interactive workbenches. Each bench displays 4 quantitative instruments calculated live from your current parameters (such as Kp storm scale, Reynolds number, or Lorentz gamma) plus 3 one-click guided experiments—60 curated presets in total.',
  },
  {
    id: 'interactive-cards-videos',
    category: 'Getting Started',
    question: 'Can you preview how each simulation behaves before opening the full workbench?',
    answer:
      'Yes. In the Interactive Dimension Catalog, hovering any of the 20 cards plays a 9-second choreographed behavior demo reel showing baseline motion, pointer interaction, and peak impulse. Clicking any card canvas switches immediately into live hands-on mode, or you can open the full Behavior Video Player and step-by-step User Guide modal.',
  },
  {
    id: 'privacy-and-performance',
    category: 'Privacy & Exports',
    question: 'Does REALMS run locally in the browser and support saving snapshots or video clips?',
    answer:
      'All 20 physics, PDE, and WebGL engines run 100% locally in your browser with no account required and zero uploaded images sent to external servers. You can export high-resolution PNG snapshots from the Experimental Lab and record WebM behavior demo clips directly from the Behavior Video Player.',
  },
  {
    id: 'deep-links-keyboard',
    category: 'Accessibility',
    question: 'How do direct links and keyboard navigation work across the 20 simulations?',
    answer:
      'Every laboratory supports direct shareable URLs via the ?lab= query parameter (for example, ?lab=aurora or ?lab=reaction-diffusion). All tabs, sliders, tooltips, modals, and fullscreen controls are keyboard accessible with visible focus indicators and automatic prefers-reduced-motion support.',
  },
] as const;

export function isValidChapterStyleId(value: string | null | undefined): value is ChapterStyleId {
  if (!value) return false;
  return CHAPTERS.some((ch) => ch.id === value);
}

export function getLabTitleForStyle(styleId: ChapterStyleId): string {
  const chapter = CHAPTERS.find((c) => c.id === styleId);
  if (!chapter) return SITE_SEO_META.title;
  const formatted = chapter.title.toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase());
  return `${formatted} Lab (${chapter.number}) — ${SITE_SEO_META.brandName}`;
}

export function buildStructuredDataGraph(origin: string = SITE_SEO_META.canonicalBase) {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const ogImageUrl = `${cleanOrigin}${SITE_SEO_META.ogImagePath}`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${cleanOrigin}/#website`,
        name: SITE_SEO_META.brandName,
        alternateName: 'REALMS Interactive Physics & Generative Art Laboratory',
        url: `${cleanOrigin}/`,
        description: SITE_SEO_META.description,
        inLanguage: 'en-US',
      },
      {
        '@type': 'WebApplication',
        '@id': `${cleanOrigin}/#webapp`,
        name: SITE_SEO_META.brandName,
        url: `${cleanOrigin}/`,
        image: ogImageUrl,
        description: SITE_SEO_META.description,
        applicationCategory: 'EducationalApplication',
        applicationSubCategory: 'Interactive Physics, Chemistry & Generative Art Laboratory',
        operatingSystem: 'All',
        browserRequirements: 'Requires HTML5 Canvas and WebGL2 support',
        isAccessibleForFree: true,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        featureList: [
          '20 real-time 2D Canvas and Three.js interactive physics and art laboratories',
          '218 simulated chemical compounds with live reaction equations and Chemical Index',
          '60 one-click guided experiments and 80 live quantitative research instruments',
          'Interactive dimension cards with 9-second choreographed behavior videos and User Guides',
          'Custom image-to-wireframe, stained glass fracture, Voronoi art, and kaleidoscope modes',
          'Step-by-step 3D Origami teacher with 1–5 sheets and 25+ tactile paper controls',
        ],
      },
      {
        '@type': 'ItemList',
        '@id': `${cleanOrigin}/#dimensions-list`,
        name: 'REALMS 20 Interactive Physics & Generative Art Laboratories',
        description:
          'Complete catalog of all 20 real-time generative physics, chemistry, optics, 3D geometry, and biological PDE simulations in REALMS.',
        numberOfItems: CHAPTERS.length,
        itemListElement: CHAPTERS.map((ch, idx) => {
          const spec = getResearchLabSpec(ch.id);
          return {
            '@type': 'ListItem',
            position: idx + 1,
            name: `${ch.number} ${ch.title.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}`,
            description: `${ch.description} Benchmarked against ${spec.shortInstitution}.`,
            url: `${cleanOrigin}/?lab=${ch.id}`,
          };
        }),
      },
      {
        '@type': 'FAQPage',
        '@id': `${cleanOrigin}/#faq`,
        mainEntity: AEO_FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
      {
        '@type': 'HowTo',
        '@id': `${cleanOrigin}/#howto`,
        name: 'How to explore and run live experiments in REALMS',
        description:
          'Step-by-step guide to previewing interactive cards, running scientific presets, and inspecting live quantitative telemetry in REALMS.',
        step: [
          {
            '@type': 'HowToStep',
            position: 1,
            name: 'Preview any simulation directly on its card',
            text: 'Hover any of the 20 cards in the Interactive Dimension Catalog to play its 9-second behavior reel, or tap the canvas to test how it reacts to your pointer.',
          },
          {
            '@type': 'HowToStep',
            position: 2,
            name: 'Launch the full Experimental Lab workbench',
            text: 'Select a lab from Bank I (01–10) or Bank II (11–20), or click Open Lab on any card to access dedicated physics, chemistry, or 3D controls.',
          },
          {
            '@type': 'HowToStep',
            position: 3,
            name: 'Run a 1-click Guided Experiment and read live instruments',
            text: 'Choose any of the 3 guided experiments in the Research Bench below the canvas and observe the 4 quantitative instruments update dynamically.',
          },
          {
            '@type': 'HowToStep',
            position: 4,
            name: 'Consult the Reference Drawer and export results',
            text: 'Open Reference to review equations, institutional benchmarks, and all 218 compounds, then export a PNG snapshot or WebM behavior clip.',
          },
        ],
      },
    ],
  };
}

export function buildSitemapXml(origin: string = SITE_SEO_META.canonicalBase): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const lastmod = SITE_SEO_META.lastModified;

  const entries: { loc: string; changefreq: string; priority: string }[] = [
    { loc: `${cleanOrigin}/`, changefreq: 'weekly', priority: '1.0' },
    ...CHAPTERS.map((ch) => ({
      loc: `${cleanOrigin}/?lab=${ch.id}`,
      changefreq: 'monthly',
      priority: '0.8',
    })),
  ];

  const urlNodes = entries
    .map(
      (entry) => `  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlNodes}
</urlset>
`;
}

export function buildLlmsTxt(origin: string = SITE_SEO_META.canonicalBase): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const labLines = CHAPTERS.map((ch) => {
    const spec = getResearchLabSpec(ch.id);
    const title = ch.title.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
    return `- [${ch.number} ${title}](${cleanOrigin}/?lab=${ch.id}): ${ch.description} Formula: ${spec.shortFormula}. Benchmark: ${spec.shortInstitution}.`;
  }).join('\n');

  return `# ${SITE_SEO_META.brandName}

> ${SITE_SEO_META.description}

## Core Capabilities
- **20 Live Laboratories**: Real-time 2D HTML5 Canvas and Three.js WebGL physics, chemistry, optics, geometry, and biology engines running 100% client-side.
- **218 Chemical Compounds**: Interactive fluid advection and chemical reaction engine in Lab 01 (Ink) with a searchable Chemical Index drawer.
- **60 Guided Experiments & 80 Live Instruments**: Research-grade presets and quantitative readouts benchmarked against NASA JPL, NOAA SWPC, MIT CSAIL, PhET, Woods Hole, and the Santa Fe Institute.
- **Interactive Cards & Behavior Videos**: Every catalog card supports direct touch/drag previews, 9-second choreographed behavior reels, and step-by-step User Guides.

## All 20 Laboratories
${labLines}

## Machine-Readable Resources
- [XML Sitemap](${cleanOrigin}/sitemap.xml)
- [Full Technical Index (llms-full.txt)](${cleanOrigin}/llms-full.txt)
- [Crawler Policy (robots.txt)](${cleanOrigin}/robots.txt)
`;
}

export function buildLlmsFullTxt(origin: string = SITE_SEO_META.canonicalBase): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const detailedLabs = CHAPTERS.map((ch) => {
    const spec = getResearchLabSpec(ch.id);
    const title = ch.title.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
    const experiments = spec.guidedExperiments
      .map((ex) => `  - **${ex.title}** (${ex.tag}): ${ex.observation}`)
      .join('\n');
    return `### ${ch.number} — ${title}
- URL: ${cleanOrigin}/?lab=${ch.id}
- Institutional Benchmark: ${spec.institution}
- Core Equation: ${spec.formula}
- Summary: ${spec.plainEnglishIntuition}
- Guided Experiments:
${experiments}`;
  }).join('\n\n');

  const faqText = AEO_FAQ_ITEMS.map(
    (item) => `### ${item.question}\n${item.answer}`,
  ).join('\n\n');

  return `# ${SITE_SEO_META.brandName} — Complete Technical & Scientific Reference

> ${SITE_SEO_META.description}

Canonical URL: ${cleanOrigin}/
Sitemap: ${cleanOrigin}/sitemap.xml

## Detailed Laboratory Specifications (01–20)

${detailedLabs}

## Frequently Asked Questions (AEO Reference)

${faqText}
`;
}
