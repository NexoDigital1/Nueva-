import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileDown,
  Link2,
  Loader2,
  MessageCircle,
  Printer,
  QrCode,
  Scissors,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { OFFICIAL_NEXO_EMBLEM_SRC } from './NexoLogo.tsx';
import {
  exportOfficialQrPrintPdf,
  type QrPrintFormat,
  type QrPrintTheme,
} from '../utils/officialQrPrintPdf.ts';

interface NexoOfficialQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  brandName: string;
  officialWhatsapp: string;
}

type QrDestinationMode = 'app' | 'whatsapp' | 'custom';
type ModalViewMode = 'quick' | 'print';

const DEFAULT_PUBLIC_APP_URL =
  'https://ais-pre-5otjsj5dwi6h6udt2gkhon-77939428326.us-east1.run.app';

function cleanWaDigits(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (digits.length === 10) return `52${digits}`;
  return digits || '526862813710';
}

function validateWebUrl(raw: string): { valid: boolean; normalized: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: false, normalized: '' };
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (
      (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') ||
      !parsed.hostname.includes('.')
    ) {
      return { valid: false, normalized: '' };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return { valid: false, normalized: '' };
  }
}

interface PrintableQrCardProps {
  brandName: string;
  subtitle: string;
  url: string;
  whatsappDisplay: string;
  qrDataUrl: string;
  ctaTitle: string;
  ctaHelper: string;
  theme: QrPrintTheme;
  showCropMarks: boolean;
  showUrl: boolean;
  showWhatsapp: boolean;
  compact?: boolean;
}

