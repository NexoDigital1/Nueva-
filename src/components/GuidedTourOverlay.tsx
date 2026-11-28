import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export interface GuidedTourStep {
  id: string;
  targetSectionId: string;
  stepNumber: string;
  badge: string;
  title: string;
  description: string;
  mexicaliBenefit: string;
  ctaLabel: string;
}

const TOUR_STEPS: GuidedTourStep[] = [
  {
    id: 'step-hero',
    targetSectionId: 'inicio',
    stepNumber: '01 / 03',
    badge: 'PASO 1 · PORTADA Y MINI APP EN VIVO',
    title: 'Tu negocio en Mexicali dentro del teléfono de tus clientes',
    description:
      'Aquí puedes explorar nuestra propuesta principal y probar el simulador interactivo de teléfono con vistas reales de taller automotriz, florería, repostería y clínica dental bilingüe.',
    mexicaliBenefit:
      'Tus clientes abren tu catálogo y contacto directo por WhatsApp en 2 segundos mediante enlace, código QR o tarjeta NFC.',
    ctaLabel: 'Explorar portada ahora',
  },
  {
    id: 'step-demos',
    targetSectionId: 'demostraciones',
    stepNumber: '02 / 03',
    badge: 'PASO 2 · NEXO DIGITAL EXPERIENCE LAB',
    title: 'Demostraciones interactivas por giro comercial',
    description:
      'En esta sección puedes abrir las Mini Apps completas de 4 giros comerciales en Mexicali, filtrar productos, revisar precios en MXN/USD y simular un pedido o cita real hacia WhatsApp.',
    mexicaliBenefit:
      'Comprueba exactamente cómo se verá y funcionará el catálogo digital de tu propio negocio antes de implementarlo.',
    ctaLabel: 'Probar demostraciones ahora',
  },
  {
    id: 'step-nexo-ai',
    targetSectionId: 'nexo-ai',
    stepNumber: '03 / 03',
    badge: 'PASO 3 · ASESOR INTELIGENTE NEXO AI',
    title: 'Orientación y diagnóstico comercial con NEXO AI',
    description:
      'Conversa con nuestro asistente virtual o utiliza la herramienta «Analizar mi negocio» para descubrir qué combinación de servicios (A–L) y estrategia QR + NFC le conviene más a tu giro.',
    mexicaliBenefit:
      'Transfiere en 1 clic tu diagnóstico comercial directamente al formulario para recibir tu propuesta personalizada.',
    ctaLabel: 'Usar NEXO AI ahora',
  },
];

