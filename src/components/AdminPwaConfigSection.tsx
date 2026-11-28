import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Code2,
  Image as ImageIcon,
  Palette,
  RefreshCw,
  Smartphone,
  Sparkles,
  Upload,
  Wifi,
} from 'lucide-react';
import { DEFAULT_PLATFORM_CONFIG } from '../data/defaultConfig.ts';
import type { PlatformConfig, PwaConfig } from '../types/nexo.ts';

interface AdminPwaConfigSectionProps {
  pwaConfig: PwaConfig;
  brandName: string;
  onChangePwaConfig: (nextPwa: PwaConfig) => void;
  onFullConfigSaved?: (updatedConfig: PlatformConfig) => void;
}

interface ColorPalettePreset {
  id: string;
  label: string;
  themeColor: string;
  backgroundColor: string;
  badge: string;
}

const PWA_COLOR_PRESETS: ColorPalettePreset[] = [
  {
    id: 'nexo-obsidian',
    label: 'Obsidiana NEXO (Original)',
    themeColor: '#0A0F1D',
    backgroundColor: '#000000',
    badge: 'Corporativo',
  },
  {
    id: 'border-sky',
    label: 'Azul Frontera Mexicali',
    themeColor: '#0284C7',
    backgroundColor: '#0A0F1D',
    badge: 'Clínicas / Servicios',
  },
  {
    id: 'wa-emerald',
    label: 'Esmeralda Conversión',
    themeColor: '#059669',
    backgroundColor: '#022C22',
    badge: 'Pedidos / WhatsApp',
  },
  {
    id: 'pearl-light',
    label: 'Blanco Ejecutivo Claro',
    themeColor: '#FFFFFF',
    backgroundColor: '#F8FAFC',
    badge: 'Minimalista',
  },
  {
    id: 'boutique-amber',
    label: 'Ámbar Gastronómico',
    themeColor: '#D97706',
    backgroundColor: '#1C1917',
    badge: 'Restaurantes / Café',
  },
];

const BUILTIN_ICON_PRESETS = [
  {
    label: 'Ícono Oficial NEXO 512px (PNG)',
    url: '/pwa-512x512.png',
  },
  {
    label: 'Ícono Vectorial NEXO (SVG)',
    url: '/icon.svg',
  },
  {
    label: 'Apple Touch Icon 180px (PNG)',
    url: '/apple-touch-icon.png',
  },
  {
    label: 'Ícono Maskable Android (PNG)',
    url: '/pwa-maskable-512x512.png',
  },
];

