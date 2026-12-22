import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  QrCode,
  Radio,
  Smartphone,
  Sparkles,
  Store,
} from 'lucide-react';
import { OFFICIAL_NEXO_EMBLEM_SRC } from './NexoLogo.tsx';

interface AdminQrNfcStudioSectionProps {
  brandName: string;
  officialWhatsapp: string;
}

const DEFAULT_PUBLIC_APP_URL =
  'https://ais-pre-5otjsj5dwi6h6udt2gkhon-77939428326.us-east1.run.app';

function cleanDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `52${digits}`;
  return digits || '526864173869';
}

export const AdminQrNfcStudioSection: React.FC<
  AdminQrNfcStudioSectionProps
> = ({ brandName, officialWhatsapp }) => {
  const currentOriginUrl = useMemo(() => {
    if (
      typeof window !== 'undefined' &&
      window.location.origin &&
      !window.location.origin.includes('localhost')
    ) {
      return window.location.origin;
    }
    return DEFAULT_PUBLIC_APP_URL;
  }, []);

  const [qrPresetMode, setQrPresetMode] = useState<
    'agency-web' | 'whatsapp-direct' | 'client-custom'
  >('agency-web');
  const [targetUrl, setTargetUrl] = useState<string>(DEFAULT_PUBLIC_APP_URL);
  const [plaqueBusinessName, setPlaqueBusinessName] = useState<string>(
    brandName || 'NEXO DIGITAL MEXICALI'
  );
  const [plaqueSubtitle, setPlaqueSubtitle] = useState<string>(
    'Soluciones Digitales · Mini Apps · Placas NFC'
  );
  const [plaqueCallToAction, setPlaqueCallToAction] = useState<string>(
    'Acerca tu celular al chip NFC o escanea este código QR'
  );
  const [qrAccentHex, setQrAccentHex] = useState<string>('#0284C7');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [nfcWriteStatus, setNfcWriteStatus] = useState<{
    type: 'idle' | 'writing' | 'success' | 'info';
    message: string;
  }>({ type: 'idle', message: '' });

  const whatsappDirectLink = useMemo(() => {
    const phone = cleanDigits(officialWhatsapp);
    const msg = `Hola ${brandName}, escaneé su placa inteligente NFC / QR en Mexicali y me gustaría recibir información.`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  }, [officialWhatsapp, brandName]);

  const handleSelectPreset = (
    mode: 'agency-web' | 'whatsapp-direct' | 'client-custom'
  ) => {
    setQrPresetMode(mode);
    if (mode === 'agency-web') {
      setTargetUrl(DEFAULT_PUBLIC_APP_URL);
      setPlaqueBusinessName(brandName || 'NEXO DIGITAL MEXICALI');
      setPlaqueSubtitle('Agencia de Mini Apps, IA & Placas NFC · Mexicali');
      setPlaqueCallToAction(
        'Acerca tu celular al chip NFC o escanea para ver tu demo en 0.3s'
      );
    } else if (mode === 'whatsapp-direct') {
      setTargetUrl(whatsappDirectLink);
      setPlaqueBusinessName(`${brandName} · Atención Directa`);
      setPlaqueSubtitle(`WhatsApp Oficial Mexicali · ${officialWhatsapp}`);
      setPlaqueCallToAction(
        'Escanea o acerca tu celular para abrir nuestro WhatsApp al instante'
      );
    } else {
      setTargetUrl(`${currentOriginUrl}/#constructor-en-vivo`);
      setPlaqueBusinessName('Asadero & Tacos La Rumorosa');
      setPlaqueSubtitle('Menú Digital & Pedidos sin Comisión · Mexicali');
      setPlaqueCallToAction(
        'Acerca tu iPhone o Android o escanea el QR para pedir por WhatsApp'
      );
    }
  };

  useEffect(() => {
    let active = true;
    const valueToEncode = targetUrl.trim() || DEFAULT_PUBLIC_APP_URL;
    QRCode.toDataURL(valueToEncode, {
      width: 1200,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#060A14',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        // Fallback silencioso
      });
    return () => {
      active = false;
    };
  }, [targetUrl]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl.trim());
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleDownloadQrOnlyPng = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    const cleanSlug = plaqueBusinessName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    link.download = `qr-nexo-${cleanSlug || 'mexicali'}-1200px.png`;
    link.href = qrDataUrl;
    link.click();
  };

  const handleDownloadFullPlaquePng = () => {
    if (!qrDataUrl) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1550;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fondo Negro Obsidiana Nexo
    const bgGrad = ctx.createLinearGradient(0, 0, 1200, 1550);
    bgGrad.addColorStop(0, '#050914');
    bgGrad.addColorStop(0.5, '#0B1325');
    bgGrad.addColorStop(1, '#04070E');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1200, 1550);

    // Borde exterior con acento
    ctx.strokeStyle = qrAccentHex;
    ctx.lineWidth = 12;
    ctx.strokeRect(36, 36, 1128, 1478);

    // Encabezado superior
    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NEXO CONNECT · PLACA INTELIGENTE NFC + QR', 600, 130);

    // Nombre del Negocio
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText(plaqueBusinessName.slice(0, 34), 600, 230);

    // Subtítulo
    ctx.fillStyle = '#BAE6FD';
    ctx.font = '32px sans-serif';
    ctx.fillText(plaqueSubtitle.slice(0, 52), 600, 290);

    // Marco blanco para el QR
    const qrImg = new Image();
    qrImg.onload = () => {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(220, 350, 760, 760, 44);
      ctx.fill();

      ctx.drawImage(qrImg, 250, 380, 700, 700);

      // Etiqueta NFC + QR debajo
      ctx.fillStyle = '#F59E0B';
      ctx.font = 'bold 36px monospace';
      ctx.fillText('⚡ TOQUE NFC 0.3s  |  📷 ESCANEO QR CON CÁMARA', 600, 1200);

      // Instrucción de llamada a la acción
      ctx.fillStyle = '#E2E8F0';
      ctx.font = 'bold 32px sans-serif';
      ctx.fillText(plaqueCallToAction.slice(0, 62), 600, 1280);

      // Pie de placa
      ctx.fillStyle = '#94A3B8';
      ctx.font = '26px monospace';
      ctx.fillText(
        `${brandName.toUpperCase()} · MEXICALI, B.C. · CHIP NTAG215`,
        600,
        1430
      );

      const link = document.createElement('a');
      const cleanSlug = plaqueBusinessName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      link.download = `placa-nexo-connect-${cleanSlug || 'mexicali'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    qrImg.src = qrDataUrl;
  };

  const handleWritePhysicalNfcChip = async () => {
    const win = window as unknown as {
      NDEFReader?: new () => {
        write: (message: {
          records: Array<{ recordType: string; data: string }>;
        }) => Promise<void>;
      };
    };

    if (!win.NDEFReader) {
      await handleCopyUrl();
      setNfcWriteStatus({
        type: 'info',
        message:
          'Enlace copiado al portapapeles. Para grabarlo en tu chip NTAG215 desde iPhone o Android: abre la app gratuita "NFC Tools" → Escribir → Añadir registro → URL → Pega este enlace y acerca tu placa NFC.',
      });
      return;
    }

    try {
      setNfcWriteStatus({
        type: 'writing',
        message:
          'Acerca ahora mismo la Placa o Sticker NFC NTAG215 a la parte trasera de tu celular para grabarlo...',
      });
      const ndef = new win.NDEFReader();
      await ndef.write({
        records: [{ recordType: 'url', data: targetUrl.trim() }],
      });
      setNfcWriteStatus({
        type: 'success',
        message:
          '¡Chip NFC NTAG215 grabado con éxito! Al acercar cualquier iPhone o Android abrirá tu enlace en 0.3 segundos.',
      });
    } catch {
      await handleCopyUrl();
      setNfcWriteStatus({
        type: 'info',
        message:
          'Enlace copiado. Si tu navegador no tiene permiso Web NFC activo, abre la app gratuita "NFC Tools" → Escribir → URL → Pega el enlace y toca tu chip NTAG215.',
      });
    }
  };

  return (
    <div className="space-y-6 text-white">
      {/* Encabezado explicativo claro */}
      <div className="rounded-3xl bg-gradient-to-r from-[#071126] via-[#0B1936] to-[#071324] border border-cyan-500/40 p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 font-mono text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5">
            <QrCode className="h-3.5 w-3.5" />
            <span>ESTUDIO DE IMPRESIÓN QR + GRABADO NFC NTAG215</span>
          </span>
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-mono text-[11px] font-bold">
            100% ESCANEABLE CON CUALQUIER CÁMARA
          </span>
        </div>

        <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white">
          Genera y descarga tu Código QR real y programa tus Placas NFC en 1 clic
        </h3>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Aquí tienes el código QR real de tu plataforma publicada (o de cualquier cliente que atiendas en Mexicali). Puedes **escanearlo ahora mismo con la cámara de tu celular**, descargarlo en alta resolución para imprenta/acrílico o copiar el enlace exacto para grabarlo en tus chips **NFC NTAG215**.
        </p>
      </div>

      {/* Selector rápido de qué quieres convertir en QR + NFC */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => handleSelectPreset('agency-web')}
          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
            qrPresetMode === 'agency-web'
              ? 'bg-sky-500/20 border-cyan-400 text-white shadow-lg'
              : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
          }`}
        >
          <div className="text-xs font-mono font-bold text-cyan-300">
            OPCIÓN 1 · TU AGENCIA
          </div>
          <div className="font-display text-sm font-extrabold mt-0.5">
            QR de Nexo Digital Mexicali
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Abre tu plataforma oficial publicada en vivo para mostrarla en tu tarjeta o placa demo.
          </p>
        </button>

        <button
          type="button"
          onClick={() => handleSelectPreset('whatsapp-direct')}
          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
            qrPresetMode === 'whatsapp-direct'
              ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-lg'
              : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
          }`}
        >
          <div className="text-xs font-mono font-bold text-emerald-300">
            OPCIÓN 2 · WHATSAPP DIRECTO
          </div>
          <div className="font-display text-sm font-extrabold mt-0.5">
            QR a tu WhatsApp ({officialWhatsapp})
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Al escanearlo abre conversación directa en tu WhatsApp con mensaje de cotización listo.
          </p>
        </button>

        <button
          type="button"
          onClick={() => handleSelectPreset('client-custom')}
          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
            qrPresetMode === 'client-custom'
              ? 'bg-amber-500/20 border-amber-400 text-white shadow-lg'
              : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
          }`}
        >
          <div className="text-xs font-mono font-bold text-amber-300">
            OPCIÓN 3 · PARA UN CLIENTE
          </div>
          <div className="font-display text-sm font-extrabold mt-0.5">
            QR + Placa Personalizada de Cliente
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Pon el nombre y enlace de cualquier negocio en Mexicali y descarga su placa lista para imprimir.
          </p>
        </button>
      </div>

      {/* Grid Principal:Formulario de Configuración + Vista Previa de Placa con QR Real Escaneable */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna Izquierda: Configuración del QR y Pasos de Grabado NFC */}
        <div className="lg:col-span-7 rounded-3xl bg-slate-900/90 border border-slate-800 p-5 sm:p-6 space-y-5">
          <div className="space-y-3">
            <label className="block text-xs font-mono font-bold text-cyan-300 uppercase">
              1. Enlace (URL) que abrirá el Código QR y el Chip NFC
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://..."
                className="flex-1 rounded-xl bg-black/80 border border-cyan-500/40 focus:border-cyan-400 px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopyUrl}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                {copiedUrl ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    <span className="text-emerald-300">¡Enlace Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-cyan-300" />
                    <span>Copiar Enlace</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6">
              <label className="block text-xs font-mono font-bold text-slate-300 mb-1">
                2. Nombre impreso en la Placa
              </label>
              <div className="relative">
                <Store className="h-4 w-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={plaqueBusinessName}
                  onChange={(e) => setPlaqueBusinessName(e.target.value)}
                  className="w-full rounded-xl bg-black/80 border border-slate-700 focus:border-cyan-400 pl-9 pr-3 py-2 text-xs font-bold text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="sm:col-span-4">
              <label className="block text-xs font-mono font-bold text-slate-300 mb-1">
                Subtítulo / Giro en Mexicali
              </label>
              <input
                type="text"
                value={plaqueSubtitle}
                onChange={(e) => setPlaqueSubtitle(e.target.value)}
                className="w-full rounded-xl bg-black/80 border border-slate-700 focus:border-cyan-400 px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-mono font-bold text-slate-300 mb-1">
                Color Borde
              </label>
              <input
                type="color"
                value={qrAccentHex}
                onChange={(e) => setQrAccentHex(e.target.value)}
                className="h-9 w-full rounded-xl bg-black/80 border border-slate-700 p-1 cursor-pointer"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-bold text-slate-300 mb-1">
              3. Instrucción inferior para el cliente en mostrador
            </label>
            <input
              type="text"
              value={plaqueCallToAction}
              onChange={(e) => setPlaqueCallToAction(e.target.value)}
              className="w-full rounded-xl bg-black/80 border border-slate-700 focus:border-cyan-400 px-3.5 py-2 text-xs text-white focus:outline-none"
            />
          </div>

          {/* Botones de Descarga para Imprenta y Grabado NFC */}
          <div className="pt-2 border-t border-slate-800 space-y-3">
            <div className="text-xs font-mono font-bold text-amber-300 uppercase">
              4. Descargar para Imprimir o Grabar en Chip Físico NFC
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadFullPlaquePng}
                className="py-3 px-4 rounded-2xl nexo-gold-cta text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>Descargar Placa Completa (PNG)</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadQrOnlyPng}
                className="py-3 px-4 rounded-2xl bg-white hover:bg-slate-100 text-[#090C12] text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <QrCode className="h-4 w-4 text-[#0284C7] shrink-0" />
                <span>Descargar Solo QR (1200×1200 px)</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleWritePhysicalNfcChip}
              className="w-full py-3 px-4 rounded-2xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Radio className="h-4 w-4 text-cyan-300 animate-pulse shrink-0" />
              <span>
                Grabar este Enlace en Chip Físico NFC NTAG215 (o Copiar para NFC Tools)
              </span>
            </button>

            {nfcWriteStatus.type !== 'idle' && (
              <div
                className={`rounded-2xl p-3.5 border text-xs leading-relaxed ${
                  nfcWriteStatus.type === 'success'
                    ? 'bg-emerald-950/80 border-emerald-400/50 text-emerald-200'
                    : 'bg-sky-950/80 border-cyan-400/50 text-cyan-100'
                }`}
              >
                {nfcWriteStatus.message}
              </div>
            )}
          </div>

          {/* Guía rápida de 3 pasos para hacer la placa física en Mexicali */}
          <div className="rounded-2xl bg-black/60 border border-slate-800 p-4 space-y-2">
            <div className="text-xs font-mono font-extrabold text-cyan-300 uppercase flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              <span>¿CÓMO ARMAR TU PLACA FÍSICA EN MEXICALI EN 3 PASOS?</span>
            </div>
            <ol className="text-xs text-slate-300 space-y-1.5 list-decimal list-inside">
              <li>
                <strong>Imprime el QR:</strong> Haz clic en{' '}
                <strong className="text-white">Descargar Placa Completa (PNG)</strong> e imprímela en acrílico, PVC o tarjeta de presentación.
              </li>
              <li>
                <strong>Pega el sticker NFC NTAG215:</strong> Coloca un sticker o tarjeta NTAG215 detrás del acrílico.
              </li>
              <li>
                <strong>Graba el enlace en 3 segundos:</strong> En tu iPhone o Android abre la app gratuita{' '}
                <strong className="text-cyan-300">NFC Tools</strong> →{' '}
                <em>Escribir → Añadir registro → URL</em>, pega el enlace de arriba y acerca el celular a la placa.
              </li>
            </ol>
          </div>
        </div>

        {/* Columna Derecha: Vista Previa en Vivo de la Placa con QR 100% Real y Escaneable */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div
            style={{
              borderColor: qrAccentHex,
              boxShadow: `0 20px 60px -15px ${qrAccentHex}55`,
            }}
            className="w-full max-w-[380px] rounded-3xl bg-gradient-to-b from-[#060B17] via-[#0B1428] to-[#04070E] border-2 p-6 text-center space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img
                  src={OFFICIAL_NEXO_EMBLEM_SRC}
                  alt="NEXO CONNECT"
                  className="h-9 w-9 rounded-full object-cover border border-cyan-400/50"
                />
                <div className="text-left">
                  <div className="text-[10px] font-mono font-extrabold text-cyan-300">
                    NEXO CONNECT · MXL
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Placa Inteligente NFC + QR
                  </div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-mono text-[10px] font-extrabold">
                QR REAL ACTIVO
              </span>
            </div>

            <div className="space-y-1">
              <h4 className="font-display text-xl font-extrabold text-white tracking-tight">
                {plaqueBusinessName}
              </h4>
              <p className="text-xs text-cyan-200 font-medium">
                {plaqueSubtitle}
              </p>
            </div>

            {/* Código QR Real Escaneable con Cámara */}
            <div className="mx-auto w-56 h-56 rounded-3xl bg-white p-3.5 shadow-2xl flex items-center justify-center relative">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`Código QR oficial de ${plaqueBusinessName}`}
                  className="w-full h-full object-contain rounded-xl"
                />
              ) : (
                <QrCode className="w-32 h-32 text-slate-900 animate-pulse" />
              )}
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-mono text-amber-300 font-bold">
              <Smartphone className="h-3.5 w-3.5 text-cyan-300" />
              <span>¡Apunta con la cámara de tu celular para probarlo!</span>
            </div>

            <p className="text-xs text-slate-300 leading-snug">
              &ldquo;{plaqueCallToAction}&rdquo;
            </p>

            <div className="pt-2 border-t border-slate-800/90 flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                <CheckCircle2 className="h-3 w-3" />
                <span>NTAG215 · 0.3s</span>
              </span>
              <a
                href={targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 hover:underline inline-flex items-center gap-1"
              >
                <span>Abrir enlace</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
