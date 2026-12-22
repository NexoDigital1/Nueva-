import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Nfc, QrCode, X } from 'lucide-react';
import QRCode from 'qrcode';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { CommerceShowcaseProfile } from '../types/commerceCatalog.ts';
import { resolveCampaignBaseUrl } from '../utils/campaignTracking.ts';

interface CommerceQrShareModalProps {
  isOpen: boolean;
  profile: CommerceShowcaseProfile | null;
  storeName: string;
  accentColorHex: string;
  onClose: () => void;
}

export const CommerceQrShareModal: React.FC<CommerceQrShareModalProps> = ({
  isOpen,
  profile,
  storeName,
  accentColorHex,
  onClose,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const shareUrl = useMemo(() => {
    if (!profile) return '';
    const origin = resolveCampaignBaseUrl();
    return `${origin}/?catalogo=${encodeURIComponent(profile.slug)}#catalogo-commerce-360`;
  }, [profile]);

  useEffect(() => {
    if (!isOpen || !shareUrl) return;
    let active = true;
    QRCode.toDataURL(shareUrl, {
      width: 560,
      margin: 2,
      color: {
        dark: '#090C12',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [isOpen, shareUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback silencioso
    }
  };

  const handleDownloadPng = () => {
    if (!qrDataUrl || !profile) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `qr-catalogo-${profile.slug}.png`;
    link.click();
  };

  return (
    <AnimatePresence>
      {isOpen && profile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`QR independiente de ${storeName}`}
          className="fixed inset-0 z-[76] flex items-center justify-center p-4"
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#060B16]/72 backdrop-blur-sm"
          />

          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-md rounded-3xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden"
          >
            <div
              className="px-6 py-4 text-white flex items-center justify-between gap-3"
              style={{ backgroundColor: accentColorHex }}
            >
              <div className="flex items-center gap-2.5">
                <QrCode className="h-5 w-5" />
                <div>
                  <h3 className="font-display text-base font-bold leading-tight">
                    QR & NFC del catálogo
                  </h3>
                  <p className="text-[11px] text-white/85">{profile.industryLabel}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ventana QR"
                className="h-8 w-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-center">
              <div className="space-y-1">
                <p className="font-display text-lg font-bold text-slate-950">{storeName}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{profile.pitchNote}</p>
              </div>

              <div className="nexo-keep-light mx-auto w-56 h-56 rounded-2xl border-2 border-slate-200 bg-white p-3 flex items-center justify-center shadow-xs">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`Código QR para abrir ${storeName}`}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-slate-400">Generando QR…</span>
                )}
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-[11px] font-mono text-slate-600 break-all">
                {shareUrl}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span>{copied ? 'Enlace copiado' : 'Copiar para NFC'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={!qrDataUrl}
                  style={{ backgroundColor: accentColorHex }}
                  className="h-10 rounded-xl text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  <span>Descargar QR</span>
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                <Nfc className="h-3.5 w-3.5" />
                <span>Cada negocio cliente tiene su propio enlace, color, productos y QR.</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
