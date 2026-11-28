import React, { useRef, useState } from 'react';
import { CheckCircle2, Cpu } from 'lucide-react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';

interface ServicesReadingProgressBarProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  visibleServicesCount: number;
  totalServicesCount: number;
  activeCategoryLabel: string;
}

export const ServicesReadingProgressBar: React.FC<
  ServicesReadingProgressBarProps
> = ({
  sectionRef,
  visibleServicesCount,
  totalServicesCount,
  activeCategoryLabel,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [progressPercent, setProgressPercent] = useState<number>(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 80%', 'end 20%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 30,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const clamped = Math.max(0, Math.min(1, latest));
    setProgressPercent(Math.round(clamped * 100));
  });

  const currentReadingStage =
    progressPercent < 35
      ? 'Explorando soluciones principales'
      : progressPercent < 75
        ? 'Revisando entregables y alcances técnicos'
        : progressPercent < 98
          ? 'Placas inteligentes NEXO CONNECT (QR + NFC)'
          : 'Lectura de soluciones completada';

  return (
    <>
      {/* Línea sutil de progreso iOS 27 en Cian Eléctrico y Titanio Cromo */}
      <div
        className="pointer-events-none absolute top-0 inset-x-0 z-20 h-1 bg-slate-300/50 overflow-hidden"
        aria-hidden="true"
      >
        <motion.div
          style={{
            scaleX: prefersReducedMotion ? scrollYProgress : smoothProgress,
          }}
          className="h-full w-full origin-left bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#E2E8F0]"
        />
      </div>

      {/* Barra pegajosa estilo cápsula iOS 27 Liquid Glass */}
      <div
        className="sticky top-16 z-30 -mx-4 sm:mx-0 mb-2 transition-all duration-150"
        role="region"
        aria-label="Progreso de lectura de la sección de descripción de servicios"
      >
        <div className="rounded-none sm:rounded-2xl nexo-obsidian-card overflow-hidden">
          <div className="relative h-1 w-full bg-slate-800/80 overflow-hidden">
            <motion.div
              style={{
                scaleX: prefersReducedMotion ? scrollYProgress : smoothProgress,
              }}
              className="h-full w-full origin-left bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#E2E8F0]"
            />
          </div>

          <div className="px-4 py-2 sm:px-5 sm:py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#BAE6FD] shrink-0">
                {progressPercent >= 98 ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#38BDF8]" />
                ) : (
                  <Cpu className="h-3.5 w-3.5 text-[#38BDF8]" />
                )}
                <span>ECOSISTEMA NEXO</span>
              </span>
              <span className="text-slate-600 hidden sm:inline">·</span>
              <span className="text-slate-200 font-medium truncate">
                {currentReadingStage}
              </span>
            </div>

            <div className="flex items-center gap-3 shrink-0 ml-auto">
              <span className="hidden md:inline-flex items-center gap-1.5 text-slate-400 font-mono">
                <span>Categoría:</span>
                <strong className="text-white font-semibold">
                  {activeCategoryLabel}
                </strong>
                <span>
                  ({visibleServicesCount}/{totalServicesCount})
                </span>
              </span>

              <div
                className="inline-flex items-center gap-2 bg-slate-900/90 px-2.5 py-0.5 rounded-lg border border-sky-500/30"
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Porcentaje de lectura de la descripción de servicios"
              >
                <div className="w-14 h-1.5 rounded-full bg-slate-800 overflow-hidden hidden sm:block">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0284C7] to-[#38BDF8] transition-all duration-150"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className="font-mono font-bold text-[#BAE6FD] tabular-nums">
                  {progressPercent}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

interface ServiceCardReadingBarProps {
  serviceCode: string;
}

export const ServiceCardReadingBar: React.FC<ServiceCardReadingBarProps> = ({
  serviceCode,
}) => {
  const barRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: barRef,
    offset: ['start 92%', 'start 22%'],
  });

  const smoothCardProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <div
      ref={barRef}
      className="relative h-[3px] w-full bg-slate-800/80 overflow-hidden"
      title={`Progreso de lectura · ${serviceCode}`}
      aria-hidden="true"
    >
      <motion.div
        style={{
          scaleX: prefersReducedMotion ? scrollYProgress : smoothCardProgress,
        }}
        className="h-full w-full origin-left bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#E2E8F0] opacity-90 group-hover:opacity-100 transition-opacity"
      />
    </div>
  );
};
