import React from 'react';
import { CheckCircle2, Radio, Smartphone, Wifi } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export type NfcHandshakeStage = 'idle' | 'hover' | 'scanning' | 'verified';

interface NfcHandshakeOverlayProps {
  stage: NfcHandshakeStage;
  variant?: 'full' | 'compact';
}

export const NfcHandshakeOverlay: React.FC<NfcHandshakeOverlayProps> =
  React.memo(({ stage, variant = 'full' }) => {
    const prefersReducedMotion = useReducedMotion();
    const isActive = stage !== 'idle';
    const isHandshake = stage === 'scanning' || stage === 'verified';

    return (
      <AnimatePresence>
        {isActive && (
          <motion.div
            key="nfc-scanning-fx"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[inherit]"
          >
            {/* 1. Ambient electromagnetic border glow */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{
                opacity: stage === 'verified' ? 0.95 : isHandshake ? 0.85 : 0.45,
              }}
              className={`absolute inset-0 rounded-[inherit] border-2 transition-colors duration-200 ${
                stage === 'verified'
                  ? 'border-emerald-400 shadow-[inset_0_0_32px_rgba(16,185,129,0.28)]'
                  : 'border-[#38BDF8] shadow-[inset_0_0_28px_rgba(56,189,248,0.25)]'
              }`}
            />

            {/* 2. Sweeping Laser Telemetry Beam (Framer Motion top-to-bottom scanline) */}
            {!prefersReducedMotion && (
              <motion.div
                initial={{ top: '-12%', opacity: 0 }}
                animate={
                  stage === 'scanning'
                    ? {
                        top: ['-10%', '108%'],
                        opacity: [0, 1, 1, 0],
                      }
                    : stage === 'hover'
                      ? {
                          top: ['0%', '100%', '0%'],
                          opacity: [0.35, 0.75, 0.35],
                        }
                      : { top: '110%', opacity: 0 }
                }
                transition={
                  stage === 'scanning'
                    ? {
                        duration: 0.72,
                        ease: 'easeInOut',
                      }
                    : {
                        duration: 2.6,
                        repeat: Infinity,
                        ease: 'linear',
                      }
                }
                className="absolute inset-x-0 h-14"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(56,189,248,0) 0%, rgba(56,189,248,0.24) 75%, rgba(0,210,255,0.85) 96%, rgba(255,255,255,0.95) 100%)',
                  boxShadow: '0 4px 20px rgba(0, 210, 255, 0.55)',
                }}
              />
            )}

            {/* 3. Concentric 13.56 MHz RF Ripple Rings */}
            <div
              className={`absolute ${
                variant === 'compact'
                  ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
                  : 'top-1/2 right-12 lg:right-24 -translate-y-1/2'
              } flex items-center justify-center`}
            >
              {[0, 1, 2].map((ringIdx) => (
                <motion.span
                  key={ringIdx}
                  initial={{ scale: 0.45, opacity: 0 }}
                  animate={
                    prefersReducedMotion
                      ? { scale: 1, opacity: 0.25 }
                      : {
                          scale: isHandshake ? [0.5, 2.35] : [0.6, 1.75],
                          opacity: isHandshake
                            ? [0.75, 0]
                            : [0.42, 0],
                        }
                  }
                  transition={{
                    duration: isHandshake ? 0.85 : 1.9,
                    repeat: Infinity,
                    delay: ringIdx * (isHandshake ? 0.18 : 0.55),
                    ease: 'easeOut',
                  }}
                  className={`absolute rounded-full border ${
                    stage === 'verified'
                      ? 'border-emerald-400/75 bg-emerald-400/5'
                      : 'border-[#38BDF8]/70 bg-[#38BDF8]/5'
                  } ${
                    variant === 'compact'
                      ? 'h-24 w-24'
                      : 'h-36 w-36 sm:h-44 sm:w-44'
                  }`}
                />
              ))}
            </div>

            {/* 4. Floating Smartphone Proximity Handshake Pill (iOS 27 Dynamic Island style) */}
            <div className="absolute top-3.5 left-1/2 -translate-x-1/2 z-30">
              <motion.div
                initial={{ y: -18, scale: 0.9, opacity: 0 }}
                animate={{ y: 0, scale: 1, opacity: 1 }}
                exit={{ y: -14, scale: 0.92, opacity: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 420,
                  damping: 26,
                }}
                className={`inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border backdrop-blur-2xl shadow-2xl ${
                  stage === 'verified'
                    ? 'bg-emerald-950/90 border-emerald-400/70 text-emerald-200 shadow-[0_10px_28px_rgba(16,185,129,0.4)]'
                    : 'bg-[#050811]/92 border-[#38BDF8]/70 text-[#BAE6FD] shadow-[0_10px_28px_rgba(2,132,199,0.45)]'
                }`}
              >
                {stage === 'verified' ? (
                  <>
                    <motion.span
                      initial={{ scale: 0.5 }}
                      animate={{ scale: 1 }}
                      className="h-5 w-5 rounded-full bg-emerald-500/25 border border-emerald-400 flex items-center justify-center"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                    </motion.span>
                    <span className="text-[11px] font-mono font-extrabold tracking-wide text-white">
                      HANDSHAKE NFC VERIFICADO · 13.56 MHz
                    </span>
                  </>
                ) : stage === 'scanning' ? (
                  <>
                    <motion.span
                      animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.12, 1] }}
                      transition={{ duration: 0.45, repeat: Infinity }}
                      className="h-5 w-5 rounded-full bg-[#0284C7]/35 border border-[#38BDF8] flex items-center justify-center"
                    >
                      <Smartphone className="h-3.5 w-3.5 text-[#38BDF8]" />
                    </motion.span>
                    <span className="text-[11px] font-mono font-extrabold tracking-wide text-white">
                      SINCRONIZANDO SMARTPHONE NFC...
                    </span>
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin text-[#38BDF8] shrink-0"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        fill="none"
                        stroke="rgba(56, 189, 248, 0.25)"
                        strokeWidth="2.5"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        fill="none"
                        stroke="#38BDF8"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray="38 56.5"
                        strokeDashoffset="12"
                      />
                    </svg>
                    <Wifi className="h-3.5 w-3.5 text-[#38BDF8] animate-ping" />
                  </>
                ) : (
                  <>
                    <Radio className="h-3.5 w-3.5 text-[#38BDF8] animate-pulse" />
                    <span className="text-[11px] font-mono font-bold tracking-wide">
                      CAMPO NFC ACTIVO · TOCA PARA CONECTAR SMARTPHONE
                    </span>
                  </>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  });
