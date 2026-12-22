import React, { useEffect, useMemo, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface ChristmasSeasonEffectProps {
  enabled: boolean;
  themeMode: 'light' | 'amoled';
}

interface SnowflakeParticle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftAmplitude: number;
  driftSpeed: number;
  phase: number;
  opacity: number;
  rotation: number;
  rotationSpeed: number;
  isCrystal: boolean;
}

const GARLAND_BULB_PALETTE = [
  { color: '#EF4444', glow: 'rgba(239, 68, 68, 0.85)' },
  { color: '#FBBF24', glow: 'rgba(251, 191, 36, 0.88)' },
  { color: '#10B981', glow: 'rgba(16, 185, 129, 0.85)' },
  { color: '#38BDF8', glow: 'rgba(56, 189, 248, 0.9)' },
] as const;

function drawCrystalFlake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rotation: number,
  strokeColor: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = Math.max(0.85, r * 0.22);
  ctx.lineCap = 'round';

  for (let i = 0; i < 6; i += 1) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    // Pequeñas ramas laterales de cristal
    ctx.moveTo(0, -r * 0.58);
    ctx.lineTo(r * 0.28, -r * 0.82);
    ctx.moveTo(0, -r * 0.58);
    ctx.lineTo(-r * 0.28, -r * 0.82);
    ctx.stroke();
  }
  ctx.restore();
}

export const ChristmasSeasonEffect: React.FC<ChristmasSeasonEffectProps> = React.memo(
  ({ enabled, themeMode }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const prefersReducedMotion = useReducedMotion();

    // 20 luces navideñas distribuidas uniformemente en la guirnalda superior
    const garlandBulbs = useMemo(() => {
      const count = 20;
      return Array.from({ length: count }, (_, idx) => {
        const t = (idx + 0.5) / count;
        const xPct = t * 100;
        // Curva suave de guirnalda en 4 arcos
        const wave = Math.sin(t * Math.PI * 4);
        const yPx = 4 + Math.abs(wave) * 7.5;
        const tone = GARLAND_BULB_PALETTE[idx % GARLAND_BULB_PALETTE.length];
        const delaySec = (idx % 4) * 0.55;
        return { id: idx, xPct, yPx, tone, delaySec };
      });
    }, []);

    useEffect(() => {
      if (!enabled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let width = window.innerWidth;
      let height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();

      const particleCount = width < 640 ? 32 : 62;
      const flakes: SnowflakeParticle[] = Array.from({ length: particleCount }, (_, i) => {
        const isCrystal = i % 5 === 0;
        const radius = isCrystal
          ? 3.8 + Math.random() * 3.4
          : 1.6 + Math.random() * 2.8;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius,
          speedY: 0.42 + Math.random() * 0.95,
          driftAmplitude: 0.25 + Math.random() * 0.55,
          driftSpeed: 0.006 + Math.random() * 0.012,
          phase: Math.random() * Math.PI * 2,
          opacity: isCrystal ? 0.55 + Math.random() * 0.3 : 0.45 + Math.random() * 0.4,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.015,
          isCrystal,
        };
      });

      const renderFrame = (advance: boolean) => {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < flakes.length; i += 1) {
          const f = flakes[i];
          if (advance) {
            f.phase += f.driftSpeed;
            f.y += f.speedY;
            f.x += Math.sin(f.phase) * f.driftAmplitude;
            f.rotation += f.rotationSpeed;

            if (f.y > height + 16) {
              f.y = -14;
              f.x = Math.random() * width;
            }
            if (f.x > width + 16) f.x = -14;
            if (f.x < -16) f.x = width + 14;
          }

          if (f.isCrystal) {
            const crystalColor =
              themeMode === 'amoled'
                ? `rgba(224, 242, 254, ${f.opacity.toFixed(2)})`
                : `rgba(14, 165, 233, ${(f.opacity * 0.65).toFixed(2)})`;
            drawCrystalFlake(ctx, f.x, f.y, f.radius, f.rotation, crystalColor);
          } else {
            // Borde escarchado azul cielo suave para que la nieve brille tanto en lienzo blanco como en tarjetas oscuras
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.radius + 0.65, 0, Math.PI * 2);
            ctx.fillStyle =
              themeMode === 'amoled'
                ? `rgba(125, 211, 252, ${(f.opacity * 0.38).toFixed(2)})`
                : `rgba(56, 189, 248, ${(f.opacity * 0.36).toFixed(2)})`;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.95, f.opacity + 0.15).toFixed(2)})`;
            ctx.fill();
          }
        }
      };

      if (prefersReducedMotion) {
        renderFrame(false);
        window.addEventListener('resize', resize);
        return () => {
          window.removeEventListener('resize', resize);
        };
      }

      let rafId = 0;
      let paused = document.hidden;

      const loop = () => {
        if (!paused) {
          renderFrame(true);
        }
        rafId = window.requestAnimationFrame(loop);
      };

      const handleVisibility = () => {
        paused = document.hidden;
      };

      window.addEventListener('resize', resize);
      document.addEventListener('visibilitychange', handleVisibility);
      rafId = window.requestAnimationFrame(loop);

      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', handleVisibility);
      };
    }, [enabled, prefersReducedMotion, themeMode]);

    if (!enabled) return null;

    return (
      <>
        {/* Guirnalda navideña minimalista bajo la barra superior (no bloquea clics ni lectura) */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-16 left-0 right-0 z-30 h-6 overflow-hidden select-none"
        >
          {/* Cable fino en arcos suaves */}
          <svg
            viewBox="0 0 1200 24"
            preserveAspectRatio="none"
            className="w-full h-full opacity-55"
            fill="none"
          >
            <path
              d="M0 3 Q150 18 300 3 T600 3 T900 3 T1200 3"
              stroke={themeMode === 'amoled' ? '#334155' : '#64748B'}
              strokeWidth="1.4"
            />
          </svg>

          {/* Luces navideñas con destello cálido escalonado */}
          {garlandBulbs.map((bulb) => (
            <span
              key={bulb.id}
              style={{
                left: `${bulb.xPct}%`,
                top: `${bulb.yPx}px`,
                backgroundColor: bulb.tone.color,
                boxShadow: `0 0 8px 2px ${bulb.tone.glow}`,
                animationDelay: `${bulb.delaySec}s`,
              }}
              className={`absolute -translate-x-1/2 h-2 w-2 rounded-full ${
                prefersReducedMotion ? 'opacity-90' : 'nexo-holiday-bulb'
              }`}
            />
          ))}
        </div>

        {/* Lienzo de nieve escarchada 60fps compatible con modo claro y AMOLED */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 select-none"
        />
      </>
    );
  }
);

ChristmasSeasonEffect.displayName = 'ChristmasSeasonEffect';
