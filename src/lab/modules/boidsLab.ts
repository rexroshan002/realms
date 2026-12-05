export type BoidsSpeciesId = 'koi' | 'tetra' | 'manta' | 'sardine' | 'starling';
export type BoidsCursorMode = 'feed' | 'predator' | 'vortex' | 'observe';

export interface BoidsSettings {
  species: BoidsSpeciesId;
  cursorMode: BoidsCursorMode;
  count: number; // 24 .. 120
  cohesion: number; // 0 .. 2
  alignment: number; // 0 .. 2
  separation: number; // 0.3 .. 2.5
  speed: number; // 0.4 .. 2.2
  showCaustics: boolean;
}

export interface BoidAgent {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  turnRate: number;
  swimPhase: number;
  size: number;
  depth: number; // 0.55 (deep) .. 1.15 (near surface)
  variant: number; // 0..3 pattern seed (Kohaku, Sanke, Showa, Gold Ogon)
  spotSeed: number;
  spineX: Float32Array;
  spineY: Float32Array;
}

export interface FoodPellet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  radius: number;
}

export interface WaterRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export interface BoidsSimState {
  width: number;
  height: number;
  agents: BoidAgent[];
  pellets: FoodPellet[];
  ripples: WaterRipple[];
  time: number;
  eatenCount: number;
}

export const BOIDS_SPECIES: readonly {
  id: BoidsSpeciesId;
  label: string;
  habitat: string;
  desc: string;
}[] = [
  { id: 'koi', label: 'Koi Carp', habitat: 'Obsidian Pond', desc: 'Articulated Kohaku, Sanke & Gold koi with flowing veil fins' },
  { id: 'tetra', label: 'Neon Tetra', habitat: 'Sunlit Reef', desc: 'Synchronized iridescent blue-crimson reef shoal' },
  { id: 'manta', label: 'Manta Rays', habitat: 'Abyssal Drift', desc: 'Graceful gliding diamond wings with trailing whip tails' },
  { id: 'sardine', label: 'Silver Baitball', habitat: 'Open Pelagic', desc: 'Flashing metallic mackerel baitball with predator evasion' },
  { id: 'starling', label: 'Starlings', habitat: 'Dusk Sky', desc: 'Flapping winged bird murmuration banking across twilight' },
] as const;

export function createDefaultBoidsSettings(): BoidsSettings {
  return {
    species: 'koi',
    cursorMode: 'feed',
    count: 46,
    cohesion: 1.05,
    alignment: 1.15,
    separation: 1.25,
    speed: 1.0,
    showCaustics: true,
  };
}

const SPINE_SEGMENTS = 7;

function makeAgent(width: number, height: number, i: number): BoidAgent {
  const angle = Math.random() * Math.PI * 2;
  const speed = 55 + Math.random() * 45;
  const x = width * (0.12 + Math.random() * 0.76);
  const y = height * (0.12 + Math.random() * 0.76);
  const spineX = new Float32Array(SPINE_SEGMENTS);
  const spineY = new Float32Array(SPINE_SEGMENTS);
  const segLen = 7;
  for (let s = 0; s < SPINE_SEGMENTS; s += 1) {
    spineX[s] = x - Math.cos(angle) * s * segLen;
    spineY[s] = y - Math.sin(angle) * s * segLen;
  }
  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    angle,
    turnRate: 0,
    swimPhase: Math.random() * Math.PI * 2,
    size: 0.78 + Math.random() * 0.44,
    depth: 0.62 + (i % 7) * 0.08,
    variant: i % 4,
    spotSeed: Math.random() * 100,
    spineX,
    spineY,
  };
}

export function createBoidsSimState(
  width = 960,
  height = 560,
  count = 46,
): BoidsSimState {
  const agents: BoidAgent[] = [];
  for (let i = 0; i < count; i += 1) {
    agents.push(makeAgent(width, height, i));
  }
  return {
    width,
    height,
    agents,
    pellets: [],
    ripples: [],
    time: 0,
    eatenCount: 0,
  };
}

