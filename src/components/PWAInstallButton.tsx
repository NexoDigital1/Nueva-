import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        title="Instalar aplicación NEXO DIGITAL para uso sin conexión"
        className={
          compact
            ? 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-[#0284C7] border border-sky-400/30 text-xs font-semibold transition-colors whitespace-nowrap shrink-0'
            : 'w-full py-2.5 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-[#0284C7] border border-sky-400/30 text-xs font-semibold transition-colors flex items-center justify-center gap-2'
        }
      >
        <Download className="h-3.5 w-3.5" />
        <span>Instalar App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            compact
              ? 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-[#0284C7] border border-sky-400/30 text-xs font-semibold transition-colors whitespace-nowrap shrink-0'
              : 'w-full py-2.5 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-[#0284C7] border border-sky-400/30 text-xs font-semibold transition-colors flex items-center justify-center gap-2'
          }
        >
          <Smartphone className="h-3.5 w-3.5" />
          <span>Instalar en iPhone</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Instrucciones para instalar en iOS"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
          >
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#0284C7]">
                  <Share className="h-5 w-5" />
                  <h3 className="font-display text-base font-bold text-[#0A0F1D]">
                    Instalar en iPhone / iPad
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Cerrar guía"
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="space-y-2 text-xs text-slate-600 list-decimal list-inside leading-relaxed">
                <li>
                  Toca el botón <strong>Compartir</strong> en la barra inferior
                  de Safari.
                </li>
                <li>
                  Desliza hacia abajo y selecciona{' '}
                  <strong>Agregar a pantalla de inicio</strong>.
                </li>
                <li>
                  Abre <strong>NexoDigital</strong> desde tu pantalla de inicio
                  con soporte para <strong>Modo Offline</strong>.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-[#0A0F1D] hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
