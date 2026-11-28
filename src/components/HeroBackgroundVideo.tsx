import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { OptimizedImage } from './OptimizedImage.tsx';

interface HeroBackgroundVideoProps {
  videoUrl?: string;
  posterUrl?: string;
  caption?: string;
  themeMode?: 'light' | 'amoled';
}

const DEFAULT_HERO_VIDEO_URL = '/src/assets/videos/mexicali_hero_loop.mp4';
const DEFAULT_HERO_POSTER_URL =
  '/src/assets/images/hero_mexicali_owner_scene1_1794722862476.jpg';

export const HeroBackgroundVideo: React.FC<HeroBackgroundVideoProps> = ({
  videoUrl = DEFAULT_HERO_VIDEO_URL,
  posterUrl = DEFAULT_HERO_POSTER_URL,
  themeMode = 'light',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [hasVideoError, setHasVideoError] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const parallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['0%', '18%']
  );

  const parallaxScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1.01, 1.01] : [1.04, 1.12]
  );

  const resolvedVideoSrc = videoUrl?.trim() || DEFAULT_HERO_VIDEO_URL;
  const resolvedPosterSrc = posterUrl?.trim() || DEFAULT_HERO_POSTER_URL;

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (prefersReducedMotion) {
      videoEl.pause();
      return;
    }

    videoEl.muted = true;
    const playPromise = videoEl.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Ignorar bloqueo de autoplay del navegador
      });
    }
  }, [prefersReducedMotion, resolvedVideoSrc]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Contenedor con efecto de paralaje suave impulsado por useScroll y useTransform */}
      <motion.div
        style={{ y: parallaxY, scale: parallaxScale }}
        className="absolute -inset-y-12 inset-x-0 will-change-transform"
      >
        {/* Fotografía de respaldo en alta definición (WebP + Skeleton) */}
        <div className="absolute inset-0">
          <OptimizedImage
            src={resolvedPosterSrc}
            alt="Propietaria de comercio en Mexicali gestionando su tienda digital desde su smartphone"
            priority={true}
            width={1920}
            height={1080}
            className="h-full w-full object-cover object-center"
          />
        </div>

        {/* Video silencioso en bucle de alta fidelidad */}
        {!hasVideoError && (
          <video
            ref={videoRef}
            key={resolvedVideoSrc}
            src={resolvedVideoSrc}
            poster={resolvedPosterSrc}
            autoPlay={!prefersReducedMotion}
            loop
            muted
            playsInline
            preload="metadata"
            onLoadedData={() => setIsVideoReady(true)}
            onError={() => setHasVideoError(true)}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
              isVideoReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
      </motion.div>

      {/* Capas de contraste Blanco Diamante Vivo (alta luminosidad) o Negro Puro AMOLED para resaltar efectos espaciales */}
      {themeMode === 'amoled' ? (
        <>
          <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/88 to-black/60" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-black/95" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/97 to-white/88" />
          <div className="absolute inset-0 bg-gradient-to-b from-white/94 via-white/85 to-white" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_18%,rgba(255,255,255,1)_0%,rgba(224,242,254,0.6)_42%,transparent_72%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_26%,rgba(56,189,248,0.18),transparent_55%)]" />
        </>
      )}
    </div>
  );
};