const PrintableQrCard: React.FC<PrintableQrCardProps> = ({
  brandName,
  subtitle,
  url,
  whatsappDisplay,
  qrDataUrl,
  ctaTitle,
  ctaHelper,
  theme,
  showCropMarks,
  showUrl,
  showWhatsapp,
  compact = false,
}) => {
  const isDark = theme === 'dark';
  const shortUrl = url.replace(/^https?:\/\//i, '');

  return (
    <div
      className={`relative flex flex-col items-center justify-between text-center w-full h-full overflow-hidden ${
        compact ? 'p-3' : 'p-5 sm:p-6'
      } ${
        isDark
          ? 'bg-[#060B18] text-white'
          : 'bg-white text-slate-950'
      }`}
    >
      {/* Marco principal de la tarjeta */}
      <div
        className={`pointer-events-none absolute ${
          compact ? 'inset-1.5 border' : 'inset-2.5 border-2'
        } ${isDark ? 'border-sky-400' : 'border-slate-900'}`}
      />

      {/* Guía punteada de margen seguro */}
      {showCropMarks && (
        <div
          className={`pointer-events-none absolute ${
            compact ? 'inset-2.5' : 'inset-4'
          } border border-dashed ${
            isDark ? 'border-slate-600/80' : 'border-slate-300'
          }`}
        />
      )}

      {/* Encabezado */}
      <div className={`relative z-10 w-full ${compact ? 'pt-1 space-y-0.5' : 'pt-2 space-y-1'}`}>
        <div
          className={`font-mono font-bold uppercase tracking-[0.18em] ${
            compact ? 'text-[7px]' : 'text-[10px]'
          } ${isDark ? 'text-sky-400' : 'text-[#0284C7]'}`}
        >
          NEXO DIGITAL MEXICALI
        </div>
        <div
          className={`font-display font-black uppercase leading-tight truncate px-2 ${
            compact ? 'text-xs' : 'text-lg sm:text-xl'
          } ${isDark ? 'text-white' : 'text-slate-950'}`}
        >
          {brandName || 'NEXO DIGITAL'}
        </div>
        <div
          className={`leading-tight truncate px-2 ${
            compact ? 'text-[7.5px]' : 'text-[11px]'
          } ${isDark ? 'text-slate-300' : 'text-slate-600'}`}
        >
          {subtitle}
        </div>
      </div>

      {/* Contenedor blanco de alto contraste para escaneo infalible */}
      <div
        className={`relative z-10 w-[72%] aspect-square rounded-xl bg-white flex items-center justify-center ${
          compact ? 'p-1.5 my-1' : 'p-2.5 my-2.5'
        } ${isDark ? 'shadow-md' : 'border border-slate-200'}`}
      >
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt="Código QR real listo para impresión"
            className="w-full h-full object-contain"
          />
        ) : (
          <QrCode className="h-10 w-10 text-slate-300" />
        )}
      </div>

      {/* Llamado a la acción + pie */}
      <div className={`relative z-10 w-full ${compact ? 'pb-1 space-y-0.5' : 'pb-2 space-y-1'}`}>
        <div
          className={`font-display font-black uppercase tracking-wide leading-none ${
            compact ? 'text-xs' : 'text-xl sm:text-2xl'
          } ${isDark ? 'text-white' : 'text-slate-950'}`}
        >
          {ctaTitle || 'ESCANEA AQUÍ'}
        </div>
        <p
          className={`mx-auto max-w-[88%] leading-snug ${
            compact ? 'text-[7px] line-clamp-1' : 'text-[10.5px] line-clamp-2'
          } ${isDark ? 'text-slate-300' : 'text-slate-600'}`}
        >
          {ctaHelper || 'Apunta la cámara de tu celular para abrir al instante.'}
        </p>

        {(showWhatsapp && whatsappDisplay) || (showUrl && shortUrl) ? (
          <div className={`${compact ? 'pt-0.5 space-y-0' : 'pt-1.5 space-y-0.5'}`}>
            {showWhatsapp && whatsappDisplay && (
              <div
                className={`font-bold ${
                  compact ? 'text-[7px]' : 'text-[10.5px]'
                } ${isDark ? 'text-sky-300' : 'text-[#0284C7]'}`}
              >
                WhatsApp: {whatsappDisplay}
              </div>
            )}
            {showUrl && shortUrl && (
              <div
                className={`font-mono truncate px-2 ${
                  compact ? 'text-[6px]' : 'text-[8.5px]'
                } ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
              >
                {shortUrl}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export const NexoOfficialQrModal: React.FC<NexoOfficialQrModalProps> = ({
  isOpen,
  onClose,
  brandName,
  officialWhatsapp,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [viewMode, setViewMode] = useState<ModalViewMode>('quick');
  const [mode, setMode] = useState<QrDestinationMode>('app');
  const [customUrl, setCustomUrl] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  // Configuración de vista de impresión
  const [printFormat, setPrintFormat] = useState<QrPrintFormat>('a5');
  const [printTheme, setPrintTheme] = useState<QrPrintTheme>('dark');
  const [ctaTitle, setCtaTitle] = useState('ESCANEA AQUÍ');
  const [ctaHelper, setCtaHelper] = useState(
    'Apunta la cámara de tu celular para abrir al instante.'
  );
  const [showCropMarks, setShowCropMarks] = useState(true);
  const [showUrlOnPrint, setShowUrlOnPrint] = useState(true);
  const [showWhatsappOnPrint, setShowWhatsappOnPrint] = useState(true);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isDownloadingPng, setIsDownloadingPng] = useState(false);
  const [downloadedPng, setDownloadedPng] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const whatsappDirectUrl = useMemo(() => {
    const phone = cleanWaDigits(officialWhatsapp);
    const msg = `Hola ${brandName}, escaneé su código QR y me gustaría recibir información.`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  }, [officialWhatsapp, brandName]);

  const resolvedTarget = useMemo(() => {
    if (mode === 'app') {
      return { valid: true, url: DEFAULT_PUBLIC_APP_URL, subtitle: 'App pública oficial de NEXO' };
    }
    if (mode === 'whatsapp') {
      return {
        valid: true,
        url: whatsappDirectUrl,
        subtitle: `WhatsApp Oficial · ${officialWhatsapp || 'NEXO'}`,
      };
    }
    const checked = validateWebUrl(customUrl);
    return {
      valid: checked.valid,
      url: checked.normalized,
      subtitle: 'Enlace personalizado',
    };
  }, [mode, customUrl, whatsappDirectUrl, officialWhatsapp]);

  useEffect(() => {
    if (!isOpen || !resolvedTarget.valid || !resolvedTarget.url) {
      setQrDataUrl('');
      return;
    }
    let active = true;
    QRCode.toDataURL(resolvedTarget.url, {
      width: 1200,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: { dark: '#060A14', light: '#FFFFFF' },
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
  }, [isOpen, resolvedTarget.valid, resolvedTarget.url]);

  useEffect(() => {
    setDownloadedPng(false);
    setDownloadError(null);
  }, [mode, resolvedTarget.url, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleCopyLink = async () => {
    if (!resolvedTarget.valid) return;
    try {
      await navigator.clipboard.writeText(resolvedTarget.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignorar si el navegador no permite portapapeles
    }
  };

  const handleDownloadCleanPng = async () => {
    if (!resolvedTarget.valid || isDownloadingPng) return;
    setIsDownloadingPng(true);
    setDownloadError(null);
    try {
      const dataUrl = await QRCode.toDataURL(resolvedTarget.url, {
        width: 2400,
        margin: 4,
        errorCorrectionLevel: 'H',
        color: { dark: '#060A14', light: '#FFFFFF' },
      });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `QR-OFICIAL-NEXO-${mode}-2400px.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setDownloadedPng(true);
      window.setTimeout(() => setDownloadedPng(false), 2200);
    } catch {
      setDownloadError('No se pudo generar el PNG en alta resolución. Inténtalo de nuevo.');
    } finally {
      setIsDownloadingPng(false);
    }
  };

  const handleDownloadCleanSvg = async () => {
    if (!resolvedTarget.valid) return;
    const svgString = await QRCode.toString(resolvedTarget.url, {
      type: 'svg',
      margin: 2,
      errorCorrectionLevel: 'H',
      color: { dark: '#060A14', light: '#FFFFFF' },
    });
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QR-OFICIAL-NEXO-${mode}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadCardPng = async () => {
    if (!resolvedTarget.valid || !qrDataUrl) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1440;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 1440);
    grad.addColorStop(0, '#050B1A');
    grad.addColorStop(0.55, '#09152E');
    grad.addColorStop(1, '#040916');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1440);

    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 6;
    ctx.strokeRect(42, 42, 996, 1356);

    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NEXO DIGITAL MEXICALI', 540, 145);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText(brandName || 'NEXO DIGITAL', 540, 215);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '26px sans-serif';
    ctx.fillText(resolvedTarget.subtitle, 540, 265);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(150, 330, 780, 780);

    const qrImg = new Image();
    qrImg.crossOrigin = 'anonymous';
    await new Promise<void>((resolve) => {
      qrImg.onload = () => resolve();
      qrImg.onerror = () => resolve();
      qrImg.src = qrDataUrl;
    });
    ctx.drawImage(qrImg, 180, 360, 720, 720);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 56px sans-serif';
    ctx.fillText('ESCANEA AQUÍ', 540, 1210);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '24px sans-serif';
    ctx.fillText('Apunta la cámara de tu celular para abrir al instante', 540, 1265);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `TARJETA-QR-NEXO-${mode}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleTriggerPrint = () => {
    if (!resolvedTarget.valid || !qrDataUrl) return;
    const cleanup = () => {
      document.body.classList.remove('nexo-printing-official-qr');
      window.removeEventListener('afterprint', cleanup);
    };
    document.body.classList.add('nexo-printing-official-qr');
    window.addEventListener('afterprint', cleanup);
    window.setTimeout(() => {
      window.print();
    }, 60);
    // Respaldo por si algún navegador no dispara afterprint
    window.setTimeout(cleanup, 2500);
  };

  const handleDownloadPrintPdf = async () => {
    if (!resolvedTarget.valid) return;
    setIsExportingPdf(true);
    try {
      await exportOfficialQrPrintPdf({
        url: resolvedTarget.url,
        brandName: brandName || 'NEXO DIGITAL',
        subtitle: resolvedTarget.subtitle,
        ctaTitle,
        ctaHelper,
        whatsappDisplay: officialWhatsapp,
        showUrl: showUrlOnPrint,
        showWhatsapp: showWhatsappOnPrint,
        showCropMarks,
        format: printFormat,
        theme: printTheme,
        modeSlug: mode,
      });
    } finally {
      setIsExportingPdf(false);
    }
  };

  const cardAspectClass =
    printFormat === 'postcard' ? 'aspect-[2/3]' : 'aspect-[148/210]';

  const printPortalContent =
    isOpen && resolvedTarget.valid && qrDataUrl && typeof document !== 'undefined'
      ? createPortal(
          <div id="nexo-qr-print-root" aria-hidden="true">
            {printFormat === 'letter_grid' ? (
              <div className="w-[196mm] grid grid-cols-2 gap-[10mm] mx-auto">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className={`aspect-[88/120] overflow-hidden ${
                      showCropMarks ? 'outline outline-1 outline-dashed outline-slate-400 outline-offset-[2mm]' : ''
                    }`}
                  >
                    <PrintableQrCard
                      brandName={brandName}
                      subtitle={resolvedTarget.subtitle}
                      url={resolvedTarget.url}
                      whatsappDisplay={officialWhatsapp}
                      qrDataUrl={qrDataUrl}
                      ctaTitle={ctaTitle}
                      ctaHelper={ctaHelper}
                      theme={printTheme}
                      showCropMarks={showCropMarks}
                      showUrl={showUrlOnPrint}
                      showWhatsapp={showWhatsappOnPrint}
                      compact
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div
                className={`mx-auto overflow-hidden ${
                  printFormat === 'a5' ? 'w-[136mm] h-[194mm]' : 'w-[96mm] h-[144mm]'
                } ${
                  showCropMarks ? 'outline outline-1 outline-dashed outline-slate-400 outline-offset-[2.5mm]' : ''
                }`}
              >
                <PrintableQrCard
                  brandName={brandName}
                  subtitle={resolvedTarget.subtitle}
                  url={resolvedTarget.url}
                  whatsappDisplay={officialWhatsapp}
                  qrDataUrl={qrDataUrl}
                  ctaTitle={ctaTitle}
                  ctaHelper={ctaHelper}
                  theme={printTheme}
                  showCropMarks={showCropMarks}
                  showUrl={showUrlOnPrint}
                  showWhatsapp={showWhatsappOnPrint}
                />
              </div>
            )}
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Código QR Oficial NEXO"
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-[#060B16]/75 backdrop-blur-sm"
            />

            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.96, y: 12 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              className={`relative z-10 w-full max-h-[92dvh] rounded-3xl bg-[#060B16] text-white border border-sky-400/35 shadow-2xl flex flex-col overflow-hidden transition-all duration-200 ${
                viewMode === 'print' ? 'max-w-3xl' : 'max-w-md'
              }`}
            >
              {/* Cabecera */}
              <div className="shrink-0 px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={OFFICIAL_NEXO_EMBLEM_SRC}
                    alt={brandName}
                    className="h-9 w-9 rounded-xl object-cover border border-sky-400/40 shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-white leading-tight truncate">
                      Código QR Oficial
                    </h3>
                    <p className="text-[11px] text-cyan-300 truncate">
                      {resolvedTarget.subtitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar código QR"
                  className="h-9 w-9 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-300 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {/* Switch principal: Vista rápida | Vista de impresión */}
                <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-900/90 border border-slate-800 p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode('quick')}
                    className={`h-9 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      viewMode === 'quick'
                        ? 'bg-white text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    <span>Vista rápida</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('print')}
                    className={`h-9 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      viewMode === 'print'
                        ? 'bg-[#0284C7] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Vista de impresión</span>
                  </button>
                </div>

                {/* Pestañas de destino */}
                <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-900 p-1">
                  {(
                    [
                      { id: 'app', label: 'App NEXO', icon: QrCode },
                      { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
                      { id: 'custom', label: 'Otro link', icon: Link2 },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    const active = mode === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setMode(item.id)}
                        className={`h-9 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          active
                            ? 'bg-sky-500/20 text-cyan-200 border border-sky-400/40'
                            : 'text-slate-300 hover:text-white border border-transparent'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                {mode === 'custom' && (
                  <input
                    type="url"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder="https://tunegocio.com"
                    className="w-full h-10 rounded-xl bg-slate-900 border border-slate-700 px-3.5 text-xs font-mono text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                )}

                {viewMode === 'quick' ? (
                  <>
                    {/* Bloque QR blanco puro de alto contraste */}
                    <div className="nexo-keep-light mx-auto max-w-[260px] rounded-2xl bg-white p-3.5 shadow-xl text-center space-y-2">
                      {resolvedTarget.valid && qrDataUrl ? (
                        <>
                          <img
                            src={qrDataUrl}
                            alt="Código QR real escaneable"
                            className="w-full aspect-square object-contain rounded-lg"
                          />
                          <div className="font-display text-sm font-black tracking-wide text-slate-950">
                            ESCANEA AQUÍ
                          </div>
                        </>
                      ) : (
                        <div className="w-full aspect-square rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center p-4 text-center gap-2 text-slate-500">
                          <QrCode className="h-10 w-10 text-slate-400" />
                          <span className="text-xs font-semibold">
                            {mode === 'custom'
                              ? 'Escribe un enlace válido (https://...) para generar el QR real.'
                              : 'Generando código QR...'}
                          </span>
                        </div>
                      )}
                    </div>

                    {resolvedTarget.valid && (
                      <div className="flex items-center gap-2 rounded-xl bg-slate-900 border border-slate-800 px-3 py-2">
                        <span className="flex-1 text-[11px] font-mono text-slate-300 truncate">
                          {resolvedTarget.url}
                        </span>
                        <a
                          href={resolvedTarget.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Abrir enlace"
                          className="text-cyan-400 hover:text-cyan-300 shrink-0"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    )}

                    {/* Botones de descarga y copiado */}
                    <div className="space-y-2">
                      <button
                        type="button"
                        disabled={!resolvedTarget.valid || !qrDataUrl || isDownloadingPng}
                        onClick={() => void handleDownloadCleanPng()}
                        className="w-full h-11 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-45 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        {isDownloadingPng ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Generando PNG (2400px)…</span>
                          </>
                        ) : downloadedPng ? (
                          <>
                            <Check className="h-4 w-4 text-emerald-300" />
                            <span>¡QR PNG descargado!</span>
                          </>
                        ) : (
                          <>
                            <Download className="h-4 w-4" />
                            <span>Descargar QR PNG Alta Res. (2400px)</span>
                          </>
                        )}
                      </button>

                      {downloadError && (
                        <p className="text-[11px] text-rose-400 text-center" role="alert">
                          {downloadError}
                        </p>
                      )}

                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          disabled={!resolvedTarget.valid || !qrDataUrl}
                          onClick={() => void handleDownloadCardPng()}
                          className="h-9 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 disabled:opacity-45 text-xs font-semibold text-slate-200 cursor-pointer"
                        >
                          Tarjeta PNG
                        </button>
                        <button
                          type="button"
                          disabled={!resolvedTarget.valid}
                          onClick={() => void handleDownloadCleanSvg()}
                          className="h-9 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 disabled:opacity-45 text-xs font-semibold text-slate-200 cursor-pointer"
                        >
                          SVG imprenta
                        </button>
                        <button
                          type="button"
                          disabled={!resolvedTarget.valid}
                          onClick={() => void handleCopyLink()}
                          className="h-9 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 disabled:opacity-45 text-xs font-semibold text-slate-200 inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          {copied ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>{copied ? 'Copiado' : 'Copiar'}</span>
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  /* VISTA DE IMPRESIÓN OPTIMIZADA */
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                    {/* Previsualización fiel de la hoja o tarjeta */}
                    <div className="md:col-span-6 rounded-2xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col items-center gap-2.5">
                      <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span>
                          {printFormat === 'a5'
                            ? 'Mostrador A5 · 148 × 210 mm'
                            : printFormat === 'postcard'
                              ? 'Tarjeta · 10 × 15 cm'
                              : 'Hoja Carta · 4 tarjetas'}
                        </span>
                        <span>{printTheme === 'dark' ? 'Negro NEXO' : 'Ahorro tinta'}</span>
                      </div>

                      {!resolvedTarget.valid || !qrDataUrl ? (
                        <div className="w-full aspect-[148/210] rounded-xl border-2 border-dashed border-slate-700 flex items-center justify-center p-6 text-center text-xs text-slate-400">
                          {mode === 'custom'
                            ? 'Escribe un enlace válido (https://...) para previsualizar la impresión.'
                            : 'Generando vista previa…'}
                        </div>
                      ) : printFormat === 'letter_grid' ? (
                        <div className="w-full max-w-[300px] aspect-[215.9/279.4] bg-white rounded-lg p-3 shadow-2xl flex flex-col justify-between">
                          <div className="grid grid-cols-2 gap-2 flex-1">
                            {[0, 1, 2, 3].map((idx) => (
                              <div
                                key={idx}
                                className={`overflow-hidden ${
                                  showCropMarks
                                    ? 'outline outline-1 outline-dashed outline-slate-400 outline-offset-1'
                                    : ''
                                }`}
                              >
                                <PrintableQrCard
                                  brandName={brandName}
                                  subtitle={resolvedTarget.subtitle}
                                  url={resolvedTarget.url}
                                  whatsappDisplay={officialWhatsapp}
                                  qrDataUrl={qrDataUrl}
                                  ctaTitle={ctaTitle}
                                  ctaHelper={ctaHelper}
                                  theme={printTheme}
                                  showCropMarks={showCropMarks}
                                  showUrl={showUrlOnPrint}
                                  showWhatsapp={showWhatsappOnPrint}
                                  compact
                                />
                              </div>
                            ))}
                          </div>
                          <div className="pt-1.5 text-center text-[7px] font-mono text-slate-500 flex items-center justify-center gap-1">
                            <Scissors className="h-2.5 w-2.5" />
                            <span>Imprimir al 100% de escala sin ajustar</span>
                          </div>
                        </div>
                      ) : (
                        <div
                          className={`w-full max-w-[270px] ${cardAspectClass} rounded-lg overflow-hidden shadow-2xl ${
                            showCropMarks
                              ? 'ring-1 ring-dashed ring-slate-400 ring-offset-4 ring-offset-white bg-white'
                              : ''
                          }`}
                        >
                          <PrintableQrCard
                            brandName={brandName}
                            subtitle={resolvedTarget.subtitle}
                            url={resolvedTarget.url}
                            whatsappDisplay={officialWhatsapp}
                            qrDataUrl={qrDataUrl}
                            ctaTitle={ctaTitle}
                            ctaHelper={ctaHelper}
                            theme={printTheme}
                            showCropMarks={showCropMarks}
                            showUrl={showUrlOnPrint}
                            showWhatsapp={showWhatsappOnPrint}
                          />
                        </div>
                      )}
                    </div>

                    {/* Controles de impresión */}
                    <div className="md:col-span-6 space-y-4">
                      {/* Formato */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                          Formato de impresión
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(
                            [
                              { id: 'a5', label: 'A5 Stand' },
                              { id: 'postcard', label: '10×15 cm' },
                              { id: 'letter_grid', label: 'Carta (4x)' },
                            ] as const
                          ).map((fmt) => (
                            <button
                              key={fmt.id}
                              type="button"
                              onClick={() => setPrintFormat(fmt.id)}
                              className={`h-9 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                                printFormat === fmt.id
                                  ? 'bg-[#0284C7] border-sky-400 text-white'
                                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                              }`}
                            >
                              {fmt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Acabado de tinta */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                          Estilo de tinta
                        </label>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPrintTheme('dark')}
                            className={`h-9 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                              printTheme === 'dark'
                                ? 'bg-slate-800 border-sky-400 text-white'
                                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                            }`}
                          >
                            Negro oficial NEXO
                          </button>
                          <button
                            type="button"
                            onClick={() => setPrintTheme('light')}
                            className={`h-9 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                              printTheme === 'light'
                                ? 'bg-white border-white text-slate-950'
                                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                            }`}
                          >
                            Blanco ahorro tinta
                          </button>
                        </div>
                      </div>

                      {/* Textos editables */}
                      <div className="space-y-2">
                        <div className="space-y-1">
                          <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                            Llamado a la acción
                          </label>
                          <input
                            type="text"
                            maxLength={28}
                            value={ctaTitle}
                            onChange={(e) => setCtaTitle(e.target.value)}
                            className="w-full h-9 rounded-lg bg-slate-900 border border-slate-700 px-3 text-xs font-bold text-white focus:border-cyan-400 focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                            Instrucción breve
                          </label>
                          <input
                            type="text"
                            maxLength={85}
                            value={ctaHelper}
                            onChange={(e) => setCtaHelper(e.target.value)}
                            className="w-full h-9 rounded-lg bg-slate-900 border border-slate-700 px-3 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Opciones visuales */}
                      <div className="space-y-2 rounded-xl bg-slate-900/70 border border-slate-800 p-3">
                        <label className="flex items-center justify-between gap-2 text-xs text-slate-200 cursor-pointer">
                          <span>Guías de corte y margen seguro</span>
                          <input
                            type="checkbox"
                            checked={showCropMarks}
                            onChange={(e) => setShowCropMarks(e.target.checked)}
                            className="h-4 w-4 accent-[#0284C7]"
                          />
                        </label>
                        <label className="flex items-center justify-between gap-2 text-xs text-slate-200 cursor-pointer">
                          <span>Mostrar WhatsApp en el pie</span>
                          <input
                            type="checkbox"
                            checked={showWhatsappOnPrint}
                            onChange={(e) => setShowWhatsappOnPrint(e.target.checked)}
                            className="h-4 w-4 accent-[#0284C7]"
                          />
                        </label>
                        <label className="flex items-center justify-between gap-2 text-xs text-slate-200 cursor-pointer">
                          <span>Mostrar enlace legible</span>
                          <input
                            type="checkbox"
                            checked={showUrlOnPrint}
                            onChange={(e) => setShowUrlOnPrint(e.target.checked)}
                            className="h-4 w-4 accent-[#0284C7]"
                          />
                        </label>
                      </div>

                      {/* Acciones de impresión */}
                      <div className="space-y-2 pt-1">
                        <button
                          type="button"
                          disabled={!resolvedTarget.valid || !qrDataUrl}
                          onClick={handleTriggerPrint}
                          className="w-full h-11 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-45 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          <Printer className="h-4 w-4" />
                          <span>Imprimir ahora</span>
                        </button>

                        <button
                          type="button"
                          disabled={!resolvedTarget.valid || !qrDataUrl || isExportingPdf}
                          onClick={() => void handleDownloadPrintPdf()}
                          className="w-full h-10 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-45 text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          {isExportingPdf ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span>Generando PDF de imprenta…</span>
                            </>
                          ) : (
                            <>
                              <FileDown className="h-4 w-4" />
                              <span>Descargar PDF para imprenta</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={!resolvedTarget.valid || !qrDataUrl || isDownloadingPng}
                          onClick={() => void handleDownloadCleanPng()}
                          className="w-full h-10 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 disabled:opacity-45 text-slate-100 text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          {isDownloadingPng ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span>Generando PNG (2400px)…</span>
                            </>
                          ) : downloadedPng ? (
                            <>
                              <Check className="h-4 w-4 text-emerald-400" />
                              <span>¡QR PNG descargado!</span>
                            </>
                          ) : (
                            <>
                              <Download className="h-4 w-4" />
                              <span>Descargar QR PNG Alta Res. (2400px)</span>
                            </>
                          )}
                        </button>

                        {downloadError && (
                          <p className="text-[11px] text-rose-400 text-center" role="alert">
                            {downloadError}
                          </p>
                        )}

                        <p className="text-[11px] text-slate-400 leading-relaxed text-center">
                          Consejo: imprime al <strong>100% de escala</strong> (sin &ldquo;ajustar a página&rdquo;) para respetar las medidas reales y el contraste del QR.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {printPortalContent}
    </>
  );
};
