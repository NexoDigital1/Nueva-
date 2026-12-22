import React, { useEffect, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

export interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  fallbackIcon?: React.ReactNode;
  fallbackLabel?: string;
}

/**
 * Normaliza cualquier ruta /src/assets/images/... hacia la ruta pública estática /images/...
 * en formato .webp ultraligero para que funcione al 100% tanto en desarrollo como en producción móvil.
 */
export function resolvePreferredWebp(src: string): string {
  if (!src) return '';
  let clean = src.trim();
  if (clean.startsWith('/src/assets/images/')) {
    clean = clean.replace('/src/assets/images/', '/images/');
  }
  if (clean.startsWith('/images/') && /\.(jpe?g|png)$/i.test(clean)) {
    clean = clean.replace(/\.(jpe?g|png)$/i, '.webp');
  }
  return clean;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = React.memo(
  ({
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
    const preferredSrc = resolvePreferredWebp(src);
    const [activeSrc, setActiveSrc] = useState<string>(preferredSrc);
    const [hasError, setHasError] = useState<boolean>(false);

    useEffect(() => {
      setActiveSrc(resolvePreferredWebp(src));
      setHasError(false);
    }, [src]);

    const handleImageError = () => {
      if (activeSrc !== src && src) {
        setActiveSrc(src);
        return;
      }
      setHasError(true);
    };

    if (hasError || !activeSrc) {
      return (
        <div className={containerClassName}>
          <div className="h-full w-full bg-gradient-to-br from-slate-900 via-slate-800 to-[#0284C7] flex flex-col items-center justify-center p-4 text-center">
            <div className="text-white/80 mb-1.5">
              {fallbackIcon || <ImageIcon className="h-8 w-8" />}
            </div>
            {fallbackLabel && (
              <span className="text-xs font-mono text-white/90">
                {fallbackLabel}
              </span>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className={containerClassName}>
        <img
          src={activeSrc}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          onError={handleImageError}
          className={className}
        />
      </div>
    );
  }
);
