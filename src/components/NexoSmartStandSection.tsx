import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  Coffee,
  Download,
  ExternalLink,
  Eye,
  FileDown,
  Home,
  ImagePlus,
  Layers,
  Link2,
  Maximize2,
  MessageCircle,
  Minus,
  Palette,
  Plus,
  Printer,
  QrCode,
  Radio,
  RotateCcw,
  Ruler,
  Scissors,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  User,
  Utensils,
  Wrench,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  createConfigFromIndustryPreset,
  getBannerBackgroundPreset,
  getIndustryPreset,
  SMART_STAND_BANNER_BACKGROUNDS,
  SMART_STAND_CHARACTER_OPTIONS,
  SMART_STAND_CONCEPT_REFERENCE_IMAGE,
  SMART_STAND_FORMAT_PRESETS,
  SMART_STAND_INDUSTRY_PRESETS,
  splitBusinessTitle,
  UNIFORM_STYLE_LABELS,
  type SmartStandBannerBackgroundId,
  type SmartStandConfig,
  type SmartStandIndustryId,
  type SmartStandTileIconKey,
  type SmartStandUniformStyle,
} from '../data/smartStandPresets.ts';
import { SmartStandMiniAppPreview } from './SmartStandMiniAppPreview.tsx';
import {
  downloadRealQrPng,
  downloadRealQrSvg,
  exportSmartStandPrintPdf,
  generateRealQrDataUrl,
  validateSmartStandUrl,
} from '../utils/smartStandPrintExport.ts';

interface NexoSmartStandSectionProps {
  officialWhatsapp: string;
  onRequestSmartStandQuote: (payload: {
    businessName: string;
    businessType: string;
    interestedSolution: string;
    needDescription: string;
  }) => void;
}

const DEFAULT_TEST_NEXO_URL =
  'https://ais-pre-5otjsj5dwi6h6udt2gkhon-77939428326.us-east1.run.app';

type EditorTabId = 'identidad' | 'personaje' | 'servicios-qr' | 'impresion';
type StageViewId = 'stand' | 'miniapp' | 'qr-test' | 'referencia';

