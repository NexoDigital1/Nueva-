import React from 'react';
import {
  CheckCircle2,
  Eye,
  RotateCcw,
  Sliders,
  Sparkles,
  Sun,
  Wifi,
} from 'lucide-react';
import type {
  HighContrastConfig,
  HighContrastPresetId,
} from '../types/nexo.ts';

interface AdminHighContrastSelectorProps {
  highContrastConfig?: HighContrastConfig;
  onChange: (updated: HighContrastConfig) => void;
}

export const DEFAULT_HIGH_CONTRAST_CONFIG: HighContrastConfig = {
  enabled: false,
  preset: 'solar-daylight',
  canvasBgColor: '#FFFFFF',
  canvasTextColor: '#000000',
  cardBgColor: '#030508',
  cardTextColor: '#FFFFFF',
  accentGoldColor: '#38BDF8',
  accentChromeColor: '#F1F5F9',
  enforceBoldBorders: true,
  enhanceFocusRings: true,
};

const PRESET_DEFINITIONS: Record<
  Exclude<HighContrastPresetId, 'custom'>,
  {
    label: string;
    badge: string;
    description: string;
    values: Omit<
      HighContrastConfig,
      'enabled' | 'preset' | 'enforceBoldBorders' | 'enhanceFocusRings'
    >;
  }
> = {
  'solar-daylight': {
    label: 'Lectura Solar Extrema iOS 27 (21:1 AAA)',
    badge: 'Recomendado Exterior',
    description:
      'Blanco puro (#FFFFFF) con tinta negra (#000000), tarjetas en negro profundo (#030508) y botones en Cian Eléctrico (#38BDF8).',
    values: {
      canvasBgColor: '#FFFFFF',
      canvasTextColor: '#000000',
      cardBgColor: '#030508',
      cardTextColor: '#FFFFFF',
      accentGoldColor: '#38BDF8',
      accentChromeColor: '#F1F5F9',
    },
  },
  'obsidian-gold-aaa': {
    label: 'Obsidiana & Cian Zafiro (AAA)',
    badge: 'Alto Contraste Ejecutivo',
    description:
      'Lienzo claro (#F8FAFC) con tarjetas en negro absoluto (#000000), texto blanco puro y acentos en cian brillante (#0EA5E9).',
    values: {
      canvasBgColor: '#F8FAFC',
      canvasTextColor: '#05070B',
      cardBgColor: '#000000',
      cardTextColor: '#FFFFFF',
      accentGoldColor: '#0EA5E9',
      accentChromeColor: '#E2E8F0',
    },
  },
  standard: {
    label: 'Titanio & Cian iOS 27',
    badge: 'Balance Original',
    description:
      'Conserva los tonos Blanco Puro (#FFFFFF), Negro Obsidiana (#090C12), Cian Eléctrico (#0284C7) y Titanio (#CBD5E1) eliminando textos grises.',
    values: {
      canvasBgColor: '#FFFFFF',
      canvasTextColor: '#090C12',
      cardBgColor: '#090C12',
      cardTextColor: '#F8FAFC',
      accentGoldColor: '#0284C7',
      accentChromeColor: '#CBD5E1',
    },
  },
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) || 0;
    const g = parseInt(clean[1] + clean[1], 16) || 0;
    const b = parseInt(clean[2] + clean[2], 16) || 0;
    return [r, g, b];
  }
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  return [r, g, b];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const R = toLinear(r);
  const G = toLinear(g);
  const B = toLinear(b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexToRgb(hexA));
  const lumB = relativeLuminance(hexToRgb(hexB));
  const brightest = Math.max(lumA, lumB);
  const darkest = Math.min(lumA, lumB);
  return Number(((brightest + 0.05) / (darkest + 0.05)).toFixed(1));
}

export const AdminHighContrastSelector: React.FC<
  AdminHighContrastSelectorProps
