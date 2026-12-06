import React, { useEffect, useImperativeHandle, useRef } from 'react';
import type { ChapterStyleId } from '../data/chapters';
import { getPaletteById } from '../lab/config';
import {
  createSimulationState,
  renderLabFrame,
  type LabSimulationState,
  type PointerState,
} from '../lab/renderers';
import {
  VIDEO_DURATION_SEC,
  evaluateDemoChoreography,
  getCardBehaviorGuide,
} from '../lab/modules/cardBehaviorGuides';

export type BehaviorCanvasMode = 'demo' | 'interactive';

export interface InteractiveBehaviorCanvasHandle {
  seekTo: (timeSec: number) => void;
  resetSimulation: () => void;
  getCanvas: () => HTMLCanvasElement | null;
}

interface InteractiveBehaviorCanvasProps {
  styleId: ChapterStyleId;
  mode: BehaviorCanvasMode;
  playing?: boolean;
  playbackRate?: number;
  width?: number;
  height?: number;
  showCursorIndicator?: boolean;
  className?: string;
  onTimeUpdate?: (timeSec: number, chapterIndex: 0 | 1 | 2) => void;
  onUserInteract?: () => void;
}

export const InteractiveBehaviorCanvas = React.forwardRef<
  InteractiveBehaviorCanvasHandle,
  InteractiveBehaviorCanvasProps