function renderTileIcon(icon: SmartStandTileIconKey, className = 'h-5 w-5') {
  switch (icon) {
    case 'car':
      return <Car className={className} />;
    case 'wrench':
      return <Wrench className={className} />;
    case 'calendar':
      return <Calendar className={className} />;
    case 'whatsapp':
      return <MessageCircle className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    case 'utensils':
      return <Utensils className={className} />;
    case 'scissors':
      return <Scissors className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'shopping':
      return <ShoppingBag className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'tag':
      return <Tag className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

/** Emblema superior estilizado en la corona del tótem según el giro */
function renderCrownEmblem(
  industryId: SmartStandIndustryId,
  accentColor: string,
  primaryColor: string
) {
  if (
    industryId === 'taller-mecanico' ||
    industryId === 'llantera' ||
    industryId === 'refaccionaria'
  ) {
    return (
      <svg
        viewBox="0 0 220 52"
        className="w-36 sm:w-44 h-9 mx-auto drop-shadow-[0_2px_10px_rgba(56,189,248,0.45)]"
        fill="none"
        aria-hidden="true"
      >
        {/* Silueta deportiva metálica del auto */}
        <path
          d="M14 40 C42 22 92 10 142 18 C164 22 186 30 202 36 C168 32 132 24 88 26 C56 28 32 35 14 40 Z"
          fill="#E2E8F0"
        />
        <path
          d="M96 34 C132 25 166 25 204 35 C172 38 140 37 96 34 Z"
          fill={accentColor}
        />
        {/* Llaves cruzadas en esquina derecha */}
        <g transform="translate(158, 4)" stroke="#F8FAFC" strokeWidth="3.2" strokeLinecap="round">
          <line x1="6" y1="6" x2="28" y2="28" />
          <line x1="28" y1="6" x2="6" y2="28" />
          <circle cx="6" cy="6" r="4" fill="#0F172A" />
          <circle cx="28" cy="6" r="4" fill="#0F172A" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 220 34"
      className="w-36 sm:w-44 h-6 mx-auto"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M18 24 C65 6 155 6 202 24"
        stroke="#E2E8F0"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M52 26 C95 14 145 14 188 24"
        stroke={accentColor}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="110" cy="12" r="4.5" fill={primaryColor} />
    </svg>
  );
}

/** Gráfico inferior en la base del tótem (tacómetro + silueta deportiva / acento de marca) */
function renderFooterGraphic(
  industryId: SmartStandIndustryId,
  accentColor: string,
  primaryColor: string
) {
  if (
    industryId === 'taller-mecanico' ||
    industryId === 'llantera' ||
    industryId === 'refaccionaria'
  ) {
    return (
      <svg
        viewBox="0 0 240 44"
        className="w-full max-w-[190px] h-9 mx-auto"
        fill="none"
        aria-hidden="true"
      >
        {/* Arco cian luminoso */}
        <path
          d="M16 10 Q120 -2 224 14"
          stroke={primaryColor}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Tacómetro rojo */}
        <path
          d="M28 40 A26 26 0 0 1 78 24"
          stroke={accentColor}
          strokeWidth="3.2"
          strokeDasharray="4 3"
          strokeLinecap="round"
        />
        <line
          x1="54"
          y1="38"
          x2="68"
          y2="24"
          stroke={accentColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Silueta deportiva */}
        <path
          d="M78 36 C106 18 152 16 196 28 L220 35 C186 31 136 27 78 36 Z"
          fill="#E2E8F0"
        />
        <path
          d="M106 39 C140 34 176 34 214 39"
          stroke={accentColor}
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 240 24"
      className="w-full max-w-[190px] h-5 mx-auto"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 14 Q120 2 226 16"
        stroke={primaryColor}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M54 20 Q130 12 204 20"
        stroke={accentColor}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export const NexoSmartStandSection: React.FC<NexoSmartStandSectionProps> = React.memo(
  ({ officialWhatsapp, onRequestSmartStandQuote }) => {
    const prefersReducedMotion = useReducedMotion();

    // Demostración inicial oficial completa: TALLER MECÁNICO EL ÁNGEL
    const [config, setConfig] = useState<SmartStandConfig>(() =>
      createConfigFromIndustryPreset('taller-mecanico', {
        whatsappNumber: officialWhatsapp || '686 281 3710',
      })
    );
    const [editorTab, setEditorTab] = useState<EditorTabId>('identidad');
    const [stageView, setStageView] = useState<StageViewId>('stand');
    const [newServiceInput, setNewServiceInput] = useState('');
    const [realQrDataUrl, setRealQrDataUrl] = useState<string>('');
    const [isExportingPdf, setIsExportingPdf] = useState(false);
    const [exportFeedback, setExportFeedback] = useState<{
      type: 'idle' | 'success' | 'error';
      text: string;
    }>({ type: 'idle', text: '' });

    const logoInputRef = useRef<HTMLInputElement | null>(null);
    const characterInputRef = useRef<HTMLInputElement | null>(null);
    const bannerBgInputRef = useRef<HTMLInputElement | null>(null);
    const dragStateRef = useRef<{
      mode: 'width' | 'height' | 'corner';
      startX: number;
      startY: number;
      startWidthCm: number;
      startHeightCm: number;
    } | null>(null);
    const [activeResizeMode, setActiveResizeMode] = useState<
      'width' | 'height' | 'corner' | null
    >(null);

    const clampWidthCm = (val: number) =>
      Math.max(40, Math.min(200, Math.round(val)));
    const clampHeightCm = (val: number) =>
      Math.max(100, Math.min(300, Math.round(val)));

    const handleStartCanvasResize = (
      mode: 'width' | 'height' | 'corner',
      e: React.PointerEvent<HTMLDivElement>
    ) => {
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      dragStateRef.current = {
        mode,
        startX: e.clientX,
        startY: e.clientY,
        startWidthCm: config.widthCm,
        startHeightCm: config.heightCm,
      };
      setActiveResizeMode(mode);
    };

    const handleMoveCanvasResize = (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragStateRef.current;
      if (!drag) return;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      setConfig((prev) => ({
        ...prev,
        widthCm:
          drag.mode === 'width' || drag.mode === 'corner'
            ? clampWidthCm(drag.startWidthCm + dx * 0.45)
            : prev.widthCm,
        heightCm:
          drag.mode === 'height' || drag.mode === 'corner'
            ? clampHeightCm(drag.startHeightCm + dy * 0.45)
            : prev.heightCm,
      }));
    };

    const handleEndCanvasResize = (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      dragStateRef.current = null;
      setActiveResizeMode(null);
    };

    const handleResizeKeyDown = (
      mode: 'width' | 'height' | 'corner',
      e: React.KeyboardEvent<HTMLDivElement>
    ) => {
      const step = e.shiftKey ? 10 : 5;
      if (e.key === 'ArrowRight' && (mode === 'width' || mode === 'corner')) {
        e.preventDefault();
        setConfig((prev) => ({ ...prev, widthCm: clampWidthCm(prev.widthCm + step) }));
      } else if (e.key === 'ArrowLeft' && (mode === 'width' || mode === 'corner')) {
        e.preventDefault();
        setConfig((prev) => ({ ...prev, widthCm: clampWidthCm(prev.widthCm - step) }));
      } else if (e.key === 'ArrowDown' && (mode === 'height' || mode === 'corner')) {
        e.preventDefault();
        setConfig((prev) => ({ ...prev, heightCm: clampHeightCm(prev.heightCm + step) }));
      } else if (e.key === 'ArrowUp' && (mode === 'height' || mode === 'corner')) {
        e.preventDefault();
        setConfig((prev) => ({ ...prev, heightCm: clampHeightCm(prev.heightCm - step) }));
      }
    };

    const activePreset = useMemo(
      () => getIndustryPreset(config.industryId),
      [config.industryId]
    );

    const activeBannerBgPreset = useMemo(
      () => getBannerBackgroundPreset(config.bannerBackgroundId),
      [config.bannerBackgroundId]
    );

    const aspectRatioLabel = useMemo(() => {
      const ratio = config.heightCm / Math.max(1, config.widthCm);
      return `1 : ${ratio.toFixed(2)}`;
    }, [config.widthCm, config.heightCm]);

    const canvasMaxWidthPx = useMemo(() => {
      // Escala visual proporcional entre 60 cm (angosto) y 140+ cm (ancho)
      const scaled = Math.round(520 * (config.widthCm / 85));
      return Math.max(360, Math.min(620, scaled));
    }, [config.widthCm]);

    const canvasMinHeightPx = useMemo(() => {
      const scaled = Math.round(canvasMaxWidthPx * (config.heightCm / Math.max(1, config.widthCm)) * 0.52);
      return Math.max(480, Math.min(720, scaled));
    }, [canvasMaxWidthPx, config.widthCm, config.heightCm]);

    const titleParts = useMemo(
      () => splitBusinessTitle(config.businessName),
      [config.businessName]
    );

    const qrValidation = useMemo(
      () => validateSmartStandUrl(config.miniAppUrl, config.widthCm),
      [config.miniAppUrl, config.widthCm]
    );

    // Generar código QR REAL únicamente cuando existe una URL válida
    useEffect(() => {
      let active = true;
      if (!qrValidation.isValidRealUrl) {
        setRealQrDataUrl('');
        return () => {
          active = false;
        };
      }

      generateRealQrDataUrl(qrValidation.normalizedUrl, 1200)
        .then((dataUrl) => {
          if (active) setRealQrDataUrl(dataUrl);
        })
        .catch(() => {
          if (active) setRealQrDataUrl('');
        });

      return () => {
        active = false;
      };
    }, [qrValidation.isValidRealUrl, qrValidation.normalizedUrl]);

    const handleSelectIndustry = (industryId: SmartStandIndustryId) => {
      setConfig((prev) =>
        createConfigFromIndustryPreset(industryId, {
          whatsappNumber: prev.whatsappNumber || officialWhatsapp || '686 281 3710',
          miniAppUrl: prev.miniAppUrl,
          widthCm: prev.widthCm,
          heightCm: prev.heightCm,
          bleedMm: prev.bleedMm,
          safetyMarginMm: prev.safetyMarginMm,
          includeCropMarks: prev.includeCropMarks,
          showPrintGuidesInPreview: prev.showPrintGuidesInPreview,
          includeGuidesInPdf: prev.includeGuidesInPdf,
          bannerBackgroundId: prev.bannerBackgroundId,
          bannerBackgroundImageUrl: prev.bannerBackgroundImageUrl,
        })
      );
      setExportFeedback({ type: 'idle', text: '' });
    };

    const handleResetDemoElAngel = () => {
      setConfig(
        createConfigFromIndustryPreset('taller-mecanico', {
          whatsappNumber: officialWhatsapp || '686 281 3710',
        })
      );
      setStageView('stand');
      setExportFeedback({ type: 'idle', text: '' });
    };

    const handleFileUpload = (
      e: React.ChangeEvent<HTMLInputElement>,
      field: 'logoDataUrl' | 'customCharacterDataUrl' | 'bannerBackgroundImageUrl'
    ) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setConfig((prev) => ({
            ...prev,
            [field]: reader.result as string,
            ...(field === 'bannerBackgroundImageUrl'
              ? { bannerBackgroundId: 'custom' as SmartStandBannerBackgroundId }
              : {}),
          }));
        }
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    };

    const handleAddService = () => {
      const clean = newServiceInput.trim();
      if (!clean || config.services.length >= 6) return;
      setConfig((prev) => ({
        ...prev,
        services: [
          ...prev.services,
          { id: `srv-${Date.now()}`, label: clean },
        ],
      }));
      setNewServiceInput('');
    };

    const handleUpdateService = (id: string, label: string) => {
      setConfig((prev) => ({
        ...prev,
        services: prev.services.map((s) => (s.id === id ? { ...s, label } : s)),
      }));
    };

    const handleRemoveService = (id: string) => {
      setConfig((prev) => ({
        ...prev,
        services: prev.services.filter((s) => s.id !== id),
      }));
    };

    const handleUpdateActionTile = (id: string, label: string) => {
      setConfig((prev) => ({
        ...prev,
        actionTiles: prev.actionTiles.map((t) =>
          t.id === id ? { ...t, label } : t
        ),
      }));
    };

    const handleExportPdf = async () => {
      setIsExportingPdf(true);
      setExportFeedback({ type: 'idle', text: '' });
      try {
        const result = await exportSmartStandPrintPdf(config);
        setExportFeedback({
          type: 'success',
          text: `PDF de impresión descargado: ${result.filename} (${Math.round(
            result.pageWidthMm / 10
          )} × ${Math.round(result.pageHeightMm / 10)} cm con sangrado).`,
        });
      } catch {
        setExportFeedback({
          type: 'error',
          text: 'No se pudo generar el PDF en este momento. Intenta de nuevo.',
        });
      } finally {
        setIsExportingPdf(false);
      }
    };

    const handleQuoteThisStand = () => {
      const industryDisplay =
        config.industryId === 'personalizado'
          ? config.customIndustryLabel || 'Giro personalizado'
          : activePreset.label;
      onRequestSmartStandQuote({
        businessName: config.businessName,
        businessType: industryDisplay,
        interestedSolution: `NEXO SMART STAND 360 (${config.widthCm}×${config.heightCm} cm) + Mini App`,
        needDescription: `Stand publicitario vertical ${config.widthCm}×${config.heightCm} cm para ${config.businessName} (${industryDisplay}). Personaje: ${config.characterTitle}. Servicios: ${config.services
          .map((s) => s.label)
          .join(', ')}. Chip NFC: ${
          config.includeNfcBadge ? 'Sí' : 'Solo QR'
        }. URL Mini App: ${
          qrValidation.isValidRealUrl
            ? qrValidation.normalizedUrl
            : 'Por definir con NEXO'
        }.`,
      });
    };

    const activeCharacterSrc =
      config.customCharacterDataUrl || config.characterPhotoUrl;
    const neonGlowStyle = {
      borderColor: config.primaryColor,
      boxShadow: `0 0 14px ${config.primaryColor}aa, inset 0 0 10px ${config.primaryColor}55`,
    };

    return (
      <section
        id="smart-stand-360"
        className="nexo-smart-stand-section relative overflow-hidden py-16 sm:py-24 bg-[#050B1A] text-white border-y border-slate-800 scroll-mt-20"
      >
        {/* Fondo técnico en azul eléctrico y cian */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(14,165,233,0.18),transparent_42%),radial-gradient(circle_at_85%_80%,rgba(34,211,238,0.14),transparent_44%)]"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {/* ENCABEZADO COMERCIAL */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-400">
                <span>NUEVA LÍNEA COMERCIAL · ECOSISTEMA NEXO 360</span>
                <span aria-hidden="true">·</span>
                <span>PUBLICIDAD FÍSICA CONECTADA AL MUNDO DIGITAL</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
                NEXO SMART STAND 360
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Diseña, personaliza y prepara stands publicitarios de gran formato ({config.widthCm} × {config.heightCm} cm tipo Roll Up) con personaje fotográfico de cuerpo completo señalando el QR protagonista, tótem iluminado en azul eléctrico, 4 módulos interactivos, chip NFC y exportación PDF 1:1 para imprenta.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleResetDemoElAngel}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 hover:text-white transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer min-h-[42px]"
              >
                <RotateCcw className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                <span>Demo: Taller El Ángel</span>
              </button>
              <button
                type="button"
                onClick={handleQuoteThisStand}
                className="px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer min-h-[42px]"
              >
                <span>Cotizar mi Smart Stand 360</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>
            </div>
          </div>

          {/* SELECTOR DE 12 GIROS COMERCIALES */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-white">
                Selecciona el giro comercial para cambiar personaje fotográfico, módulos, colores y servicios
              </span>
              <span className="text-slate-400">
                12 giros comerciales · Edición en vivo
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {SMART_STAND_INDUSTRY_PRESETS.map((preset) => {
                const isActive = config.industryId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectIndustry(preset.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap min-h-[38px] border ${
                      isActive
                        ? 'bg-[#0284C7] text-white border-cyan-400 shadow-[0_0_16px_rgba(2,132,199,0.35)]'
                        : 'bg-slate-950/90 text-slate-300 border-slate-800 hover:border-cyan-500/40 hover:text-white'
                    }`}
                  >
                    {preset.shortLabel}
                    {preset.featuredDemo ? ' · Demo' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ESTUDIO DIVIDIDO: PERSONALIZADOR (IZQUIERDA) + ESCENARIO EN VIVO (DERECHA) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* COLUMNA IZQUIERDA: PERSONALIZADOR COMPLETO */}
            <div className="lg:col-span-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col overflow-hidden">
              {/* Sub-pestañas del editor */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-2 bg-slate-950 border-b border-slate-800">
                {(
                  [
                    { id: 'identidad', label: 'Identidad', icon: Layers },
                    { id: 'personaje', label: 'Personaje', icon: User },
                    { id: 'servicios-qr', label: 'Servicios & QR', icon: QrCode },
                    { id: 'impresion', label: 'Impresión PDF', icon: Printer },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = editorTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setEditorTab(tab.id)}
                      className={`px-2.5 py-2.5 rounded-xl text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer min-h-[42px] ${
                        active
                          ? 'bg-[#0284C7] text-white'
                          : 'text-slate-400 hover:text-white hover:bg-slate-900'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Contenido del panel de edición */}
              <div className="p-5 space-y-5 flex-1 overflow-y-auto max-h-[780px]">
                {/* TAB 1: IDENTIDAD & MENSAJES */}
                {editorTab === 'identidad' && (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="stand-business-name"
                        className="block text-xs font-semibold text-slate-200"
                      >
                        Nombre del negocio (aparece en 2 niveles en la corona)
                      </label>
                      <input
                        id="stand-business-name"
                        type="text"
                        value={config.businessName}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            businessName: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    {config.industryId === 'personalizado' && (
                      <div className="space-y-1.5">
                        <label
                          htmlFor="stand-custom-industry"
                          className="block text-xs font-semibold text-slate-200"
                        >
                          Nombre de tu giro personalizado
                        </label>
                        <input
                          id="stand-custom-industry"
                          type="text"
                          value={config.customIndustryLabel}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              customIndustryLabel: e.target.value,
                            }))
                          }
                          placeholder="Ej. Clínica Dental, Veterinaria, Panadería..."
                          className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="stand-headline"
                          className="block text-xs font-semibold text-slate-200"
                        >
                          Título del tablero de servicios
                        </label>
                        <input
                          id="stand-headline"
                          type="text"
                          value={config.headline}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              headline: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="stand-whatsapp"
                          className="block text-xs font-semibold text-slate-200"
                        >
                          Número de WhatsApp
                        </label>
                        <input
                          id="stand-whatsapp"
                          type="text"
                          value={config.whatsappNumber}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              whatsappNumber: e.target.value,
                            }))
                          }
                          placeholder="686 000 0000"
                          className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="stand-slogan"
                        className="block text-xs font-semibold text-slate-200"
                      >
                        Mensaje publicitario principal (bajo el nombre)
                      </label>
                      <input
                        id="stand-slogan"
                        type="text"
                        value={config.slogan}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            slogan: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="stand-footer-tagline"
                        className="block text-xs font-semibold text-slate-200"
                      >
                        Firma de cierre inferior (ej. Calidad y confianza)
                      </label>
                      <input
                        id="stand-footer-tagline"
                        type="text"
                        value={config.footerTagline}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            footerTagline: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    {/* Carga de logotipo real del establecimiento */}
                    <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-semibold text-white">
                            Logotipo del establecimiento
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Se integra en la corona superior y al centro del QR real
                          </div>
                        </div>
                        {config.logoDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfig((prev) => ({ ...prev, logoDataUrl: null }))
                            }
                            className="text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                          >
                            Quitar
                          </button>
                        )}
                      </div>
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, 'logoDataUrl')}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => logoInputRef.current?.click()}
                        className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center justify-center gap-2 cursor-pointer min-h-[42px]"
                      >
                        <Upload className="h-4 w-4 text-cyan-400" />
                        <span>
                          {config.logoDataUrl
                            ? 'Cambiar logotipo cargado'
                            : 'Subir logotipo del negocio'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 2: PERSONAJE FOTOGRÁFICO, UNIFORME Y COLORES */}
                {editorTab === 'personaje' && (
                  <div className="space-y-4">
                    {/* Selector visual de personajes fotográficos de cuerpo completo */}
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-slate-200">
                        Personaje fotográfico de cuerpo completo (señalando el QR)
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {SMART_STAND_CHARACTER_OPTIONS.map((charOpt) => {
                          const selected =
                            !config.customCharacterDataUrl &&
                            config.characterPhotoUrl === charOpt.url;
                          return (
                            <button
                              key={charOpt.id}
                              type="button"
                              onClick={() =>
                                setConfig((prev) => ({
                                  ...prev,
                                  customCharacterDataUrl: null,
                                  characterPhotoUrl: charOpt.url,
                                  characterTitle: charOpt.label,
                                }))
                              }
                              className={`rounded-xl overflow-hidden border p-1.5 text-left transition-all cursor-pointer ${
                                selected
                                  ? 'bg-[#0284C7]/20 border-cyan-400'
                                  : 'bg-slate-950 border-slate-800 hover:border-slate-600'
                              }`}
                            >
                              <img
                                src={charOpt.url}
                                alt={charOpt.label}
                                referrerPolicy="no-referrer"
                                className="w-full h-24 object-cover object-top rounded-lg bg-[#050B1A]"
                              />
                              <div className="mt-1 text-[10px] font-semibold text-slate-200 line-clamp-2 leading-tight">
                                {charOpt.label}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="stand-uniform-style"
                          className="block text-xs font-semibold text-slate-200"
                        >
                          Referencia de uniforme
                        </label>
                        <select
                          id="stand-uniform-style"
                          value={config.uniformStyle}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              uniformStyle: e.target.value as SmartStandUniformStyle,
                            }))
                          }
                          className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                        >
                          {Object.entries(UNIFORM_STYLE_LABELS).map(([val, label]) => (
                            <option key={val} value={val}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="stand-uniform-badge"
                          className="block text-xs font-semibold text-slate-200"
                        >
                          Insignia en uniforme / QR
                        </label>
                        <input
                          id="stand-uniform-badge"
                          type="text"
                          maxLength={14}
                          value={config.uniformBadgeText}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              uniformBadgeText: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Colores corporativos */}
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                        <Palette className="h-3.5 w-3.5 text-cyan-400" />
                        <span>Colores corporativos e iluminación neón</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {(
                          [
                            { key: 'primaryColor', label: 'Luz Neón / Tótem' },
                            { key: 'accentColor', label: 'Acento / Título' },
                            { key: 'backgroundColor', label: 'Fondo estudio' },
                            { key: 'uniformColor', label: 'Tono secundario' },
                          ] as const
                        ).map((colorField) => (
                          <label
                            key={colorField.key}
                            className="flex items-center justify-between gap-2 rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 cursor-pointer"
                          >
                            <span className="text-xs text-slate-300 truncate">
                              {colorField.label}
                            </span>
                            <input
                              type="color"
                              value={config[colorField.key]}
                              onChange={(e) =>
                                setConfig((prev) => ({
                                  ...prev,
                                  [colorField.key]: e.target.value,
                                }))
                              }
                              className="h-7 w-9 rounded border-0 bg-transparent cursor-pointer shrink-0"
                            />
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Chip físico NFC opcional */}
                    <div className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                          <Radio className="h-3.5 w-3.5 text-cyan-400" />
                          <span>Módulo físico NFC ("Acerca tu celular")</span>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Muéstralo cuando el stand lleve chip NFC físico adherido.
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={config.includeNfcBadge}
                        onClick={() =>
                          setConfig((prev) => ({
                            ...prev,
                            includeNfcBadge: !prev.includeNfcBadge,
                          }))
                        }
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                          config.includeNfcBadge ? 'bg-[#0284C7]' : 'bg-slate-700'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                            config.includeNfcBadge
                              ? 'translate-x-6'
                              : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Fotografía propia del dueño o empleado */}
                    <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-semibold text-white">
                            Subir foto real de tu equipo (opcional)
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Reemplaza al personaje con una foto real del dueño o empleado.
                          </div>
                        </div>
                        {config.customCharacterDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfig((prev) => ({
                                ...prev,
                                customCharacterDataUrl: null,
                              }))
                            }
                            className="text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                          >
                            Restaurar
                          </button>
                        )}
                      </div>
                      <input
                        ref={characterInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          handleFileUpload(e, 'customCharacterDataUrl')
                        }
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => characterInputRef.current?.click()}
                        className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center justify-center gap-2 cursor-pointer min-h-[42px]"
                      >
                        <ImagePlus className="h-4 w-4 text-cyan-400" />
                        <span>
                          {config.customCharacterDataUrl
                            ? 'Cambiar foto cargada'
                            : 'Subir foto de personaje'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 3: SERVICIOS, 4 MÓDULOS LATERALES Y GENERADOR DE QR REAL */}
                {editorTab === 'servicios-qr' && (
                  <div className="space-y-5">
                    {/* URL REAL DE LA MINI APP */}
                    <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="stand-miniapp-url"
                          className="text-xs font-bold text-white flex items-center gap-1.5"
                        >
                          <Link2 className="h-4 w-4 text-cyan-400" />
                          <span>URL real de la Mini App (QR funcional)</span>
                        </label>
                        <span
                          className={`text-[10px] font-mono font-bold ${
                            qrValidation.isValidRealUrl
                              ? 'text-emerald-400'
                              : 'text-amber-400'
                          }`}
                        >
                          {qrValidation.isValidRealUrl ? 'QR REAL' : 'PENDIENTE'}
                        </span>
                      </div>

                      <input
                        id="stand-miniapp-url"
                        type="url"
                        value={config.miniAppUrl}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            miniAppUrl: e.target.value,
                          }))
                        }
                        placeholder="https://mi-negocio-mexicali.com"
                        className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                      />

                      <div
                        className={`rounded-xl p-3 border text-xs leading-relaxed flex items-start gap-2 ${
                          qrValidation.isValidRealUrl
                            ? 'bg-emerald-950/35 border-emerald-500/35 text-emerald-200'
                            : 'bg-amber-950/35 border-amber-500/35 text-amber-200'
                        }`}
                      >
                        {qrValidation.isValidRealUrl ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <span>{qrValidation.message}</span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setConfig((prev) => ({
                              ...prev,
                              miniAppUrl:
                                typeof window !== 'undefined' &&
                                window.location.origin &&
                                !window.location.origin.includes('localhost')
                                  ? `${window.location.origin}/#smart-stand-360`
                                  : DEFAULT_TEST_NEXO_URL,
                            }))
                          }
                          className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-xs font-semibold text-cyan-300 cursor-pointer"
                        >
                          Cargar URL real de NEXO para probar QR
                        </button>
                        {config.miniAppUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfig((prev) => ({ ...prev, miniAppUrl: '' }))
                            }
                            className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-300 cursor-pointer"
                          >
                            Volver a modo demo pendiente
                          </button>
                        )}
                      </div>

                      {qrValidation.isValidRealUrl && (
                        <div className="pt-2 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void downloadRealQrPng(
                                qrValidation.normalizedUrl,
                                config.businessName
                              )
                            }
                            className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5 text-cyan-400" />
                            <span>Descargar QR PNG HD</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void downloadRealQrSvg(
                                qrValidation.normalizedUrl,
                                config.businessName
                              )
                            }
                            className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5 text-cyan-400" />
                            <span>Descargar QR Vector SVG</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* 4 MÓDULOS VERTICALES JUNTO AL QR */}
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-slate-200">
                        4 módulos de iconos junto al QR (como en el stand)
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {config.actionTiles.map((tile) => (
                          <input
                            key={tile.id}
                            type="text"
                            value={tile.label}
                            onChange={(e) =>
                              handleUpdateActionTile(tile.id, e.target.value)
                            }
                            className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                          />
                        ))}
                      </div>
                    </div>

                    {/* INSTRUCCIÓN ESCANEA AQUÍ */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="stand-cta-label"
                          className="block text-xs font-semibold text-slate-200"
                        >
                          Llamada principal
                        </label>
                        <input
                          id="stand-cta-label"
                          type="text"
                          value={config.ctaLabel}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              ctaLabel: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="stand-cta-sublabel"
                          className="block text-xs font-semibold text-slate-200"
                        >
                          Subtítulo inferior
                        </label>
                        <input
                          id="stand-cta-sublabel"
                          type="text"
                          value={config.ctaSublabel}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              ctaSublabel: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* LISTA EDITABLE DE SERVICIOS EN EL TABLERO SUPERIOR */}
                    <div className="space-y-2.5">
                      <div className="text-xs font-semibold text-slate-200">
                        Lista de servicios en el tablero ({config.services.length}/6)
                      </div>
                      <div className="space-y-2">
                        {config.services.map((srv) => (
                          <div key={srv.id} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={srv.label}
                              onChange={(e) =>
                                handleUpdateService(srv.id, e.target.value)
                              }
                              className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs sm:text-sm text-white focus:border-cyan-400 focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveService(srv.id)}
                              aria-label={`Eliminar servicio ${srv.label}`}
                              className="p-2 rounded-xl bg-slate-950 hover:bg-rose-950/60 border border-slate-800 text-slate-400 hover:text-rose-300 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>

                      {config.services.length < 6 && (
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={newServiceInput}
                            onChange={(e) => setNewServiceInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddService();
                              }
                            }}
                            placeholder="Agregar nuevo servicio..."
                            className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleAddService}
                            className="px-3.5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer min-h-[38px]"
                          >
                            <Plus className="h-4 w-4" />
                            <span>Añadir</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 4: EXPORTACIÓN PDF PARA IMPRESIÓN GRAN FORMATO */}
                {editorTab === 'impresion' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                        <Ruler className="h-3.5 w-3.5 text-cyan-400" />
                        <span>Formatos estándar de gran formato</span>
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        {SMART_STAND_FORMAT_PRESETS.map((fmt) => {
                          const selected =
                            config.widthCm === fmt.widthCm &&
                            config.heightCm === fmt.heightCm;
                          return (
                            <button
                              key={fmt.id}
                              type="button"
                              onClick={() =>
                                setConfig((prev) => ({
                                  ...prev,
                                  widthCm: fmt.widthCm,
                                  heightCm: fmt.heightCm,
                                }))
                              }
                              className={`text-left px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-[#0284C7]/20 border-cyan-400 text-white'
                                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                              }`}
                            >
                              <div className="text-xs font-bold">{fmt.label}</div>
                              <div className="text-[11px] text-slate-400">
                                {fmt.structure}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label
                          htmlFor="stand-width-cm"
                          className="block text-xs font-semibold text-slate-300"
                        >
                          Ancho (cm)
                        </label>
                        <input
                          id="stand-width-cm"
                          type="number"
                          min={40}
                          max={200}
                          value={config.widthCm}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              widthCm: Math.max(
                                40,
                                Math.min(200, Number(e.target.value) || 85)
                              ),
                            }))
                          }
                          className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm font-mono tabular-nums text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label
                          htmlFor="stand-height-cm"
                          className="block text-xs font-semibold text-slate-300"
                        >
                          Altura (cm)
                        </label>
                        <input
                          id="stand-height-cm"
                          type="number"
                          min={100}
                          max={300}
                          value={config.heightCm}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              heightCm: Math.max(
                                100,
                                Math.min(300, Number(e.target.value) || 200)
                              ),
                            }))
                          }
                          className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm font-mono tabular-nums text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label
                          htmlFor="stand-bleed-mm"
                          className="block text-xs font-semibold text-slate-300"
                        >
                          Sangrado (mm)
                        </label>
                        <input
                          id="stand-bleed-mm"
                          type="number"
                          min={0}
                          max={50}
                          value={config.bleedMm}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              bleedMm: Math.max(
                                0,
                                Math.min(50, Number(e.target.value) || 0)
                              ),
                            }))
                          }
                          className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm font-mono tabular-nums text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label
                          htmlFor="stand-safety-mm"
                          className="block text-xs font-semibold text-slate-300"
                        >
                          Margen seguridad (mm)
                        </label>
                        <input
                          id="stand-safety-mm"
                          type="number"
                          min={15}
                          max={80}
                          value={config.safetyMarginMm}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              safetyMarginMm: Math.max(
                                15,
                                Math.min(80, Number(e.target.value) || 35)
                              ),
                            }))
                          }
                          className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm font-mono tabular-nums text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center justify-between rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-xs text-slate-200 cursor-pointer">
                        <span>Incluir marcas de corte en el PDF</span>
                        <input
                          type="checkbox"
                          checked={config.includeCropMarks}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              includeCropMarks: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 accent-[#0284C7]"
                        />
                      </label>
                      <label className="flex items-center justify-between rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-xs text-slate-200 cursor-pointer">
                        <span>Mostrar guías de sangrado y seguridad en vista previa</span>
                        <input
                          type="checkbox"
                          checked={config.showPrintGuidesInPreview}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              showPrintGuidesInPreview: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 accent-[#0284C7]"
                        />
                      </label>
                      <label className="flex items-center justify-between rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-xs text-slate-200 cursor-pointer">
                        <span>Incluir líneas de sangrado y seguridad en PDF (prueba imprimible)</span>
                        <input
                          type="checkbox"
                          checked={Boolean(config.includeGuidesInPdf)}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              includeGuidesInPdf: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 accent-[#0284C7]"
                        />
                      </label>
                    </div>

                    <div className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 space-y-1.5 text-xs text-slate-300 font-mono tabular-nums">
                      <div>
                        Corte final: {config.widthCm} × {config.heightCm} cm ({config.widthCm * 10} × {config.heightCm * 10} mm)
                      </div>
                      <div>
                        Lienzo con sangrado: {(config.widthCm * 10 + config.bleedMm * 2) / 10} × {(config.heightCm * 10 + config.bleedMm * 2) / 10} cm
                      </div>
                      <div>
                        QR en lona: ~{qrValidation.estimatedQrPhysicalCm} × {qrValidation.estimatedQrPhysicalCm} cm (Vectorial · Nivel H)
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isExportingPdf}
                      onClick={() => void handleExportPdf()}
                      className="w-full py-3.5 px-5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer min-h-[48px]"
                    >
                      <FileDown className="h-4 w-4 shrink-0" />
                      <span>
                        {isExportingPdf
                          ? 'Generando PDF vectorial 1:1...'
                          : `Exportar PDF para Impresión (${config.widthCm}×${config.heightCm} cm)`}
                      </span>
                    </button>

                    {exportFeedback.type !== 'idle' && (
                      <div
                        className={`rounded-xl p-3 text-xs border ${
                          exportFeedback.type === 'success'
                            ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                            : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                        }`}
                      >
                        {exportFeedback.text}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Pie rápido del editor */}
              <div className="px-5 py-3.5 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                  {config.widthCm}×{config.heightCm} cm · Sangrado {config.bleedMm} mm ·{' '}
                  <span
                    className={
                      qrValidation.isValidRealUrl
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }
                  >
                    {qrValidation.isValidRealUrl ? 'QR Real OK' : 'QR Demo'}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={isExportingPdf}
                  onClick={() => void handleExportPdf()}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-xs font-semibold text-cyan-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  <span>{isExportingPdf ? 'Generando...' : 'Exportar PDF'}</span>
                </button>
              </div>
            </div>

            {/* COLUMNA DERECHA: PREVISUALIZACIÓN FIEL AL CONCEPTO NEÓN + PERSONAJE FOTOGRÁFICO */}
            <div className="lg:col-span-7 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col overflow-hidden">
              {/* Barra de vistas del escenario */}
              <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'stand', label: `Stand ${config.widthCm}×${config.heightCm} cm`, icon: Eye },
                      { id: 'miniapp', label: 'Mini App Conectada', icon: Smartphone },
                      { id: 'qr-test', label: 'Prueba QR', icon: QrCode },
                      { id: 'referencia', label: 'Referencia Original', icon: Sparkles },
                    ] as const
                  ).map((view) => {
                    const Icon = view.icon;
                    const active = stageView === view.id;
                    return (
                      <button
                        key={view.id}
                        type="button"
                        onClick={() => setStageView(view.id)}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer min-h-[38px] ${
                          active
                            ? 'bg-[#0284C7] text-white'
                            : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span>{view.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={config.showPrintGuidesInPreview}
                    onClick={() => {
                      setStageView('stand');
                      setConfig((prev) => ({
                        ...prev,
                        showPrintGuidesInPreview: !prev.showPrintGuidesInPreview,
                      }));
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer min-h-[38px] border ${
                      config.showPrintGuidesInPreview
                        ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    <Ruler className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {config.showPrintGuidesInPreview
                        ? 'Guías: Activas'
                        : 'Guías de impresión'}
                    </span>
                  </button>
                  <div className="hidden xl:block text-[11px] font-mono text-slate-400">
                    {config.industryId === 'taller-mecanico'
                      ? 'Demo Oficial · El Ángel'
                      : activePreset.label}
                  </div>
                </div>
              </div>

              {/* Escenario principal */}
              <div className="flex-1 p-4 sm:p-6 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_55%_28%,rgba(14,165,233,0.16),transparent_62%)]">
                {/* VISTA 1: COMPOSICIÓN PUBLICITARIA FIEL A LA REFERENCIA (PERSONAJE FOTOGRÁFICO + TÓTEM NEÓN) */}
                {stageView === 'stand' && (
                  <div className="w-full flex flex-col items-center gap-3">
                    {/* BARRA INTERACTIVA DIRECTA EN EL LIENZO: TAMAÑO DE IMPRESIÓN + FONDOS DE BANNER */}
                    <div className="w-full rounded-xl bg-slate-950/95 border border-slate-800 p-3 space-y-2.5">
                      {/* Fila 1: Presets de tamaño + controles directos de Ancho / Altura */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-300 mr-1">
                            <Maximize2 className="h-3 w-3 shrink-0" />
                            <span>Tamaño</span>
                          </span>
                          {SMART_STAND_FORMAT_PRESETS.map((fmt) => {
                            const selected =
                              config.widthCm === fmt.widthCm &&
                              config.heightCm === fmt.heightCm;
                            return (
                              <button
                                key={fmt.id}
                                type="button"
                                onClick={() =>
                                  setConfig((prev) => ({
                                    ...prev,
                                    widthCm: fmt.widthCm,
                                    heightCm: fmt.heightCm,
                                  }))
                                }
                                className={`px-2 py-1 rounded-lg text-[11px] font-mono tabular-nums font-semibold transition-colors cursor-pointer border whitespace-nowrap ${
                                  selected
                                    ? 'bg-[#0284C7] border-cyan-400 text-white'
                                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'
                                }`}
                              >
                                {fmt.widthCm}×{fmt.heightCm}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {/* Stepper Ancho */}
                          <div className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-900 overflow-hidden">
                            <span className="px-2 text-[10px] font-semibold text-slate-400">
                              An
                            </span>
                            <button
                              type="button"
                              aria-label="Reducir ancho 5 cm"
                              onClick={() =>
                                setConfig((prev) => ({
                                  ...prev,
                                  widthCm: clampWidthCm(prev.widthCm - 5),
                                }))
                              }
                              className="h-7 w-6 inline-flex items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <input
                              type="number"
                              aria-label="Ancho de impresión en cm"
                              min={40}
                              max={200}
                              value={config.widthCm}
                              onChange={(e) =>
                                setConfig((prev) => ({
                                  ...prev,
                                  widthCm: clampWidthCm(
                                    Number(e.target.value) || 85
                                  ),
                                }))
                              }
                              className="h-7 w-11 bg-slate-950 text-center text-[11px] font-mono tabular-nums text-white focus:outline-none"
                            />
                            <button
                              type="button"
                              aria-label="Aumentar ancho 5 cm"
                              onClick={() =>
                                setConfig((prev) => ({
                                  ...prev,
                                  widthCm: clampWidthCm(prev.widthCm + 5),
                                }))
                              }
                              className="h-7 w-6 inline-flex items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          {/* Stepper Altura */}
                          <div className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-900 overflow-hidden">
                            <span className="px-2 text-[10px] font-semibold text-slate-400">
                              Al
                            </span>
                            <button
                              type="button"
                              aria-label="Reducir altura 10 cm"
                              onClick={() =>
                                setConfig((prev) => ({
                                  ...prev,
                                  heightCm: clampHeightCm(prev.heightCm - 10),
                                }))
                              }
                              className="h-7 w-6 inline-flex items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <input
                              type="number"
                              aria-label="Altura de impresión en cm"
                              min={100}
                              max={300}
                              value={config.heightCm}
                              onChange={(e) =>
                                setConfig((prev) => ({
                                  ...prev,
                                  heightCm: clampHeightCm(
                                    Number(e.target.value) || 200
                                  ),
                                }))
                              }
                              className="h-7 w-11 bg-slate-950 text-center text-[11px] font-mono tabular-nums text-white focus:outline-none"
                            />
                            <button
                              type="button"
                              aria-label="Aumentar altura 10 cm"
                              onClick={() =>
                                setConfig((prev) => ({
                                  ...prev,
                                  heightCm: clampHeightCm(prev.heightCm + 10),
                                }))
                              }
                              className="h-7 w-6 inline-flex items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="hidden sm:inline text-[10px] font-mono tabular-nums text-slate-400">
                            {aspectRatioLabel}
                          </span>
                        </div>
                      </div>

                      {/* Fila 2: Selector rápido de fondos de banner + color personalizado + subir imagen */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-300 mr-1">
                            <Palette className="h-3 w-3 shrink-0" />
                            <span>Fondo</span>
                          </span>
                          {SMART_STAND_BANNER_BACKGROUNDS.map((bg) => {
                            const selected =
                              !config.bannerBackgroundImageUrl &&
                              (config.bannerBackgroundId || 'studio-navy') ===
                                bg.id;
                            return (
                              <button
                                key={bg.id}
                                type="button"
                                title={bg.label}
                                aria-label={`Fondo ${bg.label}`}
                                aria-pressed={selected}
                                onClick={() =>
                                  setConfig((prev) => ({
                                    ...prev,
                                    bannerBackgroundId: bg.id,
                                    bannerBackgroundImageUrl: null,
                                    backgroundColor: bg.baseColor,
                                  }))
                                }
                                style={{ background: bg.swatchBackground }}
                                className={`h-7 w-7 rounded-lg border-2 transition-transform cursor-pointer ${
                                  selected
                                    ? 'border-cyan-300 scale-110 shadow-[0_0_10px_rgba(56,189,248,0.55)]'
                                    : 'border-slate-700 hover:border-slate-400'
                                }`}
                              />
                            );
                          })}

                          {/* Color sólido libre */}
                          <label
                            title="Color sólido personalizado"
                            className={`inline-flex h-7 items-center gap-1 rounded-lg border px-1.5 text-[10px] font-medium cursor-pointer ${
                              !config.bannerBackgroundImageUrl &&
                              config.bannerBackgroundId === 'custom'
                                ? 'border-cyan-400 bg-cyan-950/40 text-cyan-200'
                                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                            }`}
                          >
                            <input
                              type="color"
                              aria-label="Elegir color de fondo personalizado"
                              value={config.backgroundColor}
                              onChange={(e) =>
                                setConfig((prev) => ({
                                  ...prev,
                                  backgroundColor: e.target.value,
                                  bannerBackgroundId: 'custom',
                                  bannerBackgroundImageUrl: null,
                                }))
                              }
                              className="h-4 w-4 rounded border-0 bg-transparent cursor-pointer"
                            />
                            <span>Color</span>
                          </label>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <input
                            ref={bannerBgInputRef}
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleFileUpload(e, 'bannerBackgroundImageUrl')
                            }
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => bannerBgInputRef.current?.click()}
                            className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-2.5 text-[11px] font-semibold text-slate-200 cursor-pointer whitespace-nowrap"
                          >
                            <ImagePlus className="h-3 w-3 text-cyan-400" />
                            <span>
                              {config.bannerBackgroundImageUrl
                                ? 'Cambiar imagen'
                                : 'Subir fondo'}
                            </span>
                          </button>
                          {config.bannerBackgroundImageUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfig((prev) => ({
                                  ...prev,
                                  bannerBackgroundImageUrl: null,
                                  bannerBackgroundId: 'studio-navy',
                                  backgroundColor: '#050B1A',
                                }))
                              }
                              className="inline-flex h-7 items-center rounded-lg border border-rose-500/40 bg-rose-950/30 px-2 text-[11px] font-semibold text-rose-300 hover:bg-rose-950/60 cursor-pointer"
                            >
                              Quitar
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono tabular-nums text-cyan-300">
                      <span>
                        ← Formato {config.widthCm} × {config.heightCm} cm · Arrastra los bordes para redimensionar →
                      </span>
                    </div>

                    {/* Envoltorio con tiradores interactivos de redimensionado directo */}
                    <div
                      className="relative flex items-center justify-center mx-auto transition-[width] duration-150"
                      style={{
                        width: `${canvasMaxWidthPx}px`,
                        maxWidth: '100%',
                      }}
                    >
                      {/* Lectura flotante en vivo al arrastrar */}
                      {activeResizeMode && (
                        <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-50 rounded-lg bg-slate-950/95 border border-cyan-400 px-3 py-1 text-xs font-mono font-bold tabular-nums text-cyan-200 shadow-xl">
                          {config.widthCm} × {config.heightCm} cm
                        </div>
                      )}

                      {/* Lienzo publicitario vertical con composición 3 zonas fiel a la referencia */}
                      <motion.div
                        key={config.industryId}
                        initial={prefersReducedMotion ? false : { opacity: 0.9, scale: 0.99 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.2 }}
                        style={{
                          backgroundColor:
                            activeBannerBgPreset?.baseColor ||
                            config.backgroundColor,
                          backgroundImage: config.bannerBackgroundImageUrl
                            ? undefined
                            : activeBannerBgPreset?.cssBackground,
                        }}
                        className="relative w-full rounded-2xl overflow-hidden border border-slate-700/90 shadow-[0_30px_80px_rgba(0,0,0,0.72)] select-none"
                      >
                        {/* Imagen de fondo personalizada del banner si fue cargada */}
                        {config.bannerBackgroundImageUrl && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 z-0"
                          >
                            <img
                              src={config.bannerBackgroundImageUrl}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-slate-950/35" />
                          </div>
                        )}

                        {/* Retícula técnica sutil cuando el preset elegido incluye rejilla */}
                        {!config.bannerBackgroundImageUrl &&
                          activeBannerBgPreset?.hasGrid && (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 z-0 opacity-20"
                              style={{
                                backgroundImage: `linear-gradient(to right, ${activeBannerBgPreset.glowColor}44 1px, transparent 1px), linear-gradient(to bottom, ${activeBannerBgPreset.glowColor}44 1px, transparent 1px)`,
                                backgroundSize: '36px 36px',
                              }}
                            />
                          )}
                      {/* Guías proporcionales de sangrado/corte (rosa) y margen de seguridad (cian) */}
                      {config.showPrintGuidesInPreview && (() => {
                        const totalW = config.widthCm * 10 + config.bleedMm * 2;
                        const totalH = config.heightCm * 10 + config.bleedMm * 2;
                        const bleedInsetX = Math.max(1.5, Math.min(8, (config.bleedMm / totalW) * 100));
                        const bleedInsetY = Math.max(1.2, Math.min(6, (config.bleedMm / totalH) * 100));
                        const safeInsetX = Math.max(
                          bleedInsetX + 2.5,
                          Math.min(16, ((config.bleedMm + config.safetyMarginMm) / totalW) * 100)
                        );
                        const safeInsetY = Math.max(
                          bleedInsetY + 2,
                          Math.min(12, ((config.bleedMm + config.safetyMarginMm) / totalH) * 100)
                        );
                        return (
                          <div
                            aria-label="Guías de sangrado y margen de seguridad para impresión"
                            className="pointer-events-none absolute inset-0 z-40"
                          >
                            {/* Línea de corte / sangrado (rose dashed) */}
                            <div
                              style={{
                                top: `${bleedInsetY}%`,
                                bottom: `${bleedInsetY}%`,
                                left: `${bleedInsetX}%`,
                                right: `${bleedInsetX}%`,
                              }}
                              className="absolute border border-dashed border-rose-400/95 shadow-[0_0_0_9999px_rgba(244,63,94,0.09)]"
                            >
                              {/* Marcas de corte en las 4 esquinas */}
                              <span className="absolute -top-2 -left-[1px] h-2 w-[1.5px] bg-rose-400" />
                              <span className="absolute -left-2 -top-[1px] w-2 h-[1.5px] bg-rose-400" />
                              <span className="absolute -top-2 -right-[1px] h-2 w-[1.5px] bg-rose-400" />
                              <span className="absolute -right-2 -top-[1px] w-2 h-[1.5px] bg-rose-400" />
                              <span className="absolute -bottom-2 -left-[1px] h-2 w-[1.5px] bg-rose-400" />
                              <span className="absolute -left-2 -bottom-[1px] w-2 h-[1.5px] bg-rose-400" />
                              <span className="absolute -bottom-2 -right-[1px] h-2 w-[1.5px] bg-rose-400" />
                              <span className="absolute -right-2 -bottom-[1px] w-2 h-[1.5px] bg-rose-400" />
                              <span className="absolute top-1 left-1.5 rounded bg-slate-950/90 border border-rose-400/60 px-1.5 py-0.5 text-[8.5px] font-mono font-semibold text-rose-300 tracking-wide">
                                CORTE · SANGRADO {config.bleedMm}mm
                              </span>
                            </div>

                            {/* Línea de margen de seguridad (cyan dashed) */}
                            <div
                              style={{
                                top: `${safeInsetY}%`,
                                bottom: `${safeInsetY}%`,
                                left: `${safeInsetX}%`,
                                right: `${safeInsetX}%`,
                              }}
                              className="absolute border border-dashed border-cyan-300/95"
                            >
                              <span className="absolute bottom-1 right-1.5 rounded bg-slate-950/90 border border-cyan-400/60 px-1.5 py-0.5 text-[8.5px] font-mono font-semibold text-cyan-200 tracking-wide">
                                ZONA SEGURA {config.safetyMarginMm}mm
                              </span>
                            </div>
                          </div>
                        );
                      })()}

                      {/* Iluminación de estudio de fondo y piso reflejante */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background: `radial-gradient(circle at 64% 42%, ${config.primaryColor}30 0%, transparent 52%), linear-gradient(180deg, transparent 82%, rgba(2,6,23,0.92) 100%)`,
                        }}
                      />

                      {/* TABLERO VERTICAL SUPERIOR DERECHO DE SERVICIOS (COMO "MECÁNICA GENERAL" EN LA REFERENCIA) */}
                      <div className="hidden sm:block absolute top-3 right-2 z-20 w-[104px] rounded-lg bg-slate-950/92 border border-slate-700/90 px-2 py-2 shadow-xl backdrop-blur-md">
                        <div className="text-[8.5px] font-display font-extrabold tracking-wider text-white uppercase leading-tight border-b border-slate-800 pb-1 mb-1.5 text-center">
                          {config.headline}
                        </div>
                        <div className="space-y-1">
                          {config.services.slice(0, 5).map((srv) => (
                            <div
                              key={srv.id}
                              className="flex items-start gap-1 text-[8.5px] font-semibold text-slate-100 leading-tight"
                            >
                              <span
                                className="mt-0.5 h-2.5 w-2.5 rounded-[2px] flex items-center justify-center shrink-0"
                                style={{ backgroundColor: config.accentColor }}
                              >
                                <Check className="h-2 w-2 text-white stroke-[3.5]" />
                              </span>
                              <span className="line-clamp-2">{srv.label}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* COMPOSICIÓN PRINCIPAL: PERSONAJE DE CUERPO COMPLETO SEÑALANDO AL QR + TÓTEM NEÓN AZUL ELÉCTRICO */}
                      <div
                        style={{ minHeight: `${canvasMinHeightPx}px` }}
                        className="relative z-10 px-2 sm:px-3 pt-3 pb-4 flex items-end transition-[min-height] duration-150"
                      >
                        {/* PERSONAJE FOTOGRÁFICO DE CUERPO COMPLETO (SIN RECORTAR LA MANO QUE SEÑALA EL QR) */}
                        <div className="pointer-events-none absolute left-[-6%] sm:left-[-5%] bottom-2 w-[56%] sm:w-[54%] h-[92%] z-20 flex items-end justify-start">
                          <img
                            src={activeCharacterSrc}
                            alt={config.characterTitle}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain object-bottom mix-blend-lighten drop-shadow-[0_14px_26px_rgba(0,0,0,0.75)]"
                          />
                        </div>

                        {/* TÓTEM PUBLICITARIO ILUMINADO EN AZUL ELÉCTRICO (IDÉNTICO AL CONCEPTO DE REFERENCIA) */}
                        <div className="relative z-10 ml-[38%] sm:ml-[35%] sm:mr-[106px] w-[62%] sm:w-full flex flex-col items-stretch">
                          {/* 1. CORONA SUPERIOR ESCULPIDA CON NEÓN AZUL ELÉCTRICO */}
                          <div
                            style={neonGlowStyle}
                            className="relative rounded-t-[26px] rounded-b-2xl border-2 bg-gradient-to-b from-[#0A1836] via-[#071127] to-[#060E20] px-2.5 pt-2 pb-2.5 text-center space-y-1 z-20"
                          >
                            {config.logoDataUrl ? (
                              <img
                                src={config.logoDataUrl}
                                alt={`Logo ${config.businessName}`}
                                referrerPolicy="no-referrer"
                                className="h-9 max-w-[140px] mx-auto object-contain drop-shadow"
                              />
                            ) : (
                              renderCrownEmblem(
                                config.industryId,
                                config.accentColor,
                                config.primaryColor
                              )
                            )}

                            <div className="leading-none space-y-0.5">
                              {titleParts.topLine && (
                                <div className="font-display italic font-black tracking-tight text-xs sm:text-[15px] text-slate-100 uppercase drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
                                  {titleParts.topLine}
                                </div>
                              )}
                              <div
                                className="font-display italic font-black tracking-tight text-lg sm:text-[22px] uppercase drop-shadow-[0_3px_10px_rgba(0,0,0,0.9)]"
                                style={{ color: config.accentColor }}
                              >
                                {titleParts.highlightLine}
                              </div>
                            </div>

                            <p className="text-[9.5px] sm:text-[11px] italic font-medium text-slate-100 leading-tight">
                              {config.slogan}
                            </p>
                          </div>

                          {/* 2. CUERPO CENTRAL DEL TÓTEM: QR GIGANTE + 4 MÓDULOS VERTICALES + BLOQUE NFC */}
                          <div
                            className="relative -mt-1 pt-2.5 px-1.5 pb-2 bg-[#060E20]/95 border-x-2 space-y-2"
                            style={{ borderColor: config.primaryColor }}
                          >
                            <div className="grid grid-cols-12 gap-1.5 items-stretch">
                              {/* COLUMNA IZQUIERDA DEL TÓTEM (8 COLS): QR PROTAGONISTA + NFC */}
                              <div className="col-span-8 flex flex-col gap-2">
                                {/* BLOQUE QR BLANCO PROTAGONISTA CON BORDE NEÓN */}
                                <div
                                  style={neonGlowStyle}
                                  className="relative rounded-2xl bg-white p-1.5 sm:p-2 border-2 flex flex-col items-center justify-center"
                                >
                                  {qrValidation.isValidRealUrl && realQrDataUrl ? (
                                    <div className="relative w-full aspect-square">
                                      <img
                                        src={realQrDataUrl}
                                        alt={`Código QR funcional para ${config.businessName}`}
                                        className="w-full h-full object-contain rounded-lg"
                                      />
                                      {/* Medallón central limpio (seguro con corrección nivel H) */}
                                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                        <div className="w-[24%] h-[24%] rounded-full bg-white border-2 border-slate-900 shadow-md flex items-center justify-center p-1 overflow-hidden">
                                          {config.logoDataUrl ? (
                                            <img
                                              src={config.logoDataUrl}
                                              alt=""
                                              className="w-full h-full object-contain"
                                            />
                                          ) : (
                                            <span className="text-[6px] sm:text-[7px] font-black text-slate-950 text-center leading-none uppercase">
                                              {config.uniformBadgeText.slice(0, 8)}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="w-full aspect-square rounded-xl border-2 border-dashed border-rose-500/80 bg-slate-50 flex flex-col items-center justify-center p-2 text-center gap-1">
                                      <QrCode className="h-8 w-8 text-slate-400" />
                                      <div className="text-[9px] font-black text-rose-700 leading-tight">
                                        QR DE DEMOSTRACIÓN
                                      </div>
                                      <div className="text-[7.5px] text-slate-600 leading-tight">
                                        Ingresa tu URL real para activar el QR escaneable
                                      </div>
                                    </div>
                                  )}
                                </div>

                                {/* TARJETA HORIZONTAL NFC ILUMINADA */}
                                {config.includeNfcBadge && (
                                  <div
                                    style={neonGlowStyle}
                                    className="rounded-xl border-2 bg-gradient-to-r from-[#091838] via-[#0B1E47] to-[#081530] px-2 py-1.5 flex items-center justify-between gap-1.5"
                                  >
                                    <Radio className="h-6 w-6 text-cyan-300 shrink-0 drop-shadow-[0_0_8px_rgba(56,189,248,0.85)]" />
                                    <div className="text-center leading-tight flex-1 min-w-0">
                                      <div className="font-display text-xs font-black text-white tracking-wide">
                                        NFC
                                      </div>
                                      <div className="text-[8px] sm:text-[9px] font-semibold text-cyan-100 truncate">
                                        Acerca tu celular
                                      </div>
                                    </div>
                                    <Smartphone className="h-5 w-5 text-sky-200 shrink-0 -rotate-12" />
                                  </div>
                                )}
                              </div>

                              {/* COLUMNA DERECHA DEL TÓTEM (4 COLS): 4 MÓDULOS VERTICALES NEÓN */}
                              <div className="col-span-4 flex flex-col justify-between gap-1.5">
                                {config.actionTiles.slice(0, 4).map((tile) => (
                                  <div
                                    key={tile.id}
                                    style={neonGlowStyle}
                                    className="flex-1 rounded-xl border-2 bg-gradient-to-b from-[#0A1A3C] to-[#061126] px-1 py-1.5 flex flex-col items-center justify-center text-center gap-1"
                                  >
                                    <span className="text-white drop-shadow-[0_0_6px_rgba(56,189,248,0.75)]">
                                      {renderTileIcon(tile.icon, 'h-4 w-4 sm:h-[18px] sm:w-[18px]')}
                                    </span>
                                    <span className="text-[7px] sm:text-[8px] font-bold text-white leading-tight line-clamp-2">
                                      {tile.label}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* 3. PANEL INFERIOR "ESCANEA AQUÍ" + GRÁFICO + FIRMA */}
                            <div
                              style={neonGlowStyle}
                              className="rounded-2xl border-2 bg-gradient-to-b from-[#07122A] via-[#050C1D] to-[#030712] px-2.5 py-2.5 text-center space-y-1"
                            >
                              <div className="font-display italic font-black text-lg sm:text-[22px] text-white leading-none drop-shadow-[0_2px_8px_rgba(56,189,248,0.45)]">
                                {config.ctaLabel || 'Escanea Aquí'}
                              </div>
                              <div className="text-[10px] sm:text-[11px] font-semibold text-slate-100">
                                {config.ctaSublabel || 'y conéctate con nosotros'}
                              </div>

                              <div className="pt-0.5">
                                {renderFooterGraphic(
                                  config.industryId,
                                  config.accentColor,
                                  config.primaryColor
                                )}
                              </div>

                              <div className="font-serif italic font-bold text-sm sm:text-base text-white leading-tight">
                                {config.footerTagline || 'Calidad y confianza'}
                              </div>

                              {config.whatsappNumber.trim() && (
                                <div className="pt-0.5 inline-flex items-center justify-center gap-1 text-[9px] font-mono text-cyan-300">
                                  <MessageCircle className="h-3 w-3 shrink-0" />
                                  <span>{config.whatsappNumber}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* 4. BASE METÁLICA CROMADA CON TIRA LED AZUL ELÉCTRICO */}
                          <div className="relative -mx-2">
                            <div
                              className="h-5 rounded-b-2xl rounded-t-md bg-gradient-to-r from-slate-700 via-slate-200 to-slate-700 border-2 flex items-center px-2 shadow-[0_12px_28px_rgba(14,165,233,0.45)]"
                              style={{ borderColor: config.primaryColor }}
                            >
                              <div
                                className="w-full h-1 rounded-full"
                                style={{
                                  backgroundColor: config.primaryColor,
                                  boxShadow: `0 0 12px ${config.primaryColor}`,
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Cinta compacta de servicios en móvil (cuando el tablero lateral se oculta) */}
                      <div className="sm:hidden relative z-20 px-3 pb-3 flex flex-wrap gap-1.5 justify-center">
                        {config.services.slice(0, 5).map((srv) => (
                          <span
                            key={srv.id}
                            className="inline-flex items-center gap-1 rounded-md bg-slate-950/90 border border-slate-700 px-2 py-0.5 text-[9.5px] font-semibold text-slate-100"
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-[2px] flex items-center justify-center shrink-0"
                              style={{ backgroundColor: config.accentColor }}
                            >
                              <Check className="h-2 w-2 text-white stroke-[3.5]" />
                            </span>
                            {srv.label}
                          </span>
                        ))}
                      </div>
                      </motion.div>

                      {/* Tirador lateral derecho: arrastrar para cambiar ancho (cm) */}
                      <div
                        role="slider"
                        tabIndex={0}
                        aria-label="Arrastrar para cambiar ancho del stand en centímetros"
                        aria-valuemin={40}
                        aria-valuemax={200}
                        aria-valuenow={config.widthCm}
                        title="Arrastra para ajustar ancho (cm)"
                        onPointerDown={(e) => handleStartCanvasResize('width', e)}
                        onPointerMove={handleMoveCanvasResize}
                        onPointerUp={handleEndCanvasResize}
                        onPointerCancel={handleEndCanvasResize}
                        onKeyDown={(e) => handleResizeKeyDown('width', e)}
                        className={`hidden sm:flex absolute top-1/2 -right-3 -translate-y-1/2 z-40 h-16 w-2.5 items-center justify-center rounded-full border cursor-ew-resize touch-none transition-colors ${
                          activeResizeMode === 'width'
                            ? 'bg-cyan-400 border-white shadow-[0_0_12px_rgba(56,189,248,0.85)]'
                            : 'bg-slate-800/95 border-cyan-400/70 hover:bg-cyan-400'
                        }`}
                      />

                      {/* Tirador inferior: arrastrar para cambiar altura (cm) */}
                      <div
                        role="slider"
                        tabIndex={0}
                        aria-label="Arrastrar para cambiar altura del stand en centímetros"
                        aria-valuemin={100}
                        aria-valuemax={300}
                        aria-valuenow={config.heightCm}
                        title="Arrastra para ajustar altura (cm)"
                        onPointerDown={(e) => handleStartCanvasResize('height', e)}
                        onPointerMove={handleMoveCanvasResize}
                        onPointerUp={handleEndCanvasResize}
                        onPointerCancel={handleEndCanvasResize}
                        onKeyDown={(e) => handleResizeKeyDown('height', e)}
                        className={`hidden sm:flex absolute -bottom-3 left-1/2 -translate-x-1/2 z-40 h-2.5 w-16 items-center justify-center rounded-full border cursor-ns-resize touch-none transition-colors ${
                          activeResizeMode === 'height'
                            ? 'bg-cyan-400 border-white shadow-[0_0_12px_rgba(56,189,248,0.85)]'
                            : 'bg-slate-800/95 border-cyan-400/70 hover:bg-cyan-400'
                        }`}
                      />

                      {/* Tirador esquina inferior derecha: arrastrar para cambiar ancho y altura */}
                      <div
                        role="slider"
                        tabIndex={0}
                        aria-label="Arrastrar esquina para cambiar ancho y altura del stand"
                        aria-valuemin={40}
                        aria-valuemax={200}
                        aria-valuenow={config.widthCm}
                        title="Arrastra para redimensionar ancho y altura"
                        onPointerDown={(e) => handleStartCanvasResize('corner', e)}
                        onPointerMove={handleMoveCanvasResize}
                        onPointerUp={handleEndCanvasResize}
                        onPointerCancel={handleEndCanvasResize}
                        onKeyDown={(e) => handleResizeKeyDown('corner', e)}
                        className={`hidden sm:flex absolute -right-2.5 -bottom-2.5 z-40 h-5 w-5 items-center justify-center rounded-md border cursor-nwse-resize touch-none transition-colors ${
                          activeResizeMode === 'corner'
                            ? 'bg-cyan-400 border-white text-slate-950 shadow-[0_0_12px_rgba(56,189,248,0.85)]'
                            : 'bg-slate-900 border-cyan-400 text-cyan-300 hover:bg-cyan-400 hover:text-slate-950'
                        }`}
                      >
                        <Maximize2 className="h-2.5 w-2.5 rotate-90" />
                      </div>
                    </div>

                    {config.showPrintGuidesInPreview && (
                      <div className="w-full max-w-[560px] rounded-xl bg-slate-950/90 border border-slate-800 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-[11px]">
                        <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
                          <span className="inline-flex items-center gap-1.5 text-rose-300">
                            <span className="h-2.5 w-4 border border-dashed border-rose-400 inline-block" />
                            <span>Sangrado/Corte: {config.bleedMm} mm</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-cyan-200">
                            <span className="h-2.5 w-4 border border-dashed border-cyan-300 inline-block" />
                            <span>Seguridad: {config.safetyMarginMm} mm</span>
                          </span>
                        </div>
                        <label className="inline-flex items-center gap-2 text-slate-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(config.includeGuidesInPdf)}
                            onChange={(e) =>
                              setConfig((prev) => ({
                                ...prev,
                                includeGuidesInPdf: e.target.checked,
                              }))
                            }
                            className="h-3.5 w-3.5 accent-[#0284C7]"
                          />
                          <span>Incluir guías en PDF (prueba imprimible)</span>
                        </label>
                      </div>
                    )}

                    <div className="text-[11px] font-mono tabular-nums text-slate-400 text-center">
                      Arte publicitario adaptable a lona Roll Up {config.widthCm} × {config.heightCm} cm · QR {qrValidation.isValidRealUrl ? `REAL (~${qrValidation.estimatedQrPhysicalCm}×${qrValidation.estimatedQrPhysicalCm} cm)` : 'DEMO PENDIENTE DE URL'}
                    </div>
                  </div>
                )}

                {/* VISTA 2: MINI APP CONECTADA (NEXO EXPERIENCE) */}
                {stageView === 'miniapp' && (
                  <div className="w-full space-y-4 flex flex-col items-center">
                    <div className="text-center max-w-md space-y-1">
                      <h4 className="font-display text-base font-bold text-white">
                        Experiencia digital que abre el cliente al escanear el stand
                      </h4>
                      <p className="text-xs text-slate-300">
                        Los cambios del personalizador se reflejan al instante en la Mini App conectada de <strong>{config.businessName}</strong>.
                      </p>
                    </div>
                    <SmartStandMiniAppPreview
                      config={config}
                      demoData={activePreset.miniAppDemo}
                      validatedUrl={qrValidation.normalizedUrl}
                    />
                  </div>
                )}

                {/* VISTA 3: PRUEBA DE LECTURA DE QR ANTES DE IMPRIMIR */}
                {stageView === 'qr-test' && (
                  <div className="w-full max-w-md rounded-2xl bg-slate-950 border border-slate-800 p-6 text-center space-y-4">
                    <div className="space-y-1">
                      <div className="text-xs font-mono text-cyan-400">
                        VERIFICACIÓN DE LECTURA PREVIA A IMPRESIÓN
                      </div>
                      <h4 className="font-display text-lg font-bold text-white">
                        {qrValidation.isValidRealUrl
                          ? 'Apunta tu celular para probar este QR real'
                          : 'QR real pendiente de URL'}
                      </h4>
                    </div>

                    {qrValidation.isValidRealUrl && realQrDataUrl ? (
                      <>
                        <div className="mx-auto w-60 h-60 rounded-2xl bg-white p-3.5 shadow-xl">
                          <img
                            src={realQrDataUrl}
                            alt="Prueba de escaneo de código QR real"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="text-xs text-slate-300 break-all font-mono bg-slate-900 border border-slate-800 rounded-xl p-2.5">
                          {qrValidation.normalizedUrl}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <a
                            href={qrValidation.normalizedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-2.5 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                          >
                            <span>Abrir enlace destino</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              void downloadRealQrPng(
                                qrValidation.normalizedUrl,
                                config.businessName
                              )
                            }
                            className="py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5 text-cyan-400" />
                            <span>Descargar QR HD</span>
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="space-y-4">
                        <div className="mx-auto w-56 h-56 rounded-2xl border-2 border-dashed border-amber-400/70 bg-slate-900 flex flex-col items-center justify-center p-5 gap-2">
                          <AlertTriangle className="h-10 w-10 text-amber-400" />
                          <div className="text-xs font-bold text-amber-200">
                            Sin URL real configurada
                          </div>
                          <p className="text-[11px] text-slate-400 leading-relaxed">
                            Para evitar imprimir códigos falsos o inactivos, ingresa la URL real de tu Mini App en la pestaña Servicios &amp; QR.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setConfig((prev) => ({
                              ...prev,
                              miniAppUrl: DEFAULT_TEST_NEXO_URL,
                            }));
                          }}
                          className="px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold cursor-pointer"
                        >
                          Generar QR real con URL de demostración NEXO
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* VISTA 4: REFERENCIA VISUAL CONCEPTUAL ADJUNTA */}
                {stageView === 'referencia' && (
                  <div className="w-full max-w-md space-y-3 text-center">
                    <div className="rounded-2xl overflow-hidden border border-cyan-500/35 bg-slate-950 shadow-2xl">
                      <img
                        src={SMART_STAND_CONCEPT_REFERENCE_IMAGE}
                        alt="Referencia conceptual NEXO Smart Stand 360 Taller Mecánico El Ángel"
                        referrerPolicy="no-referrer"
                        className="w-full max-h-[540px] object-contain bg-slate-950"
                      />
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Imagen de referencia original usada como base para el diseño del tótem neón azul eléctrico, los 4 módulos verticales, el bloque NFC, el tablero de servicios y los personajes fotográficos por giro.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }
);

NexoSmartStandSection.displayName = 'NexoSmartStandSection';
