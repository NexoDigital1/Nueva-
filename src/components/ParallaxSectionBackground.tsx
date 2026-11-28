import React from 'react';
import { OptimizedImage } from './OptimizedImage.tsx';

export interface ParallaxSectionBackgroundProps {
  imageUrl: string;
  alt?: string;
  variant?: 'light' | 'white' | 'dark';
  intensity?: 'subtle' | 'medium' | 'strong';
}

export const ParallaxSectionBackground: React.FC<
  ParallaxSectionBackgroundProps
> = React.memo(({
  imageUrl,
  alt = '',
  variant = 'light',
}) => {
  const imageOpacityClass =
    variant === 'dark'
      ? 'opacity-[0.12]'
      : variant === 'white'
        ? 'opacity-[0.035]'
        : 'opacity-[0.045]';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
    >
      <div className="absolute inset-0">
        <OptimizedImage
          src={imageUrl}
          alt={alt}
          width={1280}
          height={720}
          className={`h-full w-full object-cover object-center ${imageOpacityClass}`}
        />
      </div>

      {/* Capas de transición ligeras sin cálculos por frame en scroll */}
      {variant === 'dark' && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1D] via-[#0A0F1D]/86 to-[#0A0F1D]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(2,132,199,0.12),transparent_55%)]" />
        </>
      )}

      {variant === 'light' && (
        <>
          <div className="parallax-veil-light absolute inset-0 bg-gradient-to-b from-white via-white/95 to-white" />
          <div className="parallax-veil-light-side absolute inset-0 bg-gradient-to-r from-white/96 via-transparent to-white/96" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(56,189,248,0.14),transparent_58%)]" />
        </>
      )}

      {variant === 'white' && (
        <>
          <div className="parallax-veil-white absolute inset-0 bg-gradient-to-b from-white via-white/96 to-white" />
          <div className="parallax-veil-white-side absolute inset-0 bg-gradient-to-r from-white/97 via-transparent to-white/97" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_22%,rgba(56,189,248,0.12),transparent_55%)]" />
        </>
      )}
    </div>
  );
});