export function syncBoidsCount(state: BoidsSimState, targetCount: number): void {
  const clamped = Math.max(16, Math.min(130, Math.round(targetCount)));
  while (state.agents.length < clamped) {
    state.agents.push(makeAgent(state.width, state.height, state.agents.length));
  }
  if (state.agents.length > clamped) {
    state.agents.length = clamped;
  }
}

export function dropBoidsPellet(state: BoidsSimState, x: number, y: number): void {
  if (state.pellets.length >= 28) state.pellets.shift();
  state.pellets.push({
    x,
    y,
    vx: (Math.random() - 0.5) * 18,
    vy: (Math.random() - 0.5) * 18,
    age: 0,
    radius: 3.5 + Math.random() * 2,
  });
  spawnRipple(state, x, y, 52);
}

export function spawnRipple(state: BoidsSimState, x: number, y: number, maxRadius = 64): void {
  if (state.ripples.length >= 26) state.ripples.shift();
  state.ripples.push({ x, y, radius: 4, maxRadius, alpha: 0.55 });
}

export interface BoidsPointer {
  x: number;
  y: number;
  active: boolean;
  down: boolean;
}

export function stepBoidsPhysics(
  state: BoidsSimState,
  dt: number,
  settings: BoidsSettings,
  pointer: BoidsPointer,
): void {
  const safeDt = Math.min(0.05, Math.max(0.008, dt));
  state.time += safeDt;
  syncBoidsCount(state, settings.count);

  const { width, height, agents, pellets, ripples } = state;
  const isManta = settings.species === 'manta';
  const isTetra = settings.species === 'tetra' || settings.species === 'sardine';
  const baseMaxSpeed = (isManta ? 86 : isTetra ? 155 : 112) * settings.speed;
  const minSpeed = baseMaxSpeed * 0.42;
  const neighborDist = isManta ? 135 : isTetra ? 92 : 115;
  const sepDist = (isManta ? 68 : isTetra ? 30 : 48) * settings.separation;

  // Update pellets
  for (let i = pellets.length - 1; i >= 0; i -= 1) {
    const p = pellets[i];
    p.age += safeDt;
    p.x += p.vx * safeDt;
    p.y += p.vy * safeDt;
    p.vx *= 0.96;
    p.vy *= 0.96;
    if (p.age > 14) pellets.splice(i, 1);
  }

  // Update ripples
  for (let i = ripples.length - 1; i >= 0; i -= 1) {
    const r = ripples[i];
    r.radius += 52 * safeDt;
    r.alpha = Math.max(0, 0.55 * (1 - r.radius / r.maxRadius));
    if (r.radius >= r.maxRadius) ripples.splice(i, 1);
  }

  const n = agents.length;
  for (let i = 0; i < n; i += 1) {
    const a = agents[i];
    let sepX = 0;
    let sepY = 0;
    let aliX = 0;
    let aliY = 0;
    let cohX = 0;
    let cohY = 0;
    let neighbors = 0;

    for (let j = 0; j < n; j += 1) {
      if (i === j) continue;
      const b = agents[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d2 = dx * dx + dy * dy;
      if (d2 > neighborDist * neighborDist || d2 < 0.01) continue;
      const d = Math.sqrt(d2);
      neighbors += 1;
      aliX += b.vx;
      aliY += b.vy;
      cohX += b.x;
      cohY += b.y;

      if (d < sepDist) {
        const push = (sepDist - d) / sepDist;
        sepX -= (dx / d) * push * 185;
        sepY -= (dy / d) * push * 185;
      }
    }

    let ax = sepX;
    let ay = sepY;

    if (neighbors > 0) {
      ax += (aliX / neighbors - a.vx) * 1.35 * settings.alignment;
      ay += (aliY / neighbors - a.vy) * 1.35 * settings.alignment;
      ax += (cohX / neighbors - a.x) * 0.85 * settings.cohesion;
      ay += (cohY / neighbors - a.y) * 0.85 * settings.cohesion;
    }

    // Gentle organic wander so autonomous schools feel alive without any pointer
    const wanderAng = Math.sin(state.time * 0.9 + a.spotSeed) * 1.4;
    ax += Math.cos(a.angle + wanderAng) * 28;
    ay += Math.sin(a.angle + wanderAng) * 28;

    // Food pellet attraction & eating!
    if (pellets.length > 0) {
      let bestP: FoodPellet | null = null;
      let bestD2 = 240 * 240;
      let bestIdx = -1;
      for (let pi = 0; pi < pellets.length; pi += 1) {
        const p = pellets[pi];
        const dx = p.x - a.x;
        const dy = p.y - a.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) {
          bestD2 = d2;
          bestP = p;
          bestIdx = pi;
        }
      }
      if (bestP) {
        const d = Math.max(1, Math.sqrt(bestD2));
        if (d < 16) {
          pellets.splice(bestIdx, 1);
          state.eatenCount += 1;
          spawnRipple(state, a.x, a.y, 44);
        } else {
          ax += (bestP.x - a.x) / d * 240;
          ay += (bestP.y - a.y) / d * 240;
        }
      }
    }

    // Cursor ecological mode (never just "dots blindly chasing cursor")
    if (pointer.active && settings.cursorMode !== 'observe') {
      const dx = pointer.x - a.x;
      const dy = pointer.y - a.y;
      const d = Math.max(1, Math.hypot(dx, dy));
      if (settings.cursorMode === 'predator' && d < 210) {
        const fear = Math.pow(1 - d / 210, 1.4) * (pointer.down ? 760 : 480);
        ax -= (dx / d) * fear;
        ay -= (dy / d) * fear;
      } else if (settings.cursorMode === 'vortex' && d < 270) {
        const swirl = (1 - d / 270) * 320;
        // Tangential vortex current + slight inward spiral
        ax += (-dy / d) * swirl + (dx / d) * swirl * 0.22;
        ay += (dx / d) * swirl + (dy / d) * swirl * 0.22;
      }
    }

    // Soft curved containment margin so fish turn gracefully inside the basin
    const margin = Math.min(width, height) * 0.1;
    if (a.x < margin) ax += ((margin - a.x) / margin) * 340;
    if (a.x > width - margin) ax -= ((a.x - (width - margin)) / margin) * 340;
    if (a.y < margin) ay += ((margin - a.y) / margin) * 340;
    if (a.y > height - margin) ay -= ((a.y - (height - margin)) / margin) * 340;

    a.vx += ax * safeDt;
    a.vy += ay * safeDt;

    const spd = Math.hypot(a.vx, a.vy);
    const maxS = baseMaxSpeed * (0.85 + a.depth * 0.2);
    if (spd > maxS) {
      a.vx = (a.vx / spd) * maxS;
      a.vy = (a.vy / spd) * maxS;
    } else if (spd < minSpeed && spd > 0.001) {
      a.vx = (a.vx / spd) * minSpeed;
      a.vy = (a.vy / spd) * minSpeed;
    }

    a.x += a.vx * safeDt;
    a.y += a.vy * safeDt;

    const newAngle = Math.atan2(a.vy, a.vx);
    let diff = newAngle - a.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    a.turnRate = a.turnRate * 0.8 + diff * 0.2;
    a.angle = newAngle;

    // Swim cycle driven strictly by actual forward speed
    const freq = (isManta ? 2.6 : isTetra ? 11.5 : 6.4) * (0.65 + (spd / Math.max(1, baseMaxSpeed)) * 0.85);
    a.swimPhase += freq * safeDt;

    // Articulated 7-joint kinematic spine chain
    const bodyScale = (isManta ? 9.5 : isTetra ? 4.4 : 7.8) * a.size * a.depth;
    a.spineX[0] = a.x;
    a.spineY[0] = a.y;
    for (let s = 1; s < SPINE_SEGMENTS; s += 1) {
      const px = a.spineX[s - 1];
      const py = a.spineY[s - 1];
      const dx = a.spineX[s] - px;
      const dy = a.spineY[s] - py;
      const segAng = Math.atan2(dy, dx);
      // Tail wave amplitude grows smoothly from head to caudal fin
      const wave = Math.sin(a.swimPhase - s * 0.72) * (s / SPINE_SEGMENTS) * (isManta ? 0.09 : 0.26);
      const finalAng = segAng + wave * safeDt * 18;
      a.spineX[s] = px + Math.cos(finalAng) * bodyScale;
      a.spineY[s] = py + Math.sin(finalAng) * bodyScale;
    }
  }
}

