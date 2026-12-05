import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import {
  easePaperFold,
  getContinuousFoldPhase,
  getOrigamiLesson,
  getPaperDimensions,
  PAPER_STOCKS,
  SHEET_HARMONIES,
  type OrigamiSettings,
} from '../lab/modules/origamiLab';

interface Origami3DProps {
  settings: OrigamiSettings;
  onChange: React.Dispatch<React.SetStateAction<OrigamiSettings>>;
  paused: boolean;
  onTelemetry: (text: string) => void;
}

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createPaperTexture(
  baseHex: string,
  settings: OrigamiSettings,
  isFront: boolean,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    // 1. Subtle paper pulp fiber grain (Washi / Kraft / Kami)
    const fiberAmt = settings.fiberGrain;
    if (fiberAmt > 0.04) {
      ctx.save();
      const count = Math.floor(280 + fiberAmt * 650);
      for (let i = 0; i < count; i += 1) {
        const x = ((i * 73) % 512);
        const y = ((i * 139) % 512);
        const len = 6 + (i % 18) * fiberAmt;
        const ang = ((i * 37) % 314) / 100;
        ctx.strokeStyle =
          i % 2 === 0
            ? `rgba(255,255,255,${(0.08 * fiberAmt).toFixed(3)})`
            : `rgba(20,14,10,${(0.07 * fiberAmt).toFixed(3)})`;
        ctx.lineWidth = 0.8 + (i % 3) * 0.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Decorative Surface Print Patterns on Front Sheet
    if (isFront && settings.printPattern !== 'solid') {
      const step = Math.max(24, Math.round(64 / settings.patternScale));
      ctx.save();
      if (settings.printPattern === 'ombre') {
        const g = ctx.createLinearGradient(0, 0, 512, 512);
        g.addColorStop(0, 'rgba(255, 224, 150, 0.36)');
        g.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
        g.addColorStop(1, 'rgba(18, 22, 46, 0.45)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 512);
      } else if (settings.printPattern === 'asanoha') {
        // Traditional Japanese Asanoha hemp-leaf star lattice
        ctx.strokeStyle = 'rgba(255, 245, 225, 0.28)';
        ctx.lineWidth = 1.3;
        for (let y = 0; y <= 512 + step; y += step) {
          for (let x = 0; x <= 512 + step; x += step) {
            const cx = x + (Math.floor(y / step) % 2 === 0 ? 0 : step * 0.5);
            const r = step * 0.5;
            for (let k = 0; k < 6; k += 1) {
              const a = (k / 6) * Math.PI * 2;
              ctx.beginPath();
              ctx.moveTo(cx, y);
              ctx.lineTo(cx + Math.cos(a) * r, y + Math.sin(a) * r);
              ctx.stroke();
            }
          }
        }
      } else if (settings.printPattern === 'sakura') {
        for (let y = 24; y < 512; y += step) {
          for (let x = 24; x < 512; x += step) {
            const ox = x + ((y * 7) % 23);
            ctx.fillStyle = 'rgba(255, 236, 242, 0.34)';
            for (let p = 0; p < 5; p += 1) {
              const a = (p / 5) * Math.PI * 2 + ox * 0.02;
              ctx.beginPath();
              ctx.ellipse(
                ox + Math.cos(a) * 8,
                y + Math.sin(a) * 8,
                6,
                3.2,
                a,
                0,
                Math.PI * 2,
              );
              ctx.fill();
            }
          }
        }
      } else if (settings.printPattern === 'goldleaf') {
        for (let i = 0; i < 95; i += 1) {
          const x = (i * 97) % 500;
          const y = (i * 151) % 500;
          const s = 5 + (i % 14) * settings.patternScale * 0.6;
          ctx.fillStyle = i % 3 === 0 ? 'rgba(250, 214, 102, 0.55)' : 'rgba(230, 172, 58, 0.4)';
          ctx.fillRect(x, y, s, s * 0.72);
        }
      } else if (settings.printPattern === 'blueprint') {
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.32)';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 512; i += step) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, 512);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, i);
          ctx.lineTo(512, i);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(256, 256, 180, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Valley (Cyan Dashed) & Mountain (Vermilion Dash-Dot) Printed Origami Crease Guides!
    if (settings.showValleyMountain && settings.creaseInkOpacity > 0.05) {
      ctx.save();
      ctx.globalAlpha = settings.creaseInkOpacity;
      ctx.lineWidth = 3;

      // Valley Fold: Cyan dashed diagonals & centerlines
      ctx.strokeStyle = '#38bdf8';
      ctx.setLineDash([12, 9]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(512, 512);
      ctx.moveTo(512, 0);
      ctx.lineTo(0, 512);
      ctx.moveTo(256, 0);
      ctx.lineTo(256, 512);
      ctx.stroke();

      // Mountain Fold: Vermilion dash-dot horizontal & kite creases
      ctx.strokeStyle = '#fb7185';
      ctx.setLineDash([14, 6, 3, 6]);
      ctx.beginPath();
      ctx.moveTo(0, 256);
      ctx.lineTo(512, 256);
      ctx.moveTo(0, 256);
      ctx.lineTo(256, 0);
      ctx.lineTo(512, 256);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Deckled paper border wear
    if (settings.edgeWear > 0.05) {
      ctx.strokeStyle = `rgba(255, 250, 240, ${(0.28 * settings.edgeWear).toFixed(3)})`;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, 504, 504);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createCuttingMatTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0e1716';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
    // 45° & 30° architect origami alignment diagonals
    ctx.strokeStyle = 'rgba(230, 145, 56, 0.16)';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(512, 512);
    ctx.moveTo(512, 0);
    ctx.lineTo(0, 512);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.25)';
    ctx.strokeRect(16, 16, 480, 480);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/** Build a crisp dual-sided triangular or quad paper panel with authentic thickness offset */
function makePaperPanel(
  vertices: number[],
  uvs: number[],
  frontMat: THREE.Material,
  backMat: THREE.Material,
  thickness: number,
): THREE.Group {
  const g = new THREE.Group();
  const geoF = new THREE.BufferGeometry();
  geoF.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geoF.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geoF.computeVertexNormals();

  const meshF = new THREE.Mesh(geoF, frontMat);
  meshF.position.y = thickness * 0.5;
  meshF.castShadow = true;
  meshF.receiveShadow = true;

  const meshB = new THREE.Mesh(geoF, backMat);
  meshB.position.y = -thickness * 0.5;
  meshB.castShadow = true;
  meshB.receiveShadow = true;

  g.add(meshF, meshB);
  return g;
}

/**
 * Builds an articulated 3D hinged origami paper sheet whose exact panel folds
 * interpolate smoothly across continuous phase `p` (0 .. totalSteps)!
 */
function buildFoldedOrigamiSheet(
  lessonId: OrigamiSettings['lessonId'],
  phase: number,
  frontMat: THREE.Material,
  backMat: THREE.Material,
  settings: OrigamiSettings,
  sheetIdx: number,
): THREE.Group {
  const root = new THREE.Group();
  const [aw, al] = getPaperDimensions(settings.aspectRatio);
  const thick = 0.004 + (settings.paperGsm / 300) * 0.012;
  const springFactor = 1 - (1 - settings.stiffness) * 0.12;

  if (lessonId === 'airplane') {
    // Authentic Hinged 6-Panel Paper Dart Airplane!
    const fCenter = easePaperFold(Math.min(1, Math.max(0, phase - 0))) * (phase < 1.2 ? 0.55 : 0);
    const fNose = easePaperFold(Math.min(1, Math.max(0, phase - 1)));
    const fSecond = easePaperFold(Math.min(1, Math.max(0, phase - 2)));
    const fKeel = easePaperFold(Math.min(1, Math.max(0, phase - 3)));
    const fWings = easePaperFold(Math.min(1, Math.max(0, phase - 4)));
    const fWinglets = easePaperFold(Math.min(1, Math.max(0, phase - 5)));

    const w = 1.05 * aw;
    const l = 1.38 * al;

    for (const side of [-1, 1]) {
      const halfPivot = new THREE.Group();
      // Center fuselage keel fold + subtle dihedral lift
      const keelAng = (fCenter * 0.8 + fKeel * (Math.PI * 0.45) - fWings * 0.14) * springFactor;
      halfPivot.rotation.z = side * keelAng;

      // Inner keel strip (0 .. 0.28w)
      const innerPanel = makePaperPanel(
        [
          0, 0, -l,
          side * w * 0.28, 0, l,
          0, 0, l,
          0, 0, -l,
          side * w * 0.28, 0, -l * 0.18,
          side * w * 0.28, 0, l,
        ],
        [0.5, 0, side > 0 ? 0.65 : 0.35, 1, 0.5, 1, 0.5, 0, side > 0 ? 0.65 : 0.35, 0.4, side > 0 ? 0.65 : 0.35, 1],
        frontMat,
        backMat,
        thick,
      );
      halfPivot.add(innerPanel);

      // Wing hinge along inner spine -> folds back flat/horizontal when wings deploy!
      const wingPivot = new THREE.Group();
      wingPivot.position.set(side * w * 0.28, 0.008, 0);
      wingPivot.rotation.z = -side * (fWings * Math.PI * 0.42 + fSecond * 0.22) * springFactor;

      const mainWing = makePaperPanel(
        [
          0, 0, -l * 0.96,
          side * w * 0.68, 0, l,
          0, 0, l,
          0, 0, -l * 0.96,
          side * w * 0.68, 0, l * 0.22,
          side * w * 0.68, 0, l,
        ],
        [0.5, 0, side > 0 ? 0.92 : 0.08, 1, 0.5, 1, 0.5, 0, side > 0 ? 0.92 : 0.08, 0.6, side > 0 ? 0.92 : 0.08, 1],
        frontMat,
        backMat,
        thick,
      );
      wingPivot.add(mainWing);

      // Folding Nose Flap (visible clearly folding inward during Steps 2-3!)
      const nosePivot = new THREE.Group();
      nosePivot.position.set(0, 0.012, -l * 0.55);
      nosePivot.rotation.z = side * fNose * Math.PI * 0.92 * springFactor;
      const noseTri = makePaperPanel(
        [0, 0, -l * 0.42, side * w * 0.52, 0, 0.15, 0, 0, 0.35],
        [0.5, 0, side > 0 ? 0.95 : 0.05, 0.25, 0.5, 0.35],
        frontMat,
        backMat,
        thick,
      );
      nosePivot.add(noseTri);
      wingPivot.add(nosePivot);

      // Wingtip Vertical Stabilizer Winglet (Step 6!)
      const tipPivot = new THREE.Group();
      tipPivot.position.set(side * w * 0.68, 0.004, l * 0.58);
      tipPivot.rotation.z = side * fWinglets * Math.PI * 0.42 * springFactor;
      const tipPanel = makePaperPanel(
        [0, 0, -l * 0.36, side * w * 0.16, 0, l * 0.42, 0, 0, l * 0.42],
        [0.85, 0.5, 1, 1, 0.85, 1],
        frontMat,
        backMat,
        thick,
      );
      tipPivot.add(tipPanel);
      wingPivot.add(tipPivot);

      halfPivot.add(wingPivot);
      root.add(halfPivot);
    }
    root.position.y = 0.25 + fWings * 0.25;
    return root;
  }

  if (lessonId === 'kabuto') {
    // Articulated Samurai Kabuto Helmet with Folding Flaps, Swept Horns & Armored Brim!
    const fHalf = easePaperFold(Math.min(1, Math.max(0, phase - 0)));
    const fDown = easePaperFold(Math.min(1, Math.max(0, phase - 1)));
    const fUp = easePaperFold(Math.min(1, Math.max(0, phase - 2)));
    const fHorns = easePaperFold(Math.min(1, Math.max(0, phase - 3)));
    const fVisor = easePaperFold(Math.min(1, Math.max(0, phase - 4)));
    const fOpen = easePaperFold(Math.min(1, Math.max(0, phase - 5)));

    const s = 1.18 * aw;
    // Center crown diamond base
    const crown = makePaperPanel(
      [-s, 0, 0, 0, 0, s, s, 0, 0, -s, 0, 0, s, 0, 0, 0, 0, -s],
      [0, 0.5, 0.5, 1, 1, 0.5, 0, 0.5, 1, 0.5, 0.5, 0],
      frontMat,
      backMat,
      thick,
    );
    crown.scale.y = 1;
    root.add(crown);

    // Top triangular half folds down -> becomes helmet back wall
    const topPivot = new THREE.Group();
    topPivot.position.set(0, 0.01, 0);
    topPivot.rotation.x = fHalf * (Math.PI * 0.94 - fOpen * 0.55) * springFactor;
    const topHalf = makePaperPanel(
      [-s, 0, 0, 0, 0, -s, s, 0, 0],
      [0, 0.5, 0.5, 0, 1, 0.5],
      frontMat,
      backMat,
      thick,
    );
    topPivot.add(topHalf);
    root.add(topPivot);

    // Left & Right Iconic Kuwagata Samurai Horn Flaps!
    for (const side of [-1, 1]) {
      const hornPivot = new THREE.Group();
      hornPivot.position.set(side * s * 0.14, 0.025 + fOpen * 0.12, -s * 0.04);
      const sweepY = side * (fDown * 0.45 - fUp * 0.35 + fHorns * 0.52);
      const liftX = -fUp * 0.45 - fOpen * 0.38;
      const rollZ = -side * (fDown * 0.95 - fUp * 0.65 - fHorns * 0.25);
      hornPivot.rotation.set(liftX, sweepY, rollZ);

      const hornPanel = makePaperPanel(
        [0, 0, 0, side * s * 0.95, 0, -s * 0.32, side * s * 0.24, 0, -s * 0.98],
        [0.5, 0.5, side > 0 ? 1 : 0, 0.35, 0.5, 0],
        frontMat,
        backMat,
        thick,
      );
      hornPivot.add(hornPanel);
      root.add(hornPivot);
    }

    // Armored Front Forehead Visor Brim (Step 5)
    const visorPivot = new THREE.Group();
    visorPivot.position.set(0, 0.032, s * 0.32);
    visorPivot.rotation.x = -fVisor * (Math.PI * 0.82 - fOpen * 0.35) * springFactor;
    const visorPanel = makePaperPanel(
      [-s * 0.72, 0, 0, 0, 0, s * 0.66, s * 0.72, 0, 0],
      [0.15, 0.65, 0.5, 1, 0.85, 0.65],
      backMat, // Authentic duo-color cuff reversal!
      frontMat,
      thick,
    );
    visorPivot.add(visorPanel);
    root.add(visorPivot);

    root.rotation.x = fOpen * 0.58;
    root.position.y = 0.18 + fOpen * 0.42;
    return root;
  }

  if (lessonId === 'shuriken') {
    // 2-Sheet Interlocking Ninja Star!
    const fStrip = easePaperFold(Math.min(1, Math.max(0, phase - 1)));
    const fElbow = easePaperFold(Math.min(1, Math.max(0, phase - 2)));
    const fBlade = easePaperFold(Math.min(1, Math.max(0, phase - 3)));
    const fStack = easePaperFold(Math.min(1, Math.max(0, phase - 4)));
    const fLock = easePaperFold(Math.min(1, Math.max(0, phase - 5)));

    const isSecond = sheetIdx % 2 === 1;
    const sep = (1 - fStack) * 0.95 + settings.explodeAssembly * 0.65;
    const stripW = 0.92 - fStrip * 0.62;
    const stripL = 1.15;

    // Central beam
    const center = makePaperPanel(
      [
        -stripW, 0, -stripL * 0.42,
        stripW, 0, -stripL * 0.42,
        stripW, 0, stripL * 0.42,
        -stripW, 0, -stripL * 0.42,
        stripW, 0, stripL * 0.42,
        -stripW, 0, stripL * 0.42,
      ],
      [0.2, 0.3, 0.8, 0.3, 0.8, 0.7, 0.2, 0.3, 0.8, 0.7, 0.2, 0.7],
      frontMat,
      backMat,
      thick,
    );
    root.add(center);

    // Top & Bottom folding opposing 45° shuriken blades!
    for (const end of [-1, 1]) {
      const bladePivot = new THREE.Group();
      bladePivot.position.set(0, 0.01, end * stripL * 0.42);
      const dir = (isSecond ? -1 : 1) * end;
      bladePivot.rotation.y = dir * fElbow * 0.62;
      bladePivot.rotation.x = -end * fLock * 0.16;

      const tipShift = dir * fBlade * 0.42;
      const bladePanel = makePaperPanel(
        [
          -stripW, 0, 0,
          stripW, 0, 0,
          tipShift, 0, end * (0.72 + fBlade * 0.38),
        ],
        [0.2, 0.5, 0.8, 0.5, 0.5, end > 0 ? 1 : 0],
        frontMat,
        backMat,
        thick,
      );
      bladePivot.add(bladePanel);
      root.add(bladePivot);
    }

    root.position.set((isSecond ? 1 : -1) * sep, 0.18 + (isSecond ? 0.035 + settings.explodeAssembly * 0.35 : 0), 0);
    root.rotation.y = isSecond ? fStack * (Math.PI * 0.5) : 0;
    return root;
  }

  if (lessonId === 'kusudama') {
    // 5-Sheet Modular Kusudama Blooming Lotus!
    const fDiag = easePaperFold(Math.min(1, Math.max(0, phase - 1)));
    const fBud = easePaperFold(Math.min(1, Math.max(0, phase - 2)));
    const fCurl = easePaperFold(Math.min(1, Math.max(0, phase - 3)));
    const fCup = easePaperFold(Math.min(1, Math.max(0, phase - 4)));
    const fBloom = easePaperFold(Math.min(1, Math.max(0, phase - 5)));

    const s = 0.68;
    // Left & Right folding petal halves creating a 3D cupped diamond tulip petal
    for (const side of [-1, 1]) {
      const wingPivot = new THREE.Group();
      wingPivot.rotation.z = side * (fDiag * 0.48 + fCup * 0.45 - fBloom * 0.22) * springFactor;

      const inner = makePaperPanel(
        [0, 0, -s * 1.15, side * s * (0.95 - fBud * 0.42), 0, 0, 0, 0, s * 0.72],
        [0.5, 0, side > 0 ? 1 : 0, 0.5, 0.5, 1],
        frontMat,
        backMat,
        thick,
      );
      wingPivot.add(inner);

      // Curled outer lotus petal flap (Step 4)
      const curlPivot = new THREE.Group();
      curlPivot.position.set(side * s * (0.58 - fBud * 0.2), 0.01, -s * 0.25);
      curlPivot.rotation.z = -side * (fCurl * 0.92 + fBloom * 0.25);
      const curl = makePaperPanel(
        [0, 0, -s * 0.55, side * s * 0.42, 0, 0.12, 0, 0, s * 0.55],
        [0.5, 0.2, side > 0 ? 1 : 0, 0.5, 0.5, 0.85],
        backMat,
        frontMat,
        thick,
      );
      curlPivot.add(curl);
      wingPivot.add(curlPivot);
      root.add(wingPivot);
    }

    const totalSheets = Math.max(1, settings.sheetCount);
    const radialAng = (sheetIdx / totalSheets) * Math.PI * 2;
    const radius = (1 - fBloom) * 1.18 + 0.34 + settings.explodeAssembly * 0.85;
    root.position.set(
      Math.cos(radialAng) * radius,
      0.24 + fCup * 0.22 + sheetIdx * settings.explodeAssembly * 0.08,
      Math.sin(radialAng) * radius,
    );
    root.rotation.y = -radialAng + Math.PI * 0.5;
    root.rotation.x = -(fCup * 0.42 + fBloom * 0.36);
    return root;
  }

  // DEFAULT: Classic Japanese Origami Crane (Orizuru) — 8-step articulated 3D mesh!
  const fDiag = easePaperFold(Math.min(1, Math.max(0, phase - 1)));
  const fBase = easePaperFold(Math.min(1, Math.max(0, phase - 2)));
  const fKite = easePaperFold(Math.min(1, Math.max(0, phase - 3)));
  const fPetal = easePaperFold(Math.min(1, Math.max(0, phase - 4)));
  const fNeckTail = easePaperFold(Math.min(1, Math.max(0, phase - 5)));
  const fBeak = easePaperFold(Math.min(1, Math.max(0, phase - 6)));
  const fWings = easePaperFold(Math.min(1, Math.max(0, phase - 7)));

  const s = 1.12 * aw;
  const l = 1.12 * al;
  const waist = s * (0.48 - fBase * 0.2);
  const bodyLen = l * 0.52;

  // Central diamond back body (inflates softly in Step 8)
  const body = makePaperPanel(
    [
      -waist, 0, 0,
      0, 0.02 + fWings * 0.22, -bodyLen,
      waist, 0, 0,
      -waist, 0, 0,
      waist, 0, 0,
      0, 0.02 + fWings * 0.22, bodyLen,
    ],
    [0.25, 0.5, 0.5, 0.22, 0.75, 0.5, 0.25, 0.5, 0.75, 0.5, 0.5, 0.78],
    frontMat,
    backMat,
    thick,
  );
  root.add(body);

  // Left & Right Folding Wings — anchored directly to the shared diamond spine so ZERO gaps ever appear!
  for (const side of [-1, 1]) {
    const wingPivot = new THREE.Group();
    wingPivot.position.set(side * waist * 0.35, 0.01, 0);
    const foldUp = fDiag * 0.52 + fBase * 0.58 + fKite * 0.24 - fWings * 1.12;
    wingPivot.rotation.z = side * Math.max(-0.26, foldUp) * springFactor;
    wingPivot.rotation.y = -side * fKite * 0.1;

    const wingSpan = s * (0.86 + fWings * 0.54);
    const wingTri = makePaperPanel(
      [
        -side * waist * 0.35, 0, -bodyLen,
        side * wingSpan, 0.02 + fWings * 0.16, -l * 0.06,
        -side * waist * 0.35, 0, bodyLen,
      ],
      [0.5, 0.15, side > 0 ? 1 : 0, 0.5, 0.5, 0.85],
      frontMat,
      backMat,
      thick,
    );
    wingPivot.add(wingTri);
    root.add(wingPivot);
  }

  // Front Slender Neck & Beak Assembly (connected seamlessly into front body diamond!)
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.02, -bodyLen * 0.62);
  neckPivot.rotation.x = -(fPetal * 0.36 + fNeckTail * 0.82) * springFactor;
  const neckW = Math.max(0.14, waist * (0.78 - fKite * 0.34));
  const neckLen = l * (0.64 + fPetal * 0.44);
  const neckMesh = makePaperPanel(
    [-neckW, 0, 0, 0, 0.03, -neckLen, neckW, 0, 0],
    [0.36, 0.35, 0.5, 0, 0.64, 0.35],
    frontMat,
    backMat,
    thick,
  );
  neckPivot.add(neckMesh);

  // Crisp Reverse-Folded Crane Head & Beak (Step 7)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.03, -neckLen * 0.86);
  headPivot.rotation.x = fBeak * 1.48 * springFactor;
  const beakMesh = makePaperPanel(
    [-neckW * 0.58, 0, 0, 0, 0.01, -l * 0.34, neckW * 0.58, 0, 0],
    [0.44, 0.12, 0.5, 0, 0.56, 0.12],
    backMat,
    frontMat,
    thick,
  );
  headPivot.add(beakMesh);
  neckPivot.add(headPivot);
  root.add(neckPivot);

  // Rear Slender Tail Assembly (connected seamlessly into rear body diamond!)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.02, bodyLen * 0.62);
  tailPivot.rotation.x = (fPetal * 0.32 + fNeckTail * 0.72) * springFactor;
  const tailMesh = makePaperPanel(
    [-neckW, 0, 0, neckW, 0, 0, 0, 0.03, neckLen * 0.94],
    [0.36, 0.65, 0.64, 0.65, 0.5, 1],
    frontMat,
    backMat,
    thick,
  );
  tailPivot.add(tailMesh);
  root.add(tailPivot);

  root.position.y = 0.24 + fWings * 0.28;
  return root;
}

export const Origami3D: React.FC<Origami3DProps> = ({
  settings,
  onChange,
  paused,
  onTelemetry,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const settingsRef = useRef<OrigamiSettings>(settings);
  const onChangeRef = useRef(onChange);
  const pausedRef = useRef<boolean>(paused);
  const onTelemetryRef = useRef(onTelemetry);
  const rebuildPaperRef = useRef<(() => void) | null>(null);

  const lesson = getOrigamiLesson(settings.lessonId);
  const activeStep = lesson.steps[Math.min(lesson.steps.length - 1, Math.max(0, settings.currentStep))];

  useEffect(() => {
    settingsRef.current = settings;
    rebuildPaperRef.current?.();
  }, [settings]);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    onTelemetryRef.current = onTelemetry;
  }, [onTelemetry]);

  // Smooth Auto-Teach Step Advancement (like an interactive YouTube paper-craft instructor!)
  useEffect(() => {
    if (!settings.autoTeach || paused) return;
    const timer = window.setInterval(() => {
      onChangeRef.current((prev) => {
        if (!prev.autoTeach) return prev;
        const curLesson = getOrigamiLesson(prev.lessonId);
        const nextProg = prev.stepProgress + 0.035 * prev.foldSpeed;
        if (nextProg >= 1.08) {
          const nextStep = (prev.currentStep + 1) % curLesson.steps.length;
          return { ...prev, currentStep: nextStep, stepProgress: 0 };
        }
        return { ...prev, stepProgress: Math.min(1, nextProg) };
      });
    }, 65);
    return () => window.clearInterval(timer);
  }, [settings.autoTeach, paused]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(320, container.clientWidth);
    const height = Math.max(260, container.clientHeight);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.dataset.testid = 'lab-canvas';
    renderer.domElement.dataset.style = 'origami';
    renderer.domElement.className = 'block h-full w-full touch-none cursor-grab active:cursor-grabbing';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0c1012');
    scene.fog = new THREE.FogExp2('#0c1012', 0.045);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 45);
    let camYaw = 0.56;
    let camPitch = 0.68;
    let targetYaw = 0.56;
    let targetPitch = 0.68;
    const camDist = 5.85;

    // Warm-cool studio desk lighting rig
    const hemi = new THREE.HemisphereLight(0xdce8f8, 0x261c14, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff0d6, 2.0);
    keyLight.position.set(4, 7.5, 4.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x5eead4, 0.65);
    fillLight.position.set(-5, 4, -4);
    scene.add(fillLight);

    // Self-healing architect cutting mat desk
    const matTex = createCuttingMatTexture();
    const deskGeo = new THREE.PlaneGeometry(11, 11);
    deskGeo.rotateX(-Math.PI / 2);
    const deskMat = new THREE.MeshStandardMaterial({
      map: matTex,
      roughness: 0.88,
      metalness: 0.04,
    });
    const deskMesh = new THREE.Mesh(deskGeo, deskMat);
    deskMesh.position.y = -0.02;
    deskMesh.receiveShadow = true;
    scene.add(deskMesh);

    const paperRoot = new THREE.Group();
    scene.add(paperRoot);

    const arrowGroup = new THREE.Group();
    scene.add(arrowGroup);

    let disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[]; textures: THREE.Texture[] } = {
      geometries: [],
      materials: [],
      textures: [],
    };

    const clearPaper = () => {
      while (paperRoot.children.length > 0) paperRoot.remove(paperRoot.children[0]);
      while (arrowGroup.children.length > 0) arrowGroup.remove(arrowGroup.children[0]);
      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      disposables.textures.forEach((t) => t.dispose());
      disposables = { geometries: [], materials: [], textures: [] };
    };

    const applyCameraPreset = (preset: OrigamiSettings['cameraPreset']) => {
      if (preset === 'overhead') {
        targetYaw = 0;
        targetPitch = 1.42;
      } else if (preset === 'side') {
        targetYaw = Math.PI * 0.5;
        targetPitch = 0.22;
      } else if (preset === 'isometric') {
        targetYaw = Math.PI * 0.25;
        targetPitch = 0.64;
      } else if (preset === 'under') {
        targetYaw = 0.4;
        targetPitch = -0.35;
      } else {
        targetYaw = 0.52;
        targetPitch = 0.72;
      }
    };

    let lastCamPreset = settingsRef.current.cameraPreset;

    const rebuildPaper = () => {
      clearPaper();
      const cfg = settingsRef.current;
      const curLesson = getOrigamiLesson(cfg.lessonId);
      const curStep = curLesson.steps[Math.min(curLesson.steps.length - 1, Math.max(0, cfg.currentStep))];
      const stock = PAPER_STOCKS.find((s) => s.id === cfg.paperStock) ?? PAPER_STOCKS[0];
      const phase = getContinuousFoldPhase(cfg);

      // Update studio lighting warmth & cutting mat visibility
      deskMesh.visible = cfg.showCuttingMat;
      keyLight.color.setHSL(0.09, cfg.lightWarmth * 0.45, 0.94);
      keyLight.intensity = 1.55 + cfg.shadowDepth * 0.85;

      if (cfg.cameraPreset !== lastCamPreset) {
        lastCamPreset = cfg.cameraPreset;
        applyCameraPreset(cfg.cameraPreset);
      }

      const harmony = SHEET_HARMONIES[cfg.sheetHarmony] ?? SHEET_HARMONIES.festival;
      const count = Math.max(1, Math.min(5, cfg.sheetCount));

      for (let sIdx = 0; sIdx < count; sIdx += 1) {
        const sheetFrontHex = sIdx === 0 ? cfg.frontColor : harmony[sIdx % harmony.length];
        const frontTex = createPaperTexture(sheetFrontHex, cfg, true);
        const backTex = createPaperTexture(cfg.backColor, cfg, false);
        disposables.textures.push(frontTex, backTex);

        const rough = Math.max(0.12, Math.min(0.98, stock.roughness - cfg.surfaceSheen * 0.45));
        const metal = Math.max(0, Math.min(0.92, stock.metalness + cfg.surfaceSheen * 0.35));

        const frontMat = new THREE.MeshStandardMaterial({
          map: frontTex,
          roughness: rough,
          metalness: metal,
          side: THREE.FrontSide,
          transparent: cfg.xrayCreasePattern || cfg.translucency > 0.7,
          opacity: cfg.xrayCreasePattern ? 0.55 : 1 - Math.max(0, cfg.translucency - 0.7) * 0.45,
          emissive: new THREE.Color(sheetFrontHex),
          emissiveIntensity: cfg.translucency * 0.14,
        });
        const backMat = new THREE.MeshStandardMaterial({
          map: backTex,
          roughness: Math.min(0.96, rough + 0.08),
          metalness: metal * 0.4,
          side: THREE.BackSide,
          transparent: cfg.xrayCreasePattern,
          opacity: cfg.xrayCreasePattern ? 0.5 : 1,
        });
        disposables.materials.push(frontMat, backMat);

        const sheetGroup = buildFoldedOrigamiSheet(cfg.lessonId, phase, frontMat, backMat, cfg, sIdx);

        // If user added extra sheets (2..5) on single-sheet models, neatly fan/stack them in studio!
        if (cfg.lessonId !== 'shuriken' && cfg.lessonId !== 'kusudama' && count > 1) {
          const offset = sIdx - (count - 1) * 0.5;
          sheetGroup.position.x += offset * (1.25 + cfg.explodeAssembly * 0.7);
          sheetGroup.position.y += sIdx * cfg.explodeAssembly * 0.14;
          sheetGroup.scale.setScalar(count >= 4 ? 0.62 : 0.76);
        }

        paperRoot.add(sheetGroup);
      }

      // Animated 3D Curved Teacher Fold Arrow!
      if (cfg.showFoldArrows && !cfg.xrayCreasePattern) {
        const p0 = new THREE.Vector3(...curStep.arrowFrom);
        const p2 = new THREE.Vector3(...curStep.arrowTo);
        const mid = p0.clone().add(p2).multiplyScalar(0.5);
        mid.y += 0.58;
        const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
        const tubeGeo = new THREE.TubeGeometry(curve, 22, 0.024, 8, false);
        const arrowColor = curStep.foldType === 'mountain' ? 0xfb7185 : curStep.foldType === 'assemble' ? 0xe69138 : 0x38bdf8;
        const arrowMat = new THREE.MeshStandardMaterial({
          color: arrowColor,
          emissive: new THREE.Color(arrowColor),
          emissiveIntensity: 0.65,
          roughness: 0.3,
        });
        const tubeMesh = new THREE.Mesh(tubeGeo, arrowMat);

        const coneGeo = new THREE.ConeGeometry(0.075, 0.19, 10);
        const coneMesh = new THREE.Mesh(coneGeo, arrowMat);
        coneMesh.position.copy(p2);
        const tangent = curve.getTangent(1).normalize();
        coneMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);

        disposables.geometries.push(tubeGeo, coneGeo);
        disposables.materials.push(arrowMat);
        arrowGroup.add(tubeMesh, coneMesh);
      }

      onTelemetryRef.current(
        `${curLesson.label.toUpperCase()} · STEP ${cfg.currentStep + 1}/${curLesson.steps.length} · ${count} SHEET${count > 1 ? 'S' : ''} · ${cfg.paperGsm}GSM`,
      );
    };

    rebuildPaperRef.current = rebuildPaper;
    rebuildPaper();

    // Pointer drag orbit
    let dragging = false;
    let prevX = 0;
    let prevY = 0;
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      targetYaw -= dx * 0.008;
      targetPitch = Math.max(-0.55, Math.min(1.48, targetPitch + dy * 0.006));
    };
    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let lastW = width;
    let lastH = height;
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const rw = Math.max(320, Math.floor(entry.contentRect.width));
      const rh = Math.max(260, Math.floor(entry.contentRect.height));
      if (rw === lastW && rh === lastH) return;
      lastW = rw;
      lastH = rh;
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      renderer.setSize(rw, rh);
      renderer.render(scene, camera);
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    let lastTs = performance.now();
    let elapsed = 0;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;

      if (!pausedRef.current) {
        if (settingsRef.current.autoTurntable && !dragging) {
          targetYaw += dt * 0.35;
        }
        // Subtle teacher arrow bobbing along vertical axis
        arrowGroup.position.y = Math.sin(elapsed * 3.2) * 0.05;
      }

      const damp = 1 - Math.exp(-8 * dt);
      camYaw += (targetYaw - camYaw) * damp;
      camPitch += (targetPitch - camPitch) * damp;
      camera.position.set(
        Math.cos(camPitch) * Math.sin(camYaw) * camDist,
        Math.sin(camPitch) * camDist + 0.28,
        Math.cos(camPitch) * Math.cos(camYaw) * camDist,
      );
      camera.lookAt(0, -0.08, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      clearPaper();
      deskGeo.dispose();
      deskMat.dispose();
      matTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <div ref={mountRef} className="h-full w-full" />

      {/* YouTube-Style On-Studio Step-by-Step Teacher Instruction Bar (solid opaque surface, zero backdrop-filter over WebGL) */}
      <div
        data-testid="origami-teacher-banner"
        className="pointer-events-auto absolute inset-x-3 bottom-3 flex flex-col gap-2 border border-white/15 bg-[#0c0a08]/95 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[9px] tracking-[0.16em]">
            <span className="border border-[#e69138]/60 bg-[#e69138]/15 px-1.5 py-0.5 text-[#e69138]">
              STEP {activeStep.stepNumber} / {lesson.steps.length}
            </span>
            <span className="text-[#19c4b0]">{activeStep.foldType.toUpperCase()} FOLD</span>
            <span className="text-white/90 font-medium">{activeStep.title}</span>
          </div>
          <p className="mt-1 font-sans text-[11px] leading-snug text-white/80">
            {activeStep.teacherScript}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            aria-label="Previous origami fold step"
            onClick={() =>
              onChange((s) => ({
                ...s,
                autoTeach: false,
                currentStep: Math.max(0, s.currentStep - 1),
                stepProgress: 1,
              }))
            }
            className="inline-flex items-center border border-white/20 px-2 py-1.5 font-mono text-[10px] text-white/80 hover:border-white/50 hover:text-white"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            data-testid="origami-autoteach-toggle"
            onClick={() => onChange((s) => ({ ...s, autoTeach: !s.autoTeach }))}
            className={`inline-flex items-center gap-1 border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.14em] ${
              settings.autoTeach
                ? 'border-[#19c4b0] bg-[#19c4b0]/18 text-white'
                : 'border-[#e69138] bg-[#e69138]/18 text-white'
            }`}
          >
            {settings.autoTeach ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span>{settings.autoTeach ? 'TEACHING' : 'TEACH ME'}</span>
          </button>
          <button
            type="button"
            aria-label="Next origami fold step"
            onClick={() =>
              onChange((s) => {
                const l = getOrigamiLesson(s.lessonId);
                return {
                  ...s,
                  autoTeach: false,
                  currentStep: Math.min(l.steps.length - 1, s.currentStep + 1),
                  stepProgress: 0.85,
                };
              })
            }
            className="inline-flex items-center border border-white/20 px-2 py-1.5 font-mono text-[10px] text-white/80 hover:border-white/50 hover:text-white"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
