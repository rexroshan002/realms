import React, { useMemo } from 'react';
import type { ChapterStyleId } from '../data/chapters';

interface GenerativeArtPlateProps {
  styleId: ChapterStyleId;
  title: string;
}

/** Deterministic PRNG so SVG art plates remain pure and identical across renders. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildSpirographPath(R: number, r: number, d: number, steps: number, cx: number, cy: number): string {
  const pts: string[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = (i / steps) * Math.PI * 16;
    const x = cx + (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
    const y = cy + (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

export const GenerativeArtPlate: React.FC<GenerativeArtPlateProps> = React.memo(({ styleId, title }) => {
  const art = useMemo(() => {
    switch (styleId) {
      case 'matrix-rain': {
        const rand = mulberry32(2026);
        const glyphs = 'アイウエオカキクケコサシスセソタチツテト0123456789ABCDEF∑∆Ω≡';
        const columns = Array.from({ length: 24 }, (_, c) => {
          const x = 22 + c * 32;
          const length = 7 + Math.floor(rand() * 14);
          const startY = Math.floor(rand() * 160) - 30;
          const chars = Array.from({ length }, (_, r) => ({
            ch: glyphs[Math.floor(rand() * glyphs.length)],
            y: startY + r * 24,
            opacity: r === length - 1 ? 1 : Math.max(0.08, (r / length) * 0.78),
            lead: r === length - 1,
          }));
          return { x, chars };
        });
        return (
          <svg viewBox="0 0 800 540" className="h-full w-full" role="img" aria-label={title}>
            <defs>
              <radialGradient id="matGlow" cx="50%" cy="45%" r="60%">
                <stop offset="0%" stopColor="#19c4b0" stopOpacity="0.22" />
                <stop offset="65%" stopColor="#0c0a08" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#080706" stopOpacity="1" />
              </radialGradient>
            </defs>
            <rect width="800" height="540" fill="url(#matGlow)" />
            {columns.map((col, ci) => (
              <g key={ci}>
                <line
                  x1={col.x + 6}
                  y1={0}
                  x2={col.x + 6}
                  y2={540}
                  stroke="#19c4b0"
                  strokeOpacity="0.06"
                  strokeWidth="1"
                />
                {col.chars.map((item, ri) => (
                  <text
                    key={ri}
                    x={col.x}
                    y={item.y}
                    fontFamily="IBM Plex Mono, monospace"
                    fontSize={item.lead ? '16' : '14'}
                    fill={item.lead ? '#e8fffb' : ci % 5 === 0 ? '#e69138' : '#19c4b0'}
                    fillOpacity={item.opacity}
                  >
                    {item.ch}
                  </text>
                ))}
              </g>
            ))}
          </svg>
        );
      }

      case 'wireframe': {
        const rings = Array.from({ length: 10 }, (_, i) => i);
        const meridians = Array.from({ length: 14 }, (_, i) => (i / 14) * Math.PI);
        return (
          <svg viewBox="0 0 800 580" className="h-full w-full" role="img" aria-label={title}>
            <defs>
              <linearGradient id="wfHorizon" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0d0b09" />
                <stop offset="55%" stopColor="#111618" />
                <stop offset="100%" stopColor="#090807" />
              </linearGradient>
            </defs>
            <rect width="800" height="580" fill="url(#wfHorizon)" />
            {/* Architectural perspective floor grid */}
            <g stroke="#19c4b0" strokeOpacity="0.22" strokeWidth="1">
              {Array.from({ length: 19 }, (_, i) => {
                const bx = -220 + i * 70;
                return <line key={`v-${i}`} x1="400" y1="290" x2={bx} y2="580" />;
              })}
              {Array.from({ length: 10 }, (_, i) => {
                const y = 300 + Math.pow(i / 9, 1.8) * 275;
                return <line key={`h-${i}`} x1="0" y1={y} x2="800" y2={y} strokeOpacity={0.1 + i * 0.03} />;
              })}
            </g>
            {/* Floating orthographic wireframe geodesic sphere + nested cube */}
            <g className="plate-spin-slow" style={{ transformOrigin: '400px 250px' }}>
              {rings.map((i) => {
                const frac = (i + 1) / 11;
                const ry = Math.sin(frac * Math.PI) * 165;
                const rx = 165;
                const yOffset = (frac - 0.5) * 320;
                return (
                  <ellipse
                    key={`lat-${i}`}
                    cx="400"
                    cy={250 + yOffset * 0.55}
                    rx={Math.max(24, Math.sqrt(Math.max(0, 165 * 165 - yOffset * yOffset * 0.9)))}
                    ry={ry * 0.28}
                    fill="none"
                    stroke="#f5f2ed"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                  />
                );
              })}
              {meridians.map((angle, i) => (
                <ellipse
                  key={`lon-${i}`}
                  cx="400"
                  cy="250"
                  rx={Math.max(12, Math.abs(Math.cos(angle)) * 165)}
                  ry="165"
                  fill="none"
                  stroke={i % 3 === 0 ? '#e69138' : '#19c4b0'}
                  strokeOpacity={i % 3 === 0 ? '0.68' : '0.42'}
                  strokeWidth="1"
                />
              ))}
              <polygon
                points="400,115 516,182 516,318 400,385 284,318 284,182"
                fill="none"
                stroke="#e69138"
                strokeWidth="1.4"
              />
              <line x1="400" y1="115" x2="400" y2="385" stroke="#e69138" strokeOpacity="0.4" strokeDasharray="4 4" />
              <line x1="284" y1="182" x2="516" y2="318" stroke="#19c4b0" strokeOpacity="0.4" strokeDasharray="4 4" />
              <line x1="516" y1="182" x2="284" y2="318" stroke="#19c4b0" strokeOpacity="0.4" strokeDasharray="4 4" />
            </g>
          </svg>
        );
      }

      case 'boids': {
        const rand = mulberry32(606);
        const agents = Array.from({ length: 68 }, (_, i) => {
          const t = (i / 68) * Math.PI * 2.4;
          const r = 65 + (i % 7) * 32 + rand() * 24;
          const x = 400 + Math.cos(t) * r * 1.45;
          const y = 285 + Math.sin(t) * r * 0.82;
          const angle = (Math.atan2(Math.cos(t) * 0.82, -Math.sin(t) * 1.45) * 180) / Math.PI;
          const size = 6 + (i % 4) * 2.2;
          const color = i % 5 === 0 ? '#e69138' : i % 3 === 0 ? '#f5f2ed' : '#19c4b0';
          return { x, y, angle, size, color, opacity: 0.45 + (i % 5) * 0.13 };
        });
        return (
          <svg viewBox="0 0 800 570" className="h-full w-full" role="img" aria-label={title}>
            <rect width="800" height="570" fill="#0b0a08" />
            {/* Flow field streamlines */}
            {[0.65, 0.9, 1.15, 1.4].map((scale, idx) => (
              <ellipse
                key={idx}
                cx="400"
                cy="285"
                rx={210 * scale}
                ry={118 * scale}
                fill="none"
                stroke="#19c4b0"
                strokeOpacity="0.12"
                strokeDasharray="6 10"
              />
            ))}
            {agents.map((b, i) => (
              <g key={i} transform={`translate(${b.x.toFixed(1)}, ${b.y.toFixed(1)}) rotate(${b.angle.toFixed(1)})`}>
                <line x1={-b.size * 3.8} y1="0" x2={-b.size * 0.8} y2="0" stroke={b.color} strokeOpacity={b.opacity * 0.45} strokeWidth="1" />
                <polygon
                  points={`${b.size * 1.4},0 ${-b.size},${-b.size * 0.65} ${-b.size * 0.45},0 ${-b.size},${b.size * 0.65}`}
                  fill={b.color}
                  fillOpacity={b.opacity}
                />
              </g>
            ))}
          </svg>
        );
      }

      case 'aurora': {
        return (
          <svg viewBox="0 0 800 500" className="h-full w-full" role="img" aria-label={title}>
            <defs>
              <linearGradient id="aur1" x1="0%" y1="0%" x2="100%" y2="80%">
                <stop offset="0%" stopColor="#19c4b0" stopOpacity="0.04" />
                <stop offset="32%" stopColor="#19c4b0" stopOpacity="0.58" />
                <stop offset="68%" stopColor="#8a5cf6" stopOpacity="0.52" />
                <stop offset="100%" stopColor="#e69138" stopOpacity="0.08" />
              </linearGradient>
              <linearGradient id="aur2" x1="100%" y1="10%" x2="0%" y2="90%">
                <stop offset="0%" stopColor="#8a5cf6" stopOpacity="0.06" />
                <stop offset="45%" stopColor="#e69138" stopOpacity="0.46" />
                <stop offset="80%" stopColor="#19c4b0" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#0c0a08" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="aurGlow" cx="50%" cy="46%" r="52%">
                <stop offset="0%" stopColor="#19c4b0" stopOpacity="0.28" />
                <stop offset="45%" stopColor="#8a5cf6" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#09080c" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="800" height="500" fill="#09080c" />
            <rect width="800" height="500" fill="url(#aurGlow)" />
            <g className="plate-float">
              <path d="M-40,320 C160,120 340,390 540,180 C650,70 760,210 860,150 L860,340 C660,410 470,220 260,390 C120,470 20,390 -40,410 Z" fill="url(#aur1)" />
              <path d="M-40,210 C180,340 380,80 610,240 C720,315 790,190 860,230 L860,380 C670,320 430,450 220,290 C80,190 10,300 -40,280 Z" fill="url(#aur2)" />
            </g>
            {/* Subtle vertical spectral curtains */}
            {Array.from({ length: 34 }, (_, i) => {
              const x = 30 + i * 22;
              const h = 110 + Math.sin(i * 0.55) * 85;
              return (
                <line
                  key={i}
                  x1={x}
                  y1={230 - h * 0.5}
                  x2={x + 12}
                  y2={290 + h * 0.5}
                  stroke={i % 3 === 0 ? '#e69138' : i % 2 === 0 ? '#19c4b0' : '#8a5cf6'}
                  strokeOpacity="0.22"
                  strokeWidth="1.5"
                />
              );
            })}
          </svg>
        );
      }

      case 'low-poly': {
        const rand = mulberry32(808);
        const cols = 7;
        const rows = 7;
        const pts: { x: number; y: number }[][] = [];
        for (let r = 0; r <= rows; r += 1) {
          const row: { x: number; y: number }[] = [];
          for (let c = 0; c <= cols; c += 1) {
            const jitterX = c === 0 || c === cols ? 0 : (rand() - 0.5) * 62;
            const jitterY = r === 0 || r === rows ? 0 : (rand() - 0.5) * 62;
            row.push({ x: (c / cols) * 640 + jitterX, y: (r / rows) * 640 + jitterY });
          }
          pts.push(row);
        }
        const tris: { d: string; fill: string; stroke: string }[] = [];
        for (let r = 0; r < rows; r += 1) {
          for (let c = 0; c < cols; c += 1) {
            const p00 = pts[r][c];
            const p10 = pts[r][c + 1];
            const p01 = pts[r + 1][c];
            const p11 = pts[r + 1][c + 1];
            const dist = Math.hypot(c - 3.2, r - 2.6);
            const litA = Math.max(0, 1 - dist / 4.8);
            const shadeA = Math.round(14 + litA * 46);
            const isAmber = dist < 1.9 && (r + c) % 2 === 0;
            const isTeal = dist >= 1.9 && dist < 3.2 && (r + c) % 3 === 0;
            tris.push({
              d: `M${p00.x.toFixed(1)},${p00.y.toFixed(1)} L${p10.x.toFixed(1)},${p10.y.toFixed(1)} L${p11.x.toFixed(1)},${p11.y.toFixed(1)} Z`,
              fill: isAmber ? 'rgba(230, 145, 56, 0.42)' : isTeal ? 'rgba(25, 196, 176, 0.24)' : `rgb(${shadeA + 6}, ${shadeA + 2}, ${shadeA})`,
              stroke: isAmber ? 'rgba(230, 145, 56, 0.65)' : 'rgba(245, 242, 237, 0.14)',
            });
            tris.push({
              d: `M${p00.x.toFixed(1)},${p00.y.toFixed(1)} L${p11.x.toFixed(1)},${p11.y.toFixed(1)} L${p01.x.toFixed(1)},${p01.y.toFixed(1)} Z`,
              fill: `rgb(${Math.max(10, shadeA - 4)}, ${Math.max(9, shadeA - 6)}, ${Math.max(8, shadeA - 7)})`,
              stroke: 'rgba(245, 242, 237, 0.1)',
            });
          }
        }
        return (
          <svg viewBox="0 0 640 640" className="h-full w-full" role="img" aria-label={title}>
            <rect width="640" height="640" fill="#0c0a08" />
            {tris.map((t, idx) => (
              <path key={idx} d={t.d} fill={t.fill} stroke={t.stroke} strokeWidth="1" />
            ))}
          </svg>
        );
      }

      case 'voronoi': {
        const rand = mulberry32(1010);
        const sites = Array.from({ length: 26 }, (_, i) => ({
          x: 60 + rand() * 680,
          y: 55 + rand() * 390,
          accent: i % 5 === 0 ? '#e69138' : i % 3 === 0 ? '#19c4b0' : '#f5f2ed',
        }));
        const edges: { x1: number; y1: number; x2: number; y2: number; dist: number }[] = [];
        for (let i = 0; i < sites.length; i += 1) {
          for (let j = i + 1; j < sites.length; j += 1) {
            const d = Math.hypot(sites[i].x - sites[j].x, sites[i].y - sites[j].y);
            if (d < 175) {
              edges.push({ x1: sites[i].x, y1: sites[i].y, x2: sites[j].x, y2: sites[j].y, dist: d });
            }
          }
        }
        return (
          <svg viewBox="0 0 800 500" className="h-full w-full" role="img" aria-label={title}>
            <rect width="800" height="500" fill="#0b0a09" />
            {edges.map((e, idx) => {
              const mx = (e.x1 + e.x2) / 2;
              const my = (e.y1 + e.y2) / 2;
              const dx = -(e.y2 - e.y1) * 0.42;
              const dy = (e.x2 - e.x1) * 0.42;
              return (
                <g key={idx}>
                  <line x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke="#19c4b0" strokeOpacity="0.14" strokeWidth="1" />
                  <line
                    x1={mx - dx}
                    y1={my - dy}
                    x2={mx + dx}
                    y2={my + dy}
                    stroke={idx % 4 === 0 ? '#e69138' : '#f5f2ed'}
                    strokeOpacity={Math.max(0.18, 0.72 - e.dist / 240)}
                    strokeWidth="1.2"
                  />
                </g>
              );
            })}
            {sites.map((s, idx) => (
              <g key={idx}>
                <circle cx={s.x} cy={s.y} r="18" fill={s.accent} fillOpacity="0.06" />
                <circle cx={s.x} cy={s.y} r="3.2" fill={s.accent} />
              </g>
            ))}
          </svg>
        );
      }

      case 'kaleidoscope': {
        const petals = Array.from({ length: 12 }, (_, i) => i * 30);
        return (
          <svg viewBox="0 0 640 640" className="h-full w-full" role="img" aria-label={title}>
            <rect width="640" height="640" fill="#0a080d" />
            <g className="plate-spin-slow" style={{ transformOrigin: '320px 320px' }}>
              {petals.map((deg) => (
                <g key={deg} transform={`rotate(${deg} 320 320)`}>
                  <polygon
                    points="320,320 356,195 320,68 284,195"
                    fill={deg % 60 === 0 ? 'rgba(138, 92, 246, 0.24)' : 'rgba(230, 145, 56, 0.16)'}
                    stroke={deg % 60 === 0 ? '#8a5cf6' : '#e69138'}
                    strokeWidth="1.1"
                  />
                  <polygon
                    points="320,320 338,240 320,165 302,240"
                    fill="rgba(25, 196, 176, 0.22)"
                    stroke="#19c4b0"
                    strokeWidth="0.9"
                  />
                  <circle cx="320" cy="112" r="5" fill="#f5f2ed" fillOpacity="0.85" />
                </g>
              ))}
            </g>
            <circle cx="320" cy="320" r="252" fill="none" stroke="rgba(245,242,237,0.14)" strokeDasharray="3 7" />
            <circle cx="320" cy="320" r="24" fill="#0c0a08" stroke="#e69138" strokeWidth="1.5" />
          </svg>
        );
      }

      case 'spirograph': {
        const p1 = buildSpirographPath(190, 52, 118, 420, 300, 380);
        const p2 = buildSpirographPath(165, 35, 92, 360, 300, 380);
        return (
          <svg viewBox="0 0 600 760" className="h-full w-full" role="img" aria-label={title}>
            <rect width="600" height="760" fill="#0b0907" />
            <g className="plate-spin-slow" style={{ transformOrigin: '300px 380px' }}>
              <path d={p1} fill="none" stroke="#e69138" strokeWidth="1.15" strokeOpacity="0.82" />
            </g>
            <g className="plate-spin-reverse" style={{ transformOrigin: '300px 380px' }}>
              <path d={p2} fill="none" stroke="#19c4b0" strokeWidth="0.9" strokeOpacity="0.58" />
            </g>
            <circle cx="300" cy="380" r="248" fill="none" stroke="rgba(245,242,237,0.12)" strokeWidth="1" />
          </svg>
        );
      }

      case 'fireworks': {
        const bursts = [
          { cx: 260, cy: 200, r: 145, color: '#e69138', count: 36 },
          { cx: 560, cy: 175, r: 118, color: '#19c4b0', count: 28 },
          { cx: 430, cy: 315, r: 105, color: '#8a5cf6', count: 24 },
        ];
        return (
          <svg viewBox="0 0 800 500" className="h-full w-full" role="img" aria-label={title}>
            <rect width="800" height="500" fill="#0a0807" />
            {bursts.map((b, bi) => (
              <g key={bi}>
                <circle cx={b.cx} cy={b.cy} r={b.r * 0.55} fill={b.color} fillOpacity="0.08" />
                {Array.from({ length: b.count }, (_, i) => {
                  const angle = (i / b.count) * Math.PI * 2;
                  const len = b.r * (0.58 + (i % 3) * 0.21);
                  const x2 = b.cx + Math.cos(angle) * len;
                  const y2 = b.cy + Math.sin(angle) * len + 18;
                  const x1 = b.cx + Math.cos(angle) * (len * 0.24);
                  const y1 = b.cy + Math.sin(angle) * (len * 0.24);
                  return (
                    <g key={i}>
                      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={b.color} strokeOpacity="0.7" strokeWidth="1.2" />
                      <circle cx={x2} cy={y2} r={i % 4 === 0 ? 2.6 : 1.5} fill="#f5f2ed" />
                    </g>
                  );
                })}
              </g>
            ))}
          </svg>
        );
      }

      case 'isometric-city': {
        const rand = mulberry32(1515);
        const blocks: { gx: number; gy: number; h: number; glow: string }[] = [];
        for (let gy = 0; gy < 6; gy += 1) {
          for (let gx = 0; gx < 6; gx += 1) {
            const centerBoost = 1 - Math.hypot(gx - 2.5, gy - 2.5) / 4.2;
            const h = 36 + Math.max(0, centerBoost) * 145 + rand() * 55;
            const glow = (gx + gy) % 4 === 0 ? '#e69138' : (gx + gy) % 3 === 0 ? '#19c4b0' : '#f5f2ed';
            blocks.push({ gx, gy, h, glow });
          }
        }
        const tileW = 46;
        const tileH = 24;
        return (
          <svg viewBox="0 0 800 520" className="h-full w-full" role="img" aria-label={title}>
            <rect width="800" height="520" fill="#0b0a09" />
            {blocks.map((b, idx) => {
              const cx = 400 + (b.gx - b.gy) * tileW;
              const cy = 225 + (b.gx + b.gy) * tileH;
              const topY = cy - b.h;
              return (
                <g key={idx}>
                  {/* Top face */}
                  <polygon
                    points={`${cx},${topY - tileH} ${cx + tileW},${topY} ${cx},${topY + tileH} ${cx - tileW},${topY}`}
                    fill="#26221e"
                    stroke={b.glow}
                    strokeOpacity="0.45"
                    strokeWidth="0.9"
                  />
                  {/* Left face */}
                  <polygon
                    points={`${cx - tileW},${topY} ${cx},${topY + tileH} ${cx},${cy + tileH} ${cx - tileW},${cy}`}
                    fill="#141210"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="0.8"
                  />
                  {/* Right face */}
                  <polygon
                    points={`${cx + tileW},${topY} ${cx},${topY + tileH} ${cx},${cy + tileH} ${cx + tileW},${cy}`}
                    fill="#1d1a16"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="0.8"
                  />
                  {/* Glowing architectural window slit */}
                  <line
                    x1={cx + 12}
                    y1={topY + 26}
                    x2={cx + 30}
                    y2={topY + 17}
                    stroke={b.glow}
                    strokeWidth="2"
                    strokeOpacity="0.85"
                  />
                </g>
              );
            })}
          </svg>
        );
      }

      case 'reaction-diffusion': {
        const rings = Array.from({ length: 16 }, (_, i) => i);
        return (
          <svg viewBox="0 0 800 560" className="h-full w-full" role="img" aria-label={title}>
            <rect width="800" height="560" fill="#0b0a09" />
            {rings.map((i) => {
              const offset = i * 24;
              const d = `M -20,${80 + offset} Q 140,${20 + offset + Math.sin(i) * 42} 280,${95 + offset} T 560,${75 + offset + Math.cos(i) * 38} T 820,${90 + offset}`;
              return (
                <path
                  key={i}
                  d={d}
                  fill="none"
                  stroke={i % 4 === 0 ? '#19c4b0' : i % 3 === 0 ? '#e69138' : '#f5f2ed'}
                  strokeWidth={i % 2 === 0 ? 7 : 2.5}
                  strokeOpacity={i % 2 === 0 ? 0.22 : 0.65}
                  strokeLinecap="round"
                />
              );
            })}
            {/* Organic coral nuclei */}
            {[
              [220, 210, 56],
              [490, 290, 74],
              [340, 390, 48],
              [610, 160, 42],
            ].map(([cx, cy, r], idx) => (
              <g key={idx}>
                <circle cx={cx} cy={cy} r={r} fill="none" stroke="#19c4b0" strokeWidth="1.5" strokeDasharray="10 6" strokeOpacity="0.7" />
                <circle cx={cx} cy={cy} r={r * 0.58} fill="none" stroke="#f5f2ed" strokeWidth="2.4" strokeOpacity="0.55" />
                <circle cx={cx} cy={cy} r={r * 0.25} fill="#e69138" fillOpacity="0.7" />
              </g>
            ))}
          </svg>
        );
      }

      case 'water-ripples': {
        const centers = [
          { cx: 295, cy: 250, color: '#19c4b0' },
          { cx: 515, cy: 260, color: '#e69138' },
        ];
        return (
          <svg viewBox="0 0 800 500" className="h-full w-full" role="img" aria-label={title}>
            <rect width="800" height="500" fill="#090b0c" />
            {centers.map((c, ci) =>
              Array.from({ length: 14 }, (_, i) => (
                <ellipse
                  key={`${ci}-${i}`}
                  cx={c.cx}
                  cy={c.cy}
                  rx={24 + i * 26}
                  ry={14 + i * 15}
                  fill="none"
                  stroke={c.color}
                  strokeOpacity={Math.max(0.08, 0.78 - i * 0.05)}
                  strokeWidth={i < 3 ? 1.8 : 1}
                />
              )),
            )}
          </svg>
        );
      }

      case 'slime-mold': {
        const rand = mulberry32(1818);
        const nodes = Array.from({ length: 14 }, () => ({
          x: 75 + rand() * 490,
          y: 75 + rand() * 490,
        }));
        const veins: { d: string; primary: boolean }[] = [];
        for (let i = 0; i < nodes.length; i += 1) {
          for (let j = i + 1; j < nodes.length; j += 1) {
            const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
            if (dist < 220) {
              const cx = (nodes[i].x + nodes[j].x) / 2 + (rand() - 0.5) * 70;
              const cy = (nodes[i].y + nodes[j].y) / 2 + (rand() - 0.5) * 70;
              veins.push({
                d: `M${nodes[i].x.toFixed(1)},${nodes[i].y.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${nodes[j].x.toFixed(1)},${nodes[j].y.toFixed(1)}`,
                primary: dist < 145,
              });
            }
          }
        }
        return (
          <svg viewBox="0 0 640 640" className="h-full w-full" role="img" aria-label={title}>
            <rect width="640" height="640" fill="#0b0907" />
            {veins.map((v, idx) => (
              <path
                key={idx}
                d={v.d}
                fill="none"
                stroke={v.primary ? '#e69138' : '#19c4b0'}
                strokeWidth={v.primary ? 2.2 : 1}
                strokeOpacity={v.primary ? 0.78 : 0.35}
              />
            ))}
            {nodes.map((n, idx) => (
              <g key={idx}>
                <circle cx={n.x} cy={n.y} r="14" fill="#e69138" fillOpacity="0.12" />
                <circle cx={n.x} cy={n.y} r="4" fill="#f5f2ed" />
              </g>
            ))}
          </svg>
        );
      }

      case 'starfield-warp': {
        const rand = mulberry32(1919);
        const stars = Array.from({ length: 110 }, (_, i) => {
          const angle = rand() * Math.PI * 2;
          const r1 = 22 + rand() * 210;
          const len = 18 + (r1 / 210) * 140;
          const x1 = 400 + Math.cos(angle) * r1;
          const y1 = 250 + Math.sin(angle) * r1;
          const x2 = 400 + Math.cos(angle) * (r1 + len);
          const y2 = 250 + Math.sin(angle) * (r1 + len);
          const color = i % 7 === 0 ? '#e69138' : i % 4 === 0 ? '#8a5cf6' : i % 3 === 0 ? '#19c4b0' : '#f5f2ed';
          return { x1, y1, x2, y2, color, width: 0.8 + (r1 / 240) * 1.6 };
        });
        return (
          <svg viewBox="0 0 800 500" className="h-full w-full" role="img" aria-label={title}>
            <rect width="800" height="500" fill="#08070c" />
            <circle cx="400" cy="250" r="140" fill="#8a5cf6" fillOpacity="0.08" />
            {stars.map((s, idx) => (
              <line
                key={idx}
                x1={s.x1.toFixed(1)}
                y1={s.y1.toFixed(1)}
                x2={s.x2.toFixed(1)}
                y2={s.y2.toFixed(1)}
                stroke={s.color}
                strokeWidth={s.width}
                strokeLinecap="round"
                strokeOpacity="0.82"
              />
            ))}
          </svg>
        );
      }

      case 'infinite-tunnel':
      default: {
        const frames = Array.from({ length: 18 }, (_, i) => i);
        return (
          <svg viewBox="0 0 800 560" className="h-full w-full" role="img" aria-label={title}>
            <rect width="800" height="560" fill="#09070b" />
            {frames.map((i) => {
              const scale = Math.pow(0.84, i);
              const w = 720 * scale;
              const h = 490 * scale;
              const rot = i * 4.5;
              const stroke = i % 3 === 0 ? '#8a5cf6' : i % 2 === 0 ? '#e69138' : '#19c4b0';
              return (
                <rect
                  key={i}
                  x={400 - w / 2}
                  y={280 - h / 2}
                  width={w}
                  height={h}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={Math.max(0.7, 2.2 - i * 0.08)}
                  strokeOpacity={Math.max(0.16, 0.9 - i * 0.04)}
                  transform={`rotate(${rot} 400 280)`}
                />
              );
            })}
            <circle cx="400" cy="280" r="8" fill="#f5f2ed" />
          </svg>
        );
      }
    }
  }, [styleId, title]);

  return (
    <div className="h-full w-full overflow-hidden bg-[#0c0a08]">
      <div className="chapter-media-img h-full w-full">{art}</div>
    </div>
  );
});

GenerativeArtPlate.displayName = 'GenerativeArtPlate';
