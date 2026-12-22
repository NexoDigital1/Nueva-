import React, { useEffect, useId, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { NexoAvatarExpression } from '../types/nexoAssistant.ts';

interface NexoRobotAvatarProps {
  expression?: NexoAvatarExpression;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  interactive?: boolean;
  className?: string;
}

const SIZE_MAP: Record<'sm' | 'md' | 'lg' | 'xl', number> = {
  sm: 44,
  md: 56,
  lg: 74,
  xl: 112,
};

/**
 * NEXO — Embajador Digital Oficial de NEXO DIGITAL MEXICALI (Ecosistema NEXO 360).
 * Identidad consistente: robot amigable y futurista en azul eléctrico, cian luminoso,
 * blanco cerámico y acabados cromados, con ondas NFC luminosas en el pecho y
 * expresiones faciales animadas en tiempo real.
 */
export const NexoRobotAvatar: React.FC<NexoRobotAvatarProps> = React.memo(
  ({ expression = 'idle', size = 'md', interactive = false, className = '' }) => {
    const prefersReducedMotion = useReducedMotion();
    const uid = useId().replace(/:/g, '');
    const [isBlinking, setIsBlinking] = useState(false);

    // Parpadeo natural orgánico cuando el personaje está en reposo o hablando
    useEffect(() => {
      if (prefersReducedMotion || expression === 'thinking' || expression === 'greeting') {
        setIsBlinking(false);
        return;
      }
      let blinkTimeout: number | undefined;
      const interval = window.setInterval(() => {
        setIsBlinking(true);
        blinkTimeout = window.setTimeout(() => setIsBlinking(false), 140);
      }, 4200);

      return () => {
        window.clearInterval(interval);
        if (blinkTimeout) window.clearTimeout(blinkTimeout);
      };
    }, [expression, prefersReducedMotion]);

    const px = SIZE_MAP[size];
    const isThinking = expression === 'thinking';
    const isSpeaking = expression === 'speaking';
    const isGreeting = expression === 'greeting';
    const isHappy = expression === 'happy';
    const isAlert = expression === 'alert';

    const eyeColor = isAlert ? '#F59E0B' : '#38BDF8';
    const nfcColor = isAlert ? '#FBBF24' : '#00E5FF';

    return (
      <motion.div
        style={{ width: px, height: px }}
        className={`relative inline-flex items-center justify-center select-none shrink-0 ${className}`}
        animate={
          prefersReducedMotion
            ? undefined
            : isThinking
              ? { y: [0, -2.5, 0], rotate: [0, -2, 2, 0] }
              : isGreeting
                ? { y: [0, -3.5, 0], scale: [1, 1.04, 1] }
                : { y: [0, -2.2, 0] }
        }
        transition={{
          duration: isThinking ? 1.5 : isGreeting ? 1.2 : 3.2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        whileHover={interactive && !prefersReducedMotion ? { scale: 1.06 } : undefined}
        whileTap={interactive && !prefersReducedMotion ? { scale: 0.95 } : undefined}
      >
        <svg
          viewBox="0 0 120 120"
          width={px}
          height={px}
          role="img"
          aria-label="NEXO, asistente digital interactivo de NEXO DIGITAL MEXICALI"
          className="overflow-visible drop-shadow-[0_6px_14px_rgba(2,132,199,0.35)]"
        >
          <defs>
            {/* Blanco cerámico premium con sombreado volumétrico */}
            <linearGradient id={`${uid}-shell`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#EFF6FF" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>

            {/* Borde cromado metálico */}
            <linearGradient id={`${uid}-chrome`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="45%" stopColor="#94A3B8" />
              <stop offset="75%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>

            {/* Azul eléctrico + Cian de marca NEXO */}
            <linearGradient id={`${uid}-electric`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="55%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>

            {/* Visor de cristal oscuro obsidiana */}
            <linearGradient id={`${uid}-visor`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="65%" stopColor="#060B16" />
              <stop offset="100%" stopColor="#0B1930" />
            </linearGradient>

            {/* Resplandor cian suave */}
            <filter id={`${uid}-glow`} x="-35%" y="-35%" width="170%" height="170%">
              <feGaussianBlur stdDeviation="2.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Sombra flotante inferior */}
          <ellipse
            cx="60"
            cy="112"
            rx="24"
            ry="4.2"
            fill="#0284C7"
            opacity="0.22"
          />

          {/* Antena superior luminosa */}
          <line
            x1="60"
            y1="15"
            x2="60"
            y2="25"
            stroke={`url(#${uid}-chrome)`}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <motion.circle
            cx="60"
            cy="12"
            r="4.6"
            fill={nfcColor}
            filter={`url(#${uid}-glow)`}
            animate={
              prefersReducedMotion
                ? undefined
                : { opacity: [0.75, 1, 0.75], scale: [1, 1.15, 1] }
            }
            transition={{
              duration: isThinking ? 0.9 : 2.4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          {/* Brazo izquierdo */}
          <path
            d="M27 77 C20 80 18 90 24 95"
            fill="none"
            stroke={`url(#${uid}-shell)`}
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <path
            d="M27 77 C20 80 18 90 24 95"
            fill="none"
            stroke={`url(#${uid}-chrome)`}
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* Brazo derecho (saluda suavemente en modo greeting o happy) */}
          <motion.g
            style={{ originX: '93px', originY: '77px' }}
            animate={
              prefersReducedMotion
                ? undefined
                : isGreeting || isHappy
                  ? { rotate: [0, -24, 8, -20, 0] }
                  : { rotate: [0, -4, 0] }
            }
            transition={{
              duration: isGreeting || isHappy ? 1.4 : 3.4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <path
              d="M93 77 C101 76 105 68 102 61"
              fill="none"
              stroke={`url(#${uid}-shell)`}
              strokeWidth="8.5"
              strokeLinecap="round"
            />
            <path
              d="M93 77 C101 76 105 68 102 61"
              fill="none"
              stroke={`url(#${uid}-electric)`}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </motion.g>

          {/* Torso futurista blanco y azul eléctrico */}
          <rect
            x="33"
            y="69"
            width="54"
            height="36"
            rx="16"
            fill={`url(#${uid}-shell)`}
            stroke={`url(#${uid}-chrome)`}
            strokeWidth="2.2"
          />
          {/* Placa central oscura del pecho donde brillan las ondas NFC */}
          <rect
            x="42"
            y="74"
            width="36"
            height="24"
            rx="9"
            fill="#071124"
            stroke="#38BDF8"
            strokeOpacity="0.65"
            strokeWidth="1.4"
          />

          {/* ONDAS NFC LUMINOSAS EN EL PECHO (Sello identitario de NEXO) */}
          <g filter={`url(#${uid}-glow)`}>
            {/* Núcleo NFC */}
            <circle cx="60" cy="89" r="2.6" fill={nfcColor} />
            {/* Arco 1 */}
            <motion.path
              d="M54.5 85.2 A7.5 7.5 0 0 1 65.5 85.2"
              fill="none"
              stroke={nfcColor}
              strokeWidth="2.1"
              strokeLinecap="round"
              animate={
                prefersReducedMotion
                  ? undefined
                  : { opacity: [0.45, 1, 0.45] }
              }
              transition={{
                duration: isThinking ? 0.9 : 2.1,
                repeat: Infinity,
                delay: 0,
              }}
            />
            {/* Arco 2 */}
            <motion.path
              d="M50.5 81.8 A12.5 12.5 0 0 1 69.5 81.8"
              fill="none"
              stroke={nfcColor}
              strokeWidth="2"
              strokeLinecap="round"
              animate={
                prefersReducedMotion
                  ? undefined
                  : { opacity: [0.3, 1, 0.3] }
              }
              transition={{
                duration: isThinking ? 0.9 : 2.1,
                repeat: Infinity,
                delay: 0.28,
              }}
            />
            {/* Arco 3 */}
            <motion.path
              d="M46.8 78.6 A17.5 17.5 0 0 1 73.2 78.6"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="1.7"
              strokeLinecap="round"
              animate={
                prefersReducedMotion
                  ? undefined
                  : { opacity: [0.2, 0.95, 0.2] }
              }
              transition={{
                duration: isThinking ? 0.9 : 2.1,
                repeat: Infinity,
                delay: 0.56,
              }}
            />
          </g>

          {/* Cuello cromado */}
          <rect
            x="51"
            y="63"
            width="18"
            height="8"
            rx="3.5"
            fill={`url(#${uid}-electric)`}
          />

          {/* Orejas / Sensores acústicos laterales cromados y azul eléctrico */}
          <rect
            x="19"
            y="38"
            width="8"
            height="18"
            rx="4"
            fill={`url(#${uid}-electric)`}
            stroke={`url(#${uid}-chrome)`}
            strokeWidth="1.4"
          />
          <rect
            x="93"
            y="38"
            width="8"
            height="18"
            rx="4"
            fill={`url(#${uid}-electric)`}
            stroke={`url(#${uid}-chrome)`}
            strokeWidth="1.4"
          />

          {/* Cabeza ergonómica blanca con perfil cromado */}
          <rect
            x="25"
            y="22"
            width="70"
            height="46"
            rx="21"
            fill={`url(#${uid}-shell)`}
            stroke={`url(#${uid}-chrome)`}
            strokeWidth="2.4"
          />

          {/* Reflejo especular superior de la cabeza */}
          <path
            d="M39 27 Q60 23 81 27"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.9"
          />

          {/* Visor facial oscuro de cristal */}
          <rect
            x="32"
            y="30"
            width="56"
            height="31"
            rx="13.5"
            fill={`url(#${uid}-visor)`}
            stroke="#38BDF8"
            strokeOpacity="0.6"
            strokeWidth="1.5"
          />

          {/* EXPRESIONES FACIALES DEL VISOR */}
          <g filter={`url(#${uid}-glow)`}>
            {isGreeting || isHappy ? (
              <>
                {/* Ojos felices curvados ^ ^ */}
                <path
                  d="M42 45 Q47.5 38.5 53 45"
                  fill="none"
                  stroke={eyeColor}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M67 45 Q72.5 38.5 78 45"
                  fill="none"
                  stroke={eyeColor}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                {/* Sonrisa cálida */}
                <path
                  d="M52 52.5 Q60 58 68 52.5"
                  fill="none"
                  stroke="#00E5FF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </>
            ) : isThinking ? (
              <>
                {/* Ojos pensando que se desplazan suavemente */}
                <motion.circle
                  cx="47.5"
                  cy="44"
                  r="4.2"
                  fill={eyeColor}
                  animate={
                    prefersReducedMotion ? undefined : { cx: [46, 49.5, 46] }
                  }
                  transition={{ duration: 1.3, repeat: Infinity }}
                />
                <motion.circle
                  cx="72.5"
                  cy="44"
                  r="4.2"
                  fill={eyeColor}
                  animate={
                    prefersReducedMotion ? undefined : { cx: [71, 74.5, 71] }
                  }
                  transition={{ duration: 1.3, repeat: Infinity }}
                />
                {/* Tres puntos de procesamiento */}
                <motion.circle
                  cx="54"
                  cy="54"
                  r="1.8"
                  fill="#00E5FF"
                  animate={prefersReducedMotion ? undefined : { opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: 0 }}
                />
                <motion.circle
                  cx="60"
                  cy="54"
                  r="1.8"
                  fill="#00E5FF"
                  animate={prefersReducedMotion ? undefined : { opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: 0.2 }}
                />
                <motion.circle
                  cx="66"
                  cy="54"
                  r="1.8"
                  fill="#00E5FF"
                  animate={prefersReducedMotion ? undefined : { opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: 0.4 }}
                />
              </>
            ) : isAlert ? (
              <>
                {/* Ojos atentos de aviso */}
                <circle cx="47.5" cy="44" r="4.2" fill={eyeColor} />
                <circle cx="72.5" cy="44" r="4.2" fill={eyeColor} />
                <path
                  d="M54 54.5 Q60 51.5 66 54.5"
                  fill="none"
                  stroke={eyeColor}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <>
                {/* Ojos amigables estándar con parpadeo orgánico */}
                {isBlinking ? (
                  <>
                    <line
                      x1="43"
                      y1="44"
                      x2="52"
                      y2="44"
                      stroke={eyeColor}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <line
                      x1="68"
                      y1="44"
                      x2="77"
                      y2="44"
                      stroke={eyeColor}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  </>
                ) : (
                  <>
                    <rect
                      x="43"
                      y="39.5"
                      width="9"
                      height="9.5"
                      rx="4.5"
                      fill={eyeColor}
                    />
                    <circle cx="45.8" cy="42.2" r="1.5" fill="#FFFFFF" />
                    <rect
                      x="68"
                      y="39.5"
                      width="9"
                      height="9.5"
                      rx="4.5"
                      fill={eyeColor}
                    />
                    <circle cx="70.8" cy="42.2" r="1.5" fill="#FFFFFF" />
                  </>
                )}

                {/* Boca: sonrisa amigable en reposo o onda vocal sutil al hablar */}
                {isSpeaking ? (
                  <motion.rect
                    x="53"
                    y="52"
                    width="14"
                    height="4.2"
                    rx="2.1"
                    fill="#00E5FF"
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { scaleY: [0.65, 1.35, 0.75, 1.2, 0.65] }
                    }
                    style={{ originY: '54px' }}
                    transition={{ duration: 0.75, repeat: Infinity }}
                  />
                ) : (
                  <path
                    d="M53.5 53 Q60 57 66.5 53"
                    fill="none"
                    stroke="#00E5FF"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                )}
              </>
            )}
          </g>
        </svg>
      </motion.div>
    );
  }
);

NexoRobotAvatar.displayName = 'NexoRobotAvatar';