>(
  (
    {
      styleId,
      mode,
      playing = true,
      playbackRate = 1,
      width = 360,
      height = 225,
      showCursorIndicator = true,
      className = '',
      onTimeUpdate,
      onUserInteract,
    },
    ref,
  ) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const cursorDotRef = useRef<HTMLDivElement | null>(null);
    const cursorRippleRef = useRef<HTMLDivElement | null>(null);
    const simStateRef = useRef<LabSimulationState | null>(null);
    const demoTimeRef = useRef(0);
    const interactiveTimeRef = useRef(0);
    const userPointerRef = useRef<PointerState>({
      x: width * 0.5,
      y: height * 0.5,
      active: false,
      pulse: 0,
    });
    const lastReportRef = useRef(0);
    const onTimeUpdateRef = useRef(onTimeUpdate);
    onTimeUpdateRef.current = onTimeUpdate;

    const syncCursorOverlay = (pointer: PointerState, visible: boolean) => {
      const dot = cursorDotRef.current;
      const ripple = cursorRippleRef.current;
      if (!dot) return;
      if (!visible || !pointer.active) {
        dot.style.opacity = '0';
        return;
      }
      const leftPct = (pointer.x / Math.max(1, width)) * 100;
      const topPct = (pointer.y / Math.max(1, height)) * 100;
      dot.style.opacity = '1';
      dot.style.left = `${leftPct.toFixed(2)}%`;
      dot.style.top = `${topPct.toFixed(2)}%`;

      if (ripple) {
        if (pointer.pulse > 0.08) {
          const scale = 1 + (1 - pointer.pulse) * 2.1;
          ripple.style.opacity = (pointer.pulse * 0.8).toFixed(2);
          ripple.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(2)})`;
        } else {
          ripple.style.opacity = '0';
        }
      }
    };

    // Reset simulation cleanly whenever styleId or dimensions change
    useEffect(() => {
      simStateRef.current = createSimulationState(styleId, width, height);
      demoTimeRef.current = 0;
      interactiveTimeRef.current = 0;
      userPointerRef.current = {
        x: width * 0.5,
        y: height * 0.5,
        active: false,
        pulse: 0,
      };
    }, [styleId, width, height]);

    useImperativeHandle(
      ref,
      () => ({
        seekTo: (timeSec: number) => {
          const safe = Number.isFinite(timeSec)
            ? Math.max(0, Math.min(VIDEO_DURATION_SEC, timeSec))
            : 0;
          demoTimeRef.current = safe;
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext('2d');
          if (!ctx) return;
          const guide = getCardBehaviorGuide(styleId);
          const palette = getPaletteById(guide.paletteId);
          const fresh = createSimulationState(styleId, width, height);
          simStateRef.current = fresh;
          const demo = evaluateDemoChoreography(styleId, safe, width, height);
          for (let i = 0; i < 6; i += 1) {
            renderLabFrame(fresh, {
              ctx,
              width,
              height,
              time: Math.max(0, safe - (5 - i) * 0.03),
              dt: 0.03,
              intensity: demo.intensity,
              speed: demo.speed,
              density: demo.density,
              palette,
              pointer: demo.pointer,
            });
          }
          syncCursorOverlay(demo.pointer, showCursorIndicator && mode === 'demo');
          onTimeUpdateRef.current?.(demo.clampedTime, demo.chapterIndex);
        },
        resetSimulation: () => {
          simStateRef.current = createSimulationState(styleId, width, height);
          demoTimeRef.current = 0;
          interactiveTimeRef.current = 0;
          onTimeUpdateRef.current?.(0, 0);
        },
        getCanvas: () => canvasRef.current,
      }),
      [styleId, width, height, mode, showCursorIndicator],
    );

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!simStateRef.current || simStateRef.current.style !== styleId) {
        simStateRef.current = createSimulationState(styleId, width, height);
      }

      const guide = getCardBehaviorGuide(styleId);
      const palette = getPaletteById(guide.paletteId);
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Always render an immediate vivid frame on mount so there is zero blank flash
      const initialDemo = evaluateDemoChoreography(styleId, demoTimeRef.current || 1.2, width, height);
      for (let warm = 0; warm < 4; warm += 1) {
        renderLabFrame(simStateRef.current, {
          ctx,
          width,
          height,
          time: (demoTimeRef.current || 1.2) + warm * 0.025,
          dt: 0.025,
          intensity: mode === 'demo' ? initialDemo.intensity : 1.1,
          speed: mode === 'demo' ? initialDemo.speed : 1.05,
          density: mode === 'demo' ? initialDemo.density : 1.1,
          palette,
          pointer: mode === 'demo' ? initialDemo.pointer : userPointerRef.current,
        });
      }
      syncCursorOverlay(initialDemo.pointer, mode === 'demo' && showCursorIndicator);

      if (!playing || (prefersReducedMotion && mode === 'demo')) {
        return;
      }

      let rafId = 0;
      let lastTs = performance.now();

      const tick = (now: number) => {
        const rawDt = (now - lastTs) / 1000;
        lastTs = now;
        const dt = Math.min(0.05, Math.max(0.008, rawDt));
        const state = simStateRef.current;
        if (!state) return;

        if (mode === 'demo') {
          demoTimeRef.current = (demoTimeRef.current + dt * playbackRate) % VIDEO_DURATION_SEC;
          const demo = evaluateDemoChoreography(styleId, demoTimeRef.current, width, height);
          renderLabFrame(state, {
            ctx,
            width,
            height,
            time: demoTimeRef.current + 1.2,
            dt: dt * playbackRate,
            intensity: demo.intensity,
            speed: demo.speed,
            density: demo.density,
            palette,
            pointer: demo.pointer,
          });
          syncCursorOverlay(demo.pointer, showCursorIndicator);

          if (now - lastReportRef.current >= 95) {
            lastReportRef.current = now;
            onTimeUpdateRef.current?.(demo.clampedTime, demo.chapterIndex);
          }
        } else {
          syncCursorOverlay(userPointerRef.current, false);
          interactiveTimeRef.current += dt;
          const ptr = userPointerRef.current;
          renderLabFrame(state, {
            ctx,
            width,
            height,
            time: interactiveTimeRef.current + 1.2,
            dt,
            intensity: 1.18,
            speed: 1.1,
            density: 1.12,
            palette,
            pointer: ptr,
          });
          if (ptr.pulse > 0) {
            ptr.pulse = Math.max(0, ptr.pulse - dt * 2.4);
          }
        }

        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
      return () => {
        window.cancelAnimationFrame(rafId);
      };
    }, [styleId, mode, playing, playbackRate, width, height, showCursorIndicator]);

    const updatePointerFromEvent = (
      e: React.PointerEvent<HTMLCanvasElement>,
      activate: boolean,
      triggerPulse: boolean,
    ) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = ((e.clientX - rect.left) / rect.width) * width;
      const y = ((e.clientY - rect.top) / rect.height) * height;
      userPointerRef.current = {
        x: Math.max(0, Math.min(width, x)),
        y: Math.max(0, Math.min(height, y)),
        active: activate,
        pulse: triggerPulse ? 1 : userPointerRef.current.pulse,
      };
    };

    return (
      <div className={`relative h-full w-full overflow-hidden ${className}`}>
        <canvas
          ref={canvasRef}
          data-testid={`behavior-canvas-${styleId}`}
          data-mode={mode}
          onPointerMove={(e) => {
            if (mode === 'interactive') {
              updatePointerFromEvent(e, true, e.buttons > 0);
            }
          }}
          onPointerDown={(e) => {
            updatePointerFromEvent(e, true, true);
            onUserInteract?.();
          }}
          onPointerUp={(e) => {
            if (mode === 'interactive') {
              updatePointerFromEvent(e, true, false);
            }
          }}
          onPointerLeave={() => {
            userPointerRef.current.active = false;
          }}
          className={`block h-full w-full touch-none select-none ${
            mode === 'interactive' ? 'cursor-crosshair' : 'cursor-pointer'
          }`}
        />

        {/* Crisp DOM Gesture Cursor Overlay — zero ghosting on trail-accumulating sims */}
        <div
          ref={cursorDotRef}
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-150"
          style={{ left: '50%', top: '50%' }}
        >
          <div
            ref={cursorRippleRef}
            className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/80 opacity-0"
          />
          <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-white/90 bg-[#0b1220]/30 shadow-sm">
            <div className="h-2 w-2 rounded-full bg-[#f38020]" />
          </div>
        </div>
      </div>
    );
  },
);

InteractiveBehaviorCanvas.displayName = 'InteractiveBehaviorCanvas';
