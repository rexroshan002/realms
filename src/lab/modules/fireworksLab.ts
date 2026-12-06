/* ==========================================================================
   MODULE 13 — BALLISTIC PYROTECHNICS & HANABI SHELL LAB
   Real aerodynamic drag, 6 authentic fireworks shell types (Chrysanthemum,
   Kamuro Willow, Crossette Split, Saturn Ring, Double Peony, Strobe Crackle),
   chemical flame-test colors, atmospheric smoke glow, and harbor reflections.
   ========================================================================== */

export type FireworkShellType =
  | 'chrysanthemum'
  | 'willow'
  | 'crossette'
  | 'saturn'
  | 'double-peony'
  | 'strobe';

export type PyroChemPalette =
  | 'festival'
  | 'strontium-gold'
  | 'copper-cobalt'
  | 'barium-emerald'
  | 'kamuro-gold'
  | 'titanium-ice';

export interface FireworksSettings {
  shellType: FireworkShellType;
  chemPalette: PyroChemPalette;
  gravity: number; // 0.35..1.8
  airDrag: number; // 0.5..1.8
  caliber: number; // 40..150 stars per shell
  showReflection: boolean;
  autoShow: boolean;
}

export interface MortarRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  shellType: FireworkShellType;
  hueA: number;
  hueB: number;
  trail: { x: number; y: number }[];
}

export interface PyroStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  hue: number;
  sat: number;
  light: number;
  size: number;
  drag: number;
  gravityScale: number;
  strobe: boolean;
  splitChild: boolean;
  trail: { x: number; y: number }[];
}

export interface SmokePuff {
  x: number;
  y: number;
  r: number;
  alpha: number;
  hue: number;
}

export interface FireworksSimState {
  rockets: MortarRocket[];
  stars: PyroStar[];
  smoke: SmokePuff[];
  skyFlash: number;
  skyFlashHue: number;
  autoTimer: number;
  shellsFired: number;
  horizonRatio: number;
}

export const FIREWORK_SHELLS: readonly { id: FireworkShellType; label: string; desc: string }[] = [
  { id: 'chrysanthemum', label: 'Chrysanthemum', desc: 'Spherical burst with long incandescent charcoal tails.' },
  { id: 'willow', label: 'Kamuro Willow', desc: 'Heavy gold brocade stars drooping slowly toward the water.' },
  { id: 'crossette', label: 'Crossette Split', desc: 'Comets split mid-flight into 4 perpendicular mini-bursts.' },
  { id: 'saturn', label: 'Saturn Ring', desc: 'Tilted 3D equatorial star ring around an inner pearl core.' },
  { id: 'double-peony', label: 'Double Peony', desc: 'Concentric dual-chemical core and outer spherical bloom.' },
  { id: 'strobe', label: 'Strobe Crackle', desc: 'Titanium glittering micro-sparks with rapid strobe flicker.' },
];

export const PYRO_PALETTES: readonly { id: PyroChemPalette; label: string; hues: readonly number[] }[] = [
  { id: 'festival', label: 'Festival Mix', hues: [12, 38, 165, 208, 292, 50] },
  { id: 'strontium-gold', label: 'Strontium / Na', hues: [4, 18, 38, 46] },
  { id: 'copper-cobalt', label: 'Copper Chloride', hues: [188, 208, 232, 168] },
  { id: 'barium-emerald', label: 'Barium Nitrate', hues: [132, 152, 168, 48] },
  { id: 'kamuro-gold', label: 'Kamuro Gold', hues: [38, 44, 32, 52] },
  { id: 'titanium-ice', label: 'Titanium White', hues: [204, 195, 260, 42] },
];

export function createDefaultFireworksSettings(): FireworksSettings {
  return {
    shellType: 'chrysanthemum',
    chemPalette: 'festival',
    gravity: 0.92,
    airDrag: 1.0,
    caliber: 92,
    showReflection: true,
    autoShow: true,
  };
}

export function createFireworksState(): FireworksSimState {
  return {
    rockets: [],
    stars: [],
    smoke: [],
    skyFlash: 0,
    skyFlashHue: 38,
    autoTimer: 0.25,
    shellsFired: 0,
    horizonRatio: 0.78,
  };
}

function pickShellHues(palette: PyroChemPalette, idx: number): [number, number] {
  const meta = PYRO_PALETTES.find((p) => p.id === palette) ?? PYRO_PALETTES[0];
  const a = meta.hues[idx % meta.hues.length];
  const b = meta.hues[(idx + 2) % meta.hues.length];
  return [a, b];
}