> = ({ highContrastConfig, onChange }) => {
  const current: HighContrastConfig = {
    ...DEFAULT_HIGH_CONTRAST_CONFIG,
    ...(highContrastConfig || {}),
  };

  const canvasContrast = getContrastRatio(
    current.canvasBgColor,
    current.canvasTextColor
  );
  const cardContrast = getContrastRatio(
    current.cardBgColor,
    current.cardTextColor
  );
  const goldBtnContrast = getContrastRatio(current.accentGoldColor, '#000000');

  const handleSelectPreset = (presetId: Exclude<HighContrastPresetId, 'custom'>) => {
    const presetValues = PRESET_DEFINITIONS[presetId].values;
    onChange({
      ...current,
      enabled: true,
      preset: presetId,
      ...presetValues,
    });
  };

  const handleColorFieldChange = (
    key: keyof Pick<
      HighContrastConfig,
      | 'canvasBgColor'
      | 'canvasTextColor'
      | 'cardBgColor'
      | 'cardTextColor'
      | 'accentGoldColor'
      | 'accentChromeColor'
    >,
    value: string
  ) => {
    onChange({
      ...current,
      enabled: true,
      preset: 'custom',
      [key]: value,
    });
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5 shadow-2xs">
      {/* Encabezado y Conmutador Principal de Modo Accesibilidad */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-sky-100 text-sky-900 border border-sky-300 text-[11px] font-mono font-bold">
              <Eye className="h-3.5 w-3.5 text-[#0284C7]" />
              <span>MODO ACCESIBILIDAD · WCAG 2.1 AAA</span>
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold ${
                current.enabled
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                  : 'bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              {current.enabled
                ? 'ACTIVO EN TIEMPO REAL'
                : 'MODO ESTÁNDAR ACTIVO'}
            </span>
          </div>
          <h3 className="font-display text-base sm:text-lg font-extrabold text-[#090C12]">
            Selector de Paleta de Alto Contraste (Sin cambiar el tema principal)
          </h3>
          <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
            Ajusta automáticamente los colores de fondo y texto (lienzo diurno{' '}
            <strong>Blanco Puro</strong>, tarjetas en{' '}
            <strong>Negro Obsidiana</strong> y botones/placas NFC en{' '}
            <strong>Cian Eléctrico y Titanio Metálico</strong>) para garantizar lectura
            inmediata bajo luz solar intensa o para usuarios con baja visión.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              onChange({
                ...current,
                enabled: !current.enabled,
              })
            }
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all inline-flex items-center gap-2 cursor-pointer ${
              current.enabled
                ? 'bg-[#090C12] text-[#38BDF8] border-2 border-[#0284C7] shadow-md'
                : 'bg-slate-900 hover:bg-slate-800 text-white border border-slate-700'
            }`}
          >
            <Eye className="h-4 w-4" />
            <span>
              {current.enabled
                ? 'Alto Contraste: ACTIVADO'
                : 'Activar Paleta de Alto Contraste'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChange(DEFAULT_HIGH_CONTRAST_CONFIG)}
            className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            title="Restablecer valores de alto contraste"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restablecer</span>
          </button>
        </div>
      </div>

      {/* Selector de Perfiles Preconfigurados de Alto Contraste */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#090C12] flex items-center gap-1.5">
            <Sun className="h-4 w-4 text-[#0284C7]" />
            <span>1. Elige un perfil de calibración automática de contraste:</span>
          </span>
          <span className="text-[11px] font-mono text-slate-500">
            Al elegir un perfil se previsualiza al instante en toda la aplicación
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(
            Object.keys(PRESET_DEFINITIONS) as Array<
              Exclude<HighContrastPresetId, 'custom'>
            >
          ).map((presetKey) => {
            const item = PRESET_DEFINITIONS[presetKey];
            const isSelected = current.preset === presetKey && current.enabled;
            return (
              <button
                key={presetKey}
                type="button"
                onClick={() => handleSelectPreset(presetKey)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'bg-[#090C12] text-white border-2 border-[#38BDF8] shadow-md'
                    : 'bg-slate-50 hover:bg-slate-100 text-[#090C12] border-slate-200'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                        isSelected
                          ? 'bg-[#0284C7] text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="h-4 w-4 text-[#38BDF8] shrink-0" />
                    )}
                  </div>
                  <div className="font-display text-xs sm:text-sm font-extrabold">
                    {item.label}
                  </div>
                  <p
                    className={`text-[11px] leading-relaxed ${
                      isSelected ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {item.description}
                  </p>
                </div>

                {/* Muestras de color del preset */}
                <div className="flex items-center gap-1.5 pt-2 border-t border-slate-200/40">
                  <span
                    className="h-5 w-5 rounded-md border border-slate-400"
                    style={{ backgroundColor: item.values.canvasBgColor }}
                    title={`Fondo: ${item.values.canvasBgColor}`}
                  />
                  <span
                    className="h-5 w-5 rounded-md border border-slate-400"
                    style={{ backgroundColor: item.values.canvasTextColor }}
                    title={`Texto: ${item.values.canvasTextColor}`}
                  />
                  <span
                    className="h-5 w-5 rounded-md border border-slate-400"
                    style={{ backgroundColor: item.values.cardBgColor }}
                    title={`Tarjeta: ${item.values.cardBgColor}`}
                  />
                  <span
                    className="h-5 w-5 rounded-md border border-slate-400"
                    style={{ backgroundColor: item.values.accentGoldColor }}
                    title={`Dorado: ${item.values.accentGoldColor}`}
                  />
                  <span
                    className="h-5 w-5 rounded-md border border-slate-400"
                    style={{ backgroundColor: item.values.accentChromeColor }}
                    title={`Cromo: ${item.values.accentChromeColor}`}
                  />
                  <span className="ml-auto text-[10px] font-mono font-bold">
                    {isSelected ? 'Activo' : 'Aplicar'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ajuste Fino de Colores de Fondo, Texto y Acentos + Medidor de Contraste WCAG */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch pt-1">
        <div className="lg:col-span-7 rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#090C12] flex items-center gap-1.5">
              <Sliders className="h-3.5 w-3.5 text-[#090C12]" />
              <span>2. Ajuste fino de colores de fondo, tarjetas y texto:</span>
            </span>
            <span className="text-[11px] font-mono text-slate-500">
              Perfil: <strong>{current.preset.toUpperCase()}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Fondo Diurno Blanco Puro */}
            <div className="rounded-xl bg-white p-3 border border-slate-200 space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-700">
                Fondo de Lectura Diurna (Blanco Puro)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={current.canvasBgColor}
                  onChange={(e) =>
                    handleColorFieldChange('canvasBgColor', e.target.value)
                  }
                  className="h-8 w-10 rounded cursor-pointer border border-slate-300"
                />
                <input
                  type="text"
                  value={current.canvasBgColor}
                  onChange={(e) =>
                    handleColorFieldChange('canvasBgColor', e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-mono"
                />
              </div>
            </div>

            {/* Texto Principal sobre Fondo Claro */}
            <div className="rounded-xl bg-white p-3 border border-slate-200 space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-700">
                Texto sobre Fondo Claro (Tinta Principal)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={current.canvasTextColor}
                  onChange={(e) =>
                    handleColorFieldChange('canvasTextColor', e.target.value)
                  }
                  className="h-8 w-10 rounded cursor-pointer border border-slate-300"
                />
                <input
                  type="text"
                  value={current.canvasTextColor}
                  onChange={(e) =>
                    handleColorFieldChange('canvasTextColor', e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-mono"
                />
              </div>
            </div>

            {/* Fondo de Tarjetas Negro Obsidiana */}
            <div className="rounded-xl bg-white p-3 border border-slate-200 space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-700">
                Fondo de Tarjetas (Negro Obsidiana)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={current.cardBgColor}
                  onChange={(e) =>
                    handleColorFieldChange('cardBgColor', e.target.value)
                  }
                  className="h-8 w-10 rounded cursor-pointer border border-slate-300"
                />
                <input
                  type="text"
                  value={current.cardBgColor}
                  onChange={(e) =>
                    handleColorFieldChange('cardBgColor', e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-mono"
                />
              </div>
            </div>

            {/* Texto sobre Tarjetas Obsidiana */}
            <div className="rounded-xl bg-white p-3 border border-slate-200 space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-700">
                Texto en Tarjetas Obsidiana
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={current.cardTextColor}
                  onChange={(e) =>
                    handleColorFieldChange('cardTextColor', e.target.value)
                  }
                  className="h-8 w-10 rounded cursor-pointer border border-slate-300"
                />
                <input
                  type="text"
                  value={current.cardTextColor}
                  onChange={(e) =>
                    handleColorFieldChange('cardTextColor', e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-mono"
                />
              </div>
            </div>

            {/* Acento Dorado para Botones y Placas NFC */}
            <div className="rounded-xl bg-white p-3 border border-slate-200 space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-700">
                Acento Dorado 24K (Botones y Placas NFC)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={current.accentGoldColor}
                  onChange={(e) =>
                    handleColorFieldChange('accentGoldColor', e.target.value)
                  }
                  className="h-8 w-10 rounded cursor-pointer border border-slate-300"
                />
                <input
                  type="text"
                  value={current.accentGoldColor}
                  onChange={(e) =>
                    handleColorFieldChange('accentGoldColor', e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-mono"
                />
              </div>
            </div>

            {/* Acento Cromo Metálico */}
            <div className="rounded-xl bg-white p-3 border border-slate-200 space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-700">
                Acento Cromo Metálico (Bordes y Etiquetas)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={current.accentChromeColor}
                  onChange={(e) =>
                    handleColorFieldChange('accentChromeColor', e.target.value)
                  }
                  className="h-8 w-10 rounded cursor-pointer border border-slate-300"
                />
                <input
                  type="text"
                  value={current.accentChromeColor}
                  onChange={(e) =>
                    handleColorFieldChange('accentChromeColor', e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* Opciones adicionales de accesibilidad táctil y visual */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={current.enforceBoldBorders}
                onChange={(e) =>
                  onChange({
                    ...current,
                    enforceBoldBorders: e.target.checked,
                  })
                }
                className="h-4 w-4 rounded accent-[#090C12]"
              />
              <span className="text-xs font-semibold text-slate-800">
                Remarcar bordes de tarjetas y botones (2px)
              </span>
            </label>

            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={current.enhanceFocusRings}
                onChange={(e) =>
                  onChange({
                    ...current,
                    enhanceFocusRings: e.target.checked,
                  })
                }
                className="h-4 w-4 rounded accent-[#090C12]"
              />
              <span className="text-xs font-semibold text-slate-800">
                Anillos de enfoque visibles AAA (Teclado/Táctil)
              </span>
            </label>
          </div>
        </div>

        {/* Columna derecha: Vista Previa en Vivo + Auditoría WCAG AAA */}
        <div
          className="lg:col-span-5 rounded-2xl p-5 border-2 flex flex-col justify-between space-y-4 transition-colors"
          style={{
            backgroundColor: current.canvasBgColor,
            color: current.canvasTextColor,
            borderColor: current.canvasTextColor,
          }}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono font-extrabold uppercase tracking-wider">
                VISTA PREVIA EN TIEMPO REAL
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-black text-white">
                Lienzo {canvasContrast}:1 {canvasContrast >= 7 ? 'AAA' : 'AA'}
              </span>
            </div>

            <div>
              <div className="font-display text-base font-extrabold leading-snug">
                Lectura Diurna Limpia en Blanco Puro
              </div>
              <p className="text-xs mt-1 leading-relaxed opacity-95 font-medium">
                Los textos secundarios eliminan grises tenues para leerse con
                claridad desde el primer segundo.
              </p>
            </div>

            {/* Mini Tarjeta Negro Obsidiana de muestra */}
            <div
              className="rounded-2xl p-4 space-y-3 transition-all"
              style={{
                backgroundColor: current.cardBgColor,
                color: current.cardTextColor,
                border: `${current.enforceBoldBorders ? '2px' : '1px'} solid ${
                  current.accentGoldColor
                }`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[10px] font-mono font-bold inline-flex items-center gap-1 px-2 py-0.5 rounded"
                  style={{
                    color: current.accentGoldColor,
                    border: `1px solid ${current.accentGoldColor}`,
                  }}
                >
                  <Wifi className="h-3 w-3" />
                  <span>PLACA NFC + QR</span>
                </span>
                <span
                  className="text-[10px] font-mono font-bold"
                  style={{ color: current.accentChromeColor }}
                >
                  Tarjeta {cardContrast}:1 {cardContrast >= 7 ? 'AAA' : 'AA'}
                </span>
              </div>

              <div className="font-display text-sm font-extrabold">
                Tarjeta Negro Obsidiana & Cromo
              </div>
              <p
                className="text-xs leading-relaxed"
                style={{ color: current.cardTextColor }}
              >
                Botones en Dorado 24K ({goldBtnContrast}:1) listos para tocarse
                al instante desde NFC o WhatsApp.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span
                  className="px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5"
                  style={{
                    backgroundColor: current.accentGoldColor,
                    color: '#000000',
                    border: '2px solid #000000',
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Botón Acción Dorado</span>
                </span>
                <span
                  className="px-3 py-1.5 rounded-xl text-xs font-bold"
                  style={{
                    backgroundColor: current.cardBgColor,
                    color: current.cardTextColor,
                    border: `1.5px solid ${current.accentChromeColor}`,
                  }}
                >
                  Botón Cromo
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-current/20 flex items-center justify-between text-[11px] font-mono font-bold">
            <span>
              Estado:{' '}
              {current.enabled
                ? 'APLICADO A LA INTERFAZ'
                : 'LISTO PARA ACTIVAR'}
            </span>
            <span>Presiona &ldquo;Guardar cambios&rdquo; para persistir</span>
          </div>
        </div>
      </div>
    </div>
  );
};
