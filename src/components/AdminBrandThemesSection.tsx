import React, { useState } from 'react';
import {
  Palette,
  Sparkles,
  Check,
  RotateCcw,
  Wifi,
  ArrowRight,
  Layers,
  Eye,
  Sliders,
} from 'lucide-react';
import type {
  MiniAppMasterStyleConfig,
  MiniAppSeasonalPaletteId,
} from '../types/nexo.ts';
import { DEFAULT_PLATFORM_CONFIG } from '../data/defaultConfig.ts';
import {
  SEASONAL_PALETTES,
  resolveSeasonalPalette,
  applySeasonalPaletteToDocument,
  isLightHexColor,
} from '../utils/seasonalThemes.ts';

const FALLBACK_MASTER_STYLE: MiniAppMasterStyleConfig =
  DEFAULT_PLATFORM_CONFIG.miniAppMasterStyle || {
    styleName:
      'Arquitectura Maestra NEXO iOS 27 · Liquid Glass, Titanio & Cian',
    layoutDensity: 'editorial-2col',
    cardTheme: 'obsidian-gold',
    showQuickInlineEditBar: true,
    showIncludesChecklist: true,
    showDurationOrSpec: true,
    showWhatsappLivePreview: true,
    seasonalPaletteId: 'ejecutivo-azul',
    primaryAccentHex: '#0284C7',
    secondaryAccentHex: '#0EA5E9',
  };

interface AdminBrandThemesSectionProps {
  value?: MiniAppMasterStyleConfig;
  onChange: (next: MiniAppMasterStyleConfig) => void;
  onPersistNow?: (next: MiniAppMasterStyleConfig) => Promise<void> | void;
  compactHeader?: boolean;
}

const QUICK_PRIMARY_SWATCHES = [
  { hex: '#0284C7', label: 'Cian iOS 27' },
  { hex: '#0EA5E9', label: 'Zafiro Cristal' },
  { hex: '#DC2626', label: 'Rojo Navidad' },
  { hex: '#006847', label: 'Verde Patrio' },
  { hex: '#E11D48', label: 'Rojo Promo' },
  { hex: '#DB2777', label: 'Rosa Rubí' },
  { hex: '#7C3AED', label: 'Violeta Real' },
  { hex: '#0F172A', label: 'Titanio Espacial' },
];

const QUICK_SECONDARY_SWATCHES = [
  { hex: '#0EA5E9', label: 'Cian Eléctrico' },
  { hex: '#0369A1', label: 'Zafiro Profundo' },
  { hex: '#991B1B', label: 'Carmesí Oscuro' },
  { hex: '#CE1126', label: 'Rojo Bandera' },
  { hex: '#14532D', label: 'Verde Pino' },
  { hex: '#9D174D', label: 'Vino Rubí' },
  { hex: '#4C1D95', label: 'Índigo Nocturno' },
  { hex: '#090C12', label: 'Negro Obsidiana' },
];