export function launchFireworkShell(
  state: FireworksSimState,
  w: number,
  h: number,
  targetX: number,
  targetY: number,
  settings: FireworksSettings,
  overrideType?: FireworkShellType,
): void {
  const horizonY = h * state.horizonRatio;
  const clampedTargetY = Math.max(h * 0.14, Math.min(horizonY - 60, targetY));
  const launchX = w * 0.15 + Math.random() * w * 0.7;
  const flightTime = 0.68 + Math.random() * 0.26;
  const g = 240 * settings.gravity;
  const vx = (targetX - launchX) / flightTime;
  const vy = (clampedTargetY - horizonY - 0.5 * g * flightTime * flightTime) / flightTime;

  const [hueA, hueB] = pickShellHues(settings.chemPalette, state.shellsFired);
  state.shellsFired += 1;

  state.rockets.push({
    x: launchX,
    y: horizonY,
    vx,
    vy,
    targetY: clampedTargetY,
    shellType: overrideType ?? settings.shellType,
    hueA,
    hueB,
    trail: [{ x: launchX, y: horizonY }],
  });
}

export function detonateShell(
  state: FireworksSimState,
  rocket: MortarRocket,
  settings: FireworksSettings,
): void {
  const count = Math.max(24, Math.min(180, Math.round(settings.caliber)));
  const isTitanium = settings.chemPalette === 'titanium-ice';
  state.skyFlash = Math.min(1, state.skyFlash + 0.42);
  state.skyFlashHue = rocket.hueA;

  state.smoke.push({
    x: rocket.x,
    y: rocket.y,
    r: 22,
    alpha: 0.24,
    hue: rocket.hueA,
  });
  if (state.smoke.length > 26) state.smoke.shift();

  const pushStar = (
    vx: number,
    vy: number,
    hue: number,
    opts?: Partial<Pick<PyroStar, 'maxLife' | 'size' | 'drag' | 'gravityScale' | 'strobe' | 'splitChild' | 'sat' | 'light'>>,
  ) => {
    state.stars.push({
      x: rocket.x,
      y: rocket.y,
      vx,
      vy,
      life: 0,
      maxLife: opts?.maxLife ?? 1.45 + Math.random() * 0.65,
      hue,
      sat: opts?.sat ?? (isTitanium ? 24 : 92),
      light: opts?.light ?? (isTitanium ? 88 : 66),
      size: opts?.size ?? 2.2,
      drag: opts?.drag ?? 0.968,
      gravityScale: opts?.gravityScale ?? 1.0,
      strobe: opts?.strobe ?? false,
      splitChild: opts?.splitChild ?? false,
      trail: [{ x: rocket.x, y: rocket.y }],
    });
  };

  if (rocket.shellType === 'saturn') {
    const tilt = (Math.random() - 0.5) * 0.85;
    const ringCount = Math.round(count * 0.55);
    const coreCount = count - ringCount;
    for (let i = 0; i < ringCount; i += 1) {
      const a = (i / ringCount) * Math.PI * 2;
      const rx = Math.cos(a) * 235;
      const ry = Math.sin(a) * 78;
      const vx = rx * Math.cos(tilt) - ry * Math.sin(tilt);
      const vy = rx * Math.sin(tilt) + ry * Math.cos(tilt);
      pushStar(vx, vy, rocket.hueB, { maxLife: 1.75, size: 2.3, drag: 0.966 });
    }
    for (let i = 0; i < coreCount; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 95;
      pushStar(Math.cos(a) * spd, Math.sin(a) * spd, rocket.hueA, { maxLife: 1.55, size: 2.6 });
    }
  } else if (rocket.shellType === 'double-peony') {
    const outer = Math.round(count * 0.62);
    const inner = count - outer;
    for (let i = 0; i < outer; i += 1) {
      const a = (i / outer) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
      const spd = 195 + Math.random() * 48;
      pushStar(Math.cos(a) * spd, Math.sin(a) * spd, rocket.hueA, { maxLife: 1.75, size: 2.4 });
    }
    for (let i = 0; i < inner; i += 1) {
      const a = (i / inner) * Math.PI * 2;
      const spd = 95 + Math.random() * 32;
      pushStar(Math.cos(a) * spd, Math.sin(a) * spd, rocket.hueB, { maxLife: 1.4, size: 2.1, light: 74 });
    }
  } else if (rocket.shellType === 'crossette') {
    const comets = Math.max(10, Math.round(count * 0.2));
    for (let i = 0; i < comets; i += 1) {
      const a = (i / comets) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
      const spd = 175 + Math.random() * 55;
      pushStar(Math.cos(a) * spd, Math.sin(a) * spd, rocket.hueA, {
        maxLife: 0.72 + Math.random() * 0.18,
        size: 3.1,
        drag: 0.976,
        splitChild: true,
      });
    }
  } else if (rocket.shellType === 'willow') {
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = 70 + Math.sqrt(Math.random()) * 175;
      pushStar(Math.cos(a) * spd, Math.sin(a) * spd - 20, 40 + (Math.random() - 0.5) * 14, {
        maxLife: 2.4 + Math.random() * 0.85,
        size: 1.9,
        drag: 0.955,
        gravityScale: 1.25,
        sat: 86,
        light: 70,
        strobe: i % 4 === 0,
      });
    }
  } else if (rocket.shellType === 'strobe') {
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = 65 + Math.sqrt(Math.random()) * 205;
      pushStar(Math.cos(a) * spd, Math.sin(a) * spd, i % 2 === 0 ? rocket.hueA : rocket.hueB, {
        maxLife: 1.9 + Math.random() * 0.7,
        size: 2.3,
        drag: 0.962,
        strobe: true,
        light: 82,
      });
    }
  } else {
    // Classic Japanese Chrysanthemum spherical burst
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.09;
      const layer = 0.52 + Math.random() * 0.58;
      const spd = 215 * layer;
      pushStar(Math.cos(a) * spd, Math.sin(a) * spd, i % 3 === 0 ? rocket.hueB : rocket.hueA, {
        maxLife: 1.65 + Math.random() * 0.55,
        size: 2.2,
        drag: 0.967,
      });
    }
  }

  if (state.stars.length > 1800) {
    state.stars.splice(0, state.stars.length - 1800);
  }
}