function drawArticulatedFish(
  ctx: CanvasRenderingContext2D,
  a: BoidAgent,
  species: BoidsSpeciesId,
  time: number,
  asShadow: boolean,
): void {
  const sX = a.spineX;
  const sY = a.spineY;
  const sc = a.size * a.depth;

  if (species === 'starling') {
    const flap = Math.sin(a.swimPhase * 1.45) * 14 * sc;
    ctx.save();
    ctx.translate(a.x + (asShadow ? 10 : 0), a.y + (asShadow ? 16 : 0));
    ctx.rotate(a.angle);
    ctx.fillStyle = asShadow ? 'rgba(6, 8, 16, 0.2)' : a.depth > 0.9 ? '#161b2e' : '#26304c';
    ctx.beginPath();
    // Sleek bird silhouette with swept curved wings
    ctx.moveTo(11 * sc, 0);
    ctx.quadraticCurveTo(3 * sc, -3.5 * sc, -2 * sc, -16 * sc + flap);
    ctx.quadraticCurveTo(-5 * sc, -5 * sc, -12 * sc, -2.2 * sc);
    ctx.lineTo(-9 * sc, 0);
    ctx.lineTo(-12 * sc, 2.2 * sc);
    ctx.quadraticCurveTo(-5 * sc, 5 * sc, -2 * sc, 16 * sc - flap);
    ctx.quadraticCurveTo(3 * sc, 3.5 * sc, 11 * sc, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (species === 'manta') {
    const wingFlap = Math.sin(a.swimPhase) * 0.24;
    const span = 26 * sc * (1 - Math.abs(wingFlap) * 0.28);
    ctx.save();
    ctx.translate(a.x + (asShadow ? 14 : 0), a.y + (asShadow ? 18 : 0));
    ctx.rotate(a.angle);

    // Trailing whip tail
    ctx.strokeStyle = asShadow ? 'rgba(0, 6, 14, 0.24)' : 'rgba(56, 88, 118, 0.85)';
    ctx.lineWidth = Math.max(1.2, 2.2 * sc);
    ctx.beginPath();
    ctx.moveTo(-10 * sc, 0);
    ctx.quadraticCurveTo(-22 * sc, Math.sin(a.swimPhase) * 7 * sc, -36 * sc, Math.sin(a.swimPhase - 1.2) * 10 * sc);
    ctx.stroke();

    // Diamond manta wings + cephalic horn fins
    ctx.fillStyle = asShadow ? 'rgba(0, 8, 18, 0.26)' : '#1a2f46';
    ctx.beginPath();
    ctx.moveTo(13 * sc, -4.2 * sc);
    ctx.lineTo(9 * sc, -2.5 * sc);
    ctx.quadraticCurveTo(3 * sc, -span * 0.65, -4 * sc, -span);
    ctx.quadraticCurveTo(-8 * sc, -span * 0.45, -13 * sc, -2.5 * sc);
    ctx.lineTo(-15 * sc, 0);
    ctx.lineTo(-13 * sc, 2.5 * sc);
    ctx.quadraticCurveTo(-8 * sc, span * 0.45, -4 * sc, span);
    ctx.quadraticCurveTo(3 * sc, span * 0.65, 9 * sc, 2.5 * sc);
    ctx.lineTo(13 * sc, 4.2 * sc);
    ctx.lineTo(10 * sc, 0);
    ctx.closePath();
    ctx.fill();

    if (!asShadow) {
      // Distinctive pale shoulder chevrons on real manta rays
      ctx.fillStyle = 'rgba(176, 214, 232, 0.34)';
      ctx.beginPath();
      ctx.ellipse(1 * sc, -6.5 * sc, 5 * sc, 2.8 * sc, -0.4, 0, Math.PI * 2);
      ctx.ellipse(1 * sc, 6.5 * sc, 5 * sc, 2.8 * sc, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Articulated Fish Body Profile (Koi / Neon Tetra / Silver Sardine)
  const widths =
    species === 'koi'
      ? [4.8, 7.6, 7.2, 5.5, 3.6, 2.0, 0.8]
      : species === 'tetra'
        ? [2.6, 4.1, 3.8, 2.9, 1.9, 1.1, 0.4]
        : [2.4, 3.9, 3.6, 2.8, 1.8, 1.0, 0.4];

  const offsetX = asShadow ? 12 * a.depth : 0;
  const offsetY = asShadow ? 15 * a.depth : 0;

  const leftPts: [number, number][] = [];
  const rightPts: [number, number][] = [];

  for (let s = 0; s < SPINE_SEGMENTS; s += 1) {
    const nextIdx = Math.min(SPINE_SEGMENTS - 1, s + 1);
    const prevIdx = Math.max(0, s - 1);
    const tx = sX[prevIdx] - sX[nextIdx];
    const ty = sY[prevIdx] - sY[nextIdx];
    const len = Math.max(0.001, Math.hypot(tx, ty));
    const nx = -ty / len;
    const ny = tx / len;
    const w = widths[s] * sc;
    leftPts.push([sX[s] + offsetX + nx * w, sY[s] + offsetY + ny * w]);
    rightPts.push([sX[s] + offsetX - nx * w, sY[s] + offsetY - ny * w]);
  }

  // Flowing pectoral & pelvic fins on segment 1
  if (species === 'koi' || !asShadow) {
    const p1x = sX[1] + offsetX;
    const p1y = sY[1] + offsetY;
    const finSpread = (species === 'koi' ? 14 : 7.5) * sc;
    const finAng = Math.atan2(sY[0] - sY[2], sX[0] - sX[2]);
    const finBeat = Math.sin(a.swimPhase * 0.85) * 0.24;

    ctx.save();
    ctx.fillStyle = asShadow
      ? 'rgba(0, 0, 0, 0.16)'
      : species === 'koi'
        ? 'rgba(248, 244, 236, 0.46)'
        : 'rgba(186, 230, 253, 0.34)';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      const a1 = finAng + side * (1.28 + finBeat);
      const a2 = finAng + side * (2.15 + finBeat * 0.5);
      ctx.quadraticCurveTo(
        p1x + Math.cos(a1) * finSpread * 1.15,
        p1y + Math.sin(a1) * finSpread * 1.15,
        p1x + Math.cos(a2) * finSpread * 0.9,
        p1y + Math.sin(a2) * finSpread * 0.9,
      );
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Flowing caudal tail fin from segment 5 -> 6
  const tailX = sX[SPINE_SEGMENTS - 1] + offsetX;
  const tailY = sY[SPINE_SEGMENTS - 1] + offsetY;
  const tailAng = Math.atan2(sY[SPINE_SEGMENTS - 1] - sY[SPINE_SEGMENTS - 2], sX[SPINE_SEGMENTS - 1] - sX[SPINE_SEGMENTS - 2]);
  const tailLen = (species === 'koi' ? 14 : 8.5) * sc;
  const tailFan = (species === 'koi' ? 0.56 : 0.48);

  ctx.fillStyle = asShadow
    ? 'rgba(0, 0, 0, 0.18)'
    : species === 'koi'
      ? a.variant === 3
        ? 'rgba(252, 211, 77, 0.65)'
        : 'rgba(248, 244, 236, 0.6)'
      : species === 'tetra'
        ? 'rgba(244, 63, 94, 0.72)'
        : 'rgba(148, 197, 234, 0.52)';
  ctx.beginPath();
  ctx.moveTo(sX[SPINE_SEGMENTS - 2] + offsetX, sY[SPINE_SEGMENTS - 2] + offsetY);
  ctx.lineTo(tailX + Math.cos(tailAng - tailFan) * tailLen, tailY + Math.sin(tailAng - tailFan) * tailLen);
  ctx.quadraticCurveTo(
    tailX + Math.cos(tailAng) * tailLen * 0.45,
    tailY + Math.sin(tailAng) * tailLen * 0.45,
    tailX + Math.cos(tailAng + tailFan) * tailLen,
    tailY + Math.sin(tailAng + tailFan) * tailLen,
  );
  ctx.closePath();
  ctx.fill();

  // Main curved torso polygon
  ctx.beginPath();
  const headX = sX[0] + offsetX + Math.cos(a.angle) * widths[0] * sc * 0.75;
  const headY = sY[0] + offsetY + Math.sin(a.angle) * widths[0] * sc * 0.75;
  ctx.moveTo(headX, headY);
  for (let s = 0; s < SPINE_SEGMENTS; s += 1) {
    ctx.lineTo(leftPts[s][0], leftPts[s][1]);
  }
  for (let s = SPINE_SEGMENTS - 1; s >= 0; s -= 1) {
    ctx.lineTo(rightPts[s][0], rightPts[s][1]);
  }
  ctx.closePath();

  if (asShadow) {
    ctx.fillStyle = 'rgba(0, 4, 8, 0.25)';
    ctx.fill();
    return;
  }

  // Species pigmentation & organic patterning
  if (species === 'koi') {
    const baseColors = ['#f6f2eb', '#f5eee4', '#f8fafc', '#f5b82e'];
    ctx.fillStyle = baseColors[a.variant];
    ctx.fill();

    // Clip organic Kohaku / Sanke / Showa vermilion & sumi ink patches cleanly inside the fish body
    ctx.save();
    ctx.clip();
    if (a.variant !== 3) {
      ctx.fillStyle = a.variant === 2 ? '#dc2626' : '#ea580c';
      ctx.beginPath();
      ctx.arc(sX[0], sY[0], 5.6 * sc, 0, Math.PI * 2);
      ctx.arc(sX[2] + Math.sin(a.spotSeed) * 2, sY[2], 6.4 * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    if (a.variant === 1 || a.variant === 2) {
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(sX[1] - 1.5, sY[1] + 2, 3.6 * sc, 0, Math.PI * 2);
      ctx.arc(sX[3], sY[3] - 1.5, 3.8 * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    // Subtle dorsal spine sheen
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = Math.max(1, 1.5 * sc);
    ctx.beginPath();
    ctx.moveTo(sX[0], sY[0]);
    for (let s = 1; s < SPINE_SEGMENTS - 1; s += 1) {
      ctx.lineTo(sX[s], sY[s]);
    }
    ctx.stroke();
    ctx.restore();
  } else if (species === 'tetra') {
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.save();
    ctx.clip();
    // Signature iridescent cyan stripe from eye to dorsal
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.4 * sc;
    ctx.beginPath();
    ctx.moveTo(sX[0], sY[0]);
    ctx.lineTo(sX[3], sY[3]);
    ctx.stroke();
    // Signature crimson rear flank
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(sX[4], sY[4], 4.2 * sc, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    // Silver mackerel / sardine specular flash when banking!
    const bankFlash = Math.min(1, Math.abs(a.turnRate) * 7 + Math.sin(time * 2 + a.spotSeed) * 0.15);
    const l = Math.round(58 + bankFlash * 36);
    ctx.fillStyle = `hsl(204, 38%, ${l}%)`;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(sX[0], sY[0]);
    ctx.lineTo(sX[4], sY[4]);
    ctx.stroke();
  }

  // Crisp pair of eyes near the head
  const perpX = -Math.sin(a.angle) * widths[0] * sc * 0.52;
  const perpY = Math.cos(a.angle) * widths[0] * sc * 0.52;
  const eyeFwdX = Math.cos(a.angle) * 1.6 * sc;
  const eyeFwdY = Math.sin(a.angle) * 1.6 * sc;
  ctx.fillStyle = '#09090b';
  const eyeR = Math.max(1, (species === 'koi' ? 1.35 : 0.95) * sc);
  ctx.beginPath();
  ctx.arc(sX[0] + eyeFwdX + perpX, sY[0] + eyeFwdY + perpY, eyeR, 0, Math.PI * 2);
  ctx.arc(sX[0] + eyeFwdX - perpX, sY[0] + eyeFwdY - perpY, eyeR, 0, Math.PI * 2);
  ctx.fill();
}

export function renderBoidsLab(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: BoidsSimState,
  settings: BoidsSettings,
  pointer: BoidsPointer,
): void {
  state.width = width;
  state.height = height;

  // 1. Habitat Atmosphere Backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  if (settings.species === 'starling') {
    bg.addColorStop(0, '#18223a');
    bg.addColorStop(0.58, '#4a3d52');
    bg.addColorStop(1, '#c27955');
  } else if (settings.species === 'koi') {
    bg.addColorStop(0, '#091414');
    bg.addColorStop(0.55, '#0c1c1b');
    bg.addColorStop(1, '#071010');
  } else if (settings.species === 'manta') {
    bg.addColorStop(0, '#071b2d');
    bg.addColorStop(0.6, '#051424');
    bg.addColorStop(1, '#030a14');
  } else {
    bg.addColorStop(0, '#0b2538');
    bg.addColorStop(0.55, '#081b2a');
    bg.addColorStop(1, '#051019');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // 2. Subtle Underwater Sun Caustics & Pond Stones (skipped in Starling twilight sky)
  if (settings.showCaustics && settings.species !== 'starling') {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const rayCount = 6;
    for (let i = 0; i < rayCount; i += 1) {
      const rx = width * ((i + 0.5) / rayCount) + Math.sin(state.time * 0.45 + i * 1.4) * 55;
      const g = ctx.createLinearGradient(rx - 40, 0, rx + 80, height * 0.92);
      g.addColorStop(0, 'rgba(130, 224, 232, 0.085)');
      g.addColorStop(0.55, 'rgba(64, 178, 192, 0.035)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(rx - 38, 0);
      ctx.lineTo(rx + 46, 0);
      ctx.lineTo(rx + 145, height);
      ctx.lineTo(rx - 5, height);
      ctx.closePath();
      ctx.fill();
    }

    // Subtle organic caustic network rings on basin floor
    ctx.strokeStyle = 'rgba(120, 215, 220, 0.055)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 12; i += 1) {
      const cx = ((i * 173) % width) + Math.sin(state.time * 0.6 + i) * 22;
      const cy = ((i * 127) % height) + Math.cos(state.time * 0.5 + i * 1.3) * 18;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 48 + (i % 3) * 24, 24 + (i % 4) * 12, Math.sin(state.time * 0.2 + i) * 0.4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Soft Depth Shadows underneath every creature (gives genuine water-column depth!)
  const sorted = [...state.agents].sort((a, b) => a.depth - b.depth);
  for (let i = 0; i < sorted.length; i += 1) {
    drawArticulatedFish(ctx, sorted[i], settings.species, state.time, true);
  }

  // 4. Articulated Creatures sorted deep -> shallow
  for (let i = 0; i < sorted.length; i += 1) {
    drawArticulatedFish(ctx, sorted[i], settings.species, state.time, false);
  }

  // 5. Floating Food Pellets & Surface Ripples
  for (let i = 0; i < state.pellets.length; i += 1) {
    const p = state.pellets[i];
    ctx.fillStyle = '#e69138';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 236, 179, 0.65)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  for (let i = 0; i < state.ripples.length; i += 1) {
    const r = state.ripples[i];
    ctx.strokeStyle = `rgba(186, 236, 242, ${r.alpha.toFixed(3)})`;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Subtle Predator / Vortex cursor cue when interacting
  if (pointer.active && (settings.cursorMode === 'predator' || settings.cursorMode === 'vortex')) {
    ctx.save();
    ctx.strokeStyle =
      settings.cursorMode === 'predator'
        ? 'rgba(244, 63, 94, 0.35)'
        : 'rgba(25, 196, 176, 0.35)';
    ctx.setLineDash([4, 6]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, settings.cursorMode === 'predator' ? 42 : 58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
