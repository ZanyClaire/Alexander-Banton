import { useEffect, useRef } from 'react';
import {
  CINEMA_LIGHT_BEAMS,
  CinemaMote,
  computeBeamOpacity,
  createCinemaMotes,
  stepCinemaMote,
} from '../utils/cinemaAtmosphere';

interface CinematicAtmosphereCanvasProps {
  paused?: boolean;
}

export function CinematicAtmosphereCanvas({ paused = false }: CinematicAtmosphereCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isCoarsePointer =
      typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    let motes: CinemaMote[] = createCinemaMotes(isCoarsePointer ? 20 : 38);
    let pointerNormX = 0;
    let pointerNormY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      pointerNormX = (e.clientX / Math.max(1, width) - 0.5) * 2;
      pointerNormY = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };

    if (!isCoarsePointer) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }
    window.addEventListener('resize', resize, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const drawFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);

      // 1. Slow volumetric studio light shafts (anamorphic film look)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      for (const beam of CINEMA_LIGHT_BEAMS) {
        const sway = Math.sin(timeSec * beam.speed + beam.phase) * 0.055;
        const centerX = width * (beam.originX + sway + smoothPointerX * 0.018);
        const beamW = width * beam.spread;
        const opacity = computeBeamOpacity(beam, timeSec);

        ctx.save();
        ctx.translate(centerX, -height * 0.15);
        ctx.rotate(beam.angle + sway * 0.45);

        const grad = ctx.createLinearGradient(-beamW * 0.5, 0, beamW * 0.5, 0);
        const colorRgb = beam.hue === 'ice' ? '147, 197, 253' : '59, 130, 246';
        grad.addColorStop(0, `rgba(${colorRgb}, 0)`);
        grad.addColorStop(0.35, `rgba(${colorRgb}, ${opacity * 0.5})`);
        grad.addColorStop(0.5, `rgba(${colorRgb}, ${opacity})`);
        grad.addColorStop(0.65, `rgba(${colorRgb}, ${opacity * 0.5})`);
        grad.addColorStop(1, `rgba(${colorRgb}, 0)`);

        ctx.fillStyle = grad;
        ctx.fillRect(-beamW * 0.5, 0, beamW, height * 1.45);
        ctx.restore();
      }

      // 2. Subtle horizontal anamorphic lens shimmer along upper cinema horizon
      const flareAlpha = 0.05 + 0.03 * Math.sin(timeSec * 0.55);
      const flareY = height * (0.28 + smoothPointerY * 0.015);
      const flareGrad = ctx.createRadialGradient(
        width * (0.5 + smoothPointerX * 0.04),
        flareY,
        0,
        width * 0.5,
        flareY,
        width * 0.58
      );
      flareGrad.addColorStop(0, `rgba(147, 197, 253, ${flareAlpha})`);
      flareGrad.addColorStop(0.38, `rgba(59, 130, 246, ${flareAlpha * 0.45})`);
      flareGrad.addColorStop(1, 'rgba(5, 8, 17, 0)');
      ctx.fillStyle = flareGrad;
      ctx.fillRect(0, flareY - height * 0.14, width, height * 0.28);

      // 3. Depth-sorted bokeh orbs & fine floating studio dust motes
      for (const mote of motes) {
        const px = mote.x * width + smoothPointerX * 18 * mote.depth;
        const py = mote.y * height + smoothPointerY * 10 * mote.depth;
        const pulse = 0.65 + 0.35 * Math.sin(timeSec * 1.15 + mote.phase);
        const alpha = mote.alpha * pulse;

        if (mote.isBokeh) {
          const orb = ctx.createRadialGradient(px, py, 0, px, py, mote.radius);
          orb.addColorStop(0, `rgba(147, 197, 253, ${alpha})`);
          orb.addColorStop(0.55, `rgba(59, 130, 246, ${alpha * 0.42})`);
          orb.addColorStop(1, 'rgba(37, 99, 235, 0)');
          ctx.fillStyle = orb;
          ctx.beginPath();
          ctx.arc(px, py, mote.radius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const dust = ctx.createRadialGradient(px, py, 0, px, py, mote.radius * 2.4);
          dust.addColorStop(0, `rgba(219, 234, 254, ${alpha})`);
          dust.addColorStop(0.45, `rgba(96, 165, 250, ${alpha * 0.45})`);
          dust.addColorStop(1, 'rgba(59, 130, 246, 0)');
          ctx.fillStyle = dust;
          ctx.beginPath();
          ctx.arc(px, py, mote.radius * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    };

    // Draw initial cinematic frame immediately
    drawFrame(0);

    if (prefersReducedMotion) {
      return () => {
        window.removeEventListener('resize', resize);
        if (!isCoarsePointer) {
          window.removeEventListener('pointermove', handlePointerMove);
        }
      };
    }

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);

      if (pausedRef.current || document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.06);
      lastTime = now;
      elapsed += dt;

      // Smooth pointer lerp for organic camera parallax
      smoothPointerX += (pointerNormX - smoothPointerX) * Math.min(1, dt * 3.5);
      smoothPointerY += (pointerNormY - smoothPointerY) * Math.min(1, dt * 3.5);

      motes = motes.map((m) => stepCinemaMote(m, dt, elapsed));
      drawFrame(elapsed);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (!isCoarsePointer) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="cinematic-atmosphere-canvas"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
