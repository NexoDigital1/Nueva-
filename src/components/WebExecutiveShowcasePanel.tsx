import React, { useState } from 'react';
import {
  ArrowRight,
  Bot,
  Calculator,
  CheckCircle2,
  Eye,
  Globe,
  MessageCircle,
  QrCode,
  Radio,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { DemoCatalogItem, PlatformConfig } from '../types/nexo.ts';
import { OFFICIAL_NEXO_EMBLEM_SRC } from './NexoLogo.tsx';
import { OptimizedImage } from './OptimizedImage.tsx';

export type AdminTabId =
  | 'brand-themes'
  | 'general'
  | 'prospectos'
  | 'pwa-config'
  | 'sales-projection'
  | 'whatsapp-builder';

type DemoItem = PlatformConfig['demos'][number];

interface WebExecutiveShowcasePanelProps {
  demos: DemoItem[];
  officialWhatsapp: string;
  isOwnerMode?: boolean;
  onOpenSpecificDemo: (demoId: string) => void;
  onExploreAllDemos: () => void;
  onOpenAdminTab?: (tab: AdminTabId) => void;
  onOpenNfcGuide?: () => void;
  onOpenAi?: () => void;
}

const BORDER_USD_RATE = 18.5;

function formatPriceByCurrency(rawPrice: string, currency: 'MXN' | 'USD'): string {
  const cleaned = rawPrice.replace(' (Precio de ejemplo)', '').trim();
  if (currency === 'MXN') return cleaned;
  const numericMatch = cleaned.replace(/,/g, '').match(/(\d+(\.\d+)?)/);
  if (!numericMatch) return cleaned;
  const mxnVal = parseFloat(numericMatch[1]);
  const usdVal = Math.max(5, Math.round(mxnVal / BORDER_USD_RATE));
  return `$${usdVal} USD`;
}

export const WebExecutiveShowcasePanel: React.FC<WebExecutiveShowcasePanelProps> = ({
  demos,
  officialWhatsapp,
  isOwnerMode = false,
  onOpenSpecificDemo,
  onExploreAllDemos,
  onOpenAdminTab,
  onOpenNfcGuide,
  onOpenAi,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [previewCurrency, setPreviewCurrency] = useState<'MXN' | 'USD'>('MXN');
  const activeDemo = demos[selectedIndex] || demos[0];

  if (!activeDemo) return null;

  const cleanWhatsapp = officialWhatsapp.replace(/\D/g, '');
  const featuredCatalog: DemoCatalogItem[] = (activeDemo.catalog || []).slice(0, 3);

  return (
    <div className="relative mx-auto w-full max-w-[575px]">
      {/* Halo de Autoridad Espacial iOS 27 detrás del módulo */}
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, var(--nexo-accent-glow, rgba(14,165,233,0.34)), transparent 70%)',
        }}
        className="pointer-events-none absolute -inset-3 rounded-[36px] blur-2xl opacity-90"
      />

      <div
        style={{
          borderColor: 'var(--nexo-accent-border, rgba(56,189,248,0.45))',
        }}
        className="relative rounded-3xl nexo-obsidian-card border shadow-[0_26px_70px_-15px_rgba(2,132,199,0.35)] overflow-hidden"
      >
        {/* Cabecera Ejecutiva Flagship con Emblema Oficial NFC + Telemetría 0.38s + Conmutador MXN/USD */}
        <div className="bg-[#050914] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              style={{
                borderColor: 'var(--nexo-accent-primary, #0284C7)',
              }}
              className="h-8 w-8 rounded-full overflow-hidden border bg-black p-[1px] shrink-0 shadow-sm"
            >
              <img
                src={OFFICIAL_NEXO_EMBLEM_SRC}
                alt="NEXO DIGITAL MEXICALI NFC"
                className="h-full w-full rounded-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span
                  style={{ color: 'var(--nexo-accent-light, #BAE6FD)' }}
                  className="font-mono text-[10px] sm:text-[11px] tracking-wider uppercase font-extrabold truncate"
                >
                  NEXO ENTERPRISE ENGINE · iOS 27
                </span>
              </div>
              <div className="text-[10px] font-mono text-slate-400 truncate">
                Apertura 0.3s · Chip NFC NTAG215 · 0% Comisión
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Conmutador Bilingüe / Fronterizo MXN ↔ USD en 1 clic */}
            <button
              type="button"
              onClick={() =>
                setPreviewCurrency((prev) => (prev === 'MXN' ? 'USD' : 'MXN'))
              }
              title="Probar conversión instantánea de precios MXN / USD para clientes locales y de Calexico/Imperial Valley"
              className="text-[10px] font-mono font-extrabold bg-white/10 hover:bg-white/15 text-white border border-white/20 px-2.5 py-1 rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <Globe className="h-3 w-3 text-[#38BDF8]" />
              <span>{previewCurrency === 'MXN' ? 'MXN $' : 'USD $'}</span>
            </button>

            <button
              type="button"
              onClick={() => (onOpenAi ? onOpenAi() : undefined)}
              className="text-[11px] font-bold bg-amber-400/15 hover:bg-amber-400/25 text-amber-300 border border-amber-400/40 px-2.5 py-1 rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <Bot className="h-3.5 w-3.5 text-amber-300" />
              <span>NEXO IA</span>
            </button>

            <button
              type="button"
              onClick={() => (onOpenNfcGuide ? onOpenNfcGuide() : undefined)}
              className="text-[11px] font-semibold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-500/30 px-2.5 py-1 rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <Radio className="h-3 w-3 text-cyan-300" />
              <span>NFC</span>
            </button>
          </div>
        </div>

        {/* Selector Visual con Fotografías de los 4 Giros Comerciales de Mexicali */}
        <div className="p-3 bg-slate-950/90 border-b border-slate-800/80">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-2 px-0.5">
            <span>SELECCIONA UN CASO REAL DE MEXICALI (4 GIROS EN VIVO):</span>
            <span className="text-emerald-400 font-bold inline-flex items-center gap-1">
              <Zap className="h-3 w-3" />
              <span>Respuesta 0ms</span>
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {demos.map((demo, idx) => {
              const isSelected = idx === selectedIndex;
              const shortTitle = demo.name
                .replace(' DEMO', '')
                .replace(' EXPERIENCE', '')
                .replace(' & MED BORDER', '');
              return (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  style={
                    isSelected
                      ? {
                          borderColor: 'var(--nexo-accent-primary, #38BDF8)',
                          boxShadow:
                            '0 0 16px -3px var(--nexo-accent-glow, rgba(56,189,248,0.45))',
                        }
                      : undefined
                  }
                  className={`group relative rounded-xl overflow-hidden border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'scale-[1.02]'
                      : 'border-slate-800 opacity-75 hover:opacity-100 hover:border-slate-600'
                  }`}
                >
                  <div className="relative h-14 sm:h-16 w-full overflow-hidden bg-slate-900">
                    <OptimizedImage
                      src={demo.heroImage}
                      alt={demo.name}
                      priority={true}
                      width={200}
                      height={120}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                    <span
                      className={`absolute top-1.5 right-1.5 h-2 w-2 rounded-full ${
                        isSelected ? 'bg-cyan-400 ring-2 ring-slate-950' : 'bg-emerald-400/80'
                      }`}
                    />
                    <div className="absolute bottom-1 left-1.5 right-1.5">
                      <div className="font-display text-[10px] sm:text-[11px] font-bold text-white truncate leading-tight">
                        {shortTitle}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Escaparate Visual Principal de la Mini App Seleccionada */}
        <div className="p-4 space-y-3.5">
          <div
            onClick={() => onOpenSpecificDemo(activeDemo.id)}
            className="group relative rounded-2xl overflow-hidden border border-slate-800 h-48 sm:h-52 cursor-pointer"
          >
            <OptimizedImage
              src={activeDemo.heroImage}
              alt={activeDemo.name}
              width={640}
              height={360}
              priority={true}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#040812] via-[#040812]/40 to-transparent" />

            {/* Badges visuales flotantes */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider bg-slate-950/85 backdrop-blur-md text-cyan-300 px-2.5 py-1 rounded-lg font-bold border border-cyan-500/30">
                <Sparkles className="h-3 w-3 text-cyan-400" />
                {activeDemo.neighborhood || 'Mexicali, B.C.'}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-mono bg-emerald-500/95 text-slate-950 font-extrabold px-2.5 py-1 rounded-lg shadow-sm">
                <Eye className="h-3 w-3" />
                Abrir Mini App en Vivo
              </span>
            </div>

            <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-display text-lg sm:text-xl font-extrabold text-white leading-tight truncate">
                  {activeDemo.name}
                </h3>
                <p className="text-xs text-cyan-200/90 truncate mt-0.5">
                  {activeDemo.categoryLabel}
                </p>
              </div>
              <span className="shrink-0 px-3.5 py-1.5 rounded-xl nexo-gold-cta font-extrabold text-xs inline-flex items-center gap-1 shadow-md transition-transform group-hover:scale-105">
                <span>Probar App</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          {/* Tira Visual de Productos con Foto y Precio MXN / USD en Tiempo Real */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-300 px-0.5">
              <span>CATÁLOGO INTERACTIVO ({previewCurrency}):</span>
              <button
                type="button"
                onClick={() =>
                  setPreviewCurrency((prev) => (prev === 'MXN' ? 'USD' : 'MXN'))
                }
                className="text-cyan-300 hover:text-cyan-200 font-bold underline-offset-2 hover:underline cursor-pointer"
              >
                Ver precios en {previewCurrency === 'MXN' ? 'USD (Frontera)' : 'MXN (Local)'} →
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {featuredCatalog.map((item: DemoCatalogItem) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenSpecificDemo(activeDemo.id)}
                  className="group rounded-xl bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/50 p-1.5 text-left transition-all cursor-pointer flex flex-col gap-1.5"
                >
                  <div className="relative h-16 w-full rounded-lg overflow-hidden bg-slate-950">
                    {item.imageUrl ? (
                      <OptimizedImage
                        src={item.imageUrl}
                        alt={item.name}
                        priority={true}
                        width={180}
                        height={120}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : null}
                    <span className="absolute bottom-1 right-1 text-[10px] font-mono font-bold bg-slate-950/90 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/30">
                      {formatPriceByCurrency(item.examplePrice, previewCurrency)}
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold text-white truncate px-0.5">
                    {item.name}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Flujo de Arquitectura Enterprise en 3 Pasos Visuales */}
          <div className="grid grid-cols-3 gap-2 pt-0.5">
            <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-2 text-center space-y-1">
              <div className="mx-auto h-6 w-6 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-300">
                <QrCode className="h-3.5 w-3.5" />
              </div>
              <div className="font-display text-[11px] font-bold text-white">
                1. Chip NFC / QR
              </div>
              <div className="text-[10px] text-slate-400 leading-tight">
                Abre en 0.3 seg
              </div>
            </div>

            <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-2 text-center space-y-1">
              <div className="mx-auto h-6 w-6 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <div className="font-display text-[11px] font-bold text-white">
                2. Bilingüe ES/EN
              </div>
              <div className="text-[10px] text-slate-400 leading-tight">
                Catálogo MXN/USD
              </div>
            </div>

            <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-2 text-center space-y-1">
              <div className="mx-auto h-6 w-6 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-300">
                <MessageCircle className="h-3.5 w-3.5" />
              </div>
              <div className="font-display text-[11px] font-bold text-white">
                3. Directo a WhatsApp
              </div>
              <div className="text-[10px] text-slate-400 leading-tight">
                100% tu utilidad
              </div>
            </div>
          </div>

          {/* Botones de Acción Directa */}
          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => onOpenSpecificDemo(activeDemo.id)}
              className="py-2.5 px-3 rounded-xl nexo-gold-cta font-extrabold text-xs transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              <span>Abrir Mini App en vivo</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                isOwnerMode && onOpenAdminTab
                  ? onOpenAdminTab('general')
                  : onExploreAllDemos()
              }
              className="py-2.5 px-3 rounded-xl nexo-chrome-btn font-bold text-xs transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-400" />
              <span>{isOwnerMode ? 'Editar en Estudio' : 'Explorar 4 Giros'}</span>
            </button>
          </div>
        </div>

        {/* Barra inferior de Certificación Enterprise & Contacto Directo */}
        <div className="px-4 py-2.5 bg-[#050914] border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[10px] text-slate-400 inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
              <span>SSL Enterprise</span>
            </span>
            <a
              href="#simulador-whatsapp"
              className="font-semibold text-slate-300 hover:text-cyan-300 inline-flex items-center gap-1 transition-colors"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>Simulador</span>
            </a>
            <a
              href="#roi"
              className="font-semibold text-slate-300 hover:text-cyan-300 inline-flex items-center gap-1 transition-colors"
            >
              <Calculator className="h-3.5 w-3.5 text-cyan-400" />
              <span>ROI</span>
            </a>
          </div>
          {cleanWhatsapp && (
            <a
              href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
                `Hola NEXO DIGITAL MEXICALI, vi el demo ejecutivo de ${activeDemo.name} y quiero llevar mi negocio a este nivel.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono font-bold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp Directo</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

