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
> = React.memo(({ imageUrl, alt = '', variant = 'light' }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
    >
      {variant === 'dark' ? (
        <>
          <div className="absolute inset-0">
            <OptimizedImage
              src={imageUrl}
              alt={alt}
              width={1280}
              height={720}
              className="h-full w-full object-cover object-center opacity-20"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#060B16] via-[#060B16]/85 to-[#060B16]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(2,132,199,0.16),transparent_55%)]" />
        </>
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(56,189,248,0.11),transparent_58%),radial-gradient(circle_at_15%_80%,rgba(2,132,199,0.07),transparent_55%)]" />
      )}
    </div>
  );
});
