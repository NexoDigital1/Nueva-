import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  Home,
  Layers,
  MapPin,
  MessageCircle,
  Monitor,
  Plus,
  QrCode,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  Store,
  Trash2,
  UserCheck,
  Wifi,
} from 'lucide-react';
import type {
  DemoBusinessConfig,
  MiniAppSeasonalPaletteId,
  PlatformConfig,
} from '../types/nexo.ts';
import { applySeasonalPaletteToDocument } from '../utils/seasonalThemes.ts';
import { FooterContact } from './FooterContact.tsx';
import { Ios27SereneColorDock } from './Ios27SereneColorDock.tsx';
import { OFFICIAL_NEXO_EMBLEM_SRC } from './NexoLogo.tsx';
import { OptimizedImage } from './OptimizedImage.tsx';

interface MobileFullExperienceViewProps {
  config: PlatformConfig;
  isOwnerMode?: boolean;
  onSwitchToWebMode: () => void;
  onOpenFullDemoModal: (demoId: string) => void;
  onOpenAdminTab: (
    tab: 'general' | 'prospectos' | 'whatsapp-builder' | 'sales-projection'
  ) => void;
  onOpenNfcGuide: () => void;
  onOpenAi?: () => void;
  onUpdateContact?: (updates: {
    officialWhatsapp: string;
    contactEmail: string;
    cityLabel: string;
  }) => void;
  activePrimaryHex?: string;
  activeSecondaryHex?: string;
  themeMode?: 'light' | 'amoled';
  onToggleThemeMode?: () => void;
  onSelectColorTheme?: (
    paletteId: MiniAppSeasonalPaletteId,
    primaryHex: string,
    secondaryHex: string,
    presetLabel?: string
  ) => void;
}

type MobileTabId = 'inicio' | 'catalogo' | 'agenda' | 'nfc' | 'demos';

const EXCHANGE_RATE_USD = 18.5;

function formatWaPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '526862813710';
  return digits.length === 10 ? `52${digits}` : digits;
}

function parseNumericPrice(priceStr: string): number {
  const cleaned = priceStr.replace(/,/g, '');
  const match = cleaned.match(/(\d+(\.\d+)?)/);
  return match ? parseFloat(match[1]) : 450;
}

function formatConvertedPrice(
  rawPriceStr: string,
  currency: 'MXN' | 'USD'
): string {
  const num = parseNumericPrice(rawPriceStr);
  if (currency === 'USD') {
    const usd = Math.max(5, Math.round(num / EXCHANGE_RATE_USD));
    return `$${usd} USD`;
  }
  return `$${num.toLocaleString('es-MX')} MXN`;
}

export const MobileFullExperienceView: React.FC<
  MobileFullExperienceViewProps
