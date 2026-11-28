import React from 'react';
import { Check, EyeOff, Lock, Moon, Palette, RotateCcw, Sparkles, Sun } from 'lucide-react';
import type { MiniAppSeasonalPaletteId } from '../types/nexo.ts';
import {
  IOS27_SERENE_AURA_PRESETS,
  type Ios27SereneColorPreset,
} from '../utils/seasonalThemes.ts';
import { OFFICIAL_NEXO_EMBLEM_SRC } from './NexoLogo.tsx';

interface Ios27SereneColorDockProps {
  variant?: 'hero' | 'miniapp';
  activePrimaryHex: string;
  activeSecondaryHex: string;
  themeMode?: 'light' | 'amoled';
  onSelectColorTheme: (
    paletteId: MiniAppSeasonalPaletteId,
    primaryHex: string,
    secondaryHex: string,
    presetLabel?: string
  ) => void;
  onToggleThemeMode?: () => void;
  onHideForClient?: () => void;
}

export const Ios27SereneColorDock: React.FC<Ios27SereneColorDockProps> = ({
  variant = 'hero',
  activePrimaryHex,
  activeSecondaryHex,
  themeMode = 'light',
  onSelectColorTheme,
  onToggleThemeMode,
  onHideForClient,
}) => {
  const normalizedPrimary = (activePrimaryHex || '#0284C7').toUpperCase();

  const handlePickPreset = (preset: Ios27SereneColorPreset) => {
    onSelectColorTheme(
      preset.paletteId,
      preset.primaryHex,
      preset.secondaryHex,
      preset.name
    );
  };

  if (variant === 'miniapp') {
    return (
      <div className="px-3 py-2 bg-white/88 backdrop-blur-xl border-b border-slate-200/80 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Palette
            className="h-3.5 w-3.5 shrink-0"
            style={{ color: 'var(--nexo-accent-primary, #0284C7)' }}
          />
          <span className="text-[10px] font-semibold text-slate-700 truncate">
            iOS 27 (Solo Admin):
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {IOS27_SERENE_AURA_PRESETS.map((preset) => {
            const isSelected =
              preset.primaryHex.toUpperCase() === normalizedPrimary;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePickPreset(preset)}
                title={`${preset.name} — ${preset.moodLabel}`}
                aria-label={`Cambiar color a ${preset.name}`}
                style={{ background: preset.orbGradient }}
                className={`h-5 w-5 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                  isSelected
                    ? 'scale-115 ring-2 ring-offset-1 ring-slate-900 shadow-sm'
                    : 'opacity-80 hover:opacity-100 hover:scale-105'
                }`}
              >
                {isSelected && (
                  <Check className="h-2.5 w-2.5 text-white drop-shadow" />
                )}
              </button>
            );
          })}

          {/* Selector libre de color en 1 toque dentro de la Mini App */}
          <label
            title="Elegir cualquier color personalizado"
            className="relative h-5 w-5 rounded-full border border-slate-300 bg-gradient-to-tr from-sky-400 via-purple-400 to-amber-400 cursor-pointer flex items-center justify-center shadow-2xs hover:scale-105 transition-transform"
          >
            <input
              type="color"
              value={activePrimaryHex || '#0284C7'}
              onChange={(e) =>
                onSelectColorTheme(
                  'color-libre',
                  e.target.value,
                  activeSecondaryHex || e.target.value,
                  'Color Libre'
                )
              }
              className="sr-only"
              aria-label="Elegir color personalizado para la Mini App"
            />
            <span className="h-2 w-2 rounded-full bg-white/90" />
          </label>
        </div>
      </div>
    );
  }

  // variant === 'hero' (Barra principal iOS 27 Liquid Glass con sensación de modernidad y paz — OCULTA AL CLIENTE)
  const activePreset =
    IOS27_SERENE_AURA_PRESETS.find(
      (p) => p.primaryHex.toUpperCase() === normalizedPrimary
    ) || null;

  return (
    <div
      style={{
        borderColor: 'var(--nexo-accent-border, rgba(56, 189, 248, 0.45))',
        boxShadow:
          'inset 0 1px 2px rgba(255,255,255,0.45), 0 18px 42px -12px var(--nexo-accent-glow, rgba(14,165,233,0.22))',
      }}
      className="rounded-3xl bg-gradient-to-r from-[#060B16]/95 via-[#0B1528]/95 to-[#060B16]/95 backdrop-blur-2xl saturate-190 border p-3.5 sm:p-4 text-white transition-all duration-300"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        {/* Identidad visual con el Medallón Oficial NFC + Sensación iOS 27 */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative h-12 w-12 rounded-2xl p-[1.5px] shrink-0 bg-gradient-to-tr from-white/40 via-cyan-300/60 to-white/20 shadow-md">
            <img
              src={OFFICIAL_NEXO_EMBLEM_SRC}
              alt="NEXO DIGITAL MEXICALI — Emblema Oficial NFC"
              width={48}
              height={48}
              referrerPolicy="no-referrer"
              className="h-full w-full rounded-[14px] object-cover bg-[#050811]"
            />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-mono font-bold uppercase tracking-wider">
                <Lock className="h-2.5 w-2.5" />
                <span>OCULTO AL CLIENTE · NUESTRO CONTROL</span>
              </span>
              <span className="font-display text-xs sm:text-sm font-bold text-white tracking-tight">
                Estudio Visual iOS 27 · Modernidad &amp; Paz
              </span>
              <span
                style={{
                  backgroundColor: 'var(--nexo-accent-primary, #0284C7)',
                  color: 'var(--nexo-accent-btn-text, #FFFFFF)',
                }}
                className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold tracking-wide transition-colors"
              >
                {activePreset ? activePreset.name : 'Color Personalizado'}
              </span>
              {onHideForClient && (
                <button
                  type="button"
                  onClick={onHideForClient}
                  className="px-2 py-0.5 rounded-md bg-emerald-600/80 hover:bg-emerald-500 text-white text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <EyeOff className="h-2.5 w-2.5" />
                  <span>Ocultar para Cliente</span>
                </button>
              )}
            </div>
            <p className="text-[11px] sm:text-xs text-slate-300 truncate mt-0.5">
              {activePreset
                ? `${activePreset.moodLabel} — El cliente solo ve el diseño limpio con el color activo, sin esta barra de edición.`
                : 'Atmósfera personalizada activa (este panel está oculto en la Vista Limpia del Cliente).'}
            </p>
          </div>
        </div>

        {/* Selector de Atmósferas de Color iOS 27 + Color Libre + Modo Día/Noche */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {IOS27_SERENE_AURA_PRESETS.map((preset) => {
            const isSelected =
              preset.primaryHex.toUpperCase() === normalizedPrimary;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePickPreset(preset)}
                style={
                  isSelected
                    ? {
                        borderColor: '#FFFFFF',
                        boxShadow: `0 0 18px -2px ${preset.primaryHex}`,
                      }
                    : undefined
                }
                className={`px-2.5 py-1.5 rounded-2xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer border whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-white/16 text-white scale-[1.02]'
                    : 'bg-white/5 hover:bg-white/12 text-slate-200 border-white/12'
                }`}
              >
                <span
                  style={{ background: preset.orbGradient }}
                  className="h-3.5 w-3.5 rounded-full border border-white/50 shrink-0 shadow-2xs"
                />
                <span>{preset.name}</span>
              </button>
            );
          })}

          {/* Selector de Color Libre Primario y Secundario */}
          <div className="inline-flex items-center gap-1.5 bg-black/45 border border-white/15 px-2.5 py-1 rounded-2xl">
            <Sparkles
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: 'var(--nexo-accent-secondary, #38BDF8)' }}
            />
            <label
              title="Elegir color primario personalizado"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-200 cursor-pointer"
            >
              <input
                type="color"
                value={activePrimaryHex || '#0284C7'}
                onChange={(e) =>
                  onSelectColorTheme(
                    'color-libre',
                    e.target.value,
                    activeSecondaryHex || '#38BDF8',
                    'Color Libre'
                  )
                }
                className="h-5 w-5 rounded-md cursor-pointer border border-white/30 bg-transparent"
              />
              <span className="hidden sm:inline">Color 1</span>
            </label>

            <label
              title="Elegir color secundario de degradado"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-200 cursor-pointer"
            >
              <input
                type="color"
                value={activeSecondaryHex || '#38BDF8'}
                onChange={(e) =>
                  onSelectColorTheme(
                    'color-libre',
                    activePrimaryHex || '#0284C7',
                    e.target.value,
                    'Color Libre'
                  )
                }
                className="h-5 w-5 rounded-md cursor-pointer border border-white/30 bg-transparent"
              />
              <span className="hidden sm:inline">Color 2</span>
            </label>

            {normalizedPrimary !== '#0284C7' && (
              <button
                type="button"
                onClick={() =>
                  onSelectColorTheme(
                    'ejecutivo-azul',
                    '#0284C7',
                    '#38BDF8',
                    'Cian Cromo NEXO'
                  )
                }
                title="Restaurar Cian Cromo NEXO original"
                className="p-1 rounded-lg hover:bg-white/15 text-slate-300 hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Conmutador de Luz Ambiental: Brisa Cristal (Día) vs. Obsidiana (Noche) */}
          {onToggleThemeMode && (
            <button
              type="button"
              onClick={onToggleThemeMode}
              className="px-2.5 py-1.5 rounded-2xl bg-white/8 hover:bg-white/15 border border-white/15 text-xs font-semibold text-slate-100 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              {themeMode === 'amoled' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-300" />
                  <span>Luz Día</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-sky-300" />
                  <span>Noche Paz</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
