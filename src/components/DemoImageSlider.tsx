import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Pause,
  Play,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { DemoBusinessConfig, DemoGalleryWorkItem } from '../types/nexo.ts';
import { OptimizedImage } from './OptimizedImage.tsx';

interface DemoImageSliderProps {
  demo: DemoBusinessConfig;
  variant?: 'modal' | 'card';
  autoPlayMs?: number;
  onSelectSlideAction?: () => void;
}

export const DemoImageSlider: React.FC<DemoImageSliderProps> = ({
  demo,
  variant = 'modal',
  autoPlayMs = 5500,
  onSelectSlideAction,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const sliderContainerRef = useRef<HTMLDivElement | null>(null);
  const [isInViewport, setIsInViewport] = useState<boolean>(
    variant === 'modal' ||
      (typeof window !== 'undefined' && !('IntersectionObserver' in window))
  );

  // Construimos las diapositivas combinando la galería enriquecida de Mexicali o generando desde el catálogo
  const slides: DemoGalleryWorkItem[] =
    demo.gallery && demo.gallery.length > 0
      ? demo.gallery
      : [
          {
            id: `${demo.id}-hero`,
            imageUrl: demo.heroImage,
            title: demo.name,
            colonia: demo.neighborhood || 'Mexicali, B.C.',
            timeAgo: 'Vista principal',
            description: demo.tagline,
            highlightSpec: demo.categoryLabel,
          },
          ...demo.catalog.slice(0, 2).map((item) => ({
            id: item.id,
            imageUrl: item.imageUrl || demo.heroImage,
            title: item.name,
            colonia: demo.neighborhood || 'Mexicali, B.C.',
            timeAgo: item.availability,
            description: item.description,
            highlightSpec: item.durationOrSpec || item.examplePrice,
          })),
        ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPaused, setIsPaused] = useState(false);

  // IntersectionObserver para diferir la carga de imágenes del slider hasta entrar en el viewport
  useEffect(() => {
    if (variant === 'modal' || isInViewport) return;
    const node = sliderContainerRef.current;
    if (!node || typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setIsInViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsInViewport(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        rootMargin: '220px 0px',
        threshold: 0.05,
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [variant, isInViewport]);

  // Reiniciar índice al cambiar de comercio demostrativo
  useEffect(() => {
    setCurrentIndex(0);
  }, [demo.id]);

  // Auto-avance suave cuando está visible en el viewport, no está en pausa ni con movimiento reducido
  useEffect(() => {
    if (!isInViewport || isPaused || prefersReducedMotion || slides.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setDirection(1);
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [isInViewport, isPaused, prefersReducedMotion, slides.length, autoPlayMs]);

  const safeIndex = currentIndex % slides.length;
  const activeSlide = slides[safeIndex] || slides[0];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  const handleDotClick = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setDirection(idx > safeIndex ? 1 : -1);
    setCurrentIndex(idx);
  };

  if (variant === 'card') {
    return (
      <div
        ref={sliderContainerRef}
        className="relative h-64 w-full bg-slate-950 overflow-hidden select-none group"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <AnimatePresence initial={false} custom={direction} mode="sync">
          <motion.div
            key={`${demo.id}-card-slide-${activeSlide.id}-${safeIndex}`}
            custom={direction}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: direction * 28, scale: 1.03 }
            }
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: direction * -28, scale: 0.98 }
            }
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            {isInViewport ? (
              <OptimizedImage
                src={activeSlide.imageUrl || demo.heroImage}
                alt={`${demo.name} — ${activeSlide.title}`}
                width={800}
                height={520}
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="h-full w-full bg-gradient-to-br from-[#0A0F1D] via-[#0F172A] to-[#0284C7]/25 animate-pulse"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1D] via-[#0A0F1D]/60 to-black/25" />
          </motion.div>
        </AnimatePresence>

        {/* Controles superiores: estado en vivo en Mexicali + contador de diapositiva */}
        <div className="relative z-10 p-4 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/70 backdrop-blur-xs text-[11px] font-mono font-semibold text-emerald-300 border border-white/15">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="truncate max-w-[200px]">
              {demo.liveStatusText || 'Abierto en Mexicali'}
            </span>
          </span>

          <div className="flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-xs text-[10px] font-mono text-cyan-300 border border-white/10">
              0{safeIndex + 1} / 0{slides.length}
            </span>
          </div>
        </div>

        {/* Botones laterales de navegación del slider en tarjeta */}
        {slides.length > 1 && (
          <div className="relative z-10 px-3 flex items-center justify-between pointer-events-none">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Imagen anterior del comercio"
              className="pointer-events-auto h-8 w-8 rounded-lg bg-black/65 hover:bg-black/85 text-white border border-white/15 flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Siguiente imagen del comercio"
              className="pointer-events-auto h-8 w-8 rounded-lg bg-black/65 hover:bg-black/85 text-white border border-white/15 flex items-center justify-center transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Información contextual inferior con descripción de cada foto en Mexicali */}
        <div className="absolute inset-x-0 bottom-0 z-10 p-4 pt-6 flex flex-col justify-end space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-cyan-300 truncate">
              {activeSlide.colonia || demo.neighborhood}
            </span>
            {activeSlide.highlightSpec && (
              <span className="text-[10px] font-mono text-[#BAE6FD] bg-black/65 px-2 py-0.5 rounded-md border border-[#38BDF8]/30 shrink-0">
                {activeSlide.highlightSpec}
              </span>
            )}
          </div>

          <div>
            <h3 className="font-display text-lg font-bold text-white leading-tight">
              {demo.name}
            </h3>
            <AnimatePresence mode="wait">
              <motion.div
                key={`caption-${activeSlide.id}-${safeIndex}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="mt-1 space-y-0.5"
              >
                <div className="text-xs font-semibold text-cyan-200 line-clamp-1">
                  {activeSlide.title}
                </div>
                <p className="text-[11px] text-slate-200/95 line-clamp-2 leading-snug">
                  {activeSlide.description || demo.tagline}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Indicadores de diapositiva */}
          <div className="pt-1 flex items-center gap-1.5">
            {slides.map((sl, idx) => (
              <button
                key={sl.id}
                type="button"
                onClick={(e) => handleDotClick(idx, e)}
                aria-label={`Ver imagen ${idx + 1}: ${sl.title}`}
                className={`h-1.5 rounded-sm transition-all ${
                  idx === safeIndex
                    ? 'w-7 bg-cyan-400'
                    : 'w-2.5 bg-white/35 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Variante "modal": Slider de alta fidelidad a pantalla ancha dentro de InteractiveDemoModal
  return (
    <div
      className="relative bg-[#0A0F1D] text-white border-b border-slate-800 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative min-h-[360px] sm:min-h-[410px] w-full overflow-hidden flex flex-col justify-between">
        {/* Imagen de fondo con transición suave de alta fidelidad */}
        <AnimatePresence initial={false} custom={direction} mode="sync">
          <motion.div
            key={`${demo.id}-modal-slide-${activeSlide.id}-${safeIndex}`}
            custom={direction}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: direction * 40, scale: 1.04 }
            }
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: direction * -40, scale: 0.98 }
            }
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <OptimizedImage
              src={activeSlide.imageUrl || demo.heroImage}
              alt={`${demo.name} — ${activeSlide.title}`}
              priority={true}
              width={1280}
              height={680}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1D] via-[#0A0F1D]/70 to-black/35" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0A0F1D]/90 via-[#0A0F1D]/45 to-transparent" />
          </motion.div>
        </AnimatePresence>

        {/* Cinta superior: Estado operativo en Mexicali + Controles de reproducción */}
        <div className="relative z-10 px-6 sm:px-8 pt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-lg bg-black/70 backdrop-blur-xs px-3 py-1.5 text-xs font-mono font-semibold text-emerald-300 border border-white/15">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{demo.liveStatusText || 'Abierto hoy en Mexicali'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-black/60 backdrop-blur-xs px-3 py-1.5 text-xs font-mono text-cyan-300 border border-white/10">
              <MapPin className="h-3.5 w-3.5" />
              <span>{activeSlide.colonia || demo.neighborhood}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-200 bg-black/60 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-white/10">
              ESCENA 0{safeIndex + 1} DE 0{slides.length} · {activeSlide.timeAgo}
            </span>
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={
                isPaused
                  ? 'Reanudar presentación automática'
                  : 'Pausar presentación automática'
              }
              className="h-8 w-8 rounded-lg bg-black/65 hover:bg-black/85 text-white border border-white/15 flex items-center justify-center transition-colors"
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5 text-cyan-300" />
              ) : (
                <Pause className="h-3.5 w-3.5 text-cyan-300" />
              )}
            </button>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Escena anterior"
              className="h-8 w-8 rounded-lg bg-black/65 hover:bg-black/85 text-white border border-white/15 flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Siguiente escena"
              className="h-8 w-8 rounded-lg bg-black/65 hover:bg-black/85 text-white border border-white/15 flex items-center justify-center transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Contenido central e inferior: Identidad del comercio + Tarjeta de detalle de la escena activa */}
        <div className="relative z-10 p-6 sm:p-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          {/* Columna izquierda (7 cols): Identidad del comercio y narrativa de la foto activa en Mexicali */}
          <div className="lg:col-span-7 space-y-3">
            <div className="text-xs font-mono text-cyan-300 tracking-wide">
              {demo.badge}
            </div>

            <div className="space-y-1">
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight">
                {demo.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 font-medium">
                {demo.categoryLabel} · {demo.schedule}
              </p>
            </div>

            {/* Bloque animado con la descripción específica de la imagen actual en Mexicali */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`modal-desc-${activeSlide.id}-${safeIndex}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl bg-black/65 backdrop-blur-md border border-white/15 p-4 sm:p-5 space-y-2 max-w-2xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-cyan-300 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>DETALLE REAL DEL COMERCIO EN MEXICALI:</span>
                  </span>
                  {activeSlide.highlightSpec && (
                    <span className="text-[11px] font-mono font-semibold text-amber-300 bg-amber-950/70 px-2.5 py-0.5 rounded-md border border-amber-400/30">
                      {activeSlide.highlightSpec}
                    </span>
                  )}
                </div>

                <h3 className="font-display text-base sm:text-lg font-bold text-white">
                  {activeSlide.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {activeSlide.description || demo.tagline}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Columna derecha (5 cols): Perfil del responsable en Mexicali */}
          <div className="lg:col-span-5 flex flex-col justify-end">
            {demo.ownerProfile && (
              <div className="rounded-2xl bg-white/95 backdrop-blur-md p-4 sm:p-5 text-[#0A0F1D] border border-white/40 shadow-xl space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-xl bg-[#0A0F1D] text-cyan-300 flex items-center justify-center shrink-0">
                      <UserCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#0A0F1D]">
                        {demo.ownerProfile.name}
                      </div>
                      <div className="text-[11px] font-mono text-[#0284C7]">
                        {demo.ownerProfile.role}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 shrink-0">
                    {demo.responseTimeText || 'Atención directa'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  &ldquo;{demo.ownerProfile.message}&rdquo;
                </p>
                {onSelectSlideAction && (
                  <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-200/80">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[#0284C7]" />
                      <span>Bitácora verificada en Mexicali</span>
                    </span>
                    <button
                      type="button"
                      onClick={onSelectSlideAction}
                      className="font-semibold text-[#0284C7] hover:underline"
                    >
                      Personalizar fotos →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tira inferior interactiva de miniaturas con descripciones rápidas */}
      <div className="bg-[#060913] px-6 sm:px-8 py-3 border-t border-slate-800/90">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {slides.map((slide, idx) => {
            const isCurrent = idx === safeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={(e) => handleDotClick(idx, e)}
                className={`text-left rounded-xl p-2 border transition-all flex items-center gap-3 ${
                  isCurrent
                    ? 'bg-slate-900 border-cyan-400/80 shadow-xs'
                    : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 opacity-75 hover:opacity-100'
                }`}
              >
                <div className="h-12 w-16 rounded-lg overflow-hidden bg-slate-900 shrink-0 border border-slate-700">
                  <OptimizedImage
                    src={slide.imageUrl}
                    alt={slide.title}
                    width={140}
                    height={96}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1 text-[10px] font-mono">
                    <span
                      className={
                        isCurrent ? 'text-cyan-300 font-semibold' : 'text-slate-400'
                      }
                    >
                      0{idx + 1}. {slide.colonia.split('·')[0]}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-white truncate mt-0.5">
                    {slide.title}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {slide.highlightSpec || slide.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