export function launchGrandFinale(
  state: FireworksSimState,
  w: number,
  h: number,
  settings: FireworksSettings,
): void {
  const types: FireworkShellType[] = ['chrysanthemum', 'saturn', 'willow', 'crossette', 'double-peony', 'strobe'];
  for (let i = 0; i < 6; i += 1) {
    const tx = w * (0.18 + (i / 5) * 0.64);
    const ty = h * (0.2 + (i % 2) * 0.14);
    launchFireworkShell(state, w, h, tx, ty, settings, types[i % types.length]);
  }
}

export function stepFireworksPhysics(
  state: FireworksSimState,
  w: number,
  h: number,
  dt: number,
  settings: FireworksSettings,
): void {
  const stepDt = Math.min(0.04, Math.max(0.005, dt));
  const g = 240 * settings.gravity;
  const horizonY = h * state.horizonRatio;

  state.skyFlash = Math.max(0, state.skyFlash - stepDt * 1.4);

  if (settings.autoShow) {
    state.autoTimer -= stepDt;
    if (state.autoTimer <= 0) {
      state.autoTimer = 0.85 + Math.random() * 0.85;
      const tx = w * (0.18 + Math.random() * 0.64);
      const ty = h * (0.16 + Math.random() * 0.34);
      launchFireworkShell(state, w, h, tx, ty, settings);
    }
  }

  // Step ascending mortar rockets
  for (let i = state.rockets.length - 1; i >= 0; i -= 1) {
    const r = state.rockets[i];
    r.vy += g * stepDt;
    r.x += r.vx * stepDt;
    r.y += r.vy * stepDt;
    r.trail.push({ x: r.x, y: r.y });
    if (r.trail.length > 14) r.trail.shift();

    if (r.vy >= -22 || r.y <= r.targetY) {
      detonateShell(state, r, settings);
      state.rockets.splice(i, 1);
    }
  }

  // Step stars
  const dragExp = stepDt * 60 * settings.airDrag;
  const newSplitStars: PyroStar[] = [];

  for (let i = state.stars.length - 1; i >= 0; i -= 1) {
    const s = state.stars[i];
    s.life += stepDt;
    const damp = Math.pow(s.drag, dragExp);
    s.vx *= damp;
    s.vy = s.vy * damp + g * 0.56 * s.gravityScale * stepDt;
    s.x += s.vx * stepDt;
    s.y += s.vy * stepDt;
    s.trail.push({ x: s.x, y: s.y });
    if (s.trail.length > 10) s.trail.shift();

    if (s.life >= s.maxLife || s.y >= horizonY + 8) {
      if (s.splitChild && s.y < horizonY) {
        for (let k = 0; k < 4; k += 1) {
          const a = (k / 4) * Math.PI * 2 + 0.4;
          newSplitStars.push({
            x: s.x,
            y: s.y,
            vx: s.vx * 0.25 + Math.cos(a) * 115,
            vy: s.vy * 0.25 + Math.sin(a) * 115,
            life: 0,
            maxLife: 0.78 + Math.random() * 0.25,
            hue: (s.hue + 48) % 360,
            sat: 92,
            light: 74,
            size: 1.8,
            drag: 0.96,
            gravityScale: 0.9,
            strobe: true,
            splitChild: false,
            trail: [{ x: s.x, y: s.y }],
          });
        }
      }
      state.stars.splice(i, 1);
    }
  }

  for (let i = 0; i < newSplitStars.length; i += 1) {
    state.stars.push(newSplitStars[i]);
  }

  for (let i = state.smoke.length - 1; i >= 0; i -= 1) {
    const sm = state.smoke[i];
    sm.r += stepDt * 24;
    sm.alpha -= stepDt * 0.085;
    if (sm.alpha <= 0.005) state.smoke.splice(i, 1);
  }
}