interface GuidedTourOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToSection: (sectionId: string) => void;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export const GuidedTourOverlay: React.FC<GuidedTourOverlayProps> = ({
  isOpen,
  onClose,
  onNavigateToSection,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [spotlightRect, setSpotlightRect] = useState<SpotlightRect | null>(
    null
  );

  const currentStep = TOUR_STEPS[currentStepIndex] || TOUR_STEPS[0];

  // Resetear al paso 1 cada vez que se abre el tour
  useEffect(() => {
    if (isOpen) {
      setCurrentStepIndex(0);
    }
  }, [isOpen]);

  // Desplazar suavemente hacia la sección objetivo con compensación del header fijo
  useEffect(() => {
    if (!isOpen) return;

    const targetEl = document.getElementById(currentStep.targetSectionId);
    if (targetEl) {
      const headerOffset = 72;
      const topPos =
        targetEl.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({
        top: Math.max(0, topPos),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }

    const updateRect = () => {
      const el = document.getElementById(currentStep.targetSectionId);
      if (!el) {
        setSpotlightRect(null);
        return;
      }
      const rect = el.getBoundingClientRect();
      const padding = 8;
      const top = Math.max(72, rect.top + padding);
      const left = Math.max(8, rect.left + padding);
      const width = Math.min(
        window.innerWidth - left - 8,
        Math.max(260, rect.width - padding * 2)
      );
      const height = Math.min(
        window.innerHeight - top - 24,
        Math.max(180, Math.min(rect.height, window.innerHeight * 0.62))
      );

      setSpotlightRect({ top, left, width, height });
    };

    const timer = window.setTimeout(updateRect, 380);
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, { passive: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect);
    };
  }, [isOpen, currentStep.targetSectionId, prefersReducedMotion]);

  // Cerrar con tecla Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        if (currentStepIndex < TOUR_STEPS.length - 1) {
          setCurrentStepIndex((prev) => prev + 1);
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowLeft' && currentStepIndex > 0) {
        setCurrentStepIndex((prev) => prev - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentStepIndex, onClose]);

  const handleNext = () => {
    if (currentStepIndex < TOUR_STEPS.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleInteractWithCurrentSection = () => {
    const targetId = currentStep.targetSectionId;
    onClose();
    onNavigateToSection(targetId);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
          role="dialog"
          aria-modal="false"
          aria-label="Tour guiado de bienvenida a NEXO DIGITAL MEXICALI"
        >
          {/* Fondo translúcido que permite hacer scroll libremente por la página */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-slate-950/35 pointer-events-none"
          />

          {/* Marco de resaltado dinámico (Spotlight) sobre la sección activa */}
          {spotlightRect && (
            <div
              style={{
                top: spotlightRect.top,
                left: spotlightRect.left,
                width: spotlightRect.width,
                height: spotlightRect.height,
              }}
              className="fixed rounded-3xl border-2 border-cyan-400 shadow-[0_0_40px_rgba(34,211,238,0.35)] pointer-events-none z-50 transition-all duration-200 ease-out"
            >
              {/* Pulso indicador en la esquina superior del elemento resaltado */}
              <div className="absolute -top-3 left-5 px-3 py-0.5 rounded-full bg-cyan-400 text-[#0A0F1D] text-[10px] font-mono font-bold tracking-wider shadow-md flex items-center gap-1.5">
                <Sparkles className="h-3 w-3" />
                <span>SECCIÓN DESTACADA: {currentStep.stepNumber}</span>
              </div>
            </div>
          )}

          {/* Tarjeta flotante interactiva del Tour Guiado */}
          <div className="fixed bottom-4 sm:bottom-6 inset-x-0 px-3 sm:px-6 flex justify-center z-50 pointer-events-none">
            <motion.div
              key={currentStep.id}
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: 24, scale: 0.97 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 16, scale: 0.97 }
              }
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-xl rounded-3xl bg-[#0A0F1D] text-white border border-cyan-500/50 shadow-2xl p-5 sm:p-6 pointer-events-auto space-y-4"
            >
              {/* Cabecera del Tour */}
              <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shrink-0">
                    <Compass className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-mono font-bold text-cyan-400">
                      {currentStep.badge}
                    </div>
                    <div className="text-xs text-slate-400">
                      Recorrido rápido de bienvenida · Paso {currentStep.stepNumber}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                  title="Cerrar tour guiado"
                >
                  <span>Omitir</span>
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Contenido del paso */}
              <div className="space-y-2.5">
                <h3 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
                  {currentStep.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {currentStep.description}
                </p>

                <div className="rounded-2xl bg-slate-900/95 border border-slate-800 p-3.5 flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-200 leading-relaxed">
                    <strong className="text-cyan-300">Valor para tu negocio:</strong>{' '}
                    {currentStep.mexicaliBenefit}
                  </p>
                </div>
              </div>

              {/* Indicadores de pasos y botones de control */}
              <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                {/* Puntos de progreso clicables */}
                <div className="flex items-center gap-2">
                  {TOUR_STEPS.map((step, idx) => {
                    const isActive = idx === currentStepIndex;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => setCurrentStepIndex(idx)}
                        aria-label={`Ir al paso ${idx + 1}: ${step.title}`}
                        className={`h-2.5 rounded-full transition-all cursor-pointer ${
                          isActive
                            ? 'w-8 bg-cyan-400'
                            : 'w-2.5 bg-slate-700 hover:bg-slate-500'
                        }`}
                      />
                    );
                  })}
                </div>

                {/* Botones de acción */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleInteractWithCurrentSection}
                    className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    <span>{currentStep.ctaLabel}</span>
                  </button>

                  {currentStepIndex > 0 && (
                    <button
                      type="button"
                      onClick={handlePrev}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Anterior</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    <span>
                      {currentStepIndex === TOUR_STEPS.length - 1
                        ? 'Finalizar Tour'
                        : 'Siguiente'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
