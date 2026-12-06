# REALMS® — Interactive Physics, Chemistry & Generative Art Laboratory

**Twenty real-time visual laboratories in one browser workbench.** Built with React, TypeScript, Tailwind CSS, HTML5 2D Canvas, and Three.js—running 100% locally with zero backend dependencies.

[![Sponsor via UPI](https://img.shields.io/badge/Sponsor%20via%20UPI-7676644158-f38020?style=for-the-badge&logo=googlepay&logoColor=white)](#sponsor--support-via-upi)
[![Deploy to GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Ready-0051c3?style=for-the-badge&logo=github)](./.github/workflows/deploy-pages.yml)

---

## Sponsor & Support via UPI

REALMS is free, open, and runs completely locally in your browser. If you enjoy exploring the 20 physics, chemistry, and 3D laboratories, you can sponsor development directly via **UPI**:

| Payment Method | Details |
| :--- | :--- |
| **UPI Mobile Number** | **`7676644158`** (Google Pay, PhonePe, Paytm, BHIM, CRED) |
| **Universal UPI ID** | `7676644158@upi` |
| **Quick UPI Link (Mobile)** | [`upi://pay?pa=7676644158@upi&pn=REALMS%20Creator&cu=INR&tn=Support%20REALMS`](upi://pay?pa=7676644158@upi&pn=REALMS%20Creator&cu=INR&tn=Support%20REALMS) |
| **In-App QR & Amount Selector** | Click **Sponsor** in the site header, About section, or footer (or open `/?sponsor=upi`) |

---

## Highlights

- **20 Real-Time Interactive Modules**: From Navier-Stokes fluid advection and 218-compound chemical reactions to 3D paper folding, Gray-Scott Turing morphogenesis, double-slit wave interference, Physarum slime mold, and relativistic starfield optics.
- **Deep Research Workbenches**: Every module includes 4 live quantitative scientific instruments and 3 one-click guided experiments (60 presets total), benchmarked against NASA JPL, NOAA SWPC, MIT CSAIL, PhET, Woods Hole, and the Santa Fe Institute.
- **Interactive Dimension Cards & Behavior Videos**: Hover any card in the catalog to watch its 9-second choreographed behavior demo reel, click directly on the preview to interact live, or open the Behavior Video Player (`.webm` clip export) and step-by-step User Guide.
- **Custom Image Studio Modes**: Upload your own images in **Wireframe (04)** (white-background ready), **Stained Glass (05)**, **Voronoi (10)**, and **Kaleidoscope (11)**.
- **SEO, AEO & Crawler Ready**: Includes Schema.org `@graph` JSON-LD (`WebSite`, `WebApplication`, `ItemList`, `FAQPage`, `HowTo`), OpenGraph/Twitter share cards, deep-linked `?lab=` URLs, `sitemap.xml`, `robots.txt`, `llms.txt`, and `llms-full.txt`.

---

## All 20 Laboratories

| # | Laboratory | Discipline | Deep Link |
| :-: | :--- | :--- | :--- |
| 01 | **Ink Chemistry** (218 Compounds) | Fluid & Chemistry | `?lab=ink` |
| 02 | **Matrix Rain** | Signal & Optics | `?lab=matrix-rain` |
| 03 | **Chrome Orb** | Viscoelastic 3D | `?lab=chrome` |
| 04 | **Wireframe** (White-BG Image Upload) | 3D Topology | `?lab=wireframe` |
| 05 | **Stained Glass** (Natural Fracture) | Fracture Optics | `?lab=stained-glass` |
| 06 | **Boids** (Articulated Fish Schooling) | Flocking Ecology | `?lab=boids` |
| 07 | **Aurora** (6 Real Species) | Space Weather | `?lab=aurora` |
| 08 | **Low Poly** | 3D Faceted Geometry | `?lab=low-poly` |
| 09 | **Origami Teacher** (1–5 Sheets, 25+ Controls) | 3D Paper Craft | `?lab=origami` |
| 10 | **Voronoi** (Image-to-Voronoi Art) | Cellular Geometry | `?lab=voronoi` |
| 11 | **Kaleidoscope** | Dihedral Prism Optics | `?lab=kaleidoscope` |
| 12 | **Spirograph** | Hypotrochoid Math | `?lab=spirograph` |
| 13 | **Fireworks** | Ballistic Pyrotechnics | `?lab=fireworks` |
| 14 | **Smoke** | Navier-Stokes Vorticity | `?lab=smoke` |
| 15 | **Isometric City** | Three.js Metropolis | `?lab=isometric-city` |
| 16 | **Reaction Diffusion** | Gray-Scott PDE | `?lab=reaction-diffusion` |
| 17 | **Water Ripples** | 2D Wave Interference | `?lab=water-ripples` |
| 18 | **Slime Mold** | Physarum Chemotaxis | `?lab=slime-mold` |
| 19 | **Starfield Warp** | Relativistic Optics | `?lab=starfield-warp` |
| 20 | **Infinite Tunnel** | Perspective Recursion | `?lab=infinite-tunnel` |

---

## Quick Start (Local Development)

```bash
# Install dependencies
npm install

# Run development server on http://localhost:3000
npm run dev

# Type-check & lint
npm run lint

# Build production bundle into dist/
npm run build

# Run automated unit tests (48 tests)
npx tsx --test \
  src/utils/descent.test.ts \
  src/utils/upiSponsor.test.ts \
  src/lab/modules/labModules.test.ts \
  src/lab/modules/labModules11to20.test.ts \
  src/lab/modules/chemistryReference.test.ts \
  src/lab/modules/researchLabSpecs.test.ts \
  src/lab/modules/cardBehaviorGuides.test.ts \
  src/seo/seoData.test.ts
```

---

## Deploying to GitHub Pages

This repository includes a turnkey GitHub Actions workflow at [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml) that automatically sets the right Vite subpath (`VITE_BASE_PATH`), builds `dist/`, copies `404.html`, updates `sitemap.xml` / `robots.txt` / `llms.txt` to your live GitHub Pages URL, and publishes the site.

1. Push this repository to GitHub (or use **Save to GitHub** in Google AI Studio) on the `main` branch.
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Push any commit to `main` (or click **Actions → Deploy REALMS to GitHub Pages → Run workflow**). Your site will be live at `https://<your-username>.github.io/<repo-name>/`.