export const AdminBrandThemesSection: React.FC<AdminBrandThemesSectionProps> = ({
  value,
  onChange,
  onPersistNow,
  compactHeader = false,
}) => {
  const currentMaster: MiniAppMasterStyleConfig = {
    ...FALLBACK_MASTER_STYLE,
    ...(value || {}),
  };

  const activeResolved = resolveSeasonalPalette(
    currentMaster.seasonalPaletteId,
    currentMaster.primaryAccentHex,
    currentMaster.secondaryAccentHex
  );

  const [savingToast, setSavingToast] = useState<string | null>(null);

  const triggerUpdate = (patch: Partial<MiniAppMasterStyleConfig>) => {
    const next: MiniAppMasterStyleConfig = {
      ...currentMaster,
      ...patch,
    };
    applySeasonalPaletteToDocument(
      next.seasonalPaletteId,
      next.primaryAccentHex,
      next.secondaryAccentHex
    );
    onChange(next);
  };

  const handleSelectPreset = async (paletteId: MiniAppSeasonalPaletteId) => {
    const preset =
      SEASONAL_PALETTES.find((p) => p.id === paletteId) || SEASONAL_PALETTES[0];
    const next: MiniAppMasterStyleConfig = {
      ...currentMaster,
      seasonalPaletteId: paletteId,
      primaryAccentHex: preset.primaryHex,
      secondaryAccentHex: preset.secondaryHex,
      seasonalBannerText: preset.defaultBannerText,
    };
    applySeasonalPaletteToDocument(
      next.seasonalPaletteId,
      next.primaryAccentHex,
      next.secondaryAccentHex
    );
    onChange(next);
    if (onPersistNow) {
      await onPersistNow(next);
      setSavingToast(`Tema "${preset.shortLabel}" aplicado en toda la plataforma`);
      setTimeout(() => setSavingToast(null), 3200);
    }
  };

  const handlePrimaryColorChange = (rawHex: string) => {
    const hex = rawHex.startsWith('#') ? rawHex : `#${rawHex}`;
    triggerUpdate({
      seasonalPaletteId: 'color-libre',
      primaryAccentHex: hex,
      secondaryAccentHex:
        currentMaster.secondaryAccentHex || activeResolved.secondaryHex,
    });
  };

  const handleSecondaryColorChange = (rawHex: string) => {
    const hex = rawHex.startsWith('#') ? rawHex : `#${rawHex}`;
    triggerUpdate({
      seasonalPaletteId: 'color-libre',
      primaryAccentHex:
        currentMaster.primaryAccentHex || activeResolved.primaryHex,
      secondaryAccentHex: hex,
    });
  };

  const handleResetDefault = async () => {
    const preset = SEASONAL_PALETTES[0];
    const next: MiniAppMasterStyleConfig = {
      ...currentMaster,
      seasonalPaletteId: 'ejecutivo-azul',
      primaryAccentHex: preset.primaryHex,
      secondaryAccentHex: preset.secondaryHex,
      seasonalBannerText: preset.defaultBannerText,
    };
    applySeasonalPaletteToDocument(
      next.seasonalPaletteId,
      next.primaryAccentHex,
      next.secondaryAccentHex
    );
    onChange(next);
    if (onPersistNow) {
      await onPersistNow(next);
      setSavingToast('Restaurado a iOS 27 Titanio & Cian');
      setTimeout(() => setSavingToast(null), 3000);
    }
  };

  const handleApplyAndSave = async () => {
    applySeasonalPaletteToDocument(
      currentMaster.seasonalPaletteId,
      activeResolved.primaryHex,
      activeResolved.secondaryHex
    );
    if (onPersistNow) {
      await onPersistNow({
        ...currentMaster,
        primaryAccentHex: activeResolved.primaryHex,
        secondaryAccentHex: activeResolved.secondaryHex,
      });
    }
    setSavingToast(
      `Colores de Marca guardados (${activeResolved.primaryHex} / ${activeResolved.secondaryHex})`
    );
    setTimeout(() => setSavingToast(null), 3500);
  };

  const primaryIsLight = isLightHexColor(activeResolved.primaryHex);

  return (
    <div className="rounded-2xl border-2 border-[#38BDF8]/40 bg-[#090C12] p-5 sm:p-6 text-white shadow-xl">
      {/* Encabezado de la Sección */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div className="flex items-start gap-3.5">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border border-white/25 shadow-md"
            style={{
              background: `linear-gradient(135deg, ${activeResolved.primaryHex} 0%, ${activeResolved.secondaryHex} 100%)`,
              color: activeResolved.buttonTextHex,
            }}
          >
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] px-2.5 py-0.5 rounded-md bg-white/10 text-[#BAE6FD] border border-white/15 font-bold">
                TEMAS DE MARCA · VARIABLES CSS DINÁMICAS iOS 27
              </span>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/70 border border-emerald-500/30 px-2 py-0.5 rounded">
                .nexo-gold-cta + Placas NFC Activas
              </span>
            </div>
            <h3
              className={`${
                compactHeader ? 'text-lg' : 'text-xl'
              } font-bold text-white mt-1.5`}
            >
              Temas de Marca: Color Primario, Secundario y Épocas Festivas
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
              Define los colores <strong className="text-white">Primario</strong> y{' '}
              <strong className="text-white">Secundario</strong> de tu marca o elige
              un tema de temporada (iOS 27 Titanio &amp; Cian, Navidad, Mes Patrio, Buen Fin).
              Los cambios actualizan instantáneamente las variables CSS dinámicas (
              <code className="text-[#BAE6FD] font-mono">--nexo-accent-primary</code>{' '}
              y{' '}
              <code className="text-[#BAE6FD] font-mono">--nexo-accent-secondary</code>
              ) en todos los botones <code className="text-emerald-300 font-mono">.nexo-gold-cta</code>,
              placas NFC, insignias y Mini Apps.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleResetDefault}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar iOS 27 Cian
          </button>
          <button
            type="button"
            onClick={handleApplyAndSave}
            className="nexo-gold-cta inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer shadow-md"
          >
            <Check className="w-4 h-4" />
            Aplicar Tema de Marca
          </button>
        </div>
      </div>

      {savingToast && (
        <div className="mt-4 px-4 py-2.5 rounded-xl bg-emerald-950/90 border border-emerald-500/40 text-emerald-200 text-xs font-bold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{savingToast}</span>
        </div>
      )}

      {/* PASO 1: Selectores de Color Primario y Color Secundario */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Selector de Color Primario */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-300 font-bold block">
                1. COLOR PRIMARIO DE MARCA
              </span>
              <h4 className="text-sm font-bold text-white mt-0.5">
                Acento Principal y Inicio de Gradiente (.nexo-gold-cta)
              </h4>
            </div>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-black/60 border border-white/15 text-slate-200">
              --nexo-accent-primary
            </span>
          </div>

          <div className="flex items-center gap-3">
            <label className="relative cursor-pointer shrink-0">
              <input
                type="color"
                aria-label="Color Primario de Marca"
                value={activeResolved.primaryHex}
                onChange={(e) => handlePrimaryColorChange(e.target.value)}
                className="w-14 h-12 rounded-xl cursor-pointer border-2 border-white/30 bg-transparent"
              />
            </label>
            <div className="flex-1">
              <label className="block text-[11px] text-slate-400 mb-1">
                Código HEX Primario
              </label>
              <input
                type="text"
                value={activeResolved.primaryHex}
                onChange={(e) => handlePrimaryColorChange(e.target.value)}
                placeholder="#0284C7"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-sm focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div className="hidden sm:flex flex-col items-end text-right">
              <span className="text-[10px] font-mono text-slate-400">
                Contraste Texto CTA
              </span>
              <span
                className="mt-1 px-2.5 py-1 rounded-md text-[11px] font-mono font-bold border border-white/20"
                style={{
                  backgroundColor: activeResolved.primaryHex,
                  color: activeResolved.buttonTextHex,
                }}
              >
                {primaryIsLight ? 'Texto Oscuro' : 'Texto Blanco'}
              </span>
            </div>
          </div>

          {/* Swatches rápidos primarios */}
          <div className="mt-3 pt-3 border-t border-slate-800/80">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-2">
              Tonos Primarios Sugeridos en 1 Clic:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PRIMARY_SWATCHES.map((swatch) => {
                const isSelected =
                  activeResolved.primaryHex.toLowerCase() ===
                  swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => handlePrimaryColorChange(swatch.hex)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white text-[#090C12] border-white shadow-sm'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-white/30 shrink-0"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    {swatch.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selector de Color Secundario */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-sky-300 font-bold block">
                2. COLOR SECUNDARIO DE MARCA
              </span>
              <h4 className="text-sm font-bold text-white mt-0.5">
                Profundidad de Gradiente, Destellos NFC e Insignias
              </h4>
            </div>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-black/60 border border-white/15 text-slate-200">
              --nexo-accent-secondary
            </span>
          </div>

          <div className="flex items-center gap-3">
            <label className="relative cursor-pointer shrink-0">
              <input
                type="color"
                aria-label="Color Secundario de Marca"
                value={activeResolved.secondaryHex}
                onChange={(e) => handleSecondaryColorChange(e.target.value)}
                className="w-14 h-12 rounded-xl cursor-pointer border-2 border-white/30 bg-transparent"
              />
            </label>
            <div className="flex-1">
              <label className="block text-[11px] text-slate-400 mb-1">
                Código HEX Secundario
              </label>
              <input
                type="text"
                value={activeResolved.secondaryHex}
                onChange={(e) => handleSecondaryColorChange(e.target.value)}
                placeholder="#0EA5E9"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-sm focus:outline-none focus:border-sky-400"
              />
            </div>
            <div className="hidden sm:flex flex-col items-end text-right">
              <span className="text-[10px] font-mono text-slate-400">
                Fusión Primario → Secundario
              </span>
              <div
                className="mt-1 w-24 h-7 rounded-md border border-white/25 shadow-inner"
                style={{
                  background: `linear-gradient(135deg, ${activeResolved.primaryHex} 0%, ${activeResolved.secondaryHex} 100%)`,
                }}
              />
            </div>
          </div>

          {/* Swatches rápidos secundarios */}
          <div className="mt-3 pt-3 border-t border-slate-800/80">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-2">
              Tonos Secundarios Sugeridos en 1 Clic:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_SECONDARY_SWATCHES.map((swatch) => {
                const isSelected =
                  activeResolved.secondaryHex.toLowerCase() ===
                  swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => handleSecondaryColorChange(swatch.hex)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white text-[#090C12] border-white shadow-sm'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-white/30 shrink-0"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    {swatch.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* PASO 2: Preajustes de Temas de Temporada y Marca en 1 Clic */}
      <div className="mt-5 rounded-xl bg-slate-900/70 border border-slate-800 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#BAE6FD]" />
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Paletas de Temporada y Marca Preconfiguradas (1 Clic)
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Tema activo:{' '}
            <strong className="text-white">{activeResolved.fullName}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {SEASONAL_PALETTES.map((palette) => {
            const isSelected =
              (currentMaster.seasonalPaletteId || 'ejecutivo-azul') === palette.id;
            return (
              <button
                key={palette.id}
                type="button"
                onClick={() => handleSelectPreset(palette.id)}
                className={`flex items-center justify-between gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white text-[#090C12] border-white shadow-md ring-2 ring-white/40'
                    : 'bg-slate-950/90 text-slate-200 border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="min-w-0">
                  <span
                    className={`block text-[9px] font-mono uppercase tracking-wider font-bold ${
                      isSelected ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    {palette.seasonTag}
                  </span>
                  <span className="block text-xs font-extrabold truncate mt-0.5">
                    {palette.shortLabel}
                  </span>
                </div>
                <div className="flex items-center -space-x-1 shrink-0">
                  {palette.swatchColors.map((hex, i) => (
                    <span
                      key={`${palette.id}-${i}`}
                      className="w-4 h-4 rounded-full border border-black/40 shadow-sm"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Texto de Cintillo / Campaña opcional */}
        <div className="mt-3.5 pt-3.5 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
          <div className="md:col-span-2">
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
              Frase de Campaña o Temporada en Mini Apps (Opcional)
            </label>
            <input
              type="text"
              value={
                currentMaster.seasonalBannerText ??
                activeResolved.defaultBannerText
              }
              onChange={(e) =>
                triggerUpdate({ seasonalBannerText: e.target.value })
              }
              placeholder="Ej. Especial de Temporada Navideña · Pedidos y Citas Disponibles"
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div className="flex items-center justify-end gap-2 pt-3 md:pt-5">
            <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={currentMaster.showQuickInlineEditBar !== false}
                onChange={(e) =>
                  triggerUpdate({ showQuickInlineEditBar: e.target.checked })
                }
                className="rounded border-slate-600"
              />
              Habilitar barra de edición rápida en Mini Apps
            </label>
          </div>
        </div>
      </div>

      {/* PASO 3: Vista Previa en Vivo de Componentes con .nexo-gold-cta y Variables CSS */}
      <div className="mt-5 rounded-xl bg-white text-[#090C12] p-4 sm:p-5 border border-slate-300">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#090C12]" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#090C12]">
              Vista Previa en Tiempo Real · Componentes con Variables CSS Dinámicas
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="px-2 py-0.5 rounded bg-slate-900 text-white">
              Primario: {activeResolved.primaryHex}
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200">
              Secundario: {activeResolved.secondaryHex}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          {/* 1. Muestra de Botones .nexo-gold-cta y .nexo-chrome-btn */}
          <div className="rounded-xl bg-white p-4 border border-slate-200 flex flex-col justify-between gap-3 shadow-sm">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
                CLASE CSS: .nexo-gold-cta
              </span>
              <h5 className="text-sm font-bold text-[#090C12] mt-0.5">
                Botón de Acción Principal
              </h5>
              <p className="text-xs text-slate-600 mt-1">
                Gradiente dinámico de{' '}
                <code className="font-mono text-[11px]">--nexo-accent-primary</code> a{' '}
                <code className="font-mono text-[11px]">--nexo-accent-secondary</code>.
              </p>
            </div>
            <div className="space-y-2">
              <button
                type="button"
                className="nexo-gold-cta w-full py-2.5 px-4 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Agendar Cita / Pedido ahora</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                className="nexo-chrome-btn w-full py-2 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Botón Cromo (.nexo-chrome-btn)</span>
              </button>
            </div>
          </div>

          {/* 2. Muestra de Placa NFC (.nexo-nfc-plaque y .nexo-nfc-badge) */}
          <div className="nexo-nfc-plaque rounded-xl p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="nexo-nfc-badge inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-mono uppercase tracking-wider font-bold">
                <Wifi className="w-3 h-3 rotate-90" />
                PLACA NFC ACTIVA
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                .nexo-nfc-plaque
              </span>
            </div>
            <div>
              <h5 className="text-sm font-bold text-white">
                Bisel y Destello con Color de Marca
              </h5>
              <p className="text-xs text-slate-300 mt-1">
                El borde e iluminación radial adoptan tus colores Primario y
                Secundario automáticamente.
              </p>
            </div>
            <div className="h-1.5 w-full rounded-full nexo-brand-gradient-bar" />
          </div>

          {/* 3. Muestra de Tarjeta Obsidiana (.nexo-obsidian-card) */}
          <div className="nexo-obsidian-card rounded-xl p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-300 font-bold">
                CLASE CSS: .nexo-obsidian-card
              </span>
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: activeResolved.primaryHex }}
              />
            </div>
            <div>
              <h5 className="text-sm font-bold text-white">
                Tarjeta Obsidiana de Catálogo
              </h5>
              <p className="text-xs text-slate-300 mt-1">
                Fondo en Negro Obsidiana con resplandor secundario sutil y borde
                reactivo al pasar el cursor.
              </p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <span
                className="text-xs font-mono font-bold"
                style={{ color: activeResolved.lightAccentHex }}
              >
                $1,250 MXN
              </span>
              <span className="nexo-gold-cta px-3 py-1 rounded-lg text-[11px] font-extrabold">
                Elegir
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
