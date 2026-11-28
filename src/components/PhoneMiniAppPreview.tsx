import React, { useState } from 'react';
import {
  Camera,
  Check,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Plus,
  QrCode,
  ShoppingBag,
  Sparkles,
  UserCheck,
  Wifi,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { DemoBusinessConfig, MiniAppSeasonalPaletteId } from '../types/nexo.ts';
import { applySeasonalPaletteToDocument } from '../utils/seasonalThemes.ts';
import { CatalogItemTooltip } from './CatalogItemTooltip.tsx';
import { DemoBusinessAiWidget } from './DemoBusinessAiWidget.tsx';
import { Ios27SereneColorDock } from './Ios27SereneColorDock.tsx';
import { OFFICIAL_NEXO_EMBLEM_SRC } from './NexoLogo.tsx';
import { OptimizedImage } from './OptimizedImage.tsx';

interface PhoneMiniAppPreviewProps {
  heroImageUrl: string;
  demos: DemoBusinessConfig[];
  isOwnerMode?: boolean;
  onExploreDemos: () => void;
  onOpenSpecificDemo: (demoId: string) => void;
  onOpenAi: () => void;
  onOpenNfcGuide?: () => void;
  activePrimaryHex?: string;
  activeSecondaryHex?: string;
  onSelectColorTheme?: (
    paletteId: MiniAppSeasonalPaletteId,
    primaryHex: string,
    secondaryHex: string,
    presetLabel?: string
  ) => void;
}

export const PhoneMiniAppPreview: React.FC<PhoneMiniAppPreviewProps> = ({
  heroImageUrl,
  demos,
  isOwnerMode = false,
  onExploreDemos,
  onOpenSpecificDemo,
  onOpenAi,
  onOpenNfcGuide,
  activePrimaryHex = '#00E5FF',
  activeSecondaryHex = '#0284C7',
  onSelectColorTheme,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const activeDemos = demos.filter((d) => d.enabled);
  const [selectedDemoId, setSelectedDemoId] = useState<string>(
    activeDemos[0]?.id || 'auto'
  );
  const [activeTab, setActiveTab] = useState<'catalogo' | 'trabajos' | 'qr' | 'ia'>('catalogo');
  const [pickedItemId, setPickedItemId] = useState<string | null>(null);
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

  const currentDemo =
    activeDemos.find((d) => d.id === selectedDemoId) || activeDemos[0];

  const pickedItem =
    currentDemo?.catalog.find((item) => item.id === pickedItemId) ||
    currentDemo?.catalog[0];

  const getShortLabel = (id: string, fallback: string) => {
    if (id === 'auto') return 'Taller y A/C';
    if (id === 'floreria') return 'Florería';
    if (id === 'cake') return 'Repostería';
    if (id === 'border-med') return 'Clínica ES/EN';
    return fallback.slice(0, 12);
  };

  return (
    <div className="relative mx-auto w-full max-w-[395px]">
      {/* Selector superior de giro real en Mexicali fuera del marco para invitar a interactuar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/90 backdrop-blur-md p-2 border border-slate-200/90 shadow-xs max-w-full">
        <span className="pl-1.5 text-[11px] font-mono font-semibold text-slate-600">
          GIRO EN VIVO:
        </span>
        <div className="flex flex-wrap items-center gap-1">
          {activeDemos.map((demo) => {
            const isSelected = demo.id === currentDemo?.id;
            return (
              <button
                key={demo.id}
                type="button"
                onClick={() => {
                  setSelectedDemoId(demo.id);
                  setPickedItemId(demo.catalog[0]?.id || null);
                }}
                style={
                  isSelected
                    ? {
                        backgroundColor: effectivePrimaryHex,
                        color: '#030712',
                      }
                    : undefined
                }
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'shadow-xs'
                    : 'text-slate-600 hover:text-[#0A0F1D] hover:bg-slate-100'
                }`}
              >
                {getShortLabel(demo.id, demo.name)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Marco exterior de teléfono iOS 27 Spatial Glass con halo dinámico */}
      <div
        className="rounded-[42px] bg-[#060B16] p-3 shadow-2xl border transition-all duration-300"
        style={{
          borderColor: `${effectivePrimaryHex}66`,
          boxShadow: `0 24px 68px -14px ${effectivePrimaryHex}40, inset 0 1px 0 rgba(255,255,255,0.22)`,
        }}
      >
        {/* Barra de estado móvil + Isla Dinámica iOS 27 con medallón NFC oficial */}
        <div className="px-4 pt-1 pb-2 flex items-center justify-between text-[11px] font-mono text-slate-300">
          <span>11:42 · MXL</span>
          <div className="h-5 px-2.5 rounded-full bg-black border border-slate-700/90 flex items-center justify-center gap-1.5 shadow-inner">
            <img
              src={OFFICIAL_NEXO_EMBLEM_SRC}
              alt="NEXO NFC"
              className="h-3.5 w-3.5 rounded-full object-cover"
            />
            <span
              className="text-[9px] font-bold tracking-wider"
              style={{ color: effectivePrimaryHex }}
            >
              iOS 27 NFC
            </span>
          </div>
          <span style={{ color: effectivePrimaryHex }}>5G · 100%</span>
        </div>

        {/* Selector de Colores iOS 27 Serene Aura (Oculto al cliente — visible solo en Nuestro Control) */}
        {isOwnerMode && (
          <div className="px-1 pb-2.5">
            <Ios27SereneColorDock
              variant="miniapp"
              activePrimaryHex={effectivePrimaryHex}
              activeSecondaryHex={effectiveSecondaryHex}
              onSelectColorTheme={handleColorPick}
            />
          </div>
        )}

        {/* Pantalla interna de la Mini App Comercial con vida real */}
        <div className="overflow-hidden rounded-[30px] bg-[#F8FAFC] text-[#0A0F1D] border border-slate-200/90 flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentDemo?.id || 'default'}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col"
            >
              {/* Encabezado fotográfico real del negocio en Mexicali */}
              <div className="relative h-40 w-full bg-slate-900 overflow-hidden">
                <OptimizedImage
                  src={currentDemo?.heroImage || heroImageUrl}
                  alt={currentDemo?.name || 'Mini App Comercial NEXO'}
                  priority={true}
                  width={640}
                  height={360}
                  className="h-full w-full object-cover"
                  fallbackIcon={<ShoppingBag className="h-8 w-8" />}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1D] via-[#0A0F1D]/55 to-black/25 p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold text-emerald-300 bg-black/65 backdrop-blur-xs px-2.5 py-1 rounded-md border border-white/15">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      <span>
                        {currentDemo?.liveStatusText || 'Abierto hoy en Mexicali'}
                      </span>
                    </span>
                    <span className="text-[10px] font-mono text-cyan-300 bg-black/60 px-2 py-0.5 rounded-md">
                      DEMO
                    </span>
                  </div>

                  <div>
                    <div className="text-[10px] font-mono text-cyan-300 tracking-wide uppercase">
                      {currentDemo?.neighborhood || 'Mexicali, B.C.'}
                    </div>
                    <div className="font-display text-base font-bold text-white leading-tight">
                      {currentDemo?.name || 'Comercio Digitalizado NEXO'}
                    </div>
                    <div className="text-[11px] text-slate-200 line-clamp-1 mt-0.5">
                      {currentDemo?.categoryLabel}
                    </div>
                  </div>
                </div>
              </div>

              {/* Barra del responsable / atención directa */}
              {currentDemo?.ownerProfile && (
                <div className="bg-white px-3.5 py-2 border-b border-slate-200/90 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="h-6 w-6 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
                      <UserCheck className="h-3.5 w-3.5 text-[#0284C7]" />
                    </div>
                    <div className="truncate">
                      <span className="text-[11px] font-semibold text-[#0A0F1D]">
                        {currentDemo.ownerProfile.name}
                      </span>
                      <span className="text-[10px] text-slate-500 ml-1.5">
                        · {currentDemo.ownerProfile.role}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-700 whitespace-nowrap shrink-0">
                    En línea
                  </span>
                </div>
              )}

              {/* Pestañas móviles de la Mini App */}
              <div className="grid grid-cols-4 gap-1 bg-slate-200/75 p-1.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('catalogo')}
                  className={`py-1.5 px-1.5 rounded-lg text-[10px] font-semibold transition-colors whitespace-nowrap ${
                    activeTab === 'catalogo'
                      ? 'bg-white text-[#0A0F1D] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A0F1D]'
                  }`}
                >
                  Catálogo ({currentDemo?.catalog.length || 4})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('ia')}
                  className={`py-1.5 px-1.5 rounded-lg text-[10px] font-semibold transition-colors inline-flex items-center justify-center gap-1 whitespace-nowrap ${
                    activeTab === 'ia'
                      ? 'bg-[#0A0F1D] text-cyan-300 shadow-xs'
                      : 'text-[#0284C7] hover:text-[#0A0F1D]'
                  }`}
                >
                  <Sparkles className="h-3 w-3 shrink-0" />
                  <span>IA 24/7</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('trabajos')}
                  className={`py-1.5 px-1.5 rounded-lg text-[10px] font-semibold transition-colors whitespace-nowrap ${
                    activeTab === 'trabajos'
                      ? 'bg-white text-[#0A0F1D] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A0F1D]'
                  }`}
                >
                  Trabajos
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('qr')}
                  className={`py-1.5 px-1.5 rounded-lg text-[10px] font-semibold transition-colors whitespace-nowrap ${
                    activeTab === 'qr'
                      ? 'bg-white text-[#0A0F1D] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A0F1D]'
                  }`}
                >
                  QR / NFC
                </button>
              </div>

              {/* Cuerpo interactivo con fotos reales */}
              <div className="p-3.5 space-y-2.5 min-h-[275px] flex flex-col justify-between">
                {activeTab === 'catalogo' && currentDemo && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 px-0.5">
                      <span>Toca un servicio o pregunta a la IA:</span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('ia')}
                        className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[#0284C7] hover:underline"
                      >
                        <Sparkles className="h-2.5 w-2.5" />
                        <span>Probar IA del negocio</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      {currentDemo.catalog.slice(0, 2).map((item) => {
                        const isSelected = pickedItem?.id === item.id;
                        return (
                          <CatalogItemTooltip
                            key={item.id}
                            item={item}
                            placement="top"
                          >
                            <div
                              onClick={() => setPickedItemId(item.id)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setPickedItemId(item.id);
                                }
                              }}
                              className={`cursor-pointer rounded-xl p-2.5 border transition-all flex items-center gap-3 ${
                                isSelected
                                  ? 'bg-white border-[#0284C7] shadow-xs'
                                  : 'bg-white/90 border-slate-200/90 hover:border-slate-300'
                              }`}
                            >
                              <div className="h-14 w-14 rounded-lg overflow-hidden bg-slate-900 shrink-0 border border-slate-200">
                                <OptimizedImage
                                  src={item.imageUrl || currentDemo.heroImage}
                                  alt={item.name}
                                  width={120}
                                  height={120}
                                  className="h-full w-full object-cover"
                                />
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[10px] font-mono text-[#0284C7] truncate">
                                    {item.availability}
                                  </span>
                                  <span className="text-[11px] font-mono font-bold text-[#0A0F1D] shrink-0">
                                    {item.examplePrice.replace(
                                      ' (Precio de ejemplo)',
                                      ''
                                    )}
                                  </span>
                                </div>
                                <div className="text-xs font-bold text-[#0A0F1D] truncate mt-0.5">
                                  {item.name}
                                </div>
                                <div className="text-[11px] text-slate-500 truncate">
                                  {item.durationOrSpec || item.description}
                                </div>
                              </div>

                              <div
                                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                  isSelected
                                    ? 'bg-[#0284C7] text-white'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {isSelected ? (
                                  <Check className="h-3.5 w-3.5" />
                                ) : (
                                  <Plus className="h-3.5 w-3.5" />
                                )}
                              </div>
                            </div>
                          </CatalogItemTooltip>
                        );
                      })}
                    </div>

                    {/* Nota de operación real en Mexicali */}
                    {currentDemo.mexicaliClimateNote && (
                      <div className="rounded-xl bg-amber-50/90 border border-amber-200/80 px-3 py-2 text-[11px] text-slate-700 leading-snug">
                        <strong className="text-[#0A0F1D]">Operación MXL:</strong>{' '}
                        {currentDemo.mexicaliClimateNote}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'trabajos' && currentDemo && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Camera className="h-3 w-3 text-[#0284C7]" />
                        <span>Bitácora reciente en Mexicali</span>
                      </span>
                      <span className="font-mono text-[#0284C7]">Fotos reales</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {(currentDemo.gallery || []).slice(0, 2).map((work) => (
                        <div
                          key={work.id}
                          className="rounded-xl overflow-hidden bg-white border border-slate-200 flex flex-col"
                        >
                          <div className="h-24 w-full bg-slate-900">
                            <OptimizedImage
                              src={work.imageUrl}
                              alt={work.title}
                              width={240}
                              height={160}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="p-2">
                            <div className="text-[11px] font-semibold text-[#0A0F1D] line-clamp-2 leading-tight">
                              {work.title}
                            </div>
                            <div className="text-[10px] font-mono text-slate-500 mt-1 truncate">
                              {work.colonia}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {currentDemo.reviews?.[0] && (
                      <div className="rounded-xl bg-white p-2.5 border border-slate-200 text-[11px] text-slate-600">
                        <div className="font-semibold text-[#0A0F1D] flex items-center justify-between">
                          <span>{currentDemo.reviews[0].clientName}</span>
                          <span className="text-[10px] font-mono text-[#0284C7]">
                            {currentDemo.reviews[0].colonia}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 italic">
                          &ldquo;{currentDemo.reviews[0].comment}&rdquo;
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'qr' && currentDemo && (
                  <div className="space-y-2.5">
                    <div className="rounded-xl bg-white p-3 border border-slate-200 space-y-2 text-xs text-slate-600">
                      <div className="flex items-start gap-2">
                        <Clock className="h-3.5 w-3.5 text-[#0284C7] shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-[#0A0F1D] text-[11px]">
                            Horario en Mexicali
                          </div>
                          <div className="text-[11px]">{currentDemo.schedule}</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="h-3.5 w-3.5 text-[#0284C7] shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-[#0A0F1D] text-[11px]">
                            Ubicación y Cobertura
                          </div>
                          <div className="text-[11px]">{currentDemo.fictionalLocation}</div>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenNfcGuide && onOpenNfcGuide()}
                      className="w-full text-left rounded-xl bg-[#0A0F1D] hover:bg-slate-900 text-white p-3 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="h-10 w-10 rounded-lg bg-white text-[#0A0F1D] flex items-center justify-center shrink-0">
                          <QrCode className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="text-[11px] font-semibold text-cyan-300">
                            NEXO CONNECT · GUÍA NFC (iOS / Android)
                          </div>
                          <div className="text-[10px] text-slate-300 leading-tight mt-0.5">
                            Toca aquí para ver dónde acercar tu teléfono al soporte.
                          </div>
                        </div>
                      </div>
                      <Wifi className="h-4 w-4 text-cyan-400 shrink-0" />
                    </button>
                  </div>
                )}

                {activeTab === 'ia' && currentDemo && (
                  <DemoBusinessAiWidget
                    demo={currentDemo}
                    variant="phone"
                    onSelectRecommendedItem={(item) => {
                      setPickedItemId(item.id);
                    }}
                  />
                )}

                {/* Barra inferior interactiva tipo app móvil real */}
                <div className="pt-2 border-t border-slate-200/90 space-y-2">
                  {pickedItem && currentDemo && (
                    <div className="flex items-center justify-between gap-2 bg-emerald-950 text-white px-3 py-2 rounded-xl">
                      <div className="min-w-0">
                        <div className="text-[10px] font-mono text-emerald-300 truncate">
                          Solicitud lista para WhatsApp:
                        </div>
                        <div className="text-[11px] font-semibold truncate">
                          {pickedItem.name}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenSpecificDemo(currentDemo.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
                      >
                        <MessageCircle className="h-3 w-3" />
                        <span>Probar en App</span>
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        currentDemo
                          ? onOpenSpecificDemo(currentDemo.id)
                          : onExploreDemos()
                      }
                      className="py-2 px-3 rounded-xl bg-[#0A0F1D] hover:bg-slate-800 text-white text-[11px] font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <span>Abrir Mini App completa</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={onOpenAi}
                      className="py-2 px-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-[11px] font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Sparkles className="h-3 w-3 shrink-0" />
                      <span>Consultar NEXO AI</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