export const AdminPwaConfigSection: React.FC<AdminPwaConfigSectionProps> = ({
  pwaConfig,
  brandName,
  onChangePwaConfig,
  onFullConfigSaved,
}) => {
  const [isUploadingIcon, setIsUploadingIcon] = useState<boolean>(false);
  const [isSavingPwa, setIsSavingPwa] = useState<boolean>(false);
  const [statusBanner, setStatusBanner] = useState<string>('');
  const [showManifestPreview, setShowManifestPreview] =
    useState<boolean>(false);

  const currentPwa: PwaConfig = {
    ...(DEFAULT_PLATFORM_CONFIG.pwaConfig as PwaConfig),
    ...pwaConfig,
  };

  const handleFieldChange = <K extends keyof PwaConfig>(
    key: K,
    value: PwaConfig[K]
  ) => {
    onChangePwaConfig({
      ...currentPwa,
      [key]: value,
    });
  };

  const handleUploadIconFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Vista previa instantánea local
    const localPreviewUrl = URL.createObjectURL(file);
    onChangePwaConfig({
      ...currentPwa,
      iconUrl: localPreviewUrl,
      appleTouchIconUrl: localPreviewUrl,
    });
    setIsUploadingIcon(true);
    setStatusBanner('');

    try {
      const arrayBuffer = await file.arrayBuffer();
      const res = await fetch('/api/upload-pwa-icon', {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'image/png',
          'x-file-name': encodeURIComponent(file.name),
        },
        body: arrayBuffer,
      });

      if (res.ok) {
        const data = (await res.json()) as {
          ok?: boolean;
          iconUrl?: string;
          config?: PlatformConfig;
        };
        if (data.iconUrl) {
          const updatedPwa: PwaConfig = {
            ...currentPwa,
            iconUrl: data.iconUrl,
            appleTouchIconUrl: data.iconUrl,
          };
          onChangePwaConfig(updatedPwa);
          if (data.config && onFullConfigSaved) {
            onFullConfigSaved(data.config);
          }
          setStatusBanner(
            `¡Ícono "${file.name}" subido y aplicado automáticamente al manifiesto PWA sin editar vite.config.ts!`
          );
          setTimeout(() => setStatusBanner(''), 5500);
          return;
        }
      }
      setStatusBanner(
        `¡Ícono "${file.name}" cargado en la vista previa de la aplicación!`
      );
      setTimeout(() => setStatusBanner(''), 4500);
    } catch {
      setStatusBanner(
        `¡Ícono "${file.name}" aplicado localmente! Presiona guardar para sincronizar.`
      );
      setTimeout(() => setStatusBanner(''), 4500);
    } finally {
      setIsUploadingIcon(false);
    }
  };

  const handleApplyPwaImmediately = async () => {
    setIsSavingPwa(true);
    setStatusBanner('');
    try {
      const res = await fetch('/api/config/pwa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentPwa),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          ok?: boolean;
          config?: PlatformConfig;
        };
        if (data.config && onFullConfigSaved) {
          onFullConfigSaved(data.config);
        }
        setStatusBanner(
          '¡Configuración de PWA (theme_color, background_color e ícono) actualizada en vivo en el navegador y en /manifest.webmanifest!'
        );
        setTimeout(() => setStatusBanner(''), 5500);
      }
    } catch {
      setStatusBanner(
        'Cambios de PWA aplicados en esta sesión. Usa "Guardar cambios" arriba para persistir.'
      );
      setTimeout(() => setStatusBanner(''), 4500);
    } finally {
      setIsSavingPwa(false);
    }
  };

  const handleRestoreDefaults = () => {
    const def = DEFAULT_PLATFORM_CONFIG.pwaConfig!;
    onChangePwaConfig({ ...def });
    setStatusBanner('Valores originales de PWA restaurados en el editor.');
    setTimeout(() => setStatusBanner(''), 4000);
  };

  const generatedManifestJson = JSON.stringify(
    {
      id: '/',
      name: currentPwa.appName || brandName,
      short_name: (currentPwa.shortName || 'NexoDigital').slice(0, 12),
      description: currentPwa.description,
      theme_color: currentPwa.themeColor,
      background_color: currentPwa.backgroundColor,
      display: currentPwa.displayMode,
      start_url: '/',
      scope: '/',
      icons: [
        {
          src: currentPwa.iconUrl,
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: currentPwa.iconUrl,
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: currentPwa.iconUrl,
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },
    null,
    2
  );

  return (
    <div className="space-y-6">
      {/* Encabezado explicativo de Configuración Dinámica PWA */}
      <div className="rounded-2xl bg-[#0A0F1D] text-white p-6 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400">
            <Smartphone className="h-4 w-4" />
            <span>
              CONFIGURADOR DINÁMICO DE PWA · SIN EDITAR VITE.CONFIG.TS
            </span>
          </div>
          <h3 className="font-display text-xl font-bold text-white">
            Personaliza los Colores Temáticos (`theme_color`, `background_color`) y el Ícono Instalable
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Actualiza en tiempo real la apariencia de la aplicación cuando tus clientes en Mexicali la instalan en su pantalla de inicio (Android, iPhone y Escritorio). Los cambios actualizan automáticamente las etiquetas{' '}
            <code className="font-mono text-cyan-300">{'<meta name="theme-color">'}</code> y el archivo{' '}
            <code className="font-mono text-cyan-300">/manifest.webmanifest</code> dinámico del servidor.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Valores por defecto</span>
          </button>
          <button
            type="button"
            onClick={handleApplyPwaImmediately}
            disabled={isSavingPwa}
            className="px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer shadow-md"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {isSavingPwa
                ? 'Aplicando PWA...'
                : 'Aplicar Configuración PWA Ahora'}
            </span>
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-900 font-medium flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* COLUMNA IZQUIERDA (7 cols): Controles de Colores, Ícono e Identidad */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Colores Temáticos: theme_color y background_color */}
          <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-5 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Palette className="h-5 w-5 text-[#0284C7]" />
                <h4 className="font-display text-base font-bold text-[#0A0F1D]">
                  1. Colores Temáticos de la Aplicación (`theme_color` y `background_color`)
                </h4>
              </div>
              <span className="text-[11px] font-mono text-[#0284C7] font-semibold">
                Sincronización en vivo
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Selector theme_color */}
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/90 space-y-2.5">
                <label className="block text-xs font-bold text-[#0A0F1D]">
                  Color de Barra de Estado (`theme_color`)
                </label>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Define el color de la barra superior del navegador y barra de notificaciones en Android e iOS.
                </p>
                <div className="flex items-center gap-2.5 pt-1">
                  <input
                    type="color"
                    aria-label="Seleccionar theme_color"
                    value={
                      /^#[0-9A-Fa-f]{6}$/.test(currentPwa.themeColor)
                        ? currentPwa.themeColor
                        : '#0A0F1D'
                    }
                    onChange={(e) =>
                      handleFieldChange('themeColor', e.target.value)
                    }
                    className="h-10 w-14 rounded-lg border border-slate-300 bg-white p-1 cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={currentPwa.themeColor}
                    onChange={(e) =>
                      handleFieldChange('themeColor', e.target.value)
                    }
                    placeholder="#0A0F1D"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono uppercase"
                  />
                </div>
              </div>

              {/* Selector background_color */}
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/90 space-y-2.5">
                <label className="block text-xs font-bold text-[#0A0F1D]">
                  Color de Fondo de Arranque (`background_color`)
                </label>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Color de la pantalla de bienvenida (Splash Screen) mientras abre la aplicación desde el ícono.
                </p>
                <div className="flex items-center gap-2.5 pt-1">
                  <input
                    type="color"
                    aria-label="Seleccionar background_color"
                    value={
                      /^#[0-9A-Fa-f]{6}$/.test(currentPwa.backgroundColor)
                        ? currentPwa.backgroundColor
                        : '#000000'
                    }
                    onChange={(e) =>
                      handleFieldChange('backgroundColor', e.target.value)
                    }
                    className="h-10 w-14 rounded-lg border border-slate-300 bg-white p-1 cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={currentPwa.backgroundColor}
                    onChange={(e) =>
                      handleFieldChange('backgroundColor', e.target.value)
                    }
                    placeholder="#000000"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono uppercase"
                  />
                </div>
              </div>
            </div>

            {/* Paletas preconfiguradas de 1 clic */}
            <div className="space-y-2 pt-1">
              <div className="text-xs font-semibold text-slate-700">
                Paletas Rápidas Recomendadas (1 clic):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {PWA_COLOR_PRESETS.map((preset) => {
                  const isSelected =
                    currentPwa.themeColor.toLowerCase() ===
                      preset.themeColor.toLowerCase() &&
                    currentPwa.backgroundColor.toLowerCase() ===
                      preset.backgroundColor.toLowerCase();
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        onChangePwaConfig({
                          ...currentPwa,
                          themeColor: preset.themeColor,
                          backgroundColor: preset.backgroundColor,
                        })
                      }
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                        isSelected
                          ? 'border-[#0284C7] bg-sky-50/70 shadow-2xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center -space-x-1.5 shrink-0">
                        <span
                          style={{ backgroundColor: preset.themeColor }}
                          className="h-6 w-6 rounded-full border border-slate-300 shadow-2xs"
                        />
                        <span
                          style={{ backgroundColor: preset.backgroundColor }}
                          className="h-6 w-6 rounded-full border border-slate-300 shadow-2xs"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[#0A0F1D] truncate">
                          {preset.label}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500">
                          {preset.themeColor} · {preset.badge}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2. Ícono de la Aplicación (Subida directa o selección rápida) */}
          <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-5 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-[#0284C7]" />
                <h4 className="font-display text-base font-bold text-[#0A0F1D]">
                  2. Ícono de la Aplicación Instalable (`icons` y `apple-touch-icon`)
                </h4>
              </div>
              <span className="text-[11px] font-mono text-emerald-700 font-semibold">
                PNG / SVG / WebP
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-slate-50 p-4 rounded-2xl border border-slate-200/90">
              <div className="sm:col-span-3 flex flex-col items-center gap-2">
                <div
                  style={{ backgroundColor: currentPwa.backgroundColor }}
                  className="h-20 w-20 rounded-2xl border-2 border-slate-300 shadow-md overflow-hidden flex items-center justify-center p-1.5"
                >
                  <img
                    src={currentPwa.iconUrl || '/pwa-512x512.png'}
                    alt="Vista previa del ícono de la PWA"
                    className="h-full w-full object-contain rounded-xl"
                  />
                </div>
                <span className="text-[10px] font-mono text-slate-500">
                  Ícono actual
                </span>
              </div>

              <div className="sm:col-span-9 space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="px-4 py-2.5 rounded-xl bg-[#0A0F1D] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors shadow-xs">
                    <Upload className="h-4 w-4 text-cyan-400" />
                    <span>
                      {isUploadingIcon
                        ? 'Subiendo ícono al servidor...'
                        : 'Subir nuevo ícono desde mi dispositivo'}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/svg+xml,image/webp,image/jpeg"
                      onChange={handleUploadIconFile}
                      className="hidden"
                    />
                  </label>
                  <span className="text-[11px] text-slate-500">
                    Recomendado: PNG cuadrado de 512×512 px o SVG
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    O ingresa la ruta / URL directa del ícono:
                  </label>
                  <input
                    type="text"
                    value={currentPwa.iconUrl}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChangePwaConfig({
                        ...currentPwa,
                        iconUrl: val,
                        appleTouchIconUrl: val,
                      });
                    }}
                    placeholder="/pwa-512x512.png"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Galería rápida de íconos incluidos */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700">
                Íconos del sistema disponibles (clic para elegir):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {BUILTIN_ICON_PRESETS.map((iconItem) => {
                  const isActive = currentPwa.iconUrl === iconItem.url;
                  return (
                    <button
                      key={iconItem.url}
                      type="button"
                      onClick={() =>
                        onChangePwaConfig({
                          ...currentPwa,
                          iconUrl: iconItem.url,
                          appleTouchIconUrl: iconItem.url,
                        })
                      }
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        isActive
                          ? 'border-[#0284C7] bg-sky-50/70'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={iconItem.url}
                          alt={iconItem.label}
                          className="h-8 w-8 rounded-lg object-contain bg-slate-900 p-1 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#0A0F1D] truncate">
                            {iconItem.label}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 truncate">
                            {iconItem.url}
                          </div>
                        </div>
                      </div>
                      {isActive && (
                        <Check className="h-4 w-4 text-[#0284C7] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. Nombre de la App y Modo de Visualización */}
          <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-4 shadow-2xs">
            <h4 className="font-display text-base font-bold text-[#0A0F1D]">
              3. Nombre bajo el Ícono (`short_name`) y Modo de Pantalla
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Nombre corto (`short_name`)
                  </label>
                  <span
                    className={`text-[10px] font-mono ${
                      currentPwa.shortName.length <= 12
                        ? 'text-emerald-600'
                        : 'text-amber-600'
                    }`}
                  >
                    {currentPwa.shortName.length}/12
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={15}
                  value={currentPwa.shortName}
                  onChange={(e) =>
                    handleFieldChange('shortName', e.target.value)
                  }
                  placeholder="NexoDigital"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nombre completo (`name`)
                </label>
                <input
                  type="text"
                  value={currentPwa.appName}
                  onChange={(e) => handleFieldChange('appName', e.target.value)}
                  placeholder="NEXO DIGITAL EXPERIENCE"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Modo de apertura (`display`)
                </label>
                <select
                  value={currentPwa.displayMode}
                  onChange={(e) =>
                    handleFieldChange(
                      'displayMode',
                      e.target.value as PwaConfig['displayMode']
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="standalone">
                    standalone (App nativa sin barra URL)
                  </option>
                  <option value="minimal-ui">
                    minimal-ui (Controles mínimos)
                  </option>
                  <option value="fullscreen">
                    fullscreen (Pantalla completa)
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* COLUMNA DERECHA (5 cols): Simulador en Vivo de Pantalla de Inicio + Splash Screen + JSON */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl bg-slate-900 text-white p-5 sm:p-6 border border-slate-800 space-y-5 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono text-cyan-400 font-semibold">
                VISTA PREVIA EN TIEMPO REAL (ANDROID & iOS)
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono">
                En vivo
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Simulación 1: Ícono en Pantalla de Inicio del Celular */}
              <div className="rounded-2xl bg-gradient-to-b from-slate-800 to-slate-950 p-4 border border-slate-700 flex flex-col items-center justify-between min-h-[230px]">
                <div className="w-full flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>9:41</span>
                  <span>1. PANTALLA INICIO</span>
                </div>

                <div className="my-auto flex flex-col items-center gap-2 py-4">
                  <div
                    style={{ backgroundColor: currentPwa.backgroundColor }}
                    className="h-16 w-16 rounded-[18px] shadow-lg border border-white/15 overflow-hidden flex items-center justify-center p-1.5"
                  >
                    <img
                      src={currentPwa.iconUrl || '/pwa-512x512.png'}
                      alt={currentPwa.shortName}
                      className="h-full w-full object-contain rounded-xl"
                    />
                  </div>
                  <span className="text-xs font-medium text-white tracking-tight truncate max-w-[110px]">
                    {(currentPwa.shortName || 'NexoDigital').slice(0, 12)}
                  </span>
                </div>

                <div className="text-[10px] font-mono text-slate-400 text-center">
                  Ícono + `short_name`
                </div>
              </div>

              {/* Simulación 2: Splash Screen (background_color + theme_color) */}
              <div
                style={{ backgroundColor: currentPwa.backgroundColor }}
                className="rounded-2xl border border-slate-700 overflow-hidden flex flex-col justify-between min-h-[230px] shadow-inner transition-colors"
              >
                {/* Barra de estado coloreada con theme_color */}
                <div
                  style={{ backgroundColor: currentPwa.themeColor }}
                  className="px-3 py-2 flex items-center justify-between text-[10px] font-mono text-white border-b border-white/10 transition-colors"
                >
                  <span>9:41</span>
                  <span className="truncate max-w-[80px]">theme_color</span>
                  <Wifi className="h-3 w-3" />
                </div>

                {/* Centro de Splash Screen con background_color e ícono */}
                <div className="my-auto flex flex-col items-center gap-2.5 p-4 text-center">
                  <div className="h-14 w-14 rounded-2xl overflow-hidden flex items-center justify-center p-1 bg-white/5 border border-white/15 shadow-md">
                    <img
                      src={currentPwa.iconUrl || '/pwa-512x512.png'}
                      alt={currentPwa.appName}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="font-display text-xs font-bold text-white drop-shadow-xs line-clamp-1">
                    {currentPwa.appName || brandName}
                  </div>
                </div>

                <div className="px-3 py-1.5 bg-black/40 text-[10px] font-mono text-slate-200 text-center">
                  2. SPLASH (`background_color`)
                </div>
              </div>
            </div>

            {/* Botón para inspeccionar el archivo manifest.webmanifest generado dinámicamente */}
            <div className="pt-2 border-t border-slate-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowManifestPreview((prev) => !prev)}
                  className="text-xs font-mono text-cyan-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Code2 className="h-4 w-4" />
                  <span>
                    {showManifestPreview
                      ? 'Ocultar JSON de /manifest.webmanifest'
                      : 'Ver JSON de /manifest.webmanifest autogenerado'}
                  </span>
                </button>
                <a
                  href="/manifest.webmanifest"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-mono text-slate-400 hover:text-cyan-300 underline"
                >
                  Abrir endpoint en vivo
                </a>
              </div>

              {showManifestPreview && (
                <pre className="rounded-xl bg-slate-950 p-3.5 text-[11px] font-mono text-cyan-300 overflow-x-auto border border-slate-800 max-h-56">
                  {generatedManifestJson}
                </pre>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