export function renderFireworksLab(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: FireworksSimState,
  settings: FireworksSettings,
): void {
  const horizonY = h * state.horizonRatio;

  // Deep harbor night sky with subtle shell-flash illumination
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  skyGrad.addColorStop(0, '#04060d');
  skyGrad.addColorStop(0.7, '#080e1c');
  skyGrad.addColorStop(1, '#121829');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, horizonY);

  if (state.skyFlash > 0.02) {
    ctx.fillStyle = `hsla(${state.skyFlashHue}, 85%, 55%, ${state.skyFlash * 0.14})`;
    ctx.fillRect(0, 0, w, horizonY);
  }

  // Subtle background stars
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  for (let i = 0; i < 65; i += 1) {
    const sx = ((i * 197.3) % 1) * w;
    const sy = ((i * 313.7) % 1) * (horizonY * 0.72);
    ctx.fillRect(sx, sy, i % 5 === 0 ? 1.6 : 1, i % 5 === 0 ? 1.6 : 1);
  }

  // Illuminated pyrotechnic smoke clouds
  for (let i = 0; i < state.smoke.length; i += 1) {
    const sm = state.smoke[i];
    const g = ctx.createRadialGradient(sm.x, sm.y, 2, sm.x, sm.y, sm.r);
    g.addColorStop(0, `hsla(${sm.hue}, 40%, 60%, ${sm.alpha})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Mortar rocket risers
  for (let i = 0; i < state.rockets.length; i += 1) {
    const r = state.rockets[i];
    if (r.trail.length > 1) {
      ctx.strokeStyle = 'rgba(255, 224, 166, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(r.trail[0].x, r.trail[0].y);
      for (let t = 1; t < r.trail.length; t += 1) ctx.lineTo(r.trail[t].x, r.trail[t].y);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff5dc';
    ctx.beginPath();
    ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Incandescent stars & glowing tails
  for (let i = 0; i < state.stars.length; i += 1) {
    const s = state.stars[i];
    const lifeFrac = 1 - s.life / Math.max(0.05, s.maxLife);
    if (lifeFrac <= 0) continue;
    if (s.strobe && Math.sin(s.life * 46 + i) < -0.2) continue;

    if (s.trail.length > 1) {
      ctx.strokeStyle = `hsla(${s.hue}, ${s.sat}%, ${s.light}%, ${lifeFrac * 0.58})`;
      ctx.lineWidth = Math.max(0.7, s.size * 0.72 * lifeFrac);
      ctx.beginPath();
      ctx.moveTo(s.trail[0].x, s.trail[0].y);
      for (let t = 1; t < s.trail.length; t += 1) ctx.lineTo(s.trail[t].x, s.trail[t].y);
      ctx.stroke();
    }

    ctx.fillStyle = `hsla(${s.hue}, ${Math.max(20, s.sat - 25)}%, ${Math.min(96, s.light + 22)}%, ${lifeFrac})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size * (0.45 + lifeFrac * 0.65), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Harbor skyline silhouette + calm water reflection!
  ctx.fillStyle = '#06080f';
  ctx.fillRect(0, horizonY, w, h - horizonY);

  if (settings.showReflection) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, horizonY, w, h - horizonY);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < state.stars.length; i += 2) {
      const s = state.stars[i];
      const lifeFrac = 1 - s.life / Math.max(0.05, s.maxLife);
      if (lifeFrac <= 0.05) continue;
      const ry = horizonY + (horizonY - s.y) * 0.34;
      if (ry > h) continue;
      const shimmerW = 6 + (ry - horizonY) * 0.16;
      ctx.fillStyle = `hsla(${s.hue}, ${s.sat}%, ${s.light}%, ${lifeFrac * 0.24})`;
      ctx.fillRect(s.x - shimmerW * 0.5, ry, shimmerW, 2.2);
    }
    ctx.restore();
  }

  // Distant coastal ridge & harbor lights along horizon
  ctx.fillStyle = '#04050a';
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 1);
  for (let x = 0; x <= w; x += 28) {
    const ridge = Math.sin(x * 0.014) * 6 + Math.cos(x * 0.037) * 4;
    ctx.lineTo(x, horizonY - 5 - Math.abs(ridge));
  }
  ctx.lineTo(w, horizonY + 2);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.lineTo(w, horizonY);
  ctx.stroke();
}
