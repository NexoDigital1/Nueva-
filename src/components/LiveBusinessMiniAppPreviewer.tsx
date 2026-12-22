import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Globe,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  QrCode,
  Radio,
  Share2,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  Store,
  UserCheck,
  WandSparkles,
  Wifi,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { OFFICIAL_NEXO_EMBLEM_SRC } from './NexoLogo.tsx';
import { OptimizedImage } from './OptimizedImage.tsx';

export interface CustomPreviewItem {
  id: string;
  name: string;
  priceMxn: number;
  tag: string;
}

export interface GiroPresetConfig {
  id: string;
  label: string;
  sampleBusinessName: string;
  tagline: string;
  colonia: string;
  coverImage: string;
  accentHex: string;
  ctaLabel: string;
  items: CustomPreviewItem[];
}

const GIRO_PRESETS: GiroPresetConfig[] = [
  {
    id: 'restaurante',
    label: 'Restaurante / Café',
    sampleBusinessName: 'Asadero & Tacos La Rumorosa',
    tagline: 'Menú digital interactivo · Pick-up y pedidos directo a cocina sin 30% de comisión',
    colonia: 'Zona Dorada / Blvd. Cetys',
    coverImage: '/images/nexo_gastronomy_pickup_mxl_1794725333268.webp',
    accentHex: '#F59E0B',
    ctaLabel: 'Enviar Pedido a Cocina por WhatsApp',
    items: [
      { id: 'item-1', name: 'Orden Tacos de Diezmillo al Carbón (4 pzs)', priceMxn: 220, tag: 'Más pedido' },
      { id: 'item-2', name: 'Vampiro Especial con Costra de Queso', priceMxn: 145, tag: 'Especialidad' },
      { id: 'item-3', name: 'Combo Pareja + 2 Bebidas Artesanales', priceMxn: 460, tag: 'Pick-Up 15 min' },
    ],
  },
  {
    id: 'clinica',
    label: 'Clínica / Consultorio',
    sampleBusinessName: 'Border Dental & Medical Studio',
    tagline: 'Atención bilingüe ES/EN · Pacientes de Mexicali, Calexico e Imperial Valley',
    colonia: 'Centro Histórico / Garita Calexico',
    coverImage: '/images/nexo_borderless_medical_mxl_1794725331292.webp',
    accentHex: '#00E5FF',
    ctaLabel: 'Agendar Valoración por WhatsApp',
    items: [
      { id: 'item-1', name: 'Limpieza Ultrasónica + Valoración Digital', priceMxn: 950, tag: 'Bilingüe ES/EN' },
      { id: 'item-2', name: 'Blanqueamiento LED Clínico en 1 Sesión', priceMxn: 2800, tag: 'Fast-Pass Garita' },
      { id: 'item-3', name: 'Diseño de Sonrisa / Consulta Especialista', priceMxn: 1200, tag: 'Aceptamos USD' },
    ],
  },
  {
    id: 'belleza',
    label: 'Estética / Barbería',
    sampleBusinessName: 'Lumina Hair & Spa Studio',
    tagline: 'Agenda de citas 24/7 sin llamadas perdidas · Catálogo visual con precios claros',
    colonia: 'San Pedro / Campestre',
    coverImage: '/images/floreria_luxury_hatbox_roses_1794721061981.webp',
    accentHex: '#EC4899',
    ctaLabel: 'Reservar Mi Cita por WhatsApp',
    items: [
      { id: 'item-1', name: 'Diseño Balayage + Hidratación Profunda', priceMxn: 1850, tag: 'Cita VIP' },
      { id: 'item-2', name: 'Corte Ejecutivo + Ritual Barba Vapor Ozono', priceMxn: 420, tag: '45 min' },
      { id: 'item-3', name: 'Manicure Gelish + Spa Relajante de Manos', priceMxn: 550, tag: 'Tendencia' },
    ],
  },
  {
    id: 'automotriz',
    label: 'Taller / A/C Automotriz',
    sampleBusinessName: 'Baja Cool A/C & Mecánica Express',
    tagline: 'Recepción por placa NFC · Diagnóstico y cotización inmediata al celular del cliente',
    colonia: 'Blvd. Lázaro Cárdenas',
    coverImage: '/images/auto_ac_service_mexicali_1794721058955.webp',
    accentHex: '#38BDF8',
    ctaLabel: 'Apartar Rampa de Diagnóstico',
    items: [
      { id: 'item-1', name: 'Mantenimiento y Carga de A/C Automotriz', priceMxn: 1150, tag: 'Especial Verano MXL' },
      { id: 'item-2', name: 'Afinación Mayor + Escaneo por Computadora', priceMxn: 1950, tag: 'Garantía Escrita' },
      { id: 'item-3', name: 'Servicio de Frenos Cerámicos + Revisión', priceMxn: 1400, tag: 'Entrega Hoy' },
    ],
  },
  {
    id: 'comercio',
    label: 'Florería / Boutique',
    sampleBusinessName: 'Florería & Regalos Aura Cachanilla',
    tagline: 'Catálogo con fotos reales · Pedidos a domicilio y dedicatoria lista en 1 minuto',
    colonia: 'Colonia Nueva / Justo Sierra',
    coverImage: '/images/floreria_sunflower_bouquet_1794721061173.webp',
    accentHex: '#10B981',
    ctaLabel: 'Pedir a Domicilio por WhatsApp',
    items: [
      { id: 'item-1', name: 'Bouquet Imperial 24 Rosas & Eucalipto', priceMxn: 1250, tag: 'Envío Hoy MXL' },
      { id: 'item-2', name: 'Caja Luxury Girasoles + Chocolates', priceMxn: 980, tag: 'Dedicatoria Incluida' },
      { id: 'item-3', name: 'Arreglo Aniversario Premium en Base Cristal', priceMxn: 1650, tag: 'Foto al Entregar' },
    ],
  },
];

interface LiveBusinessMiniAppPreviewerProps {
  officialWhatsapp: string;
  brandName: string;
  onApplyCustomAppToLeadForm: (payload: {
    businessName: string;
    businessType: string;
    recommendedSolution: string;
    quoteSummary: string;
  }) => void;
}

const USD_EXCHANGE_RATE = 18.5;

function formatWhatsappDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '526862813710';
  return digits.length === 10 ? `52${digits}` : digits;
}

const CUSTOM_PREVIEW_STORAGE_KEY = 'nexo_live_custom_business_v1';

function playNfcApplePayChime(): void {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([18, 40, 28]);
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playNote = (freq: number, startOffset: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.11, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + startOffset + duration
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration);
    };

    // Acorde cristalino estilo Apple Pay / iOS 27 NFC (La5 -> Mi6)
    playNote(880, 0, 0.16);
    playNote(1318.51, 0.11, 0.28);
  } catch {
    // Silencioso si el navegador bloquea AudioContext
  }
}

export const LiveBusinessMiniAppPreviewer: React.FC<
  LiveBusinessMiniAppPreviewerProps
> = ({ officialWhatsapp, brandName, onApplyCustomAppToLeadForm }) => {
  const [selectedGiroId, setSelectedGiroId] = useState<string>('restaurante');
  const activePreset = useMemo(
    () => GIRO_PRESETS.find((g) => g.id === selectedGiroId) || GIRO_PRESETS[0],
    [selectedGiroId]
  );

  const [customBusinessName, setCustomBusinessName] = useState<string>(
    GIRO_PRESETS[0].sampleBusinessName
  );
  const [customColonia, setCustomColonia] = useState<string>(
    GIRO_PRESETS[0].colonia
  );
  const [customAccentHex, setCustomAccentHex] = useState<string>(
    GIRO_PRESETS[0].accentHex
  );
  const [currencyMode, setCurrencyMode] = useState<'MXN' | 'USD'>('MXN');
  const [previewStage, setPreviewStage] = useState<
    'miniapp' | 'nfc-plaque' | 'nfc-offline'
  >('miniapp');
  const [isSimulatingNfcTap, setIsSimulatingNfcTap] = useState<boolean>(false);
  const [offlineActionFeedback, setOfflineActionFeedback] = useState<string | null>(
    null
  );
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [liveQrDataUrl, setLiveQrDataUrl] = useState<string>('');
  const [editableItems, setEditableItems] = useState<CustomPreviewItem[]>(
    GIRO_PRESETS[0].items
  );
  const [cartQuantities, setCartQuantities] = useState<Record<string, number>>({
    'item-1': 1,
  });

  // Restaurar personalización guardada si existe
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_PREVIEW_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.selectedGiroId) setSelectedGiroId(parsed.selectedGiroId);
      if (parsed.customBusinessName)
        setCustomBusinessName(parsed.customBusinessName);
      if (parsed.customColonia) setCustomColonia(parsed.customColonia);
      if (parsed.customAccentHex) setCustomAccentHex(parsed.customAccentHex);
      if (Array.isArray(parsed.editableItems) && parsed.editableItems.length > 0) {
        setEditableItems(parsed.editableItems);
      }
    } catch {
      // Ignorar errores de lectura local
    }
  }, []);

  // Guardar automáticamente cada cambio del dueño de negocio
  useEffect(() => {
    try {
      localStorage.setItem(
        CUSTOM_PREVIEW_STORAGE_KEY,
        JSON.stringify({
          selectedGiroId,
          customBusinessName,
          customColonia,
          customAccentHex,
          editableItems,
        })
      );
    } catch {
      // Ignorar errores de almacenamiento local
    }
  }, [
    selectedGiroId,
    customBusinessName,
    customColonia,
    customAccentHex,
    editableItems,
  ]);

  const handleSelectGiro = (preset: GiroPresetConfig) => {
    setSelectedGiroId(preset.id);
    setCustomBusinessName(preset.sampleBusinessName);
    setCustomColonia(preset.colonia);
    setCustomAccentHex(preset.accentHex);
    setEditableItems(preset.items);
    setCartQuantities({ [preset.items[0].id]: 1 });
  };

  const handleSimulateNfcTap = () => {
    playNfcApplePayChime();
    setPreviewStage('nfc-plaque');
    setIsSimulatingNfcTap(true);
    setTimeout(() => {
      setIsSimulatingNfcTap(false);
      setPreviewStage('miniapp');
    }, 1350);
  };

  const handleToggleCartItem = (itemId: string) => {
    setCartQuantities((prev) => {
      const current = prev[itemId] || 0;
      const next = current >= 3 ? 0 : current + 1;
      return { ...prev, [itemId]: next };
    });
  };

  const handleUpdateItemField = (
    itemId: string,
    field: 'name' | 'priceMxn',
    value: string
  ) => {
    setEditableItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        if (field === 'priceMxn') {
          const num = parseInt(value.replace(/\D/g, ''), 10);
          return { ...item, priceMxn: Number.isNaN(num) ? 0 : num };
        }
        return { ...item, name: value };
      })
    );
  };

  const formatPrice = (priceMxn: number) => {
    if (currencyMode === 'USD') {
      const usd = Math.max(5, Math.round(priceMxn / USD_EXCHANGE_RATE));
      return `$${usd} USD`;
    }
    return `$${priceMxn.toLocaleString('es-MX')} MXN`;
  };

  const cartSummary = useMemo(() => {
    let totalMxn = 0;
    let count = 0;
    const lines: string[] = [];
    for (const item of editableItems) {
      const qty = cartQuantities[item.id] || 0;
      if (qty > 0) {
        count += qty;
        totalMxn += item.priceMxn * qty;
        lines.push(`${qty}x ${item.name} (${formatPrice(item.priceMxn * qty)})`);
      }
    }
    return {
      count,
      totalMxn,
      formattedTotal: formatPrice(totalMxn),
      lines,
    };
  }, [editableItems, cartQuantities, currencyMode]);

  const displayBusinessName =
    customBusinessName.trim() || activePreset.sampleBusinessName;

  const whatsappDirectUrl = useMemo(() => {
    const cleanPhone = formatWhatsappDigits(officialWhatsapp);
    const itemsList =
      cartSummary.lines.length > 0
        ? cartSummary.lines.join(', ')
        : editableItems.map((i) => `${i.name} ($${i.priceMxn})`).join(', ');
    const text = `Hola ${brandName}, acabo de diseñar en vivo la Mini App para mi negocio "${displayBusinessName}" (${activePreset.label} en ${customColonia}). Me gustaría cotizarla con Placa NFC + Catálogo WhatsApp. Servicios probados: ${itemsList}.`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  }, [
    officialWhatsapp,
    brandName,
    displayBusinessName,
    activePreset.label,
    customColonia,
    cartSummary.lines,
    editableItems,
  ]);

  useEffect(() => {
    let mounted = true;
    QRCode.toDataURL(whatsappDirectUrl, {
      width: 1000,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#060A14',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (mounted) setLiveQrDataUrl(url);
      })
      .catch(() => {
        // Fallback silencioso
      });
    return () => {
      mounted = false;
    };
  }, [whatsappDirectUrl]);

  const [showQrSaveModal, setShowQrSaveModal] = useState<boolean>(false);
  const [qrTargetMode, setQrTargetMode] = useState<'app' | 'whatsapp'>('app');
  const [officialAppQrDataUrl, setOfficialAppQrDataUrl] = useState<string>(
    '/qr-nexo-digital-mexicali.png'
  );
  const [qrSaveNotice, setQrSaveNotice] = useState<string>('');
  const [selectedAdLink, setSelectedAdLink] = useState<string>(
    'https://is.gd/nexodigitalmexicali'
  );
  const [copiedAdLink, setCopiedAdLink] = useState<string>('');
  const [customSlugInput, setCustomSlugInput] = useState<string>('');
  const [isCreatingAdLink, setIsCreatingAdLink] = useState<boolean>(false);

  const handleCopyAdLink = async (linkToCopy: string) => {
    try {
      await navigator.clipboard.writeText(linkToCopy);
      setCopiedAdLink(linkToCopy);
      setQrSaveNotice(`✓ Link profesional copiado: ${linkToCopy}`);
      setTimeout(() => setCopiedAdLink(''), 3500);
    } catch {
      // Fallback
    }
  };

  const handleCreateCustomAdLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = customSlugInput
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '');
    if (!slug || slug.length < 4) {
      setQrSaveNotice('Escribe al menos 4 letras o números para tu link (ej. nexomxl2026).');
      return;
    }
    setIsCreatingAdLink(true);
    try {
      const res = await fetch('/api/create-ad-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUrl:
            'https://ais-pre-5otjsj5dwi6h6udt2gkhon-77939428326.us-east1.run.app',
          customSlug: slug,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { shortUrl?: string; note?: string };
        if (data.shortUrl) {
          setSelectedAdLink(data.shortUrl);
          setCustomSlugInput('');
          await handleCopyAdLink(data.shortUrl);
          if (data.note) {
            setQrSaveNotice(`${data.note} Copiado: ${data.shortUrl}`);
          }
        }
      }
    } catch {
      setQrSaveNotice('Usa https://is.gd/nexodigitalmexicali (ya activo y listo).');
    } finally {
      setIsCreatingAdLink(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    QRCode.toDataURL(selectedAdLink, {
      width: 1200,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#040812',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (mounted) setOfficialAppQrDataUrl(url);
      })
      .catch(() => {
        // Mantiene /qr-nexo-digital-mexicali.png como respaldo
      });
    return () => {
      mounted = false;
    };
  }, [selectedAdLink]);

  const activeSaveQrUrl =
    qrTargetMode === 'app'
      ? officialAppQrDataUrl || '/qr-nexo-digital-mexicali.png'
      : liveQrDataUrl || '/qr-nexo-digital-mexicali.png';

  const handleSaveOrShareQrToPhone = async (dataUrl: string, filename: string) => {
    try {
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      const file = new File([blob], filename, { type: 'image/png' });
      const nav = navigator as Navigator & {
        canShare?: (data?: ShareData) => boolean;
      };
      if (nav.share && nav.canShare && nav.canShare({ files: [file] })) {
        await nav.share({
          title: `Código QR · ${displayBusinessName}`,
          text: `Escanea para abrir la Mini App de ${displayBusinessName}`,
          files: [file],
        });
        setQrSaveNotice(
          '✓ Menú del teléfono abierto: elige "Guardar Imagen" para guardarlo en tus Fotos.'
        );
        return;
      }
    } catch {
      // Si el usuario cierra el menú nativo o usa escritorio, descargar archivo PNG directamente
    }

    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    link.click();
    setQrSaveNotice(
      '✓ Código QR descargado en tu dispositivo (en iPhone también puedes mantener presionada la imagen 1 segundo y tocar "Guardar en Fotos").'
    );
  };

  const handleDownloadLiveQr = () => {
    setShowQrSaveModal(true);
  };

  return (
    <section
      id="constructor-en-vivo"
      className="relative overflow-hidden py-14 sm:py-20 bg-[#040812] text-white border-y border-slate-800/90"
    >
      {/* Aura espacial dinámica que responde al color elegido por el dueño de negocio */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(circle at 75% 25%, ${customAccentHex}33, transparent 58%), radial-gradient(circle at 18% 80%, rgba(2,132,199,0.22), transparent 60%)`,
        }}
        className="pointer-events-none absolute inset-0 transition-all duration-500"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Encabezado de Alto Impacto Emocional */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 font-mono text-[11px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5">
                <WandSparkles className="h-3.5 w-3.5 text-cyan-300" />
                <span>EXPERIENCIA INTERACTIVA EN VIVO · EN 10 SEGUNDOS</span>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-mono text-[11px] font-bold">
                SIN INSTALAR APPS · 0% COMISIONES
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Escribe el nombre de tu negocio y mira tu{' '}
              <span
                style={{ color: customAccentHex }}
                className="underline decoration-white/25 underline-offset-8 transition-colors"
              >
                Mini App + Placa NFC
              </span>{' '}
              cobrando vida ahora mismo.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              No te lo imagines: pon el nombre de tu comercio en Mexicali, edita tus servicios o platillos y toca la Placa NFC para ver exactamente lo que sentirán tus clientes al visitarte.
            </p>
          </div>

          {/* Conmutador Rápido: Ver Teléfono Mini App vs Ver Placa NFC + Simulación de Toque */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewStage('miniapp')}
              className={`px-3.5 py-2.5 rounded-2xl text-xs font-extrabold inline-flex items-center gap-2 transition-all cursor-pointer border ${
                previewStage === 'miniapp'
                  ? 'bg-white text-[#090C12] border-white shadow-lg'
                  : 'bg-slate-900/90 text-slate-300 border-slate-700 hover:text-white'
              }`}
            >
              <Smartphone className="h-4 w-4 text-[#0284C7]" />
              <span>1. Tu Mini App en iPhone</span>
            </button>

            <button
              type="button"
              onClick={() => setPreviewStage('nfc-plaque')}
              className={`px-3.5 py-2.5 rounded-2xl text-xs font-extrabold inline-flex items-center gap-2 transition-all cursor-pointer border ${
                previewStage === 'nfc-plaque'
                  ? 'bg-white text-[#090C12] border-white shadow-lg'
                  : 'bg-slate-900/90 text-slate-300 border-slate-700 hover:text-white'
              }`}
            >
              <QrCode className="h-4 w-4 text-cyan-400" />
              <span>2. Tu Placa NFC Grabada</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playNfcApplePayChime();
                setOfflineActionFeedback(null);
                setPreviewStage('nfc-offline');
              }}
              className={`px-3.5 py-2.5 rounded-2xl text-xs font-extrabold inline-flex items-center gap-2 transition-all cursor-pointer border ${
                previewStage === 'nfc-offline'
                  ? 'bg-amber-400 text-[#090C12] border-amber-300 shadow-lg'
                  : 'bg-slate-900/90 text-amber-300 border-amber-500/40 hover:bg-slate-800'
              }`}
            >
              <WifiOff className="h-4 w-4" />
              <span>3. Modo NFC Sin Internet</span>
            </button>

            <button
              type="button"
              onClick={handleSimulateNfcTap}
              className="px-4 py-2.5 rounded-2xl nexo-gold-cta text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <Radio className="h-4 w-4 animate-pulse" />
              <span>Simular Escaneo NFC en Vivo</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setQrSaveNotice('');
                setShowQrSaveModal(true);
              }}
              className="px-3.5 py-2.5 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-lg transition-colors"
            >
              <Download className="h-4 w-4 text-emerald-300" />
              <span>Guardar QR en mi Teléfono</span>
            </button>
          </div>
        </div>

        {/* Grid Principal: Columna Izquierda (Personalizador en 3 Pasos) + Columna Derecha (iPhone 16 Pro & Placa NFC en Vivo) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
          {/* COLUMNA IZQUIERDA: PERSONALIZADOR INSTANTÁNEO */}
          <div className="lg:col-span-7 rounded-3xl bg-[#080F20]/95 border border-slate-800 p-5 sm:p-7 shadow-2xl space-y-6">
            {/* Paso 1: Elegir Giro en 1 Toque */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-extrabold text-cyan-300 uppercase tracking-wider">
                  PASO 1 · ELIGE TU GIRO COMERCIAL EN MEXICALI
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  Carga plantilla real al instante
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {GIRO_PRESETS.map((preset) => {
                  const isSelected = preset.id === selectedGiroId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectGiro(preset)}
                      style={
                        isSelected
                          ? {
                              borderColor: preset.accentHex,
                              boxShadow: `0 0 18px -4px ${preset.accentHex}66`,
                            }
                          : undefined
                      }
                      className={`rounded-2xl overflow-hidden text-left transition-all cursor-pointer border group ${
                        isSelected
                          ? 'bg-slate-900 text-white font-extrabold'
                          : 'bg-black/50 hover:bg-slate-900/70 text-slate-300 border-slate-800 font-semibold'
                      }`}
                    >
                      <div className="relative h-14 w-full overflow-hidden">
                        <img
                          src={preset.coverImage}
                          alt={preset.label}
                          loading="lazy"
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
                      </div>
                      <div className="p-2.5">
                        <div className="text-xs truncate">{preset.label}</div>
                        <div className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                          {preset.colonia.split('/')[0]}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Paso 2: Nombre de tu Negocio, Zona en Mexicali y Color de Marca */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-2 border-t border-slate-800/80">
              <div className="sm:col-span-6">
                <label
                  htmlFor="live-preview-biz-name"
                  className="block text-xs font-mono font-bold text-cyan-300 mb-1.5"
                >
                  PASO 2 · NOMBRE DE TU NEGOCIO
                </label>
                <div className="relative">
                  <Store className="h-4 w-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="live-preview-biz-name"
                    type="text"
                    value={customBusinessName}
                    onChange={(e) => setCustomBusinessName(e.target.value)}
                    placeholder="Ej. Tacos El Cachorro / Clínica Sonrisa"
                    className="w-full rounded-xl bg-black/80 border border-cyan-500/40 focus:border-cyan-400 pl-10 pr-3.5 py-2.5 text-sm font-bold text-white placeholder:text-slate-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-4">
                <label
                  htmlFor="live-preview-colonia"
                  className="block text-xs font-mono font-bold text-slate-300 mb-1.5"
                >
                  ZONA / COLONIA EN MXL
                </label>
                <div className="relative">
                  <MapPin className="h-4 w-4 text-emerald-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="live-preview-colonia"
                    type="text"
                    value={customColonia}
                    onChange={(e) => setCustomColonia(e.target.value)}
                    placeholder="Ej. Zona Dorada, San Pedro..."
                    className="w-full rounded-xl bg-black/80 border border-slate-700 focus:border-cyan-400 pl-9 pr-3 py-2.5 text-xs font-semibold text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="live-preview-color"
                  className="block text-xs font-mono font-bold text-slate-300 mb-1.5"
                >
                  COLOR
                </label>
                <div className="flex items-center gap-1.5 h-[42px] rounded-xl bg-black/80 border border-slate-700 px-2.5">
                  <input
                    id="live-preview-color"
                    type="color"
                    value={customAccentHex}
                    onChange={(e) => setCustomAccentHex(e.target.value)}
                    className="h-7 w-full rounded cursor-pointer bg-transparent border-0"
                  />
                </div>
              </div>
            </div>

            {/* Paso 3: Edita tus 3 Productos o Servicios Estrella en Tiempo Real */}
            <div className="space-y-3 pt-2 border-t border-slate-800/80">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono font-extrabold text-cyan-300 uppercase tracking-wider">
                  PASO 3 · EDITA TUS 3 PRODUCTOS O SERVICIOS (SE ACTUALIZAN EN EL TELÉFONO)
                </span>
                <div className="inline-flex items-center gap-1 rounded-xl bg-black/70 border border-slate-800 p-1">
                  <button
                    type="button"
                    onClick={() => setCurrencyMode('MXN')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold cursor-pointer ${
                      currencyMode === 'MXN'
                        ? 'bg-cyan-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Pesos (MXN)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrencyMode('USD')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold cursor-pointer ${
                      currencyMode === 'USD'
                        ? 'bg-emerald-400 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Dólares (USD)
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {editableItems.map((item, idx) => {
                  const qtyInCart = cartQuantities[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      className="grid grid-cols-12 gap-2 items-center rounded-2xl bg-black/60 border border-slate-800/90 p-2.5"
                    >
                      <div className="col-span-1 text-center font-mono text-xs font-bold text-slate-400">
                        #{idx + 1}
                      </div>
                      <div className="col-span-7 sm:col-span-7">
                        <input
                          type="text"
                          value={item.name}
                          aria-label={`Nombre del servicio ${idx + 1}`}
                          onChange={(e) =>
                            handleUpdateItemField(item.id, 'name', e.target.value)
                          }
                          className="w-full rounded-lg bg-slate-900/90 border border-slate-700/80 focus:border-cyan-400 px-2.5 py-1.5 text-xs font-semibold text-white focus:outline-none"
                        />
                      </div>
                      <div className="col-span-2 sm:col-span-2">
                        <div className="relative">
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] font-mono text-slate-400">
                            $
                          </span>
                          <input
                            type="text"
                            value={item.priceMxn}
                            aria-label={`Precio en MXN del servicio ${idx + 1}`}
                            onChange={(e) =>
                              handleUpdateItemField(
                                item.id,
                                'priceMxn',
                                e.target.value
                              )
                            }
                            className="w-full rounded-lg bg-slate-900/90 border border-slate-700/80 focus:border-cyan-400 pl-5 pr-2 py-1.5 text-xs font-mono font-bold text-emerald-300 focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="col-span-2 sm:col-span-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleCartItem(item.id)}
                          className={`w-full py-1.5 px-2 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer ${
                            qtyInCart > 0
                              ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                              : 'bg-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {qtyInCart > 0 ? `${qtyInCart}x` : '+ Probar'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Acciones Directas: Llevar este Diseño a mi Cotización o Pedirlo por WhatsApp */}
            <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="text-xs text-slate-300">
                <span className="font-bold text-white">
                  ¿Te gusta cómo se ve &ldquo;{displayBusinessName}&rdquo;?
                </span>{' '}
                Te la entregamos configurada con su Placa NFC en 5 días hábiles.
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const summaryText = `Diseño Mini App NEXO para "${displayBusinessName}" (${activePreset.label} en ${customColonia}):\n• Catálogo interactivo: ${editableItems
                      .map((i) => `${i.name} ($${i.priceMxn} MXN)`)
                      .join(', ')}\n• Incluye Placa Acrílica NFC + QR de mostrador y pedidos directo a WhatsApp sin comisiones.`;
                    navigator.clipboard?.writeText(summaryText);
                    setCopiedSummary(true);
                    setTimeout(() => setCopiedSummary(false), 2400);
                  }}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedSummary ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-300">¡Resumen Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-cyan-300" />
                      <span>Copiar Resumen</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onApplyCustomAppToLeadForm({
                      businessName: displayBusinessName,
                      businessType: activePreset.label,
                      recommendedSolution:
                        'Paquete NEXO NEGOCIO EN CRECIMIENTO',
                      quoteSummary: `Mini App personalizada diseñada en vivo para "${displayBusinessName}" (${activePreset.label} en ${customColonia}). Incluye Placa NFC + Catálogo WhatsApp con: ${editableItems
                        .map((i) => `${i.name} ($${i.priceMxn} MXN)`)
                        .join(', ')}.`,
                    })
                  }
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                  <span>Cargar en Solicitud</span>
                </button>

                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl nexo-gold-cta text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Pedir Mi Mini App por WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* COLUMNA DERECHA: SIMULADOR IPHONE 16 PRO TITANIUM + PLACA NFC GRABADA CON EL NOMBRE DEL CLIENTE */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-[370px] rounded-[44px] bg-[#070B14] border-[6px] border-slate-800/95 shadow-[0_25px_70px_-15px_rgba(0,229,255,0.28)] overflow-hidden">
              {/* Dynamic Island iOS 27 */}
              <div className="pt-2.5 pb-2 px-6 bg-black flex items-center justify-between text-[11px] font-mono text-slate-300">
                <span>9:41</span>
                <div className="h-5 w-32 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center gap-1.5 px-2">
                  <span
                    style={{
                      backgroundColor:
                        previewStage === 'nfc-offline'
                          ? '#F59E0B'
                          : customAccentHex,
                    }}
                    className="h-2 w-2 rounded-full animate-pulse"
                  />
                  <span className="text-[9px] font-mono text-slate-300 truncate">
                    {previewStage === 'nfc-offline'
                      ? 'NFC OFFLINE · 0.3s'
                      : 'NEXO NFC · MXL'}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {previewStage === 'nfc-offline' ? (
                    <WifiOff className="h-3 w-3 text-amber-400" />
                  ) : (
                    <Wifi className="h-3 w-3 text-white" />
                  )}
                  <Zap className="h-3 w-3 text-emerald-400" />
                </div>
              </div>

              {previewStage === 'nfc-offline' ? (
                /* VISTA 3: CÓMO SE MIRA AL TOCAR LA PLACA NFC SIN INTERNET (NTAG215 NDEF + CACHÉ PWA OFFLINE) */
                <div className="p-4 min-h-[510px] flex flex-col justify-between bg-gradient-to-b from-[#070D19] via-[#091224] to-[#050811] text-left space-y-3">
                  <div className="space-y-3">
                    {/* Banner Nativo de Lectura Radiofrecuencia 13.56 MHz sin Red */}
                    <div className="rounded-2xl bg-amber-500/15 border border-amber-400/40 p-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-extrabold text-amber-300 uppercase">
                          <WifiOff className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                          <span>SIN DATOS NI WI-FI · LECTURA NFC 0.3s</span>
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[9px] font-bold">
                          13.56 MHz ACTIVO
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-200 leading-snug">
                        El chip <strong>NTAG215 (504 Bytes NDEF)</strong> y la caché PWA abren los datos del negocio al instante sin depender de internet:
                      </p>
                    </div>

                    {/* Tarjeta vCard Nativa + Identidad del Negocio Grabada en el Chip */}
                    <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/35 p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-mono text-cyan-300 font-bold uppercase">
                            FICHA NATIVA NDEF + CACHÉ LOCAL
                          </div>
                          <h3 className="font-display text-base font-extrabold text-white leading-tight">
                            {displayBusinessName}
                          </h3>
                          <div className="text-[11px] text-slate-300">
                            {activePreset.label} · {customColonia}
                          </div>
                        </div>
                        <span className="px-2 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-[10px] font-mono font-bold text-cyan-300 shrink-0">
                          0% Red
                        </span>
                      </div>

                      {/* 2 Acciones Físicas Inmediatas Sin Datos Móviles (vCard + Llamada GSM) */}
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setOfflineActionFeedback(
                              `✓ Contacto vCard de "${displayBusinessName}" guardado en la agenda del celular desde la memoria del chip NFC (0% internet).`
                            )
                          }
                          className="p-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <UserCheck className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
                          <span>Guardar vCard</span>
                        </button>

                        <a
                          href={`tel:${formatWhatsappDigits(officialWhatsapp)}`}
                          onClick={() =>
                            setOfflineActionFeedback(
                              `✓ Llamada GSM directa iniciada a ${officialWhatsapp} (usa línea telefónica normal, no requiere internet).`
                            )
                          }
                          className="p-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-[11px] font-bold text-emerald-200 flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Phone className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                          <span>Llamada GSM</span>
                        </a>
                      </div>
                    </div>

                    {/* Catálogo en Caché Local Offline (Permite armar el pedido sin conexión) */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span>CATÁLOGO EN MEMORIA LOCAL (TOCA PARA ELEGIR)</span>
                        <span className="text-emerald-300 font-bold">DISPONIBLE OFFLINE</span>
                      </div>

                      {editableItems.map((item) => {
                        const qty = cartQuantities[item.id] || 0;
                        return (
                          <div
                            key={item.id}
                            onClick={() => handleToggleCartItem(item.id)}
                            className={`rounded-xl p-2 border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                              qty > 0
                                ? 'bg-slate-900 border-amber-400/50'
                                : 'bg-black/50 border-slate-800'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white truncate">
                                {item.name}
                              </div>
                              <div className="text-[11px] font-mono font-extrabold text-emerald-300">
                                {formatPrice(item.priceMxn)}
                              </div>
                            </div>
                            <span
                              className={`px-2 py-1 rounded-lg text-[10px] font-mono font-extrabold shrink-0 ${
                                qty > 0
                                  ? 'bg-amber-400 text-slate-950'
                                  : 'bg-slate-800 text-slate-300'
                              }`}
                            >
                              {qty > 0 ? `${qty}x Elegido` : '+ Elegir'}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {offlineActionFeedback && (
                      <div className="rounded-xl bg-emerald-950/90 border border-emerald-400/50 p-2.5 text-[11px] text-emerald-200 font-medium leading-snug">
                        {offlineActionFeedback}
                      </div>
                    )}
                  </div>

                  {/* Cola Offline Inteligente de Pedido */}
                  <div className="pt-2 border-t border-slate-800 space-y-2">
                    <button
                      type="button"
                      onClick={() =>
                        setOfflineActionFeedback(
                          `✓ Pedido por ${cartSummary.formattedTotal} guardado en Cola Offline. Se dispara automáticamente por WhatsApp al detectar red o por SMS celular.`
                        )
                      }
                      style={{
                        backgroundColor: customAccentHex,
                        color: '#040812',
                      }}
                      className="w-full py-2.5 px-3 rounded-2xl font-display text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        Dejar Pedido Listo Offline ({cartSummary.formattedTotal})
                      </span>
                    </button>
                  </div>
                </div>
              ) : previewStage === 'nfc-plaque' ? (
                /* VISTA 2: PLACA ACRÍLICA NFC + QR GRABADA CON EL NOMBRE DEL NEGOCIO DEL USUARIO */
                <div className="p-5 min-h-[510px] flex flex-col justify-between bg-gradient-to-b from-[#060B16] via-[#0A1326] to-[#04070F] text-center relative overflow-hidden">
                  {/* Ondas espaciales NFC cuando se simula el toque */}
                  {isSimulatingNfcTap && (
                    <div className="absolute inset-0 z-20 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-6 space-y-4">
                      <div
                        style={{ borderColor: customAccentHex }}
                        className="h-24 w-24 rounded-full border-4 flex items-center justify-center animate-ping"
                      >
                        <Radio
                          style={{ color: customAccentHex }}
                          className="h-10 w-10"
                        />
                      </div>
                      <div className="font-display text-lg font-extrabold text-white">
                        ¡Chip NFC Detectado en 0.3s!
                      </div>
                      <p className="text-xs text-cyan-300 font-mono">
                        Abriendo Mini App de {displayBusinessName}...
                      </p>
                    </div>
                  )}

                  <div className="space-y-1">
                    <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-[10px] font-mono font-bold text-cyan-300">
                      PLACA ACRÍLICA NTAG215 · MOSTRADOR / MESA
                    </span>
                    <div className="text-xs text-slate-400">
                      Así lucirá grabada en tu mostrador en Mexicali:
                    </div>
                  </div>

                  {/* Tarjeta física de acrílico negro obsidiana */}
                  <div
                    style={{
                      borderColor: `${customAccentHex}77`,
                      boxShadow: `0 16px 40px -10px ${customAccentHex}44`,
                    }}
                    className="my-3 rounded-3xl bg-gradient-to-br from-[#0B1324] via-[#050912] to-[#0D182E] border-2 p-5 space-y-4 relative"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img
                          src={OFFICIAL_NEXO_EMBLEM_SRC}
                          alt="NEXO NFC"
                          className="h-8 w-8 rounded-full object-cover border border-cyan-400/50"
                        />
                        <div className="text-left">
                          <div className="text-[9px] font-mono text-cyan-300 font-bold">
                            NEXO CONNECT MXL
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Acerca tu celular o escanea
                          </div>
                        </div>
                      </div>
                      <span
                        style={{
                          backgroundColor: `${customAccentHex}25`,
                          color: customAccentHex,
                          borderColor: `${customAccentHex}55`,
                        }}
                        className="px-2 py-0.5 rounded-lg border font-mono text-[10px] font-extrabold"
                      >
                        NFC + QR
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="font-display text-lg font-extrabold text-white tracking-tight">
                        {displayBusinessName}
                      </div>
                      <div className="text-[11px] font-mono text-slate-300">
                        {activePreset.label} · {customColonia}
                      </div>
                    </div>

                    {/* QR Vectorial Escaneable REAL + Icono Sensor NFC Central */}
                    <div className="mx-auto w-40 h-40 rounded-2xl bg-white p-2 shadow-inner flex items-center justify-center relative">
                      {liveQrDataUrl ? (
                        <img
                          src={liveQrDataUrl}
                          alt={`Código QR escaneable de ${displayBusinessName}`}
                          className="w-full h-full object-contain rounded-lg"
                        />
                      ) : (
                        <QrCode className="w-full h-full text-[#090C12]" />
                      )}
                      <div
                        style={{ backgroundColor: customAccentHex }}
                        className="absolute h-8 w-8 rounded-xl flex items-center justify-center shadow-md border-2 border-white"
                      >
                        <Radio className="h-4 w-4 text-slate-950" />
                      </div>
                    </div>

                    <div className="text-[11px] font-semibold text-slate-200">
                      &ldquo;Escanea este QR real con tu cámara o toca con NFC para pedir por WhatsApp&rdquo;
                    </div>
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={handleSimulateNfcTap}
                      style={{
                        backgroundColor: customAccentHex,
                        color: '#040812',
                      }}
                      className="w-full py-2.5 rounded-2xl font-display text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-transform active:scale-98"
                    >
                      <Radio className="h-4 w-4" />
                      <span>Tocar Placa NFC para Abrir Mini App</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadLiveQr}
                      className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-[11px] font-bold text-cyan-200 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5 text-cyan-300" />
                      <span>Descargar este QR Real Listo para Imprimir (PNG)</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* VISTA 1: MINI APP INTERACTIVA DEL NEGOCIO DEL USUARIO EN VIVO */
                <div className="flex flex-col justify-between min-h-[510px] bg-[#060A14]">
                  {/* Portada Visual con Foto del Giro + Nombre Personalizado */}
                  <div>
                    <div className="relative h-36 w-full overflow-hidden">
                      <OptimizedImage
                        src={activePreset.coverImage}
                        alt={displayBusinessName}
                        width={420}
                        height={200}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#060A14] via-[#060A14]/55 to-transparent" />

                      {/* Badges Superiores Bilingüe MXN/USD + Reseñas 5.0 */}
                      <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-md border border-white/15 text-[10px] font-mono font-bold text-amber-300 inline-flex items-center gap-1">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          <span>5.0 · Mexicali</span>
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            setCurrencyMode((prev) =>
                              prev === 'MXN' ? 'USD' : 'MXN'
                            )
                          }
                          className="px-2.5 py-0.5 rounded-full bg-black/75 backdrop-blur-md border border-cyan-400/40 text-[10px] font-mono font-extrabold text-cyan-300 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Globe className="h-3 w-3" />
                          <span>{currencyMode} (Cambiar)</span>
                        </button>
                      </div>

                      {/* Nombre del Negocio en Vivo */}
                      <div className="absolute bottom-2 left-3.5 right-3.5">
                        <div className="flex items-center gap-1.5">
                          <span
                            style={{ backgroundColor: customAccentHex }}
                            className="h-2 w-2 rounded-full shrink-0"
                          />
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-300 truncate">
                            {activePreset.label} · {customColonia}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-extrabold text-white leading-snug truncate">
                          {displayBusinessName}
                        </h3>
                      </div>
                    </div>

                    {/* Barra de Confianza Rápida */}
                    <div className="px-3.5 py-2 bg-slate-900/90 border-y border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-300">
                      <button
                        type="button"
                        onClick={() => {
                          setOfflineActionFeedback(null);
                          setPreviewStage('nfc-offline');
                        }}
                        className="inline-flex items-center gap-1 text-amber-300 hover:underline font-bold cursor-pointer"
                      >
                        <WifiOff className="h-3 w-3" />
                        <span>¿Cómo se ve sin Internet?</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewStage('nfc-plaque')}
                        className="text-cyan-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <QrCode className="h-3 w-3" />
                        <span>Ver Placa NFC</span>
                      </button>
                    </div>

                    {/* Lista Interactiva de Servicios/Productos del Negocio */}
                    <div className="p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span>CATÁLOGO INTERACTIVO (TOCA PARA AGREGAR)</span>
                        <span>{currencyMode}</span>
                      </div>

                      {editableItems.map((item) => {
                        const qty = cartQuantities[item.id] || 0;
                        return (
                          <div
                            key={item.id}
                            onClick={() => handleToggleCartItem(item.id)}
                            className={`rounded-2xl p-2.5 border transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                              qty > 0
                                ? 'bg-slate-900/95 border-cyan-400/50 shadow-sm'
                                : 'bg-black/50 border-slate-800/90 hover:border-slate-700'
                            }`}
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex items-center gap-1.5">
                                <span
                                  style={{
                                    backgroundColor: `${customAccentHex}22`,
                                    color: customAccentHex,
                                  }}
                                  className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold"
                                >
                                  {item.tag}
                                </span>
                              </div>
                              <div className="text-xs font-bold text-white leading-snug line-clamp-1">
                                {item.name}
                              </div>
                              <div className="text-xs font-mono font-extrabold text-emerald-300">
                                {formatPrice(item.priceMxn)}
                              </div>
                            </div>

                            <button
                              type="button"
                              aria-label={`Agregar ${item.name}`}
                              style={
                                qty > 0
                                  ? {
                                      backgroundColor: customAccentHex,
                                      color: '#040812',
                                    }
                                  : undefined
                              }
                              className={`h-8 px-2.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1 shrink-0 transition-all cursor-pointer ${
                                qty > 0
                                  ? 'shadow-md'
                                  : 'bg-slate-800 text-slate-300 hover:text-white'
                              }`}
                            >
                              {qty > 0 ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  <span>{qty}</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="h-3.5 w-3.5" />
                                  <span>Elegir</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Barra Flotante Inferior de Checkout Directo a WhatsApp dentro del iPhone */}
                  <div className="p-3.5 bg-[#0A101F] border-t border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 inline-flex items-center gap-1.5 font-semibold">
                        <ShoppingBag className="h-3.5 w-3.5 text-cyan-400" />
                        <span>
                          {cartSummary.count}{' '}
                          {cartSummary.count === 1
                            ? 'servicio seleccionado'
                            : 'servicios seleccionados'}
                        </span>
                      </span>
                      <span className="font-mono font-extrabold text-white">
                        Total: {cartSummary.formattedTotal}
                      </span>
                    </div>

                    <a
                      href={whatsappDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        backgroundColor: customAccentHex,
                        color: '#040812',
                      }}
                      className="w-full py-2.5 px-4 rounded-2xl font-display text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-lg transition-transform active:scale-98"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span className="truncate">{activePreset.ctaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Directo para Guardar el Código QR en Fotos del Teléfono (iPhone / Android) */}
      {showQrSaveModal && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowQrSaveModal(false)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl bg-[#070D1C] border border-cyan-500/40 p-5 sm:p-6 shadow-2xl text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <div className="text-left">
                <div className="text-[10px] font-mono font-extrabold text-cyan-300 uppercase">
                  CÓDIGO QR OFICIAL HD (1200×1200 PX)
                </div>
                <h3 className="font-display text-base font-extrabold text-white">
                  Guardar QR en tu Teléfono
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowQrSaveModal(false)}
                className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
                aria-label="Cerrar modal de QR"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Selector: QR de la Mini App Web Completa vs QR Directo a WhatsApp */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-950 border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setQrTargetMode('app');
                  setQrSaveNotice('');
                }}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                  qrTargetMode === 'app'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                1. QR de la Mini App
              </button>
              <button
                type="button"
                onClick={() => {
                  setQrTargetMode('whatsapp');
                  setQrSaveNotice('');
                }}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                  qrTargetMode === 'whatsapp'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                2. QR a WhatsApp
              </button>
            </div>

            {/* Imagen QR grande lista para mantener presionada en iPhone/Android o descargar */}
            <div className="mx-auto w-56 h-56 sm:w-64 sm:h-64 rounded-3xl bg-white p-3.5 shadow-xl flex items-center justify-center">
              <img
                src={activeSaveQrUrl}
                alt="Código QR NEXO DIGITAL MEXICALI"
                className="w-full h-full object-contain rounded-xl select-auto"
              />
            </div>

            {/* Sección: Links Profesionales Cortos Listos para Anuncios (Facebook / Instagram / TikTok / WhatsApp) */}
            <div className="rounded-2xl bg-slate-950/90 border border-cyan-500/35 p-3.5 text-left space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono font-extrabold text-cyan-300 uppercase">
                  🔗 LINKS PROFESIONALES ACTIVOS PARA ANUNCIOS
                </span>
                <span className="text-[10px] font-mono text-emerald-300 font-bold">
                  ● REDIRECCIÓN ACTIVA
                </span>
              </div>

              <div className="space-y-1.5">
                {[
                  {
                    label: 'Link Principal Marca',
                    url: 'https://is.gd/nexodigitalmexicali',
                  },
                  {
                    label: 'Link Corto MXL',
                    url: 'https://is.gd/nexodigitalmxl',
                  },
                ].map((item) => (
                  <div
                    key={item.url}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-900/90 border border-slate-800 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] text-slate-400 font-mono">
                        {item.label}
                      </div>
                      <div className="text-xs font-mono font-bold text-white truncate">
                        {item.url}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAdLink(item.url);
                        void handleCopyAdLink(item.url);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-[11px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      {copiedAdLink === item.url ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-300" />
                          <span>Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>

              {/* Crear otro alias personalizado en 1 clic */}
              <form
                onSubmit={handleCreateCustomAdLink}
                className="flex items-center gap-1.5 pt-1"
              >
                <input
                  type="text"
                  value={customSlugInput}
                  onChange={(e) => setCustomSlugInput(e.target.value)}
                  placeholder="Crear otro alias (ej. promonexomxl)"
                  className="flex-1 rounded-xl bg-black border border-slate-700 px-2.5 py-1.5 text-xs font-mono text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isCreatingAdLink}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-bold text-white shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {isCreatingAdLink ? 'Creando...' : 'Crear Link'}
                </button>
              </form>
            </div>

            <div className="rounded-2xl bg-cyan-500/10 border border-cyan-400/30 p-2.5 text-xs text-cyan-100 leading-relaxed">
              📱 <strong>Guardar QR en iPhone o Android:</strong> Toca el botón dorado o{' '}
              <strong>mantén presionado tu dedo 1 segundo sobre el QR blanco</strong> y elige{' '}
              <strong>&ldquo;Guardar en Fotos&rdquo;</strong>.
            </div>

            {qrSaveNotice && (
              <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 p-2.5 text-xs text-emerald-200 font-semibold">
                {qrSaveNotice}
              </div>
            )}

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  void handleSaveOrShareQrToPhone(
                    activeSaveQrUrl,
                    qrTargetMode === 'app'
                      ? 'qr-nexo-digital-mexicali.png'
                      : 'qr-whatsapp-nexo-mexicali.png'
                  )
                }
                className="w-full py-3 px-4 rounded-2xl nexo-gold-cta text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                <Share2 className="h-4 w-4" />
                <span>Guardar en Fotos / Compartir QR (PNG HD)</span>
              </button>

              <a
                href="/qr-nexo-digital-mexicali.png"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-cyan-200 inline-flex items-center justify-center gap-1.5"
              >
                <Download className="h-3.5 w-3.5 text-cyan-300" />
                <span>Abrir Imagen QR Sola en Pantalla Completa</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
