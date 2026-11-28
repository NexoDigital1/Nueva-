import React, { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  width?: number;
  height?: number;
  /**
   * Si es true, desactiva lazy loading y asigna fetchPriority="high"
   * para optimizar el Largest Contentful Paint (LCP) en imágenes de portada.
   */
  priority?: boolean;
  fallbackIcon?: React.ReactNode;
  fallbackLabel?: string;
}

/**
 * Deriva la ruta .webp para activos locales en /src/assets/images/
 * o agrega parámetros de formato WebP en CDNs compatibles.
 */
function resolveWebpSource(src: string): string | null {
  if (!src) return null;
  if (src.endsWith('.webp')) return src;

  // Activos locales generados en /src/assets/images/
  if (src.startsWith('/src/assets/images/') && /\.(jpe?g|png)$/i.test(src)) {
    return src.replace(/\.(jpe?g|png)$/i, '.webp');
  }

  return null;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  className = 'h-full w-full object-cover',
  containerClassName = 'relative h-full w-full overflow-hidden bg-slate-900',
  width = 800,
  height = 600,
  priority = false,
  fallbackIcon,
  fallbackLabel,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isInView, setIsInView] = useState(priority);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Reiniciar estado cuando cambia la URL desde el Panel Administrativo o simulador en vivo
  useEffect(() => {
    setIsLoaded(false);
    setHasError(false);
  }, [src]);

  // IntersectionObserver con margen de anticipación (250px) para lazy loading fluido
  useEffect(() => {
    if (priority || isInView) return;

    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: '250px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [priority, isInView]);

  const webpSrc = resolveWebpSource(src);

  return (
    <div
      ref={containerRef}
      className={containerClassName}
      aria-busy={!isLoaded && !hasError}
    >
      {/* Skeleton estructurado con transición fluida de salida mediante AnimatePresence */}
      <AnimatePresence>
        {!isLoaded && !hasError && (
          <motion.div
            key="image-skeleton"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
            aria-hidden="true"
            className="absolute inset-0 z-10 bg-slate-900 flex flex-col justify-between p-4 overflow-hidden"
          >
            {/* Pulso de fondo suave */}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-800/90 to-slate-900 animate-pulse" />

            {/* Indicador superior discreto de skeleton */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="h-2.5 w-24 rounded-md bg-slate-700/70 animate-pulse" />
              <div className="h-2.5 w-10 rounded-md bg-slate-800/80 animate-pulse" />
            </div>

            {/* Icono central sutil mientras descarga el activo WebP */}
            <div className="relative z-10 my-auto mx-auto flex flex-col items-center gap-2 text-slate-600">
              <div className="h-10 w-10 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center animate-pulse">
                {fallbackIcon || <ImageIcon className="h-5 w-5 text-slate-500" />}
              </div>
            </div>

            {/* Líneas inferiores de estructura skeleton */}
            <div className="relative z-10 space-y-2">
              <div className="h-3.5 w-2/3 rounded-md bg-slate-700/70 animate-pulse" />
              <div className="h-2.5 w-1/2 rounded-md bg-slate-800/80 animate-pulse" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Respaldo visual resiliente en caso de error de red o URL inválida */}
      {hasError ? (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="h-full w-full bg-gradient-to-br from-slate-900 via-slate-800 to-[#0284C7] flex flex-col items-center justify-center p-4 text-center"
        >
          <div className="text-white/80 mb-1.5">
            {fallbackIcon || <ImageIcon className="h-10 w-10" />}
          </div>
          {fallbackLabel && (
            <span className="text-xs font-mono text-white/90">
              {fallbackLabel}
            </span>
          )}
        </motion.div>
      ) : (
        isInView && (
          <picture className="block h-full w-full">
            {webpSrc && <source srcSet={webpSrc} type="image/webp" />}
            <motion.img
              src={src}
              alt={alt}
              width={width}
              height={height}
              loading={priority ? 'eager' : 'lazy'}
              decoding={priority ? 'sync' : 'async'}
              fetchPriority={priority ? 'high' : 'low'}
              referrerPolicy="no-referrer"
              onLoad={() => setIsLoaded(true)}
              onError={() => setHasError(true)}
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.02 }}
              animate={{
                opacity: isLoaded ? 1 : 0,
                scale: isLoaded || prefersReducedMotion ? 1 : 1.02,
              }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.35,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={className}
            />
          </picture>
        )
      )}
    </div>
  );
};