> = ({
  config,
  isOwnerMode = false,
  onSwitchToWebMode,
  onOpenFullDemoModal,
  onOpenAdminTab,
  onOpenNfcGuide,
  onOpenAi,
  onUpdateContact,
  activePrimaryHex = '#00E5FF',
  activeSecondaryHex = '#0284C7',
  themeMode = 'light',
  onToggleThemeMode,
  onSelectColorTheme,
}) => {
  const activeDemos = config.demos.filter((d) => d.enabled);
  const activeServices = config.services.filter((s) => s.enabled);
  const [localPrimaryHex, setLocalPrimaryHex] = useState<string>(activePrimaryHex);
  const [localSecondaryHex, setLocalSecondaryHex] = useState<string>(activeSecondaryHex);

  const effectivePrimaryHex = onSelectColorTheme ? activePrimaryHex : localPrimaryHex;
  const effectiveSecondaryHex = onSelectColorTheme ? activeSecondaryHex : localSecondaryHex;

  const handleColorPick = (
    paletteId: MiniAppSeasonalPaletteId,
    primaryHex: string,
    secondaryHex: string,
    presetLabel?: string
  ) => {
    if (onSelectColorTheme) {
      onSelectColorTheme(paletteId, primaryHex, secondaryHex, presetLabel);
    } else {
      setLocalPrimaryHex(primaryHex);
      setLocalSecondaryHex(secondaryHex);
      applySeasonalPaletteToDocument('color-libre', primaryHex, secondaryHex);
    }
  };

  // Por defecto abrimos el primer comercio real de Mexicali para que la versión móvil luzca rica, visual y con fotos reales desde el primer segundo
  const [selectedProfileId, setSelectedProfileId] = useState<string>(
    activeDemos[0]?.id || 'nexo'
  );
  const [activeMobileTab, setActiveMobileTab] = useState<MobileTabId>('inicio');
  const [currencyMode, setCurrencyMode] = useState<'MXN' | 'USD'>('MXN');
  const [langMode, setLangMode] = useState<'ES' | 'EN'>('ES');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeGalleryIdx, setActiveGalleryIdx] = useState<number>(0);

  // Carrito / Selección interactiva de servicios dentro de la Mini App
  const [selectedItemsMap, setSelectedItemsMap] = useState<
    Record<string, { name: string; priceMxn: number; qty: number; image?: string }>
  >({});

  // Estado de agenda rápida dentro del teléfono
  const [selectedDay, setSelectedDay] = useState<string>('Hoy');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('04:30 PM');
  const [deliveryMode, setDeliveryMode] = useState<string>(
    'Cita / Atención en sucursal Mexicali'
  );
  const [clientName, setClientName] = useState<string>('');
  const [clientNote, setClientNote] = useState<string>('');

  const selectedDemo: DemoBusinessConfig | null =
    selectedProfileId === 'nexo'
      ? null
      : activeDemos.find((d) => d.id === selectedProfileId) ||
        activeDemos[0] ||
        null;

  const waDigits = formatWaPhone(config.officialWhatsapp || '686 281 3710');

  const galleryImages = useMemo(() => {
    if (selectedDemo) {
      const imgs: string[] = [
        selectedDemo.heroImage,
        ...(selectedDemo.gallery || [])
          .map((g) => g.imageUrl)
          .filter((u): u is string => Boolean(u)),
        ...selectedDemo.catalog
          .map((c) => c.imageUrl)
          .filter((u): u is string => Boolean(u)),
      ];
      return Array.from(new Set(imgs)).slice(0, 5);
    }
    return [
      config.heroImageUrl,
      config.nfcQrImageUrl,
      ...activeServices
        .map((s) => s.imageUrl)
        .filter((u): u is string => Boolean(u)),
    ].slice(0, 5);
  }, [selectedDemo, config.heroImageUrl, config.nfcQrImageUrl, activeServices]);

  const currentHeroPhoto =
    galleryImages[activeGalleryIdx] ||
    galleryImages[0] ||
    config.heroImageUrl;

  const selectedItemsList = Object.values(selectedItemsMap);
  const totalItemsCount = selectedItemsList.reduce((acc, i) => acc + i.qty, 0);
  const totalAmountMxn = selectedItemsList.reduce(
    (acc, i) => acc + i.priceMxn * i.qty,
    0
  );
  const totalFormatted =
    currencyMode === 'USD'
      ? `$${Math.round(totalAmountMxn / EXCHANGE_RATE_USD)} USD`
      : `$${totalAmountMxn.toLocaleString('es-MX')} MXN`;

  const handleToggleItem = (
    id: string,
    name: string,
    rawPrice: string,
    image?: string
  ) => {
    const priceMxn = parseNumericPrice(rawPrice);
    setSelectedItemsMap((prev) => {
      const copy = { ...prev };
      if (copy[id]) {
        delete copy[id];
      } else {
        copy[id] = { name, priceMxn, qty: 1, image };
      }
      return copy;
    });
  };

  const handleClearSelection = () => {
    setSelectedItemsMap({});
  };

  const buildWhatsappMobileUrl = () => {
    const businessTitle = selectedDemo ? selectedDemo.name : config.brandName;
    const itemsLines =
      selectedItemsList.length > 0
        ? selectedItemsList
            .map(
              (item) =>
                `• ${item.qty}x ${item.name} (${
                  currencyMode === 'USD'
                    ? `$${Math.round(item.priceMxn / EXCHANGE_RATE_USD)} USD`
                    : `$${item.priceMxn.toLocaleString('es-MX')} MXN`
                })`
            )
            .join('\n')
        : `• ${
            selectedDemo
              ? selectedDemo.catalog[0]?.name || 'Consulta de servicio'
              : config.growthPackageTitle
          }`;

    const totalLine =
      selectedItemsList.length > 0
        ? `\n*Total estimado:* ${totalFormatted}`
        : '';

    const scheduleLine = `\n*Horario preferido:* ${selectedDay} a las ${selectedTimeSlot} (${deliveryMode})`;
    const clientLine = clientName.trim()
      ? `\n*Cliente:* ${clientName.trim()}`
      : '';
    const noteLine = clientNote.trim()
      ? `\n*Nota:* ${clientNote.trim()}`
      : '';

    const fullMsg = `Hola *${businessTitle}*, entré a su Mini App móvil en Mexicali y quiero agendar / solicitar:\n\n${itemsLines}${totalLine}${scheduleLine}${clientLine}${noteLine}\n\n¿Me confirman disponibilidad?`;
    return `https://wa.me/${waDigits}?text=${encodeURIComponent(fullMsg)}`;
  };

  const filteredCatalog = useMemo(() => {
    if (!selectedDemo) return [];
    return selectedDemo.catalog.filter((item) => {
      if (
        selectedCategory !== 'Todos' &&
        item.category !== selectedCategory
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedDemo, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen w-full bg-white text-[#090C12] py-6 sm:py-10 px-3 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Barra Superior de Estudio Móvil en Estilo iOS 27 Liquid Glass, Titanio y Cian */}
        <div className="nexo-obsidian-card rounded-3xl p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="relative h-16 w-16 sm:h-20 sm:w-20 rounded-full p-[2px] shrink-0"
              style={{
                background: `linear-gradient(135deg, #FFFFFF 0%, ${effectivePrimaryHex} 55%, ${effectiveSecondaryHex} 100%)`,
                boxShadow: `0 0 28px ${effectivePrimaryHex}55`,
              }}
            >
              <img
                src={OFFICIAL_NEXO_EMBLEM_SRC}
                alt="NEXO DIGITAL MEXICALI — CONECTANDO A MEXICALI AL MUNDO · NFC"
                className="h-full w-full rounded-full object-cover bg-[#030712]"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-bold text-[#BAE6FD]">
                <Smartphone className="h-4 w-4" style={{ color: effectivePrimaryHex }} />
                <span>MINI APP ESTILO iOS 27 · MODERNIDAD Y PAZ VISUAL</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-400">
                  WhatsApp Activo: {config.officialWhatsapp}
                </span>
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                NEXO DIGITAL MEXICALI · Mini App NFC con Selector de Colores en Vivo
              </h1>
              <p className="text-xs sm:text-sm text-[#CBD5E1] max-w-3xl">
                Interfaz espacial tipo <strong>iOS 27 Spatial Glass</strong>: cristal sereno, emblema oficial <strong>Cromo &amp; NFC</strong> y personalización de colores en 1 toque para transmitir paz, confianza y modernidad.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto shrink-0">
            {onOpenAi && (
              <button
                type="button"
                onClick={onOpenAi}
                className="nexo-nfc-badge px-3 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer min-w-0"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                <span className="truncate">Asistente NEXO IA</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenNfcGuide}
              className="nexo-chrome-btn px-3 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer min-w-0"
            >
              <Wifi className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
              <span className="truncate">Placa NFC</span>
            </button>
            <button
              type="button"
              onClick={onSwitchToWebMode}
              className="col-span-2 sm:col-span-1 nexo-gold-cta px-3 sm:px-4 py-2.5 rounded-xl text-[11px] sm:text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer min-w-0"
            >
              <Monitor className="h-4 w-4 shrink-0" />
              <span className="truncate">
                Volver a Web
                <span className="hidden sm:inline"> (Escritorio)</span>
              </span>
            </button>
          </div>
        </div>

        {/* Selector Interactivo de Colores y Paz Visual iOS 27 (Oculto al cliente — visible solo en Nuestro Control) */}
        {isOwnerMode && (
          <Ios27SereneColorDock
            variant="hero"
            activePrimaryHex={effectivePrimaryHex}
            activeSecondaryHex={effectiveSecondaryHex}
            themeMode={themeMode}
            onToggleThemeMode={onToggleThemeMode}
            onSelectColorTheme={handleColorPick}
          />
        )}

        {/* Selector de Giros Comerciales de Mexicali en iOS 27 Liquid Glass + Botones Cian/Titanio */}
        <div className="nexo-obsidian-card rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono text-[#BAE6FD] font-bold px-2">
              TOCA UN NEGOCIO (CARGA INSTANTÁNEA):
            </span>
            {activeDemos.map((demo) => {
              const isSelected = selectedProfileId === demo.id;
              return (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => {
                    setSelectedProfileId(demo.id);
                    setSelectedCategory('Todos');
                    setActiveGalleryIdx(0);
                    setSelectedItemsMap({});
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'nexo-gold-cta'
                      : 'nexo-chrome-btn'
                  }`}
                >
                  {demo.name}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setSelectedProfileId('nexo');
                setSelectedCategory('Todos');
                setActiveGalleryIdx(0);
                setSelectedItemsMap({});
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                selectedProfileId === 'nexo'
                  ? 'nexo-gold-cta'
                  : 'nexo-chrome-btn'
              }`}
            >
              NEXO DIGITAL (Agencia)
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setLangMode((prev) => (prev === 'ES' ? 'EN' : 'ES'))
              }
              className="nexo-chrome-btn px-3 py-1.5 rounded-xl text-xs font-mono inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>Idioma: {langMode === 'ES' ? 'Español' : 'English'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setCurrencyMode((prev) => (prev === 'MXN' ? 'USD' : 'MXN'))
              }
              className="nexo-nfc-badge px-3 py-1.5 rounded-xl text-xs font-mono inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>
                Moneda: <strong>{currencyMode}</strong>
              </span>
            </button>
          </div>
        </div>

        {/* Escenario Principal: Teléfono Premium (Izquierda) + Panel Interactivo de Pedido y Conversión en Vivo (Derecha) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* COLUMNA IZQUIERDA: Dispositivo Móvil de Alta Fidelidad (430px) */}
          <div className="lg:col-span-6 flex justify-center">
            <div
              className="w-full max-w-[435px] rounded-[46px] bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 p-[10px] border transition-all duration-300"
              style={{
                borderColor: `${effectivePrimaryHex}66`,
                boxShadow: `0 28px 80px ${effectivePrimaryHex}38`,
              }}
            >
              <div className="rounded-[38px] bg-[#0A0F1D] overflow-hidden border border-slate-800 flex flex-col">
                {/* Barra de estado iOS/Android con Dynamic Island + Medallón NFC Oficial */}
                <div className="px-6 pt-2.5 pb-2 bg-[#0A0F1D] text-white flex items-center justify-between text-[11px] font-mono">
                  <span className="font-semibold">9:41</span>
                  <div className="px-3 py-1 rounded-full bg-black border border-slate-800 flex items-center gap-1.5">
                    <img
                      src={OFFICIAL_NEXO_EMBLEM_SRC}
                      alt="NEXO NFC"
                      className="h-3.5 w-3.5 rounded-full object-cover"
                    />
                    <span
                      className="text-[9px] font-bold tracking-wider"
                      style={{ color: effectivePrimaryHex }}
                    >
                      NEXO MINI APP · iOS 27
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-300">
                    <span>5G</span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                      100%
                    </span>
                  </div>
                </div>

                {/* Barra compacta de cambio de colores iOS 27 dentro del teléfono (Oculta al cliente — solo Nuestro Control) */}
                {isOwnerMode && (
                  <div className="px-3 pb-2 bg-[#0A0F1D]">
                    <Ios27SereneColorDock
                      variant="miniapp"
                      activePrimaryHex={effectivePrimaryHex}
                      activeSecondaryHex={effectiveSecondaryHex}
                      onSelectColorTheme={handleColorPick}
                    />
                  </div>
                )}

                {/* App Header Pegajoso con conmutadores ES/EN y MXN/USD */}
                <div className="px-4 py-3 bg-[#0A0F1D]/95 backdrop-blur-md border-b border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="h-9 w-9 rounded-full overflow-hidden bg-slate-900 border shrink-0 p-[1px]"
                      style={{ borderColor: effectivePrimaryHex }}
                    >
                      <img
                        src={OFFICIAL_NEXO_EMBLEM_SRC}
                        alt={selectedDemo ? selectedDemo.name : config.brandName}
                        className="h-full w-full rounded-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div
                        className="flex items-center gap-1 text-[10px] font-mono truncate"
                        style={{ color: effectivePrimaryHex }}
                      >
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          {selectedDemo
                            ? selectedDemo.neighborhood || 'Mexicali, B.C.'
                            : config.cityLabel}
                        </span>
                      </div>
                      <div className="font-display text-sm font-bold text-white truncate">
                        {selectedDemo ? selectedDemo.name : config.brandName}
                      </div>
                    </div>
                  </div>

                  {/* Controles rápidos dentro del encabezado móvil */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setLangMode((prev) => (prev === 'ES' ? 'EN' : 'ES'))
                      }
                      className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-mono font-bold text-slate-200 cursor-pointer"
                    >
                      {langMode}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCurrencyMode((prev) =>
                          prev === 'MXN' ? 'USD' : 'MXN'
                        )
                      }
                      className="px-2 py-1 rounded-lg bg-sky-500/20 border border-sky-400/40 text-[10px] font-mono font-bold text-cyan-300 cursor-pointer"
                    >
                      {currencyMode}
                    </button>
                  </div>
                </div>

                {/* PANTALLA INTERNA DESPLAZABLE DE LA MINI APP EN BLANCO PURO LIMPIO */}
                <div className="bg-white text-[#090C12] flex-1 overflow-y-auto min-h-[620px] max-h-[650px] relative">
                  {/* PESTAÑA 1: INICIO (PORTADA PREMIUM + HISTORIAS + DESTACADOS + RESEÑAS) */}
                  {activeMobileTab === 'inicio' && (
                    <div className="pb-24">
                      {/* Portada Fotográfica con Galería Interactiva */}
                      <div className="relative h-56 w-full bg-slate-900 overflow-hidden">
                        <OptimizedImage
                          src={currentHeroPhoto}
                          alt={
                            selectedDemo ? selectedDemo.name : config.brandName
                          }
                          width={640}
                          height={420}
                          className="h-full w-full object-cover transition-all duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1D] via-black/35 to-transparent p-4 flex flex-col justify-between">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md text-[10px] font-mono font-semibold text-emerald-300 border border-emerald-500/30">
                              {selectedDemo?.liveStatusText ||
                                (langMode === 'EN'
                                  ? 'Open Today · Instant Booking'
                                  : 'Abierto Hoy · Respuesta en < 2 min')}
                            </span>
                            <span className="px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md text-[10px] font-mono font-bold text-cyan-300 flex items-center gap-1 border border-cyan-500/30">
                              <Star className="h-3 w-3 fill-cyan-400 text-cyan-400" />
                              <span>4.9 (180+)</span>
                            </span>
                          </div>

                          <div className="space-y-1">
                            <div className="text-[10px] font-mono text-cyan-300">
                              {selectedDemo
                                ? selectedDemo.categoryLabel
                                : 'PLATAFORMA COMERCIAL MEXICALI'}
                            </div>
                            <h2 className="font-display text-lg font-extrabold text-white leading-tight">
                              {selectedDemo
                                ? selectedDemo.name
                                : config.brandName}
                            </h2>
                            <p className="text-xs text-slate-200 line-clamp-2 leading-snug">
                              {selectedDemo
                                ? selectedDemo.tagline
                                : config.heroHeadline}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Miniaturas de Galería Fotográfica */}
                      {galleryImages.length > 1 && (
                        <div className="px-4 py-2.5 bg-[#0A0F1D] flex items-center gap-2 overflow-x-auto">
                          <span className="text-[10px] font-mono text-slate-400 shrink-0">
                            {langMode === 'EN' ? 'GALLERY:' : 'GALERÍA:'}
                          </span>
                          {galleryImages.map((imgUrl, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setActiveGalleryIdx(idx)}
                              className={`h-10 w-14 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                                activeGalleryIdx === idx
                                  ? 'border-cyan-400 scale-105'
                                  : 'border-transparent opacity-65 hover:opacity-100'
                              }`}
                            >
                              <OptimizedImage
                                src={imgUrl}
                                alt={`Vista ${idx + 1}`}
                                width={80}
                                height={60}
                                className="h-full w-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="p-4 space-y-4">
                        {/* Tarjeta del Especialista / Encargado en Mexicali */}
                        {selectedDemo?.ownerProfile && (
                          <div className="rounded-2xl bg-white p-3.5 border border-slate-200 shadow-2xs flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="h-10 w-10 rounded-full bg-sky-100 border border-sky-300 flex items-center justify-center text-[#0284C7] shrink-0">
                                <UserCheck className="h-5 w-5" />
                              </div>
                              <div className="min-w-0">
                                <div className="font-display text-xs font-bold text-[#0A0F1D] truncate">
                                  {selectedDemo.ownerProfile.name}
                                </div>
                                <div className="text-[11px] text-slate-500 truncate">
                                  {selectedDemo.ownerProfile.role} ·{' '}
                                  {selectedDemo.ownerProfile.message}
                                </div>
                              </div>
                            </div>
                            <span className="text-[10px] font-mono text-[#0284C7] font-semibold shrink-0">
                              Verificado
                            </span>
                          </div>
                        )}

                        {/* Botones de Acción Rápida en iOS 27 Liquid Glass, Cian Eléctrico y Placa NFC */}
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveMobileTab('catalogo')}
                            className="nexo-obsidian-card p-3 rounded-2xl text-white text-left space-y-1 cursor-pointer"
                          >
                            <Layers className="h-4 w-4 text-[#38BDF8]" />
                            <div className="font-display text-xs font-bold">
                              {langMode === 'EN' ? 'Catalog' : 'Catálogo'}
                            </div>
                            <div className="text-[10px] text-[#CBD5E1]">
                              {selectedDemo
                                ? `${selectedDemo.catalog.length} opciones`
                                : '14 servicios'}
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => setActiveMobileTab('agenda')}
                            className="nexo-gold-cta p-3 rounded-2xl text-left space-y-1 cursor-pointer"
                          >
                            <Calendar className="h-4 w-4 text-white" />
                            <div className="font-display text-xs font-extrabold">
                              {langMode === 'EN' ? 'Book Now' : 'Agendar'}
                            </div>
                            <div className="text-[10px] text-white/90 font-semibold">
                              {selectedDay} · {selectedTimeSlot}
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => setActiveMobileTab('nfc')}
                            className="nexo-nfc-plaque p-3 rounded-2xl text-white text-left space-y-1 cursor-pointer"
                          >
                            <QrCode className="h-4 w-4 text-[#BAE6FD]" />
                            <div className="font-display text-xs font-bold text-[#BAE6FD]">
                              Placa NFC
                            </div>
                            <div className="text-[10px] text-[#CBD5E1]">
                              QR + Toque
                            </div>
                          </button>
                        </div>

                        {/* Catálogo Visual con Fotografías Reales y Conversión MXN/USD */}
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-mono font-bold text-slate-600">
                              {langMode === 'EN'
                                ? 'FEATURED SERVICES (TAP TO ADD):'
                                : 'SERVICIOS DESTACADOS (TOCA PARA ELEGIR):'}
                            </span>
                            <button
                              type="button"
                              onClick={() => setActiveMobileTab('catalogo')}
                              className="text-xs font-bold text-[#0284C7] cursor-pointer"
                            >
                              {langMode === 'EN' ? 'See all →' : 'Ver todo →'}
                            </button>
                          </div>

                          <div className="space-y-2.5">
                            {selectedDemo
                              ? selectedDemo.catalog.slice(0, 4).map((item) => {
                                  const isSelected = Boolean(
                                    selectedItemsMap[item.id]
                                  );
                                  const displayPrice = formatConvertedPrice(
                                    item.examplePrice,
                                    currencyMode
                                  );
                                  return (
                                    <div
                                      key={item.id}
                                      onClick={() =>
                                        handleToggleItem(
                                          item.id,
                                          item.name,
                                          item.examplePrice,
                                          item.imageUrl ||
                                            selectedDemo.heroImage
                                        )
                                      }
                                      role="button"
                                      tabIndex={0}
                                      onKeyDown={(e) => {
                                        if (
                                          e.key === 'Enter' ||
                                          e.key === ' '
                                        ) {
                                          e.preventDefault();
                                          handleToggleItem(
                                            item.id,
                                            item.name,
                                            item.examplePrice,
                                            item.imageUrl ||
                                              selectedDemo.heroImage
                                          );
                                        }
                                      }}
                                      className={`rounded-2xl p-3 border transition-all cursor-pointer flex items-center gap-3 ${
                                        isSelected
                                          ? 'bg-sky-50/90 border-[#0284C7] shadow-xs'
                                          : 'bg-white border-slate-200 hover:border-slate-300'
                                      }`}
                                    >
                                      <div className="h-16 w-16 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-slate-200 relative">
                                        <OptimizedImage
                                          src={
                                            item.imageUrl ||
                                            selectedDemo.heroImage
                                          }
                                          alt={item.name}
                                          width={140}
                                          height={140}
                                          className="h-full w-full object-cover"
                                        />
                                        {isSelected && (
                                          <div className="absolute inset-0 bg-[#0284C7]/75 flex items-center justify-center text-white">
                                            <Check className="h-6 w-6" />
                                          </div>
                                        )}
                                      </div>

                                      <div className="min-w-0 flex-1 space-y-0.5">
                                        <div className="text-[10px] font-mono text-[#0284C7] font-semibold">
                                          {item.category} ·{' '}
                                          {item.durationOrSpec ||
                                            item.availability}
                                        </div>
                                        <div className="font-display text-xs font-bold text-[#0A0F1D] truncate">
                                          {item.name}
                                        </div>
                                        <p className="text-[11px] text-slate-500 line-clamp-1">
                                          {item.description}
                                        </p>
                                      </div>

                                      <div className="text-right shrink-0 space-y-1">
                                        <div className="font-mono text-xs font-extrabold text-[#0A0F1D]">
                                          {displayPrice}
                                        </div>
                                        <span
                                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                                            isSelected
                                              ? 'bg-emerald-600 text-white'
                                              : 'bg-slate-100 text-[#0284C7]'
                                          }`}
                                        >
                                          {isSelected ? (
                                            <>
                                              <Check className="h-3 w-3" />
                                              <span>Listo</span>
                                            </>
                                          ) : (
                                            <>
                                              <Plus className="h-3 w-3" />
                                              <span>Elegir</span>
                                            </>
                                          )}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })
                              : activeServices.slice(0, 4).map((srv) => {
                                  const isSelected = Boolean(
                                    selectedItemsMap[srv.id]
                                  );
                                  return (
                                    <div
                                      key={srv.id}
                                      onClick={() =>
                                        handleToggleItem(
                                          srv.id,
                                          srv.title,
                                          '$2950',
                                          srv.imageUrl
                                        )
                                      }
                                      role="button"
                                      tabIndex={0}
                                      onKeyDown={(e) => {
                                        if (
                                          e.key === 'Enter' ||
                                          e.key === ' '
                                        ) {
                                          e.preventDefault();
                                          handleToggleItem(
                                            srv.id,
                                            srv.title,
                                            '$2950',
                                            srv.imageUrl
                                          );
                                        }
                                      }}
                                      className={`rounded-2xl p-3 border transition-all cursor-pointer flex items-center gap-3 ${
                                        isSelected
                                          ? 'bg-sky-50/90 border-[#0284C7] shadow-xs'
                                          : 'bg-white border-slate-200'
                                      }`}
                                    >
                                      <div className="h-14 w-14 rounded-xl overflow-hidden bg-slate-900 shrink-0">
                                        <OptimizedImage
                                          src={
                                            srv.imageUrl || config.heroImageUrl
                                          }
                                          alt={srv.title}
                                          width={120}
                                          height={120}
                                          className="h-full w-full object-cover"
                                        />
                                      </div>
                                      <div className="min-w-0 flex-1">
                                        <div className="text-[10px] font-mono text-[#0284C7] font-bold">
                                          SOLUCIÓN {srv.code}
                                        </div>
                                        <div className="font-display text-xs font-bold text-[#0A0F1D] truncate">
                                          {srv.title}
                                        </div>
                                        <div className="text-[11px] text-slate-500 truncate">
                                          {srv.subtitle}
                                        </div>
                                      </div>
                                      <span
                                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold shrink-0 ${
                                          isSelected
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-slate-100 text-[#0284C7]'
                                        }`}
                                      >
                                        {isSelected ? '✓ Elegido' : '+ Cotizar'}
                                      </span>
                                    </div>
                                  );
                                })}
                          </div>
                        </div>

                        {/* Reseñas verificadas de clientes en Mexicali */}
                        {selectedDemo?.reviews &&
                          selectedDemo.reviews.length > 0 && (
                            <div className="rounded-2xl bg-white p-3.5 border border-slate-200 space-y-2">
                              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                                <span>RESEÑAS RECIENTES EN MEXICALI</span>
                                <span className="text-[#0284C7] font-bold">
                                  ★★★★★ 4.9
                                </span>
                              </div>
                              <div className="text-xs text-slate-700 italic">
                                &ldquo;{selectedDemo.reviews[0].comment}&rdquo;
                              </div>
                              <div className="text-[11px] font-semibold text-[#0A0F1D]">
                                — {selectedDemo.reviews[0].clientName} (
                                {selectedDemo.reviews[0].colonia}) ·{' '}
                                <span className="text-slate-500 font-normal">
                                  {selectedDemo.reviews[0].serviceName}
                                </span>
                              </div>
                            </div>
                          )}
                      </div>
                    </div>
                  )}

                  {/* PESTAÑA 2: CATÁLOGO INTERACTIVO CON BUSCADOR, FILTROS Y FOTOS */}
                  {activeMobileTab === 'catalogo' && (
                    <div className="p-4 pb-24 space-y-3.5">
                      <div className="relative">
                        <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder={
                            langMode === 'EN'
                              ? 'Search services or products...'
                              : 'Buscar servicio, paquete o especialidad...'
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white pl-8 pr-3 py-2 text-xs focus:border-[#0284C7] focus:outline-none"
                        />
                      </div>

                      {selectedDemo && (
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                          {selectedDemo.categories.map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setSelectedCategory(cat)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                                selectedCategory === cat
                                  ? 'bg-[#0A0F1D] text-white'
                                  : 'bg-white border border-slate-200 text-slate-600'
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="space-y-2.5">
                        {selectedDemo
                          ? filteredCatalog.map((item) => {
                              const isSelected = Boolean(
                                selectedItemsMap[item.id]
                              );
                              const displayPrice = formatConvertedPrice(
                                item.examplePrice,
                                currencyMode
                              );
                              return (
                                <div
                                  key={item.id}
                                  onClick={() =>
                                    handleToggleItem(
                                      item.id,
                                      item.name,
                                      item.examplePrice,
                                      item.imageUrl || selectedDemo.heroImage
                                    )
                                  }
                                  role="button"
                                  tabIndex={0}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      handleToggleItem(
                                        item.id,
                                        item.name,
                                        item.examplePrice,
                                        item.imageUrl || selectedDemo.heroImage
                                      );
                                    }
                                  }}
                                  className={`rounded-2xl bg-white p-3 border transition-all cursor-pointer space-y-2 ${
                                    isSelected
                                      ? 'border-[#0284C7] ring-2 ring-[#0284C7]/20'
                                      : 'border-slate-200'
                                  }`}
                                >
                                  <div className="flex items-start gap-3">
                                    <div className="h-16 w-16 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-slate-200">
                                      <OptimizedImage
                                        src={
                                          item.imageUrl ||
                                          selectedDemo.heroImage
                                        }
                                        alt={item.name}
                                        width={140}
                                        height={140}
                                        className="h-full w-full object-cover"
                                      />
                                    </div>
                                    <div className="min-w-0 flex-1 space-y-1">
                                      <div className="flex items-center justify-between gap-1">
                                        <span className="text-[10px] font-mono text-[#0284C7] font-bold">
                                          {item.category}
                                        </span>
                                        <span className="font-mono text-xs font-extrabold text-[#0A0F1D]">
                                          {displayPrice}
                                        </span>
                                      </div>
                                      <div className="font-display text-xs font-bold text-[#0A0F1D]">
                                        {item.name}
                                      </div>
                                      <p className="text-[11px] text-slate-600 leading-snug">
                                        {item.description}
                                      </p>
                                    </div>
                                  </div>

                                  {item.includesList &&
                                    item.includesList.length > 0 && (
                                      <div className="pt-1 border-t border-slate-100 flex flex-wrap gap-1.5">
                                        {item.includesList.map((inc, i) => (
                                          <span
                                            key={i}
                                            className="text-[10px] text-slate-500"
                                          >
                                            • {inc}
                                          </span>
                                        ))}
                                      </div>
                                    )}

                                  <div className="flex items-center justify-between pt-1">
                                    <span className="text-[10px] font-mono text-slate-500">
                                      {item.durationOrSpec || item.availability}
                                    </span>
                                    <span
                                      className={`px-3 py-1 rounded-lg text-[11px] font-bold ${
                                        isSelected
                                          ? 'bg-emerald-600 text-white'
                                          : 'bg-sky-50 text-[#0284C7]'
                                      }`}
                                    >
                                      {isSelected
                                        ? '✓ Agregado a tu cita/pedido'
                                        : '+ Seleccionar servicio'}
                                    </span>
                                  </div>
                                </div>
                              );
                            })
                          : activeServices.map((srv) => {
                              const isSelected = Boolean(
                                selectedItemsMap[srv.id]
                              );
                              return (
                                <div
                                  key={srv.id}
                                  onClick={() =>
                                    handleToggleItem(
                                      srv.id,
                                      srv.title,
                                      '$2950',
                                      srv.imageUrl
                                    )
                                  }
                                  role="button"
                                  tabIndex={0}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      handleToggleItem(
                                        srv.id,
                                        srv.title,
                                        '$2950',
                                        srv.imageUrl
                                      );
                                    }
                                  }}
                                  className={`rounded-2xl bg-white p-3.5 border transition-all cursor-pointer space-y-1.5 ${
                                    isSelected
                                      ? 'border-[#0284C7] bg-sky-50/40'
                                      : 'border-slate-200'
                                  }`}
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-mono font-bold text-[#0284C7]">
                                      {srv.index}. SOLUCIÓN {srv.code}
                                    </span>
                                    <span className="text-[11px] font-bold text-emerald-700">
                                      {isSelected
                                        ? '✓ En tu cotización'
                                        : '+ Agregar'}
                                    </span>
                                  </div>
                                  <div className="font-display text-xs font-bold text-[#0A0F1D]">
                                    {srv.title}
                                  </div>
                                  <p className="text-[11px] text-slate-600 leading-snug">
                                    {srv.description}
                                  </p>
                                </div>
                              );
                            })}
                      </div>
                    </div>
                  )}

                  {/* PESTAÑA 3: AGENDA EXPRESS Y RESERVA EN 1 TOQUE A WHATSAPP */}
                  {activeMobileTab === 'agenda' && (
                    <div className="p-4 pb-24 space-y-4">
                      <div className="rounded-2xl bg-[#0A0F1D] text-white p-4 space-y-1">
                        <div className="text-[10px] font-mono text-cyan-400">
                          AGENDA EXPRESS SIN LLAMADAS
                        </div>
                        <h3 className="font-display text-sm font-bold">
                          Elige día y hora para enviar por WhatsApp
                        </h3>
                        <p className="text-[11px] text-slate-300">
                          {selectedDemo
                            ? `Horario de atención: ${selectedDemo.schedule}`
                            : 'Atención comercial en Mexicali, B.C.'}
                        </p>
                      </div>

                      {/* Selector de Día */}
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-slate-700">
                          1. ¿Qué día prefieres?
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {['Hoy', 'Mañana', 'Este Sábado'].map((day) => (
                            <button
                              key={day}
                              type="button"
                              onClick={() => setSelectedDay(day)}
                              className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                                selectedDay === day
                                  ? 'bg-[#0284C7] text-white border-[#0284C7]'
                                  : 'bg-white text-slate-700 border-slate-200'
                              }`}
                            >
                              {day}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Selector de Horario */}
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-slate-700">
                          2. Horarios disponibles
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            '10:00 AM',
                            '12:00 PM',
                            '02:30 PM',
                            '04:30 PM',
                            '06:00 PM',
                            '07:30 PM',
                          ].map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setSelectedTimeSlot(slot)}
                              className={`py-2 px-2.5 rounded-xl text-xs font-mono font-bold border transition-colors cursor-pointer ${
                                selectedTimeSlot === slot
                                  ? 'bg-[#0A0F1D] text-cyan-300 border-[#0A0F1D]'
                                  : 'bg-white text-slate-700 border-slate-200'
                              }`}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Modalidad */}
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-slate-700">
                          3. Modalidad de atención
                        </label>
                        <select
                          value={deliveryMode}
                          onChange={(e) => setDeliveryMode(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-medium"
                        >
                          <option value="Cita / Atención en sucursal Mexicali">
                            Cita presencial en sucursal (Mexicali)
                          </option>
                          <option value="Pick-Up / Pasar a recoger sin hacer fila">
                            Pick-Up Express (Pasar a recoger sin fila)
                          </option>
                          <option value="Cotización / Atención a domicilio">
                            Cotización o servicio a domicilio en Mexicali
                          </option>
                        </select>
                      </div>

                      {/* Datos rápidos del cliente */}
                      <div className="space-y-2.5 bg-white p-3.5 rounded-2xl border border-slate-200">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Tu nombre
                          </label>
                          <input
                            type="text"
                            value={clientName}
                            onChange={(e) => setClientName(e.target.value)}
                            placeholder="Ej. Andrea Martínez"
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Comentario o indicación especial (opcional)
                          </label>
                          <input
                            type="text"
                            value={clientNote}
                            onChange={(e) => setClientNote(e.target.value)}
                            placeholder="Ej. Cruzo por Garita Centro / Pago con tarjeta"
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                          />
                        </div>
                      </div>

                      <a
                        href={buildWhatsappMobileUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full min-h-[48px] py-3 px-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>
                          Confirmar cita por WhatsApp ({selectedDay}{' '}
                          {selectedTimeSlot})
                        </span>
                      </a>
                    </div>
                  )}

                  {/* PESTAÑA 4: PLACA DIGITAL QR + NFC EN ESTILO iOS 27 LIQUID GLASS & CIAN */}
                  {activeMobileTab === 'nfc' && (
                    <div className="p-4 pb-24 space-y-4">
                      <div className="nexo-nfc-plaque rounded-3xl text-white p-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-[10px] font-mono font-bold text-[#BAE6FD]">
                              NEXO CONNECT · PLACA NFC & QR
                            </div>
                            <div className="font-display text-base font-extrabold text-white">
                              {selectedDemo
                                ? selectedDemo.name
                                : config.brandName}
                            </div>
                          </div>
                          <Wifi className="h-5 w-5 text-[#38BDF8]" />
                        </div>

                        <div className="rounded-2xl bg-white p-4 flex items-center justify-between gap-4 text-[#090C12] border border-[#38BDF8]/40">
                          <div className="space-y-1">
                            <div className="text-[10px] font-mono font-bold text-[#0284C7]">
                              CERO FRICCIÓN · 0 SEGUNDOS
                            </div>
                            <div className="font-display text-xs font-bold">
                              Acerca tu celular o escanea el QR
                            </div>
                            <p className="text-[11px] text-slate-700 leading-snug">
                              Abre esta Mini App lista para tocarse desde el primer segundo.
                            </p>
                          </div>
                          <div className="h-16 w-16 rounded-xl bg-[#090C12] text-[#BAE6FD] border border-[#38BDF8]/50 flex items-center justify-center shrink-0">
                            <QrCode className="h-10 w-10" />
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-[#CBD5E1] pt-1">
                          <span className="truncate">
                            {selectedDemo?.fictionalLocation ||
                              'Mexicali, Baja California'}
                          </span>
                          <span className="font-mono font-bold text-[#BAE6FD] shrink-0 ml-2">
                            PLACA NFC ACTIVA
                          </span>
                        </div>
                      </div>

                      {selectedDemo?.mexicaliClimateNote && (
                        <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 text-xs text-sky-950 leading-relaxed">
                          <strong>Ventaja local en Mexicali:</strong>{' '}
                          {selectedDemo.mexicaliClimateNote}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={onOpenNfcGuide}
                        className="nexo-gold-cta w-full py-3 px-4 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Smartphone className="h-4 w-4" />
                        <span>Ver cómo funciona el toque NFC en mostrador</span>
                      </button>
                    </div>
                  )}

                  {/* PESTAÑA 5: CAMBIAR DE GIRO COMERCIAL EN MEXICALI */}
                  {activeMobileTab === 'demos' && (
                    <div className="p-4 pb-24 space-y-3">
                      <div className="space-y-1">
                        <h3 className="font-display text-sm font-bold text-[#0A0F1D]">
                          Explora los 4 Giros Comerciales en Mexicali
                        </h3>
                        <p className="text-[11px] text-slate-600">
                          Toca cualquier negocio para cargar su Mini App completa dentro de este teléfono.
                        </p>
                      </div>

                      {activeDemos.map((demo) => {
                        const isCurrent = selectedProfileId === demo.id;
                        return (
                          <div
                            key={demo.id}
                            className={`p-3 rounded-2xl border transition-all space-y-2.5 ${
                              isCurrent
                                ? 'bg-sky-50/70 border-[#0284C7]'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="h-14 w-14 rounded-xl overflow-hidden bg-slate-900 shrink-0">
                                <OptimizedImage
                                  src={demo.heroImage}
                                  alt={demo.name}
                                  width={120}
                                  height={120}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-[10px] font-mono text-[#0284C7] font-bold truncate">
                                  {demo.neighborhood}
                                </div>
                                <div className="font-display text-xs font-bold text-[#0A0F1D] truncate">
                                  {demo.name}
                                </div>
                                <div className="text-[11px] text-slate-500 truncate">
                                  {demo.catalog.length} servicios ·{' '}
                                  {demo.responseTimeText || 'Respuesta rápida'}
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedProfileId(demo.id);
                                  setActiveMobileTab('inicio');
                                  setActiveGalleryIdx(0);
                                }}
                                className="py-2 px-3 rounded-xl bg-[#0A0F1D] text-white text-[11px] font-bold cursor-pointer"
                              >
                                {isCurrent
                                  ? '✓ Activo en pantalla'
                                  : 'Cargar en este celular'}
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenFullDemoModal(demo.id)}
                                className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0A0F1D] text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <span>Abrir con Mini-CRM</span>
                                <ExternalLink className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* BARRA FLOTANTE DE PEDIDO / CITA LISTA PARA ENVIAR A WHATSAPP */}
                  <div className="sticky bottom-0 inset-x-0 p-3 bg-gradient-to-t from-white via-white/95 to-transparent">
                    <a
                      href={buildWhatsappMobileUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[48px] py-2.5 px-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-between gap-2 shadow-lg"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <ShoppingBag className="h-4 w-4 text-emerald-200 shrink-0" />
                        <span className="truncate">
                          {totalItemsCount > 0
                            ? `${totalItemsCount} ${
                                totalItemsCount === 1 ? 'servicio' : 'servicios'
                              } · ${totalFormatted}`
                            : `Enviar mensaje listo por WhatsApp`}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded-xl bg-emerald-900/80 text-[11px] font-mono shrink-0">
                        Enviar →
                      </span>
                    </a>
                  </div>
                </div>

                {/* BARRA INFERIOR DE 5 PESTAÑAS NATIVAS (THUMB ZONE) */}
                <nav
                  aria-label="Navegación de la Mini App"
                  className="bg-white border-t border-slate-200 grid grid-cols-5 items-center h-16 px-1 shrink-0"
                >
                  {[
                    { id: 'inicio', label: 'Inicio', icon: Home },
                    { id: 'catalogo', label: 'Catálogo', icon: Layers },
                    { id: 'agenda', label: 'Agendar', icon: Clock },
                    { id: 'nfc', label: 'QR / NFC', icon: QrCode },
                    { id: 'demos', label: 'Giros', icon: Store },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeMobileTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveMobileTab(tab.id as MobileTabId)}
                        className={`min-h-[48px] flex flex-col items-center justify-center rounded-xl transition-colors cursor-pointer ${
                          isActive
                            ? 'text-[#0284C7] font-bold'
                            : 'text-slate-500 hover:text-[#0A0F1D]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span className="text-[10px] mt-1 tracking-tight">
                          {tab.label}
                        </span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>
          </div>

          {/* COLUMNA DERECHA: Vista en Vivo del Mensaje de WhatsApp + Resumen del Carrito + Herramientas Ejecutivas */}
          <div className="lg:col-span-6 space-y-4 sm:space-y-5">
            {/* Tarjeta 1: Previsualización en tiempo real del pedido en Negro Obsidiana */}
            <div className="nexo-obsidian-card rounded-3xl p-4 sm:p-6 space-y-3 sm:space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#CBD5E1]/15 pb-2.5 sm:pb-3">
                <div>
                  <div className="text-xs font-mono font-bold text-[#BAE6FD]">
                    SIMULADOR DE CONVERSIÓN EN TIEMPO REAL · CERO FRICCIÓN
                  </div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-white">
                    Así llega el pedido o cita del cliente a tu WhatsApp
                  </h2>
                </div>
                {totalItemsCount > 0 && (
                  <button
                    type="button"
                    onClick={handleClearSelection}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-rose-300 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Limpiar selección</span>
                  </button>
                )}
              </div>

              <div className="rounded-2xl bg-[#05070B] border border-[#38BDF8]/35 p-3.5 sm:p-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#BAE6FD]">
                  <span>
                    DESTINO: WHATSAPP ({config.officialWhatsapp})
                  </span>
                  <span>MONEDA: {currencyMode}</span>
                </div>
                <pre className="text-xs text-[#E2E8F0] font-mono whitespace-pre-wrap leading-relaxed">
                  {decodeURIComponent(
                    buildWhatsappMobileUrl().split('text=')[1] || ''
                  )}
                </pre>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                <a
                  href={buildWhatsappMobileUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nexo-gold-cta py-3 px-4 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Probar envío real a WhatsApp</span>
                </a>
                {isOwnerMode && selectedDemo && (
                  <button
                    type="button"
                    onClick={() => onOpenFullDemoModal(selectedDemo.id)}
                    className="nexo-chrome-btn py-3 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#38BDF8]" />
                    <span>Abrir Mini-CRM de este negocio</span>
                  </button>
                )}
              </div>
            </div>

            {/* Tarjeta 2: Qué incluye esta arquitectura móvil para los negocios de Mexicali */}
            <div className="nexo-obsidian-card rounded-3xl p-4 sm:p-6 space-y-3 sm:space-y-4">
              <div className="text-xs font-mono font-bold text-[#BAE6FD]">
                COMPONENTES DE LA MINI APP COMERCIAL
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                <div className="rounded-2xl bg-slate-950 p-3.5 sm:p-4 border border-slate-800 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0" />
                    <span>Galería y Catálogo Visual</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Fotografías reales, filtros por categoría, buscador instantáneo y precios claros sin descargar PDFs.
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-950 p-4 border border-slate-800 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Globe className="h-4 w-4 text-sky-400 shrink-0" />
                    <span>Modo Frontera ES/EN + MXN/USD</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Ideal para clínicas, restaurantes y estéticas en Mexicali que reciben clientes de Calexico e Imperial Valley.
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-950 p-4 border border-slate-800 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Calendar className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Selector de Día y Horario</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    El cliente elige día, hora y modalidad (*Cita en sucursal o Pick-Up*) antes de abrir WhatsApp.
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-950 p-4 border border-slate-800 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <QrCode className="h-4 w-4 text-cyan-400 shrink-0" />
                    <span>Pase Inteligente QR + NFC</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Conectado a tus expositores de mostrador y tarjetas de presentación inteligentes.
                  </p>
                </div>
              </div>

              {/* Accesos al Panel Administrativo (Solo visibles en Nuestro Control) */}
              <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                {isOwnerMode ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenAdminTab('prospectos')}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-cyan-300 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      <span>Mapa D3 Mexicali</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAdminTab('sales-projection')}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-sky-300 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Proyección IA</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAdminTab('general')}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Settings className="h-3.5 w-3.5" />
                      <span>Editar en Admin</span>
                    </button>
                  </div>
                ) : (
                  <span className="text-[11px] font-mono text-slate-400">
                    Experiencia móvil lista desde tarjeta NFC o WhatsApp
                  </span>
                )}

                <button
                  type="button"
                  onClick={onSwitchToWebMode}
                  className="text-xs font-bold text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Ir a Versión Web</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Tarjeta 3: Contacto Oficial NEXO DIGITAL (WhatsApp 686 281 3710 y Correo Oficial — 100% Editable) */}
            <FooterContact
              variant="compact"
              brandName={config.brandName}
              cityLabel={config.cityLabel}
              officialWhatsapp={config.officialWhatsapp || '686 281 3710'}
              contactEmail={
                config.contactEmail || 'contacto@nexodigitalmexicali.com'
              }
              isOwnerMode={isOwnerMode}
              onOpenAdminGeneral={() => onOpenAdminTab('general')}
              onUpdateContact={onUpdateContact}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
