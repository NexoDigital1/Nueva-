import React, { useState } from 'react';
import { OptimizedImage } from './OptimizedImage.tsx';

interface HeroBackgroundVideoProps {
  videoUrl?: string;
  posterUrl?: string;
  caption?: string;
  themeMode?: 'light' | 'amoled';
}

const DEFAULT_HERO_POSTER_URL =
  '/src/assets/images/hero_mexicali_owner_scene1_1794722862476.webp';

export const HeroBackgroundVideo: React.FC<HeroBackgroundVideoProps> =
  React.memo(({ videoUrl, posterUrl = DEFAULT_HERO_POSTER_URL, themeMode = 'light' }) => {
    const [hasVideoError, setHasVideoError] = useState(false);

    // Solo montar <video> si el propietario subió un video real en /uploads/ o una URL externa válida
    const hasCustomUploadedVideo = Boolean(
      videoUrl &&
        videoUrl.trim() &&
        !videoUrl.includes('/src/assets/videos/mexicali_hero_loop.mp4')
    );
    const resolvedPosterSrc = posterUrl?.trim() || DEFAULT_HERO_POSTER_URL;

    return (
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none select-none"
        aria-hidden="true"
      >
        <div className="absolute inset-0">
          <OptimizedImage
            src={resolvedPosterSrc}
            alt="Negocios locales en Mexicali digitalizados con Mini Apps y Placas NFC"
            priority={true}
            width={1600}
            height={900}
            className={`h-full w-full object-cover object-center ${
              themeMode === 'amoled' ? 'opacity-35' : 'opacity-25'
            }`}
          />
          {hasCustomUploadedVideo && !hasVideoError && (
            <video
              src={videoUrl}
              poster={resolvedPosterSrc}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              onError={() => setHasVideoError(true)}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-40"
            />
          )}
        </div>

        {themeMode === 'amoled' ? (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-[#030712]/95 via-[#030712]/85 to-[#030712]/65" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/75 via-transparent to-[#030712]" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/88 to-white/70" />
            <div className="absolute inset-0 bg-gradient-to-b from-white/85 via-white/75 to-white" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_24%,rgba(14,165,233,0.18),transparent_55%)]" />
          </>
        )}
      </div>
    );
  });
