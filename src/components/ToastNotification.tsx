import React, { useEffect } from 'react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export interface ToastData {
  id: string;
  title: string;
  message: string;
  detail?: string;
  variant?: 'success' | 'info';
  durationMs?: number;
}

interface ToastNotificationProps {
  toast: ToastData | null;
  onDismiss: () => void;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({
  toast,
  onDismiss,
}) => {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!toast) return;
    const duration = toast.durationMs ?? 6000;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, duration);

    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-5 right-4 left-4 sm:left-auto sm:right-6 z-60 flex justify-center sm:justify-end"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 28, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.96 }
            }
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto relative w-full max-w-md overflow-hidden rounded-2xl bg-[#0A0F1D] text-white shadow-2xl border border-slate-700/90 p-4 sm:p-5"
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                  toast.variant === 'info'
                    ? 'bg-[#0284C7]/20 border-[#0284C7]/50 text-cyan-300'
                    : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                }`}
              >
                {toast.variant === 'info' ? (
                  <Sparkles className="h-5 w-5" />
                ) : (
                  <CheckCircle2 className="h-5 w-5" />
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="text-[11px] font-mono text-cyan-400 tracking-wide">
                  NEXO DIGITAL MEXICALI · CONFIRMACIÓN
                </div>
                <h4 className="font-display text-sm font-bold text-white leading-snug">
                  {toast.title}
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {toast.message}
                </p>
                {toast.detail && (
                  <p className="mt-2 rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 font-mono text-[11px] text-slate-300 leading-relaxed">
                    {toast.detail}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onDismiss}
                aria-label="Cerrar notificación"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Barra de progreso de cierre automático */}
            {!prefersReducedMotion && (
              <motion.div
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{
                  duration: (toast.durationMs ?? 6000) / 1000,
                  ease: 'linear',
                }}
                style={{ transformOrigin: 'left' }}
                className={`absolute bottom-0 left-0 right-0 h-1 ${
                  toast.variant === 'info' ? 'bg-cyan-400' : 'bg-emerald-400'
                }`}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
