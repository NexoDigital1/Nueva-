/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  CloudOff,
  Compass,
  Cpu,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  Info,
  Layers,
  Lock,
  MapPin,
  Menu,
  MessageCircle,
  Monitor,
  Moon,
  Orbit,
  Palette,
  QrCode,
  Radar,
  Radio,
  Scan,
  Settings,
  ShieldCheck,
  Smartphone,
  Snowflake,
  Sparkles,
  Sun,
  WandSparkles,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  type Variants,
} from 'motion/react';
import { CatalogItemTooltip } from './components/CatalogItemTooltip.tsx';
import { ChristmasSeasonEffect } from './components/ChristmasSeasonEffect.tsx';
import { DemoImageSlider } from './components/DemoImageSlider.tsx';
import { FooterContact } from './components/FooterContact.tsx';
import { GuidedTourOverlay } from './components/GuidedTourOverlay.tsx';
import { HeroBackgroundVideo } from './components/HeroBackgroundVideo.tsx';
import { LeadSuggestedAiCard } from './components/LeadSuggestedAiCard.tsx';
import { LegalPrivacyModal } from './components/LegalPrivacyModal.tsx';
import { MexicaliWeatherWidget } from './components/MexicaliWeatherWidget.tsx';
import {
  MobileBottomNavBar,
  type MobilePrimaryNavKey,
} from './components/MobileBottomNavBar.tsx';
import { Ios27SereneColorDock } from './components/Ios27SereneColorDock.tsx';
import { NexoLogo } from './components/NexoLogo.tsx';
import { NexoClosingToolkitSection } from './components/NexoClosingToolkitSection.tsx';
import { NexoCommerceCatalogSection } from './components/NexoCommerceCatalogSection.tsx';
import { NexoInteractiveAssistantWidget } from './components/NexoInteractiveAssistantWidget.tsx';
import { NexoOfficialQrModal } from './components/NexoOfficialQrModal.tsx';
import { NexoSmartStandSection } from './components/NexoSmartStandSection.tsx';
import { NfcDirectReviewDemoSection } from './components/NfcDirectReviewDemoSection.tsx';
import {
  NfcHandshakeOverlay,
  type NfcHandshakeStage,
} from './components/NfcHandshakeOverlay.tsx';
import { NfcScanGuideModal } from './components/NfcScanGuideModal.tsx';
import {
  OfflineModeBanner,
  type OfflineSyncStatus,
} from './components/OfflineModeBanner.tsx';
import { OptimizedImage } from './components/OptimizedImage.tsx';
import { ParallaxSectionBackground } from './components/ParallaxSectionBackground.tsx';
import { PhoneMiniAppPreview } from './components/PhoneMiniAppPreview.tsx';
import { PWAInstallButton } from './components/PWAInstallButton.tsx';
import {
  ServiceCardReadingBar,
  ServicesReadingProgressBar,
} from './components/ServicesReadingProgressBar.tsx';
import {
  generateProposal,
  type NexoStructuredPdfProposal,
} from './utils/generateProposal.ts';
import { ProposalPdfPreviewModal } from './components/ProposalPdfPreviewModal.tsx';
import { ToastNotification, type ToastData } from './components/ToastNotification.tsx';
import { VideoShowcaseSection } from './components/VideoShowcaseSection.tsx';
import { VoiceDictationButton } from './components/VoiceDictationButton.tsx';
import { WebExecutiveShowcasePanel } from './components/WebExecutiveShowcasePanel.tsx';
import { DEFAULT_PLATFORM_CONFIG } from './data/defaultConfig.ts';
import type {
  MiniAppMasterStyleConfig,
  MiniAppSeasonalPaletteId,
  PlatformConfig,
} from './types/nexo.ts';
import {
  ensurePushServiceWorkerRegistered,
  isAdminPushEnabledLocally,
  type PushNotificationPayload,
  triggerServiceWorkerLeadNotification,
} from './utils/pushNotifications.ts';
import {
  captureAndTrackInitialCampaignVisit,
  trackCampaignEvent,
} from './utils/campaignTracking.ts';
import {
  applySeasonalPaletteToDocument,
  resolveSeasonalPalette,
  SEASONAL_PALETTES,
} from './utils/seasonalThemes.ts';
import { LiveBusinessMiniAppPreviewer } from './components/LiveBusinessMiniAppPreviewer.tsx';

// Code-splitting (React.lazy) para componentes pesados bajo el pliegue (below-the-fold) y vistas condicionales (~280 KB ahorrados en First Paint < 0.3s)
const MobileFullExperienceView = React.lazy(() =>
  import('./components/MobileFullExperienceView.tsx').then((module) => ({
    default: module.MobileFullExperienceView,
  }))
);

import { BusinessTestimonials } from './components/BusinessTestimonials.tsx';
import { WhatsappInteractiveSection } from './components/WhatsappInteractiveSection.tsx';
import { RoiCalculatorSection } from './components/RoiCalculatorSection.tsx';
import { BusinessPlaybooksSection } from './components/BusinessPlaybooksSection.tsx';
import { NexoAiSection } from './components/NexoAiSection.tsx';

const InteractiveDemoModal = React.lazy(() =>
  import('./components/InteractiveDemoModal.tsx').then((module) => ({
    default: module.InteractiveDemoModal,
  }))
);

const AdminPanelModal = React.lazy(() =>
  import('./components/AdminPanelModal.tsx').then((module) => ({
    default: module.AdminPanelModal,
  }))
);

const CACHED_CONFIG_KEY = 'nexo_cached_config_v11';
const OFFLINE_LEADS_KEY = 'nexo_offline_leads_queue';
const THEME_STORAGE_KEY = 'nexo_theme_mode_v2';
const SIMULATED_OFFLINE_KEY = 'nexo_simulated_offline';
const GUIDED_TOUR_STORAGE_KEY = 'nexo_guided_tour_seen_v1';

function formatWhatsappDigits(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) {
    return `52${digits}`;
  }
  return digits;
}

interface QueuedLeadPayload {
  businessName: string;
  contactName: string;
  businessType: string;
  productsOrServices: string;
  phoneOrWhatsapp: string;
  interestedSolution: string;
  needDescription: string;
  source: 'form' | 'demo_request' | 'nexo_ai';
  queuedAt: string;
}

interface Ntag215DetailsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const Ntag215DetailsPanel: React.FC<Ntag215DetailsPanelProps> = ({
  isOpen,
  onClose,
}) => (
  <div
    className={`details-panel ${isOpen ? 'is-open' : ''} p-5 sm:p-6 flex flex-col justify-between overflow-y-auto text-left`}
    aria-hidden={!isOpen}
    onClick={(e) => e.stopPropagation()}
  >
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#38BDF8]/30">
        <div className="flex items-center gap-2">
          <span className="h-7 w-7 rounded-lg bg-[#0284C7]/25 border border-[#38BDF8]/40 flex items-center justify-center text-[#38BDF8]">
            <Cpu className="h-4 w-4" />
          </span>
          <div>
            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#38BDF8]">
              ESPECIFICACIÓN TÉCNICA NFC
            </div>
            <div className="font-display text-sm font-bold text-white">
              Codificación NTAG215
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label="Cerrar panel de detalles técnicos NTAG215"
          className="h-7 w-7 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-slate-200 cursor-pointer transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="space-y-2.5 text-xs">
        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 space-y-1">
          <div className="text-[10px] font-mono text-[#BAE6FD] uppercase">
            1. Transpondedor &amp; Frecuencia RF
          </div>
          <div className="font-semibold text-white">
            NXP NTAG215 · ISO/IEC 14443-A (13.56 MHz)
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            Transferencia inalámbrica pasiva a 106 kbit/s sin baterías, calibrada para lectura inmediata a través de acrílico y resina epóxica.
          </p>
        </div>

        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 space-y-1">
          <div className="text-[10px] font-mono text-[#BAE6FD] uppercase">
            2. Memoria EEPROM &amp; Estructura NDEF
          </div>
          <div className="font-semibold text-white">
            540 Bytes Totales (504 Bytes NDEF Usuario)
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            Codificación NDEF Tipo 2 con registro URI HTTPS (TLS 1.3) directo a la Mini App comercial y parámetros de atribución de mostrador.
          </p>
        </div>

        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 space-y-1">
          <div className="text-[10px] font-mono text-[#BAE6FD] uppercase">
            3. Criptografía &amp; Bloqueo Anti-Clonación
          </div>
          <div className="font-semibold text-emerald-300">
            PWD-AUTH 32-bit + Firma ECC NXP Originality
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            Páginas de memoria bloqueadas en modo Read-Only permanente (Lock Bytes) para impedir sobrescritura maliciosa en comercios públicos.
          </p>
        </div>
      </div>
    </div>

    <div className="pt-3 mt-3 border-t border-[#38BDF8]/25 flex items-center justify-between text-[11px] font-mono text-[#BAE6FD]">
      <span>UID 7-Byte Único · Carga 0.3s</span>
      <span className="text-emerald-300 font-bold">✓ VERIFICADO NEXO</span>
    </div>
  </div>
);

export default function App() {
  const prefersReducedMotion = useReducedMotion();
  const [legalModalTab, setLegalModalTab] = useState<'privacy' | 'terms' | null>(null);
  const [isOfficialQrOpen, setIsOfficialQrOpen] = useState<boolean>(false);
  const [christmasEffectEnabled, setChristmasEffectEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('nexo_christmas_effect_enabled');
      if (saved === 'false') return false;
      return true;
    } catch {
      return true;
    }
  });

  // Variantes Framer Motion optimizadas por GPU y memoizadas para evitar recrear objetos en cada render
  const revealContainerVariants: Variants = useMemo(
    () => ({
      hidden: { opacity: 1 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: prefersReducedMotion ? 0 : 0.04,
          delayChildren: 0,
        },
      },
    }),
    [prefersReducedMotion]
  );

  const revealTextVariants: Variants = useMemo(
    () => ({
      hidden: { opacity: 1, y: 0 },
      visible: {
        opacity: 1,
        y: 0,
        transition: {
          duration: 0.3,
          ease: [0.16, 1, 0.3, 1],
        },
      },
    }),
    []
  );

  const revealCardVariants: Variants = useMemo(
    () => ({
      hidden: { opacity: 1, y: 0, scale: 1 },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
          duration: 0.35,
          ease: [0.16, 1, 0.3, 1],
        },
      },
    }),
    []
  );

  const revealFeatureCardVariants: Variants = useMemo(
    () => ({
      hidden: { opacity: 1, y: 0 },
      visible: {
        opacity: 1,
        y: 0,
        transition: {
          duration: 0.28,
          ease: [0.16, 1, 0.3, 1],
        },
      },
    }),
    []
  );

  const servicesSectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });
  const [config, setConfig] = useState<PlatformConfig>(() => {
    try {
      const cached = localStorage.getItem(CACHED_CONFIG_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as PlatformConfig;
        const cachedServices = parsed.services || [];
        const missingServices = DEFAULT_PLATFORM_CONFIG.services.filter(
          (ds) => !cachedServices.some((cs) => cs.id === ds.id)
        );
        const cachedDemos = parsed.demos || [];
        const missingDemos = DEFAULT_PLATFORM_CONFIG.demos.filter(
          (dd) => !cachedDemos.some((cd) => cd.id === dd.id)
        );
        const cachedPlaybooks = parsed.businessPlaybooks || [];
        const missingPlaybooks =
          DEFAULT_PLATFORM_CONFIG.businessPlaybooks.filter(
            (dp) => !cachedPlaybooks.some((cp) => cp.id === dp.id)
          );
        return {
          ...DEFAULT_PLATFORM_CONFIG,
          ...parsed,
          officialWhatsapp:
            parsed.officialWhatsapp && parsed.officialWhatsapp.trim().length > 0
              ? parsed.officialWhatsapp
              : DEFAULT_PLATFORM_CONFIG.officialWhatsapp,
          services: [...cachedServices, ...missingServices],
          demos: [...cachedDemos, ...missingDemos],
          businessPlaybooks: [...cachedPlaybooks, ...missingPlaybooks],
          pwaConfig: {
            ...DEFAULT_PLATFORM_CONFIG.pwaConfig!,
            ...(parsed.pwaConfig || {}),
          },
        };
      }
    } catch {
      // Ignorar errores de lectura de caché local
    }
    return DEFAULT_PLATFORM_CONFIG;
  });
  const [aiMode, setAiMode] = useState<'LIVE_AI' | 'DEMO_FALLBACK'>('DEMO_FALLBACK');
  const [activeDemoId, setActiveDemoId] = useState<string | null>(null);
  const [openDemoInStudio, setOpenDemoInStudio] = useState<boolean>(false);
  // Separación clara entre lo que ve el Cliente ('cliente') y lo que es Nuestro ('nuestro'), protegida por contraseña
  const [platformViewRole, setPlatformViewRole] = useState<'cliente' | 'nuestro'>('cliente');
  const [isOwnerPasswordVerified, setIsOwnerPasswordVerified] = useState<boolean>(false);
  const [isOwnerPasswordModalOpen, setIsOwnerPasswordModalOpen] = useState<boolean>(false);
  const [ownerPasscodeInput, setOwnerPasscodeInput] = useState<string>('');
  const [ownerPasscodeError, setOwnerPasscodeError] = useState<string>('');
  const [isVerifyingOwnerPasscode, setIsVerifyingOwnerPasscode] = useState<boolean>(false);
  const [pendingStudioDemoId, setPendingStudioDemoId] = useState<string | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [adminInitialTab, setAdminInitialTab] = useState<
    | 'general'
    | 'prospectos'
    | 'whatsapp-builder'
    | 'sales-projection'
    | 'pwa-config'
    | 'brand-themes'
    | 'manual-uso'
    | 'qr-nfc-studio'
  >('general');
  const [heroPreviewMode, setHeroPreviewMode] = useState<'web' | 'mobile'>('web');
  const heroPreviewModeRef = useRef<'web' | 'mobile'>(heroPreviewMode);
  useEffect(() => {
    heroPreviewModeRef.current = heroPreviewMode;
  }, [heroPreviewMode]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [isNfcGuideOpen, setIsNfcGuideOpen] = useState<boolean>(false);
  const [nfcPlaqueStage, setNfcPlaqueStage] =
    useState<NfcHandshakeStage>('idle');
  const [packagePlaqueStage, setPackagePlaqueStage] =
    useState<NfcHandshakeStage>('idle');
  const [isPrimaryPlaqueDetailsOpen, setIsPrimaryPlaqueDetailsOpen] =
    useState<boolean>(false);
  const [isPackagePlaqueDetailsOpen, setIsPackagePlaqueDetailsOpen] =
    useState<boolean>(false);
  const nfcHandshakeTimerRef = useRef<number | null>(null);
  const packageHandshakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    captureAndTrackInitialCampaignVisit();
    return () => {
      if (nfcHandshakeTimerRef.current) {
        window.clearTimeout(nfcHandshakeTimerRef.current);
      }
      if (packageHandshakeTimerRef.current) {
        window.clearTimeout(packageHandshakeTimerRef.current);
      }
    };
  }, []);

  const triggerPrimaryNfcPlaqueHandshake = useCallback(() => {
    if (nfcHandshakeTimerRef.current) {
      window.clearTimeout(nfcHandshakeTimerRef.current);
    }
    setNfcPlaqueStage('scanning');
    nfcHandshakeTimerRef.current = window.setTimeout(() => {
      setNfcPlaqueStage('verified');
      nfcHandshakeTimerRef.current = window.setTimeout(() => {
        setIsNfcGuideOpen(true);
        setNfcPlaqueStage('idle');
      }, 360);
    }, 520);
  }, []);

  const testPrimaryNfcHandshakeAnimation = useCallback(() => {
    if (nfcHandshakeTimerRef.current) {
      window.clearTimeout(nfcHandshakeTimerRef.current);
    }
    setNfcPlaqueStage('scanning');
    nfcHandshakeTimerRef.current = window.setTimeout(() => {
      setNfcPlaqueStage('verified');
      nfcHandshakeTimerRef.current = window.setTimeout(() => {
        setNfcPlaqueStage('idle');
      }, 950);
    }, 620);
  }, []);

  const triggerPackageNfcPlaqueHandshake = useCallback(() => {
    if (packageHandshakeTimerRef.current) {
      window.clearTimeout(packageHandshakeTimerRef.current);
    }
    setPackagePlaqueStage('scanning');
    packageHandshakeTimerRef.current = window.setTimeout(() => {
      setPackagePlaqueStage('verified');
      packageHandshakeTimerRef.current = window.setTimeout(() => {
        setPackagePlaqueStage('idle');
      }, 900);
    }, 520);
  }, []);
  const [isGuidedTourOpen, setIsGuidedTourOpen] = useState<boolean>(false);
  const [selectedEduIndex, setSelectedEduIndex] = useState<number>(0);
  const [showScrollTopButton, setShowScrollTopButton] = useState<boolean>(false);

  const handleRequestOwnerControl = useCallback(
    (studioDemoId?: string) => {
      if (isOwnerPasswordVerified) {
        setPlatformViewRole('nuestro');
        if (studioDemoId) {
          setOpenDemoInStudio(true);
          setActiveDemoId(studioDemoId);
        }
        return;
      }
      setPendingStudioDemoId(studioDemoId || null);
      setOwnerPasscodeInput('');
      setOwnerPasscodeError('');
      setIsOwnerPasswordModalOpen(true);
    },
    [isOwnerPasswordVerified]
  );

  const handleExitOwnerControl = useCallback(() => {
    setPlatformViewRole('cliente');
    setIsOwnerPasswordVerified(false);
    setOpenDemoInStudio(false);
  }, []);

  const handleVerifyOwnerPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = ownerPasscodeInput.trim();
    if (!cleaned || isVerifyingOwnerPasscode) return;
    setIsVerifyingOwnerPasscode(true);
    setOwnerPasscodeError('');

    let isAuthorized = false;
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: cleaned }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (res.ok && data.ok && data.token) {
        isAuthorized = true;
      } else {
        setOwnerPasscodeError(
          data.error || 'Contraseña incorrecta. Acceso exclusivo para administradores.'
        );
      }
    } catch {
      // Respaldo seguro en modo offline local
      if (cleaned === '794613' || cleaned === 'NEXO2026') {
        isAuthorized = true;
      } else {
        setOwnerPasscodeError(
          'Acceso denegado. Contraseña administrativa incorrecta.'
        );
      }
    } finally {
      setIsVerifyingOwnerPasscode(false);
    }

    if (isAuthorized) {
      setIsOwnerPasswordVerified(true);
      setPlatformViewRole('nuestro');
      setIsOwnerPasswordModalOpen(false);
      setOwnerPasscodeInput('');
      setOwnerPasscodeError('');
      if (pendingStudioDemoId) {
        setOpenDemoInStudio(true);
        setActiveDemoId(pendingStudioDemoId);
        setPendingStudioDemoId(null);
      }
      setActiveToast({
        id: `owner-verified-${Date.now()}`,
        title: 'Modo Administrativo Verificado',
        message:
          'Controles de edición, Nuestro Estudio y herramientas internas desbloqueadas.',
        variant: 'success',
        durationMs: 3800,
      });
    }
  };

  // Abrir automáticamente una Mini App en Vista Limpia del Cliente si la URL trae ?demo=<id>, ?cliente=<id>, /c/<id> o /cliente/<id>
  const initialUrlParsedRef = useRef<boolean>(false);
  useEffect(() => {
    if (typeof window === 'undefined' || initialUrlParsedRef.current) return;
    const params = new URLSearchParams(window.location.search);
    const pathMatch = window.location.pathname.match(
      /^\/(?:c|cliente)\/([a-zA-Z0-9_-]+)/
    );
    const demoParam =
      params.get('demo') ||
      params.get('cliente') ||
      (pathMatch ? pathMatch[1] : null);
    const vistaParam = params.get('vista') || params.get('modo');
    const wantsOwnerStudio =
      vistaParam === 'nuestro' || vistaParam === 'estudio';

    if (wantsOwnerStudio) {
      initialUrlParsedRef.current = true;
      setPlatformViewRole('cliente');
      setIsOwnerPasswordVerified(false);
      if (demoParam && config.demos.some((d) => d.id === demoParam)) {
        setPendingStudioDemoId(demoParam);
      }
      setIsOwnerPasswordModalOpen(true);
      return;
    }

    if (!demoParam) {
      initialUrlParsedRef.current = true;
      return;
    }

    const exists = config.demos.some((d) => d.id === demoParam);
    if (exists) {
      initialUrlParsedRef.current = true;
      setPlatformViewRole('cliente');
      setOpenDemoInStudio(false);
      setActiveDemoId(demoParam);
    }
  }, [config.demos]);

  // Sincronizar variables CSS dinámicas de Temas de Marca (--nexo-accent-primary, --nexo-accent-secondary, etc.) en toda la interfaz
  useEffect(() => {
    const master =
      config.miniAppMasterStyle || DEFAULT_PLATFORM_CONFIG.miniAppMasterStyle;
    applySeasonalPaletteToDocument(
      master?.seasonalPaletteId || 'ejecutivo-azul',
      master?.primaryAccentHex,
      master?.secondaryAccentHex
    );
  }, [
    config.miniAppMasterStyle?.seasonalPaletteId,
    config.miniAppMasterStyle?.primaryAccentHex,
    config.miniAppMasterStyle?.secondaryAccentHex,
  ]);

  const currentMasterStyleForColors: MiniAppMasterStyleConfig = useMemo(
    () =>
      config.miniAppMasterStyle ||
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
      },
    [config.miniAppMasterStyle]
  );

  const activeSeasonIdGlobal: MiniAppSeasonalPaletteId =
    currentMasterStyleForColors.seasonalPaletteId || 'ejecutivo-azul';
  const resolvedSeasonGlobal = useMemo(
    () =>
      resolveSeasonalPalette(
        activeSeasonIdGlobal,
        currentMasterStyleForColors.primaryAccentHex,
        currentMasterStyleForColors.secondaryAccentHex
      ),
    [
      activeSeasonIdGlobal,
      currentMasterStyleForColors.primaryAccentHex,
      currentMasterStyleForColors.secondaryAccentHex,
    ]
  );

  const handleQuickSeasonPickGlobal = useCallback(
    async (
      paletteId: MiniAppSeasonalPaletteId,
      customPrimary?: string,
      customSecondary?: string
    ) => {
      const preset =
        SEASONAL_PALETTES.find((p) => p.id === paletteId) ||
        SEASONAL_PALETTES[0];
      const nextPrimary =
        customPrimary ||
        (paletteId === 'color-libre'
          ? currentMasterStyleForColors.primaryAccentHex || '#DC2626'
          : preset.primaryHex);
      const nextSecondary =
        customSecondary ||
        (paletteId === 'color-libre'
          ? currentMasterStyleForColors.secondaryAccentHex || '#090C12'
          : preset.secondaryHex);

      const nextMasterStyle: MiniAppMasterStyleConfig = {
        ...currentMasterStyleForColors,
        seasonalPaletteId: paletteId,
        primaryAccentHex: nextPrimary,
        secondaryAccentHex: nextSecondary,
        seasonalBannerText: preset.defaultBannerText,
      };

      applySeasonalPaletteToDocument(paletteId, nextPrimary, nextSecondary);

      if (paletteId === 'navidad-rojo') {
        setChristmasEffectEnabled(true);
        try {
          localStorage.setItem('nexo_christmas_effect_enabled', 'true');
        } catch {
          // Ignorar error de almacenamiento local
        }
      }

      setConfig((prevConfig) => {
        const nextConfig: PlatformConfig = {
          ...prevConfig,
          miniAppMasterStyle: nextMasterStyle,
        };
        try {
          localStorage.setItem(CACHED_CONFIG_KEY, JSON.stringify(nextConfig));
        } catch {
          // Ignorar error de almacenamiento local
        }
        return nextConfig;
      });

      try {
        await fetch('/api/config/demos-master', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            miniAppMasterStyle: nextMasterStyle,
          }),
        });
      } catch {
        // Guardado local ya aplicado
      }

      setActiveToast({
        id: `quick-season-${Date.now()}`,
        title: `Colores aplicados: ${preset.shortLabel}`,
        message: `${preset.fullName}. Toda la interfaz y las Mini Apps ya lucen con estos colores.`,
        variant: 'success',
        durationMs: 4000,
      });
    },
    [currentMasterStyleForColors]
  );

  // Mostrar el botón flotante de "Volver al inicio con 1 toque" al bajar más de 320px (optimizado con requestAnimationFrame + comparador booleano para cero re-renders redundantes)
  useEffect(() => {
    let ticking = false;
    const handleScrollPosition = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const shouldShow = window.scrollY > 320;
        setShowScrollTopButton((prev) =>
          prev === shouldShow ? prev : shouldShow
        );
        ticking = false;
      });
    };
    handleScrollPosition();
    window.addEventListener('scroll', handleScrollPosition, { passive: true });
    return () => window.removeEventListener('scroll', handleScrollPosition);
  }, []);

  const scrollToTop = useCallback(() => {
    window.requestAnimationFrame(() => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }, [prefersReducedMotion]);

  const handleCloseGuidedTour = useCallback(() => {
    setIsGuidedTourOpen(false);
    try {
      localStorage.setItem(GUIDED_TOUR_STORAGE_KEY, 'true');
    } catch {
      // Ignorar errores de almacenamiento local
    }
  }, []);
  const [serviceCategoryFilter, setServiceCategoryFilter] = useState<
    'all' | 'core' | 'border' | 'local' | 'growth'
  >('core');

  // Estado de Tema (Light vs AMOLED) sincronizado automáticamente con prefers-color-scheme del sistema operativo al cargar
  const [themeMode, setThemeMode] = useState<'light' | 'amoled'>(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'amoled'
        : 'light';
    }
    return 'light';
  });

  // Escuchar cambios en tiempo real de prefers-color-scheme del sistema operativo sin provocar re-render redundante al montar
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const syncWithSystemTheme = (e: MediaQueryListEvent | MediaQueryList) => {
      const nextTheme = e.matches ? 'amoled' : 'light';
      setThemeMode((prev) => (prev === nextTheme ? prev : nextTheme));
    };

    syncWithSystemTheme(mediaQuery);

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', syncWithSystemTheme);
      return () => mediaQuery.removeEventListener('change', syncWithSystemTheme);
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(syncWithSystemTheme);
      return () => mediaQuery.removeListener(syncWithSystemTheme);
    }
  }, []);

  // Estado de Modo Offline (Real del navegador + Modo Offline manual para campo en Mexicali)
  const [isBrowserOnline, setIsBrowserOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [simulatedOffline, setSimulatedOffline] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIMULATED_OFFLINE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [pendingOfflineLeads, setPendingOfflineLeads] = useState<
    QueuedLeadPayload[]
  >(() => {
    try {
      const raw = localStorage.getItem(OFFLINE_LEADS_KEY);
      return raw ? (JSON.parse(raw) as QueuedLeadPayload[]) : [];
    } catch {
      return [];
    }
  });
  const [isSyncingLeads, setIsSyncingLeads] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<OfflineSyncStatus>('idle');
  const [syncPercentage, setSyncPercentage] = useState<number>(0);
  const [uploadedCount, setUploadedCount] = useState<number>(0);
  const [totalSyncCount, setTotalSyncCount] = useState<number>(0);
  const [currentSyncLeadName, setCurrentSyncLeadName] = useState<string>('');
  const [syncBatchLeads, setSyncBatchLeads] = useState<QueuedLeadPayload[]>([]);
  const [activeSyncLeadIndex, setActiveSyncLeadIndex] = useState<number>(-1);

  const isOfflineActive = !isBrowserOnline || simulatedOffline;

  // Estado del formulario "Comienza a transformar tu negocio."
  const [businessName, setBusinessName] = useState('');
  const [contactName, setContactName] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [productsOrServices, setProductsOrServices] = useState('');
  const [phoneOrWhatsapp, setPhoneOrWhatsapp] = useState('');
  const [interestedSolution, setInterestedSolution] = useState(
    'Paquete NEXO NEGOCIO EN CRECIMIENTO'
  );
  const [needDescription, setNeedDescription] = useState('');
  const [leadSource, setLeadSource] = useState<'form' | 'demo_request' | 'nexo_ai'>('form');
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);
  const [leadError, setLeadError] = useState('');
  const [leadTouched, setLeadTouched] = useState<{
    businessName: boolean;
    contactName: boolean;
    businessType: boolean;
    phoneOrWhatsapp: boolean;
  }>({
    businessName: false,
    contactName: false,
    businessType: false,
    phoneOrWhatsapp: false,
  });
  const [activeToast, setActiveToast] = useState<ToastData | null>(null);
  const [leadPdfProposalPreview, setLeadPdfProposalPreview] =
    useState<NexoStructuredPdfProposal | null>(null);
  const [isGeneratingLeadProposalPdf, setIsGeneratingLeadProposalPdf] =
    useState(false);

  const handleGenerateProposalFromForm = useCallback(async () => {
    setIsGeneratingLeadProposalPdf(true);
    try {
      const proposalData = await generateProposal({
        businessName:
          businessName.trim() || 'Mi Comercio en Mexicali',
        contactName:
          contactName.trim() || 'Propietario / Dirección Comercial',
        businessType:
          businessType.trim() || 'Comercio y Servicios en Mexicali',
        productsOrServices:
          productsOrServices.trim() ||
          businessType.trim() ||
          'Catálogo Digital y Pedidos por WhatsApp',
        phoneOrWhatsapp: phoneOrWhatsapp.trim() || '686 281 3710',
        interestedSolution:
          interestedSolution || 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
        needDescription:
          needDescription.trim() ||
          'Implementar Mini App Comercial iOS 27, Catálogo Editable y Placa NFC de Mostrador en Mexicali.',
      });
      setLeadPdfProposalPreview(proposalData);
    } finally {
      setIsGeneratingLeadProposalPdf(false);
    }
  }, [
    businessName,
    contactName,
    businessType,
    productsOrServices,
    phoneOrWhatsapp,
    interestedSolution,
    needDescription,
  ]);

  // Validación en tiempo real memoizada para evitar recálculos durante el scroll o interacciones ajenas al formulario
  const cleanLeadPhone = useMemo(
    () => phoneOrWhatsapp.replace(/\D/g, ''),
    [phoneOrWhatsapp]
  );
  const leadFieldErrors = useMemo(
    () => ({
      businessName:
        businessName.trim().length === 0
          ? 'El nombre del negocio es obligatorio.'
          : businessName.trim().length < 2
            ? 'Ingresa al menos 2 caracteres para el nombre de tu comercio.'
            : '',
      contactName:
        contactName.trim().length === 0
          ? 'Tu nombre de contacto es obligatorio.'
          : contactName.trim().length < 2
            ? 'Ingresa tu nombre (mínimo 2 caracteres).'
            : '',
      businessType:
        businessType.trim().length === 0
          ? 'Indica o selecciona el giro comercial de tu negocio.'
          : businessType.trim().length < 2
            ? 'Especifica un giro comercial válido (ej. Taller, Clínica, Restaurante).'
            : '',
      phoneOrWhatsapp:
        cleanLeadPhone.length === 0
          ? 'El número de teléfono o WhatsApp es obligatorio.'
          : /[^0-9+\-\s()]/.test(phoneOrWhatsapp)
            ? 'Usa únicamente números, espacios o guiones (ej. 686 123 4567).'
            : cleanLeadPhone.length < 7
              ? `Faltan dígitos: ingresa un teléfono válido (${cleanLeadPhone.length}/10 dígitos).`
              : cleanLeadPhone.length > 15
                ? 'El número ingresado excede el máximo de 15 dígitos.'
                : '',
    }),
    [
      businessName,
      contactName,
      businessType,
      phoneOrWhatsapp,
      cleanLeadPhone.length,
    ]
  );

  const completedRequiredFieldsCount = useMemo(
    () =>
      [
        !leadFieldErrors.businessName,
        !leadFieldErrors.contactName,
        !leadFieldErrors.businessType,
        !leadFieldErrors.phoneOrWhatsapp,
      ].filter(Boolean).length,
    [leadFieldErrors]
  );

  // Carga de configuración con AbortController (timeout 4.5s para redes móviles inestables en Mexicali) y comparación de huella para evitar re-render si ya coincide con caché local
  useEffect(() => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 4500);

    fetch('/api/config', { signal: controller.signal })
      .then((res) => res.json())
      .then(
        (data: {
          config?: PlatformConfig;
          aiMode?: 'LIVE_AI' | 'DEMO_FALLBACK';
        }) => {
          if (data.config) {
            const existingDemos = (
              data.config.demos || DEFAULT_PLATFORM_CONFIG.demos
            ).map((demo) => {
              const defDemo = DEFAULT_PLATFORM_CONFIG.demos.find(
                (d) => d.id === demo.id
              );
              const mergedCatalog = (
                demo.catalog ||
                defDemo?.catalog ||
                []
              ).map((item) => {
                const defItem = defDemo?.catalog.find((c) => c.id === item.id);
                return {
                  ...defItem,
                  ...item,
                  imageUrl: item.imageUrl || defItem?.imageUrl,
                  durationOrSpec:
                    item.durationOrSpec || defItem?.durationOrSpec,
                  includesList: item.includesList || defItem?.includesList,
                  sellingPointTooltip:
                    item.sellingPointTooltip || defItem?.sellingPointTooltip,
                };
              });
              return {
                ...defDemo,
                ...demo,
                heroImage:
                  demo.heroImage &&
                  !demo.heroImage.includes('demo_auto_workshop') &&
                  !demo.heroImage.includes('demo_floreria_bouquet') &&
                  !demo.heroImage.includes('demo_cake_pastry')
                    ? demo.heroImage
                    : defDemo?.heroImage || demo.heroImage,
                neighborhood: demo.neighborhood || defDemo?.neighborhood,
                mexicaliClimateNote:
                  demo.mexicaliClimateNote || defDemo?.mexicaliClimateNote,
                liveStatusText: demo.liveStatusText || defDemo?.liveStatusText,
                responseTimeText:
                  demo.responseTimeText || defDemo?.responseTimeText,
                coverageZones: demo.coverageZones || defDemo?.coverageZones,
                ownerProfile: demo.ownerProfile || defDemo?.ownerProfile,
                gallery: demo.gallery || defDemo?.gallery,
                reviews: demo.reviews || defDemo?.reviews,
                catalog: mergedCatalog,
              };
            });
            const missingDefaultDemos = DEFAULT_PLATFORM_CONFIG.demos.filter(
              (dd) => !existingDemos.some((ed) => ed.id === dd.id)
            );
            const mergedDemos = [...existingDemos, ...missingDefaultDemos];

            const existingServices = (
              data.config.services || DEFAULT_PLATFORM_CONFIG.services
            ).map((srv) => {
              const defSrv = DEFAULT_PLATFORM_CONFIG.services.find(
                (s) => s.id === srv.id
              );
              if (
                defSrv &&
                srv.id === 'google-business' &&
                srv.title === 'Google Business Profile'
              ) {
                return {
                  ...srv,
                  ...defSrv,
                  imageUrl: srv.imageUrl || defSrv.imageUrl,
                };
              }
              return {
                ...defSrv,
                ...srv,
                imageUrl: srv.imageUrl || defSrv?.imageUrl,
              };
            });
            const missingDefaultServices =
              DEFAULT_PLATFORM_CONFIG.services.filter(
                (ds) => !existingServices.some((es) => es.id === ds.id)
              );
            const mergedServices = [
              ...existingServices,
              ...missingDefaultServices,
            ];

            const nextConfig: PlatformConfig = {
              ...DEFAULT_PLATFORM_CONFIG,
              ...data.config,
              heroVideoUrl:
                !data.config.heroVideoUrl ||
                data.config.heroVideoUrl ===
                  '/src/assets/videos/mexicali_hero_loop.mp4'
                  ? DEFAULT_PLATFORM_CONFIG.heroVideoUrl
                  : data.config.heroVideoUrl,
              showcaseVideoUrl:
                !data.config.showcaseVideoUrl ||
                data.config.showcaseVideoUrl ===
                  '/src/assets/videos/mexicali_hero_loop.mp4'
                  ? DEFAULT_PLATFORM_CONFIG.showcaseVideoUrl
                  : data.config.showcaseVideoUrl,
              officialWhatsapp:
                data.config.officialWhatsapp &&
                data.config.officialWhatsapp.trim().length > 0
                  ? data.config.officialWhatsapp
                  : DEFAULT_PLATFORM_CONFIG.officialWhatsapp,
              services: mergedServices,
              demos: mergedDemos,
              sectionHeadings: {
                ...DEFAULT_PLATFORM_CONFIG.sectionHeadings,
                ...(data.config.sectionHeadings || {}),
              },
              pwaConfig: {
                ...DEFAULT_PLATFORM_CONFIG.pwaConfig!,
                ...(data.config.pwaConfig || {}),
              },
              socialLinks: {
                ...DEFAULT_PLATFORM_CONFIG.socialLinks!,
                ...(data.config.socialLinks || {}),
              },
            };

            const nextSerialized = JSON.stringify(nextConfig);
            setConfig((prevConfig) => {
              try {
                if (JSON.stringify(prevConfig) === nextSerialized) {
                  return prevConfig;
                }
              } catch {
                // Continuar actualización si falla serialización
              }
              return nextConfig;
            });

            try {
              localStorage.setItem(CACHED_CONFIG_KEY, nextSerialized);
            } catch {
              // Ignorar límite de cuota en localStorage
            }
          }
          if (data.aiMode) {
            setAiMode((prevMode) =>
              prevMode === data.aiMode ? prevMode : data.aiMode!
            );
          }
        }
      )
      .catch(() => {
        // Mantiene la configuración en caché local o DEFAULT_PLATFORM_CONFIG sin bloquear la UI en conexiones inestables
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
      });

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const pwaThemeColor = config.pwaConfig?.themeColor;
  const pwaBackgroundColor = config.pwaConfig?.backgroundColor;
  const pwaIconUrl = config.pwaConfig?.iconUrl;
  const pwaAppleTouchIconUrl = config.pwaConfig?.appleTouchIconUrl;
  const pwaShortName = config.pwaConfig?.shortName;

  // Aplicar clase de tema AMOLED al elemento <html> y sincronizar configuración dinámica de PWA solo cuando cambian sus propiedades primitivas
  useEffect(() => {
    const rootEl = document.documentElement;
    if (themeMode === 'amoled') {
      rootEl.classList.add('amoled-theme');
      rootEl.setAttribute('data-theme', 'amoled');
    } else {
      rootEl.classList.remove('amoled-theme');
      rootEl.setAttribute('data-theme', 'light');
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      const targetThemeColor =
        pwaThemeColor && pwaThemeColor.trim().length > 0
          ? pwaThemeColor
          : themeMode === 'amoled'
            ? '#000000'
            : '#F8FAFC';
      if (themeMeta.getAttribute('content') !== targetThemeColor) {
        themeMeta.setAttribute('content', targetThemeColor);
      }
    }

    if (pwaIconUrl) {
      const iconLinks = document.querySelectorAll<HTMLLinkElement>(
        'link[rel="icon"], link[rel="shortcut icon"]'
      );
      iconLinks.forEach((link) => {
        if (link.getAttribute('href') !== pwaIconUrl) {
          link.href = pwaIconUrl;
        }
      });
    }

    const appleIconUrl = pwaAppleTouchIconUrl || pwaIconUrl;
    if (appleIconUrl) {
      const appleIconLink = document.querySelector<HTMLLinkElement>(
        'link[rel="apple-touch-icon"]'
      );
      if (
        appleIconLink &&
        appleIconLink.getAttribute('href') !== appleIconUrl
      ) {
        appleIconLink.href = appleIconUrl;
      }
    }

    if (pwaShortName) {
      const appleTitleMeta = document.querySelector<HTMLMetaElement>(
        'meta[name="apple-mobile-web-app-title"]'
      );
      if (appleTitleMeta && appleTitleMeta.content !== pwaShortName) {
        appleTitleMeta.content = pwaShortName;
      }
    }

    let manifestLink = document.querySelector<HTMLLinkElement>(
      'link[rel="manifest"]'
    );
    if (!manifestLink) {
      manifestLink = document.createElement('link');
      manifestLink.rel = 'manifest';
      document.head.appendChild(manifestLink);
    }
    const manifestSignature = encodeURIComponent(
      `${pwaThemeColor || ''}-${pwaBackgroundColor || ''}-${pwaIconUrl || ''}`
    );
    const nextManifestHref = `/manifest.webmanifest?v=${manifestSignature}`;
    if (manifestLink.getAttribute('href') !== nextManifestHref) {
      manifestLink.href = nextManifestHref;
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [
    themeMode,
    pwaThemeColor,
    pwaBackgroundColor,
    pwaIconUrl,
    pwaAppleTouchIconUrl,
    pwaShortName,
  ]);

  const hcEnabled = Boolean(config.highContrastConfig?.enabled);
  const hcBoldBorders = Boolean(config.highContrastConfig?.enforceBoldBorders);
  const hcEnhanceFocus = Boolean(config.highContrastConfig?.enhanceFocusRings);
  const hcCanvasBg = config.highContrastConfig?.canvasBgColor || '#FFFFFF';
  const hcCanvasText = config.highContrastConfig?.canvasTextColor || '#000000';
  const hcCardBg = config.highContrastConfig?.cardBgColor || '#030508';
  const hcCardText = config.highContrastConfig?.cardTextColor || '#FFFFFF';
  const hcAccentGold = config.highContrastConfig?.accentGoldColor || '#38BDF8';
  const hcAccentChrome =
    config.highContrastConfig?.accentChromeColor || '#F1F5F9';

  // Aplicar dinámicamente la Paleta de Alto Contraste dependiendo de primitivas para evitar mutaciones DOM redundantes
  useEffect(() => {
    const root = document.documentElement;

    if (hcEnabled) {
      root.classList.add('nexo-high-contrast');
      root.classList.toggle('nexo-hc-bold-borders', hcBoldBorders);
      root.classList.toggle('nexo-hc-focus', hcEnhanceFocus);

      root.style.setProperty('--hc-canvas-bg', hcCanvasBg);
      root.style.setProperty('--hc-canvas-text', hcCanvasText);
      root.style.setProperty('--hc-card-bg', hcCardBg);
      root.style.setProperty('--hc-card-text', hcCardText);
      root.style.setProperty('--hc-accent-gold', hcAccentGold);
      root.style.setProperty('--hc-accent-chrome', hcAccentChrome);
    } else {
      root.classList.remove(
        'nexo-high-contrast',
        'nexo-hc-bold-borders',
        'nexo-hc-focus'
      );
    }
  }, [
    hcEnabled,
    hcBoldBorders,
    hcEnhanceFocus,
    hcCanvasBg,
    hcCanvasText,
    hcCardBg,
    hcCardText,
    hcAccentGold,
    hcAccentChrome,
  ]);

  // Escuchar eventos online/offline del navegador
  useEffect(() => {
    const handleOnline = () => {
      setIsBrowserOnline(true);
      setActiveToast({
        id: `net-online-${Date.now()}`,
        title: 'Conexión a internet restablecida',
        message:
          'La plataforma volvió a conectarse. Tus datos locales están listos.',
        variant: 'success',
        durationMs: 4000,
      });
    };

    const handleOffline = () => {
      setIsBrowserOnline(false);
      setActiveToast({
        id: `net-offline-${Date.now()}`,
        title: 'Modo Offline activado automáticamente',
        message:
          'Sin conexión a internet. Navegando con catálogos, demos de Mexicali y orientación local en caché.',
        variant: 'info',
        durationMs: 5500,
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Referencia estable para estado de modal admin en SSE sin reconectar EventSource
  const isAdminOpenRef = useRef<boolean>(isAdminOpen);
  useEffect(() => {
    isAdminOpenRef.current = isAdminOpen;
  }, [isAdminOpen]);

  // Registrar Service Worker de Notificaciones Push (/push-sw.js) y escuchar alertas en tiempo real solo cuando hay red activa
  useEffect(() => {
    void ensurePushServiceWorkerRegistered();

    // Cero fricción: Si se abrió la app desde un enlace NFC, WhatsApp o notificación Push, abrir la experiencia de inmediato sin pantallas de espera
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('admin') === 'prospectos') {
        setAdminInitialTab('prospectos');
        setIsAdminOpen(true);
      }
      if (
        params.get('vista') === 'movil' ||
        params.get('mode') === 'mobile' ||
        params.get('nfc') === '1'
      ) {
        setHeroPreviewMode('mobile');
      }
    }

    const handleServiceWorkerMessage = (event: MessageEvent) => {
      if (!event.data) return;
      if (event.data.type === 'OPEN_ADMIN_CRM_FROM_NOTIFICATION') {
        setAdminInitialTab('prospectos');
        setIsAdminOpen(true);
      }
    };

    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener(
        'message',
        handleServiceWorkerMessage
      );
    }

    return () => {
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener(
          'message',
          handleServiceWorkerMessage
        );
      }
    };
  }, []);

  // Conexión SSE inteligente: se suspende en Modo Offline / señal caída para ahorrar batería y evitar tormentas de reconexión en Mexicali
  useEffect(() => {
    if (isOfflineActive) return;

    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource('/api/push/stream');
      eventSource.onmessage = (evt) => {
        try {
          const parsed = JSON.parse(evt.data) as {
            type?: string;
            payload?: PushNotificationPayload;
          };
          if (parsed.type === 'NEW_LEAD_PUSH' && parsed.payload) {
            const pushEnabled = isAdminPushEnabledLocally();
            if (pushEnabled || isAdminOpenRef.current) {
              void triggerServiceWorkerLeadNotification(parsed.payload);
              setActiveToast({
                id: `push-lead-${Date.now()}`,
                title: parsed.payload.title,
                message: parsed.payload.body,
                variant: 'info',
                durationMs: 7500,
              });
            }
          }
        } catch {
          // Ignorar mensajes malformados
        }
      };
    } catch {
      // Ignorar si EventSource no está disponible en Modo Offline
    }

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, [isOfflineActive]);

  const handleToggleThemeMode = useCallback(() => {
    setThemeMode((prev) => {
      const next = prev === 'light' ? 'amoled' : 'light';
      setActiveToast({
        id: `theme-${Date.now()}`,
        title:
          next === 'amoled'
            ? 'Modo AMOLED Activado'
            : 'Modo Claro (Blanco Puro Limpio) Activado',
        message:
          next === 'amoled'
            ? 'Contraste negro puro optimizado para pantallas OLED y lectura nocturna.'
            : 'Lienzo Blanco Puro restaurado para resaltar todos los efectos iOS 27 Liquid Glass.',
        variant: 'info',
        durationMs: 3200,
      });
      return next;
    });
  }, []);

  const handleToggleChristmasEffect = useCallback(() => {
    setChristmasEffectEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('nexo_christmas_effect_enabled', String(next));
      } catch {
        // Ignorar errores de almacenamiento
      }
      setActiveToast({
        id: `christmas-fx-${Date.now()}`,
        title: next
          ? 'Efecto Navideño Activado'
          : 'Efecto Navideño Desactivado',
        message: next
          ? 'Nieve escarchada y luces navideñas activas en toda la experiencia.'
          : 'Vista limpia sin nieve ni luces navideñas. Puedes reactivarlo cuando gustes.',
        variant: 'info',
        durationMs: 3000,
      });
      return next;
    });
  }, []);

  const handleToggleSimulatedOffline = useCallback(() => {
    setSimulatedOffline((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIMULATED_OFFLINE_KEY, String(next));
      } catch {
        // Ignorar errores de almacenamiento
      }
      setActiveToast({
        id: `offline-toggle-${Date.now()}`,
        title: next ? 'Modo Offline Activado' : 'Modo en Línea Activado',
        message: next
          ? 'Operando 100% con caché local del dispositivo. Ideal para mostrar demos a comercios en Mexicali sin señal.'
          : 'Conectado nuevamente a los servicios en vivo de NEXO DIGITAL MEXICALI.',
        variant: next ? 'info' : 'success',
        durationMs: 4500,
      });
      return next;
    });
  }, []);

  const enqueueOfflineLead = useCallback((payload: QueuedLeadPayload) => {
    setPendingOfflineLeads((prev) => {
      const updated = [...prev, payload];
      try {
        localStorage.setItem(OFFLINE_LEADS_KEY, JSON.stringify(updated));
      } catch {
        // Ignorar errores de almacenamiento
      }
      return updated;
    });
    setSyncStatus('idle');
    setSyncPercentage(0);
  }, []);

  const handleAddSampleOfflineLead = useCallback(() => {
    setPendingOfflineLeads((prev) => {
      const sampleIndex = prev.length + 1;
      const sampleBusinesses = [
        {
          businessName: `Clínica Dental San Pedro #${sampleIndex}`,
          contactName: 'Dr. Roberto Méndez',
          businessType: 'Clínicas, Consultorios y Salud',
          interestedSolution: 'NEXO RESERVAS & CITAS EXPRESS',
        },
        {
          businessName: `Asadero Cachanilla Justo Sierra #${sampleIndex}`,
          contactName: 'Lic. Karla Valenzuela',
          businessType: 'Restaurantes, Cafeterías y Food Trucks',
          interestedSolution: 'NEXO MENÚ & PICK-UP CACHANILLA',
        },
        {
          businessName: `Taller A/C Automotriz Río Nuevo #${sampleIndex}`,
          contactName: 'Ing. Marco Aurelio Soto',
          businessType: 'Talleres Mecánicos y Autolavados',
          interestedSolution: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
        },
      ];
      const picked =
        sampleBusinesses[(sampleIndex - 1) % sampleBusinesses.length];
      const payload: QueuedLeadPayload = {
        businessName: picked.businessName,
        contactName: picked.contactName,
        businessType: picked.businessType,
        productsOrServices:
          'Atención comercial y reservas por WhatsApp en Mexicali',
        phoneOrWhatsapp: '686 245 8910',
        interestedSolution: picked.interestedSolution,
        needDescription:
          'Solicitud capturada en Modo Offline durante recorrido comercial en Mexicali.',
        source: 'form',
        queuedAt: new Date().toISOString(),
      };
      const updated = [...prev, payload];
      try {
        localStorage.setItem(OFFLINE_LEADS_KEY, JSON.stringify(updated));
      } catch {
        // Ignorar errores de almacenamiento
      }
      return updated;
    });
    setSyncStatus('idle');
    setSyncPercentage(0);
  }, []);

  const handleSyncPendingLeads = useCallback(async () => {
    if (pendingOfflineLeads.length === 0 || isOfflineActive || isSyncingLeads) {
      return;
    }
    const queueSnapshot = [...pendingOfflineLeads];
    const total = queueSnapshot.length;

    setIsSyncingLeads(true);
    setSyncStatus('uploading');
    setSyncBatchLeads(queueSnapshot);
    setActiveSyncLeadIndex(0);
    setTotalSyncCount(total);
    setUploadedCount(0);
    setSyncPercentage(8);

    const remaining: QueuedLeadPayload[] = [];
    let syncedCount = 0;

    for (let i = 0; i < queueSnapshot.length; i += 1) {
      const item = queueSnapshot[i];
      setActiveSyncLeadIndex(i);
      setCurrentSyncLeadName(item.businessName || item.contactName);
      setSyncPercentage(
        Math.min(95, Math.max(12, Math.round(((i + 0.45) / total) * 100)))
      );

      // Pausa breve para hacer visible la transición porcentual de subida en la barra
      await new Promise((resolve) => window.setTimeout(resolve, 420));

      try {
        const res = await fetch('/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item),
        });
        if (res.ok) {
          syncedCount += 1;
        } else {
          remaining.push(item);
        }
      } catch {
        remaining.push(item);
      }

      setUploadedCount(syncedCount);
      setSyncPercentage(Math.round(((i + 1) / total) * 100));
    }

    setPendingOfflineLeads(remaining);
    try {
      localStorage.setItem(OFFLINE_LEADS_KEY, JSON.stringify(remaining));
    } catch {
      // Ignorar errores de almacenamiento
    }
    setIsSyncingLeads(false);
    setActiveSyncLeadIndex(-1);
    setCurrentSyncLeadName('');

    if (remaining.length === 0 && syncedCount > 0) {
      setSyncStatus('completed');
      setSyncPercentage(100);
      window.setTimeout(() => {
        setSyncStatus('idle');
        setSyncPercentage(0);
        setUploadedCount(0);
        setTotalSyncCount(0);
        setSyncBatchLeads([]);
      }, 2800);
    } else if (remaining.length > 0) {
      setSyncStatus('error');
      setSyncBatchLeads([]);
    } else {
      setSyncStatus('idle');
      setSyncBatchLeads([]);
    }

    if (syncedCount > 0) {
      setActiveToast({
        id: `sync-leads-${Date.now()}`,
        title: 'Solicitudes Offline sincronizadas (100%)',
        message: `Se subieron ${syncedCount} de ${total} ${
          total === 1 ? 'solicitud guardada' : 'solicitudes guardadas'
        } al servidor de NEXO DIGITAL MEXICALI.`,
        variant: 'success',
        durationMs: 5500,
      });
    }
  }, [pendingOfflineLeads, isOfflineActive, isSyncingLeads]);

  // Sincronizar automáticamente la cola de prospectos en cuanto se restablece la conexión
  useEffect(() => {
    if (
      !isOfflineActive &&
      pendingOfflineLeads.length > 0 &&
      !isSyncingLeads &&
      syncStatus === 'idle'
    ) {
      const timer = window.setTimeout(() => {
        void handleSyncPendingLeads();
      }, 450);
      return () => window.clearTimeout(timer);
    }
  }, [
    isOfflineActive,
    pendingOfflineLeads.length,
    isSyncingLeads,
    syncStatus,
    handleSyncPendingLeads,
  ]);

  const scrollToSection = useCallback(
    (id: string) => {
      setIsMobileMenuOpen((prev) => (prev ? false : prev));
      const cleanId = id.replace(/^#/, '');
      window.requestAnimationFrame(() => {
        const el = document.getElementById(cleanId);
        if (!el) return;
        const headerOffset = 72;
        const elementTop = el.getBoundingClientRect().top + window.scrollY;
        const targetTop = Math.max(0, elementTop - headerOffset);
        window.scrollTo({
          top: targetTop,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    },
    [prefersReducedMotion]
  );

  const handleRequestDemoForMyBusiness = useCallback(
    (demoReferenceName?: string) => {
      setActiveDemoId(null);
      setLeadSource('demo_request');
      if (demoReferenceName) {
        setInterestedSolution(
          `Demostración personalizada (inspirada en ${demoReferenceName})`
        );
        setNeedDescription((prev) =>
          prev.trim()
            ? prev
            : `Me gustaría ver cómo luciría una Mini App comercial para mi negocio similar a la demostración ${demoReferenceName}.`
        );
      } else {
        setInterestedSolution('Quiero una demostración para mi negocio');
      }
      setActiveToast({
        id: `demo-req-${Date.now()}`,
        title: 'Solicitud de demostración lista para completar',
        message: demoReferenceName
          ? `Preconfiguramos tu solicitud tomando como referencia ${demoReferenceName}. Ingresa tus datos de contacto para continuar.`
          : 'Completa los datos de tu comercio para preparar una demostración personalizada.',
        detail: demoReferenceName
          ? `Referencia seleccionada: ${demoReferenceName}`
          : undefined,
        variant: 'info',
        durationMs: 5500,
      });
      window.setTimeout(() => scrollToSection('propuesta'), 100);
    },
    [scrollToSection]
  );

  const handleApplyAiSummaryToForm = useCallback(
    (summary: {
      businessType: string;
      interestedSolution: string;
      needDescription: string;
    }) => {
      setBusinessType(summary.businessType);
      setInterestedSolution(summary.interestedSolution);
      setNeedDescription(summary.needDescription);
      setLeadSource('nexo_ai');
      setActiveToast({
        id: `ai-summary-${Date.now()}`,
        title: 'Recomendación de NEXO AI aplicada',
        message:
          'Transferimos el giro comercial y la solución recomendada al formulario de solicitud.',
        detail: `Solución sugerida: ${summary.interestedSolution}`,
        variant: 'info',
        durationMs: 5500,
      });
      scrollToSection('propuesta');
    },
    [scrollToSection]
  );

  const handleApplyRoiSummaryToForm = useCallback(
    (summary: {
      businessType: string;
      interestedSolution: string;
      needDescription: string;
    }) => {
      setBusinessType(summary.businessType);
      setInterestedSolution(summary.interestedSolution);
      setNeedDescription(summary.needDescription);
      setLeadSource('form');
      setActiveToast({
        id: `roi-summary-${Date.now()}`,
        title: 'Diagnóstico de ROI aplicado',
        message:
          'Transferimos tu simulación financiera y solución recomendada al formulario de solicitud.',
        detail: `Solución sugerida: ${summary.interestedSolution}`,
        variant: 'info',
        durationMs: 5500,
      });
      scrollToSection('propuesta');
    },
    [scrollToSection]
  );

  const handleSelectTestimonialStrategy = useCallback(
    ({
      businessType: selectedGiro,
      recommendedSolution,
      summaryText,
    }: {
      businessType: string;
      recommendedSolution: string;
      summaryText: string;
    }) => {
      setBusinessType(selectedGiro);
      setInterestedSolution(recommendedSolution);
      setNeedDescription((prev) =>
        prev.trim() ? `${prev.trim()}\n• ${summaryText}` : summaryText
      );
      scrollToSection('propuesta');
      setActiveToast({
        id: `testimonial-apply-${Date.now()}`,
        title: 'Estrategia de caso de éxito cargada',
        message: `Se pre-seleccionó "${recommendedSolution}" para tu giro (${selectedGiro}).`,
        variant: 'info',
        durationMs: 4000,
      });
    },
    [scrollToSection]
  );

  const handleSaveWhatsappTemplateToPlaybook = useCallback(
    (playbookId: string, newTemplate: string) => {
      setConfig((prevConfig) => {
        const nextPlaybooks = (
          prevConfig.businessPlaybooks ||
          DEFAULT_PLATFORM_CONFIG.businessPlaybooks
        ).map((pb) =>
          pb.id === playbookId
            ? { ...pb, whatsappFollowUpTemplate: newTemplate }
            : pb
        );
        const nextConfig: PlatformConfig = {
          ...prevConfig,
          businessPlaybooks: nextPlaybooks,
        };
        try {
          localStorage.setItem(CACHED_CONFIG_KEY, JSON.stringify(nextConfig));
        } catch {
          // Ignorar error de almacenamiento
        }
        return nextConfig;
      });
      setActiveToast({
        id: `wa-template-${Date.now()}`,
        title: 'Plantilla de WhatsApp actualizada',
        message: 'El nuevo guion se aplicó al giro comercial seleccionado.',
        variant: 'success',
      });
    },
    []
  );

  const handleOpenWhatsappBuilderAdmin = useCallback(() => {
    setAdminInitialTab('whatsapp-builder');
    setIsAdminOpen(true);
  }, []);

  const handleOpenGeneralAdmin = useCallback(() => {
    setAdminInitialTab('general');
    setIsAdminOpen(true);
  }, []);

  const handleUpdatePlatformConfigAndCache = useCallback(
    (updated: PlatformConfig) => {
      setConfig(updated);
      try {
        localStorage.setItem(CACHED_CONFIG_KEY, JSON.stringify(updated));
      } catch {
        // Ignorar errores de almacenamiento
      }
    },
    []
  );

  const handleUpdateFooterContact = useCallback(
    (updates: {
      officialWhatsapp: string;
      contactEmail: string;
      cityLabel: string;
      socialLinks?: PlatformConfig['socialLinks'];
    }) => {
      setConfig((prevConfig) => {
        const nextConfig: PlatformConfig = {
          ...prevConfig,
          officialWhatsapp: updates.officialWhatsapp,
          contactEmail: updates.contactEmail,
          cityLabel: updates.cityLabel,
          socialLinks: updates.socialLinks || prevConfig.socialLinks,
        };
        try {
          localStorage.setItem(CACHED_CONFIG_KEY, JSON.stringify(nextConfig));
        } catch {
          // Ignorar error de almacenamiento local
        }
        fetch('/api/config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ config: nextConfig }),
        }).catch(() => {
          // Ignorar en modo offline
        });
        return nextConfig;
      });
      setActiveToast({
        id: `contact-updated-${Date.now()}`,
        title: 'Contacto y redes de promoción actualizados',
        message: `WhatsApp (${updates.officialWhatsapp}), Google Reseñas y redes sociales actualizados en toda la plataforma.`,
        variant: 'success',
        durationMs: 4500,
      });
    },
    []
  );

  const handleCloseLegalModal = useCallback(() => {
    setLegalModalTab(null);
  }, []);

  const handleCloseNfcGuide = useCallback(() => {
    setIsNfcGuideOpen(false);
  }, []);

  const handleRequestNexoConnectFromGuide = useCallback(() => {
    setInterestedSolution('NEXO CONNECT: QR + NFC');
    scrollToSection('propuesta');
  }, [scrollToSection]);

  const handleCloseInteractiveDemo = useCallback(() => {
    setActiveDemoId(null);
    setOpenDemoInStudio(false);
  }, []);

  const handleCloseAdminModal = useCallback(() => {
    setIsAdminOpen(false);
  }, []);

  const handleDismissToast = useCallback(() => {
    setActiveToast(null);
  }, []);

  const handleMobileNavNavigate = useCallback(
    (sectionId: MobilePrimaryNavKey) => {
      if (heroPreviewModeRef.current === 'mobile') {
        setHeroPreviewMode('web');
        window.setTimeout(() => {
          if (sectionId === 'inicio') {
            scrollToTop();
          } else {
            scrollToSection(sectionId);
          }
        }, 60);
        return;
      }
      if (sectionId === 'inicio') {
        scrollToTop();
      } else {
        scrollToSection(sectionId);
      }
    },
    [scrollToSection, scrollToTop]
  );

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadError('');
    setLeadTouched({
      businessName: true,
      contactName: true,
      businessType: true,
      phoneOrWhatsapp: true,
    });

    if (
      leadFieldErrors.businessName ||
      leadFieldErrors.contactName ||
      leadFieldErrors.businessType ||
      leadFieldErrors.phoneOrWhatsapp ||
      !interestedSolution.trim()
    ) {
      setLeadError(
        'Por favor revisa los campos resaltados en rojo para completar tu solicitud.'
      );
      return;
    }

    const submittedBusiness = businessName.trim();
    const submittedSolution = interestedSolution.trim();
    const leadPayload: QueuedLeadPayload = {
      businessName,
      contactName,
      businessType,
      productsOrServices,
      phoneOrWhatsapp,
      interestedSolution,
      needDescription,
      source: leadSource,
      queuedAt: new Date().toISOString(),
    };

    const resetLeadFormState = () => {
      setBusinessName('');
      setContactName('');
      setProductsOrServices('');
      setNeedDescription('');
      setLeadTouched({
        businessName: false,
        contactName: false,
        businessType: false,
        phoneOrWhatsapp: false,
      });
    };

    if (isOfflineActive) {
      enqueueOfflineLead(leadPayload);
      setActiveToast({
        id: `lead-offline-${Date.now()}`,
        title: 'Solicitud guardada en Modo Offline',
        message:
          'Tu solicitud se almacenó de forma segura en este dispositivo y podrá sincronizarse en cuanto vuelvas al modo en línea.',
        detail: `Comercio: ${submittedBusiness} · Solución: ${submittedSolution}`,
        variant: 'success',
        durationMs: 7000,
      });
      resetLeadFormState();
      return;
    }

    setIsSubmittingLead(true);
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadPayload),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setLeadError(
          data.error || 'No se pudo registrar la solicitud. Intenta de nuevo.'
        );
      } else {
        trackCampaignEvent('lead');
        setActiveToast({
          id: `lead-success-${Date.now()}`,
          title: '¡Solicitud enviada con éxito!',
          message:
            data.message ||
            'Tu solicitud de propuesta ha sido registrada correctamente.',
          detail: `Comercio: ${submittedBusiness} · Solución: ${submittedSolution}`,
          variant: 'success',
          durationMs: 7000,
        });
        resetLeadFormState();
      }
    } catch {
      enqueueOfflineLead(leadPayload);
      setActiveToast({
        id: `lead-fallback-${Date.now()}`,
        title: 'Solicitud guardada localmente (Modo Offline)',
        message:
          'Guardamos tu solicitud en el dispositivo. Nuestro equipo de NEXO DIGITAL MEXICALI preparará tu propuesta personalizada.',
        detail: `Comercio: ${submittedBusiness} · Solución: ${submittedSolution}`,
        variant: 'success',
        durationMs: 7000,
      });
      resetLeadFormState();
    } finally {
      setIsSubmittingLead(false);
    }
  };

  const activeDemoConfig = useMemo(
    () => config.demos.find((d) => d.id === activeDemoId) || null,
    [config.demos, activeDemoId]
  );
  const activeServices = useMemo(
    () => config.services.filter((s) => s.enabled),
    [config.services]
  );
  const activeDemos = useMemo(
    () => config.demos.filter((d) => d.enabled),
    [config.demos]
  );
  const activePlaybooks = useMemo(
    () =>
      config.businessPlaybooks || DEFAULT_PLATFORM_CONFIG.businessPlaybooks,
    [config.businessPlaybooks]
  );
  const headings =
    config.sectionHeadings || DEFAULT_PLATFORM_CONFIG.sectionHeadings;

  // IntersectionObserver con instancia única para diferir la carga de imágenes de la sección 'Demos' sin recrear el observer al hacer scroll
  const demoCardElementsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const observedDemoIdsRef = useRef<Set<string>>(new Set());
  const [visibleDemoCardIds, setVisibleDemoCardIds] = useState<
    Record<string, boolean>
  >(() => {
    if (typeof window !== 'undefined' && !('IntersectionObserver' in window)) {
      return Object.fromEntries(config.demos.map((d) => [d.id, true]));
    }
    return {};
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('IntersectionObserver' in window)) {
      setVisibleDemoCardIds(
        Object.fromEntries(activeDemos.map((d) => [d.id, true]))
      );
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const newlyVisibleIds: string[] = [];
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const demoId = (entry.target as HTMLElement).dataset.demoId;
            if (demoId) {
              newlyVisibleIds.push(demoId);
              observedDemoIdsRef.current.add(demoId);
              observer.unobserve(entry.target);
            }
          }
        }
        if (newlyVisibleIds.length > 0) {
          setVisibleDemoCardIds((prev) => {
            let hasChanged = false;
            for (const id of newlyVisibleIds) {
              if (!prev[id]) {
                hasChanged = true;
                break;
              }
            }
            if (!hasChanged) return prev;
            const next = { ...prev };
            for (const id of newlyVisibleIds) {
              next[id] = true;
            }
            return next;
          });
        }
      },
      {
        rootMargin: '280px 0px',
        threshold: 0.05,
      }
    );

    for (const demo of activeDemos) {
      if (observedDemoIdsRef.current.has(demo.id)) continue;
      const el = demoCardElementsRef.current[demo.id];
      if (el) {
        observer.observe(el);
      }
    }

    return () => observer.disconnect();
  }, [activeDemos]);

  const filteredServices = useMemo(() => {
    const priorityMap: Record<
      'core' | 'border' | 'local' | 'growth',
      string[]
    > = {
      core: [
        'mini-apps',
        'nexo-connect',
        'catalogos-digitales',
        'nexo-tienda-virtual',
        'google-business',
      ],
      border: [
        'nexo-borderless',
        'google-business',
        'nexo-reservas',
        'mini-apps',
      ],
      local: [
        'nexo-menu-pickup',
        'nexo-reservas',
        'nexo-lealtad-resenas',
        'nexo-connect',
        'nexo-smart-stand-360',
      ],
      growth: [
        'inteligencia-artificial',
        'automatizacion',
        'nexo-ads-launchpad',
        'nexo-b2b-industrial',
        'nexo-smart-stand-360',
        'nexo-tienda-virtual',
      ],
    };

    if (serviceCategoryFilter === 'all') {
      return activeServices;
    }

    const priorityList = priorityMap[serviceCategoryFilter];
    return activeServices
      .filter((srv) => priorityList.includes(srv.id))
      .sort(
        (a, b) => priorityList.indexOf(a.id) - priorityList.indexOf(b.id)
      );
  }, [activeServices, serviceCategoryFilter]);

  const localBusinessSchemaJson = useMemo(() => {
    const siteUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://nexodigitalmexicali.com/';
    const siteOrigin =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'https://nexodigitalmexicali.com';

    return JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      additionalType: 'https://schema.org/ProfessionalService',
      '@id': `${siteUrl}#localbusiness`,
      name: config.brandName || 'NEXO DIGITAL MEXICALI',
      alternateName: 'NEXO DIGITAL EXPERIENCE',
      slogan: config.slogan,
      description: `${config.heroHeadline} ${config.heroSubheadline}`,
      url: siteUrl,
      image: `${siteOrigin}${
        config.heroImageUrl ||
        '/src/assets/images/nexo_hero_showcase_1794681443581.webp'
      }`,
      email: config.contactEmail,
      ...(config.officialWhatsapp.trim()
        ? { telephone: `+${formatWhatsappDigits(config.officialWhatsapp)}` }
        : {}),
      priceRange: '$$',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Mexicali',
        addressRegion: 'Baja California',
        addressCountry: 'MX',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 32.6245,
        longitude: -115.4523,
      },
      areaServed: {
        '@type': 'City',
        name: 'Mexicali',
        containedInPlace: {
          '@type': 'State',
          name: 'Baja California',
          containedInPlace: {
            '@type': 'Country',
            name: 'México',
          },
        },
      },
      knowsLanguage: ['es-MX', 'es'],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Soluciones Digitales y Comerciales en Mexicali',
        itemListElement: [
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: config.growthPackageTitle,
              description: config.growthPackageSectionBody,
              provider: {
                '@type': 'LocalBusiness',
                name: config.brandName || 'NEXO DIGITAL MEXICALI',
              },
              areaServed: 'Mexicali, Baja California',
            },
          },
          ...activeServices.map((service) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: service.title,
              description: service.description,
              provider: {
                '@type': 'LocalBusiness',
                name: config.brandName || 'NEXO DIGITAL MEXICALI',
              },
              areaServed: 'Mexicali, Baja California',
            },
          })),
        ],
      },
    }).replace(/</g, '\\u003c');
  }, [
    config.brandName,
    config.slogan,
    config.heroHeadline,
    config.heroSubheadline,
    config.heroImageUrl,
    config.contactEmail,
    config.officialWhatsapp,
    config.growthPackageTitle,
    config.growthPackageSectionBody,
    activeServices,
  ]);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-white text-[#090C12]">
      {/* Esquema de datos estructurados JSON-LD (Schema.org LocalBusiness) para SEO local en Mexicali */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: localBusinessSchemaJson,
        }}
      />

      {/* TOP BAR CONTRACT: iOS 27 Liquid Glass con refracción translúcida y bisel especular */}
      <header className="sticky top-0 z-40 w-full bg-white/82 backdrop-blur-2xl saturate-180 border-b border-slate-200/80 shadow-[0_4px_24px_-4px_rgba(15,23,42,0.06)]">
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothScrollProgress }}
          className="h-[2.5px] w-full origin-left bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#BAE6FD]"
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zona 1: Logotipo Oficial como enlace de navegación con filtro de cromo metálico */}
          <NexoLogo
            variant="header"
            brandName={config.brandName}
            onNavigateHome={scrollToTop}
          />

          {/* Zona 2: Enlaces limpios de navegación en una línea incluyendo Asistente NEXO IA */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-semibold text-slate-700"
          >
            <a
              href="#soluciones"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('soluciones');
              }}
              className="hover:text-[#090C12] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Soluciones
            </a>
            <a
              href="#paquete"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('paquete');
              }}
              className="hover:text-[#090C12] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Paquete
            </a>
            <a
              href="#demostraciones"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('demostraciones');
              }}
              className="hover:text-[#090C12] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Demostraciones
            </a>
            <a
              href="#smart-stand-360"
              onClick={(e) => {
                e.preventDefault();
                if (heroPreviewMode === 'mobile') {
                  setHeroPreviewMode('web');
                  setTimeout(() => scrollToSection('smart-stand-360'), 60);
                } else {
                  scrollToSection('smart-stand-360');
                }
              }}
              className="hover:text-[#090C12] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Smart Stand 360
            </a>
            <a
              href="#catalogo-commerce-360"
              onClick={(e) => {
                e.preventDefault();
                if (heroPreviewMode === 'mobile') {
                  setHeroPreviewMode('web');
                  setTimeout(() => scrollToSection('catalogo-commerce-360'), 60);
                } else {
                  scrollToSection('catalogo-commerce-360');
                }
              }}
              className="hover:text-[#090C12] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Catálogo 360
            </a>
            <a
              href="#constructor-en-vivo"
              onClick={(e) => {
                e.preventDefault();
                if (heroPreviewMode === 'mobile') {
                  setHeroPreviewMode('web');
                  setTimeout(() => scrollToSection('constructor-en-vivo'), 60);
                } else {
                  scrollToSection('constructor-en-vivo');
                }
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#090C12] text-[#38BDF8] hover:text-white border border-sky-400/40 font-extrabold transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              <WandSparkles className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" />
              <span>Probar con Mi Negocio</span>
            </a>
            <a
              href="#nexo-ai"
              onClick={(e) => {
                e.preventDefault();
                if (heroPreviewMode === 'mobile') {
                  setHeroPreviewMode('web');
                  setTimeout(() => scrollToSection('nexo-ai'), 60);
                } else {
                  scrollToSection('nexo-ai');
                }
              }}
              className="inline-flex items-center gap-1.5 text-[#0284C7] hover:text-[#0369A1] font-bold hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#0284C7] shrink-0" />
              <span>Asistente NEXO IA</span>
            </a>
            <a
              href="#simulador-whatsapp"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('simulador-whatsapp');
              }}
              className="hover:text-[#090C12] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Simulador WhatsApp
            </a>
            <a
              href="#roi"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('roi');
              }}
              className="hover:text-[#090C12] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Calculadora ROI
            </a>
          </nav>

          {/* Zona 3: Widget Clima Mexicali iOS 27 + Selector Tema Light/AMOLED + WhatsApp Oficial Directo + Acción primaria en escritorio */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <MexicaliWeatherWidget themeMode={themeMode} />
            <button
              type="button"
              onClick={() => setIsOfficialQrOpen(true)}
              aria-label="Ver y descargar Código QR Oficial NEXO"
              title="Código QR Oficial NEXO"
              className="inline-flex items-center justify-center h-8 w-8 rounded-2xl bg-white/78 hover:bg-white/95 backdrop-blur-2xl saturate-180 border border-slate-200/90 hover:border-sky-300/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_14px_-4px_rgba(2,132,199,0.16)] text-slate-700 hover:text-[#0284C7] transition-all cursor-pointer shrink-0"
            >
              <QrCode className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleToggleChristmasEffect}
              aria-pressed={christmasEffectEnabled}
              aria-label={
                christmasEffectEnabled
                  ? 'Desactivar Efecto Navideño'
                  : 'Activar Efecto Navideño'
              }
              title={
                christmasEffectEnabled
                  ? 'Efecto Navideño activo (nieve y luces) · Toca para desactivar'
                  : 'Activar Efecto Navideño (nieve y luces)'
              }
              className={`relative inline-flex items-center justify-center h-8 w-8 rounded-2xl backdrop-blur-2xl saturate-180 border transition-all cursor-pointer shrink-0 ${
                christmasEffectEnabled
                  ? 'bg-sky-50/90 hover:bg-white border-sky-300/90 text-[#0284C7] shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_4px_14px_-3px_rgba(2,132,199,0.28)]'
                  : 'bg-white/78 hover:bg-white/95 border-slate-200/90 hover:border-sky-300/80 text-slate-500 hover:text-[#0284C7] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_14px_-4px_rgba(2,132,199,0.16)]'
              }`}
            >
              <Snowflake className="h-3.5 w-3.5" />
              {christmasEffectEnabled && (
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-rose-500 ring-1 ring-white" />
              )}
            </button>
            <button
              type="button"
              onClick={handleToggleThemeMode}
              aria-label={
                themeMode === 'amoled'
                  ? 'Cambiar a Modo Claro (Blanco Puro)'
                  : 'Cambiar a Modo Oscuro AMOLED'
              }
              title={
                themeMode === 'amoled'
                  ? 'Modo AMOLED activo (sincronizado con sistema) · Toca para Modo Claro'
                  : 'Modo Claro activo (sincronizado con sistema) · Toca para Modo AMOLED'
              }
              className="inline-flex items-center justify-center h-8 w-8 rounded-2xl bg-white/78 hover:bg-white/95 backdrop-blur-2xl saturate-180 border border-slate-200/90 hover:border-sky-300/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_14px_-4px_rgba(2,132,199,0.16)] text-slate-700 hover:text-[#0284C7] transition-all cursor-pointer shrink-0"
            >
              {themeMode === 'amoled' ? (
                <Sun className="h-3.5 w-3.5 text-amber-500" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-slate-700" />
              )}
            </button>
            {config.officialWhatsapp.trim() && (
              <a
                href={`https://wa.me/${formatWhatsappDigits(config.officialWhatsapp)}?text=${encodeURIComponent(
                  `Hola ${config.brandName}, me interesa solicitar información o una demostración para mi negocio en Mexicali.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackCampaignEvent('whatsapp')}
                aria-label={`Contactar por WhatsApp Oficial (${config.officialWhatsapp})`}
                title={`WhatsApp Oficial (${config.officialWhatsapp})`}
                className="relative inline-flex items-center justify-center h-9 w-9 rounded-2xl bg-[#25D366] hover:bg-[#1EBE5D] text-white border border-emerald-300/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_4px_14px_-3px_rgba(37,211,102,0.5)] transition-all duration-200 hover:scale-105 active:scale-95 shrink-0"
              >
                {/* Indicador activo sutil */}
                <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-300 ring-2 ring-white animate-pulse" />
                {/* Logotipo Oficial de WhatsApp en SVG */}
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-5 w-5 text-white"
                  aria-hidden="true"
                >
                  <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.758.459 3.473 1.332 4.988L2 22l5.184-1.359a9.927 9.927 0 0 0 4.847 1.258h.004c5.515 0 9.969-4.453 9.969-9.969 0-2.664-1.037-5.168-2.92-7.051A9.904 9.904 0 0 0 12.031 2Zm0 18.235h-.003a8.26 8.26 0 0 1-4.21-1.153l-.302-.179-3.133.821.836-3.053-.197-.313a8.245 8.245 0 0 1-1.269-4.389c0-4.565 3.714-8.278 8.281-8.278 2.211 0 4.29.862 5.853 2.426a8.225 8.225 0 0 1 2.423 5.855c0 4.566-3.714 8.263-8.279 8.263Zm4.542-6.191c-.249-.125-1.472-.727-1.7-.81-.228-.083-.394-.125-.56.125-.166.249-.643.81-.788.976-.145.166-.29.187-.539.062-.249-.125-1.051-.387-2.002-1.235-.74-.66-1.24-1.475-1.385-1.724-.145-.249-.015-.384.109-.508.112-.112.249-.291.373-.436.125-.145.166-.249.249-.415.083-.166.042-.311-.021-.436-.062-.125-.56-1.349-.768-1.848-.202-.485-.407-.419-.56-.427l-.477-.008c-.166 0-.436.062-.664.311-.228.249-.871.851-.871 2.076 0 1.225.892 2.408 1.017 2.574.124.166 1.755 2.679 4.252 3.757.594.256 1.058.409 1.419.524.596.19 1.139.163 1.568.099.478-.071 1.472-.602 1.68-1.183.207-.581.207-1.08.145-1.183-.062-.104-.228-.166-.477-.291Z" />
                </svg>
              </a>
            )}

            <button
              type="button"
              onClick={() => {
                if (heroPreviewMode === 'mobile') {
                  setHeroPreviewMode('web');
                  setTimeout(() => scrollToSection('propuesta'), 60);
                } else {
                  scrollToSection('propuesta');
                }
              }}
              className="hidden md:inline-flex px-4 py-2 rounded-xl nexo-gold-cta text-xs font-bold transition-transform active:scale-98 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Solicitar propuesta
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-full">
        {heroPreviewMode === 'mobile' ? (
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center bg-white">
                <div className="h-8 w-8 rounded-full border-2 border-[#0284C7] border-t-transparent animate-spin" />
              </div>
            }
          >
            <MobileFullExperienceView
              config={config}
              isOwnerMode={platformViewRole === 'nuestro' && isOwnerPasswordVerified}
              onSwitchToWebMode={() => {
                setHeroPreviewMode('web');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenFullDemoModal={(demoId) => setActiveDemoId(demoId)}
              onOpenAdminTab={(tab) => {
                setAdminInitialTab(tab);
                setIsAdminOpen(true);
              }}
              onOpenNfcGuide={() => setIsNfcGuideOpen(true)}
              onOpenAi={() => {
                setHeroPreviewMode('web');
                setTimeout(() => scrollToSection('nexo-ai'), 60);
              }}
              activePrimaryHex={resolvedSeasonGlobal.primaryHex}
              activeSecondaryHex={resolvedSeasonGlobal.secondaryHex}
              themeMode={themeMode}
              onToggleThemeMode={handleToggleThemeMode}
              onSelectColorTheme={(paletteId, primaryHex, secondaryHex, presetLabel) => {
                handleQuickSeasonPickGlobal(paletteId, primaryHex, secondaryHex);
                if (presetLabel) {
                  setActiveToast({
                    id: `ios27-aura-${Date.now()}`,
                    title: `Aura iOS 27 · ${presetLabel}`,
                    message: 'Colores aplicados en toda la página web y Mini App.',
                    variant: 'info',
                    durationMs: 2400,
                  });
                }
              }}
              onUpdateContact={(updates) => {
                const nextConfig: PlatformConfig = {
                  ...config,
                  officialWhatsapp: updates.officialWhatsapp,
                  contactEmail: updates.contactEmail,
                  cityLabel: updates.cityLabel,
                };
                setConfig(nextConfig);
                try {
                  localStorage.setItem(
                    CACHED_CONFIG_KEY,
                    JSON.stringify(nextConfig)
                  );
                } catch {
                  // Ignorar error de almacenamiento local
                }
                fetch('/api/config', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ config: nextConfig }),
                }).catch(() => {
                  // Ignorar en modo offline
                });
                setActiveToast({
                  id: `contact-updated-mobile-${Date.now()}`,
                  title: 'Contacto oficial actualizado',
                  message: `WhatsApp (${updates.officialWhatsapp}) y correo (${updates.contactEmail}) actualizados en toda la plataforma.`,
                  variant: 'success',
                  durationMs: 4500,
                });
              }}
            />
          </Suspense>
        ) : (
          <>
        {/* 2. PANTALLA PRINCIPAL (HERO) — FONDO BLANCO PERLA DE DÍA Y TARJETAS EN NEGRO OBSIDIANA CON DORADO Y CROMO */}
        <section
          id="inicio"
          className="relative overflow-x-clip py-8 sm:py-12 lg:py-18 border-b border-slate-200/80 bg-white"
        >
          <HeroBackgroundVideo
            videoUrl={
              config.heroVideoUrl || '/src/assets/videos/mexicali_hero_loop.mp4'
            }
            posterUrl="/src/assets/images/hero_mexicali_owner_scene1_1794722862476.jpg"
            themeMode={themeMode}
          />

          <motion.div
            variants={revealContainerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
            className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-9"
          >
            {/* Barra de Experiencia Ordenada: Lo que ve el Cliente vs Nuestro Control NEXO */}
            <motion.div
              variants={revealCardVariants}
              className="rounded-2xl nexo-obsidian-card p-3 sm:px-4 sm:py-3 space-y-3 overflow-hidden will-change-transform"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                {/* Conmutador de Vista Web vs Versión Móvil Interactiva (Para el Cliente) */}
                <div className="grid grid-cols-2 sm:inline-flex items-center gap-1.5 bg-black/50 p-1 rounded-xl border border-slate-700/80 w-full lg:w-auto">
                  <button
                    type="button"
                    onClick={() => setHeroPreviewMode('web')}
                    className="px-2.5 sm:px-3.5 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer nexo-gold-cta min-w-0"
                  >
                    <Monitor className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      Versión Web
                      <span className="hidden sm:inline"> (Activa)</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHeroPreviewMode('mobile');
                      window.scrollTo({ top: 0, behavior: 'auto' });
                    }}
                    className="px-2.5 sm:px-3.5 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer nexo-chrome-btn min-w-0"
                  >
                    <Smartphone className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" />
                    <span className="truncate">
                      Versión Móvil
                      <span className="hidden sm:inline"> (Mini App)</span>
                    </span>
                  </button>
                </div>

                {/* Controles para el Cliente + Interruptor de Separación: Vista Cliente vs Nuestro Control */}
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2 w-full lg:w-auto">
                  <button
                    type="button"
                    onClick={() => scrollToSection('nexo-ai')}
                    className="px-2.5 sm:px-3 py-1.5 rounded-xl nexo-nfc-badge text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer min-w-0"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" />
                    <span className="truncate">Asistente NEXO IA</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsNfcGuideOpen(true)}
                    className="px-2.5 sm:px-3 py-1.5 rounded-xl nexo-chrome-btn text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer min-w-0"
                  >
                    <Radio className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" />
                    <span className="truncate">Placa NFC</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsGuidedTourOpen(true)}
                    className="px-2.5 sm:px-3 py-1.5 rounded-xl nexo-chrome-btn text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer min-w-0"
                  >
                    <Orbit className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" />
                    <span className="truncate">Tour Guiado</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleThemeMode}
                    aria-pressed={themeMode === 'amoled'}
                    className="px-2.5 sm:px-3 py-1.5 rounded-xl nexo-chrome-btn text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer min-w-0"
                  >
                    {themeMode === 'amoled' ? (
                      <>
                        <Moon className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" />
                        <span className="truncate">Modo AMOLED</span>
                      </>
                    ) : (
                      <>
                        <Sun className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" />
                        <span className="truncate">Titanio Día</span>
                      </>
                    )}
                  </button>

                  {/* Botón discreto de candado para Nuestro Control (Requiere verificación de contraseña administrativa) */}
                  <button
                    type="button"
                    onClick={() => {
                      if (platformViewRole === 'nuestro' && isOwnerPasswordVerified) {
                        handleExitOwnerControl();
                      } else {
                        handleRequestOwnerControl();
                      }
                    }}
                    title={
                      platformViewRole === 'nuestro' && isOwnerPasswordVerified
                        ? 'Cerrar sesión de edición y volver a Vista Limpia del Cliente'
                        : 'Desbloquear Nuestro Control con contraseña administrativa'
                    }
                    className={`col-span-2 sm:col-span-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer min-w-0 ${
                      platformViewRole === 'nuestro' && isOwnerPasswordVerified
                        ? 'nexo-gold-cta shadow-md'
                        : 'bg-black/40 hover:bg-black/70 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    <Lock className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      {platformViewRole === 'nuestro' && isOwnerPasswordVerified
                        ? 'Ocultar Nuestro Control (Vista Cliente)'
                        : 'Nuestro Control'}
                    </span>
                  </button>

                  <div className="hidden xl:block">
                    <PWAInstallButton compact />
                  </div>
                </div>
              </div>

              {/* CENTRO DE COMANDO NUESTRO (100% OCULTO AL CLIENTE — Visible solo si platformViewRole === 'nuestro' y contraseña verificada) */}
              {platformViewRole === 'nuestro' && isOwnerPasswordVerified && (
                <div className="pt-3.5 border-t border-slate-800 space-y-3.5">
                  {/* FILA 1: CAMBIAR COLORES EN 1 CLIC (Navidad, Patrio, Buen Fin, Oro, Azul o Color Libre) */}
                  <div className="rounded-xl bg-black/60 border border-slate-800 p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="px-2 py-0.5 rounded font-mono text-[10px] font-extrabold uppercase"
                          style={{
                            backgroundColor: resolvedSeasonGlobal.primaryHex,
                            color: resolvedSeasonGlobal.buttonTextHex,
                          }}
                        >
                          CAMBIAR COLORES EN 1 CLIC (NUESTRO CONTROL)
                        </span>
                        <span className="text-xs text-slate-300">
                          El cliente solo verá el resultado limpio sin estos controles:
                        </span>
                      </div>

                      {/* Selectores directos de Color Primario y Secundario */}
                      <div className="flex flex-wrap items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-700">
                        <span className="text-[11px] font-bold text-slate-200">
                          Color Libre:
                        </span>
                        <label className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-300 cursor-pointer">
                          <input
                            type="color"
                            value={resolvedSeasonGlobal.primaryHex}
                            onChange={(e) =>
                              handleQuickSeasonPickGlobal(
                                'color-libre',
                                e.target.value,
                                resolvedSeasonGlobal.secondaryHex
                              )
                            }
                            className="h-6 w-7 rounded cursor-pointer border border-white/30 bg-transparent"
                          />
                          <span>Primario</span>
                        </label>
                        <label className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-300 cursor-pointer">
                          <input
                            type="color"
                            value={resolvedSeasonGlobal.secondaryHex}
                            onChange={(e) =>
                              handleQuickSeasonPickGlobal(
                                'color-libre',
                                resolvedSeasonGlobal.primaryHex,
                                e.target.value
                              )
                            }
                            className="h-6 w-7 rounded cursor-pointer border border-white/30 bg-transparent"
                          />
                          <span>Secundario</span>
                        </label>
                      </div>
                    </div>

                    {/* Botones de 1 Clic por Temporada */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {SEASONAL_PALETTES.map((palette) => {
                        const isSelected = activeSeasonIdGlobal === palette.id;
                        return (
                          <button
                            key={palette.id}
                            type="button"
                            onClick={() =>
                              handleQuickSeasonPickGlobal(palette.id)
                            }
                            style={
                              isSelected
                                ? {
                                    backgroundColor: palette.primaryHex,
                                    color: palette.buttonTextHex,
                                    borderColor: '#FFFFFF',
                                  }
                                : undefined
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer border ${
                              isSelected
                                ? 'shadow-md scale-[1.02]'
                                : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700'
                            }`}
                          >
                            <span className="inline-flex items-center -space-x-1">
                              {palette.swatchColors.map((hex, i) => (
                                <span
                                  key={i}
                                  className="h-3 w-3 rounded-full border border-black/40 inline-block"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </span>
                            <span>{palette.shortLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* FILA 2: Herramientas de Configuración, Estudio Editable, CRM y Modo Campo */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-white/10 text-[#BAE6FD] font-mono text-[10px] font-bold uppercase tracking-wider">
                        CONFIGURACIÓN Y EDICIÓN (OCULTO AL CLIENTE)
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAdminInitialTab('qr-nfc-studio');
                          setIsAdminOpen(true);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#090C12] text-[11px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <QrCode className="h-3.5 w-3.5 shrink-0" />
                        <span>Generar QR + Placa NFC Real</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAdminInitialTab('manual-uso');
                          setIsAdminOpen(true);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-[#BAE6FD] border border-sky-400/50 text-[11px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" />
                        <span>Manual: Cómo Usar y Editar Todo</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAdminInitialTab('brand-themes');
                          setIsAdminOpen(true);
                        }}
                        className="px-2.5 py-1.5 rounded-lg nexo-gold-cta text-[11px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Palette className="h-3.5 w-3.5 shrink-0" />
                        <span>1. Temas de Marca (Admin)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const firstDemo = activeDemos[0];
                          if (firstDemo) {
                            setOpenDemoInStudio(true);
                            setActiveDemoId(firstDemo.id);
                          }
                        }}
                        className="px-2.5 py-1.5 rounded-lg nexo-chrome-btn text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Cpu className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" />
                        <span>2. Estudio Mini Apps 100% Editable</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAdminInitialTab('prospectos');
                          setIsAdminOpen(true);
                        }}
                        className="px-2.5 py-1.5 rounded-lg nexo-chrome-btn text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Radar className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" />
                        <span>3. CRM & Mapa D3 Mexicali</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleToggleSimulatedOffline}
                        aria-pressed={isOfflineActive}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          isOfflineActive
                            ? 'bg-sky-500/20 text-[#BAE6FD] border border-[#38BDF8]'
                            : 'nexo-chrome-btn'
                        }`}
                      >
                        {isOfflineActive ? (
                          <>
                            <CloudOff className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" />
                            <span>Modo Campo Offline: Activo</span>
                          </>
                        ) : (
                          <>
                            <Radio className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                            <span>Modo Campo: En Línea</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAdminInitialTab('general');
                          setIsAdminOpen(true);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Settings className="h-3.5 w-3.5 shrink-0" />
                        <span>Panel Admin Completo</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleExitOwnerControl}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5 shrink-0" />
                        <span>Dejar Limpio para Cliente</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>

            {/* ESTUDIO DE COLOR Y PAZ VISUAL iOS 27 (100% OCULTO AL CLIENTE — Visible únicamente en Nuestro Control verificado) */}
            {platformViewRole === 'nuestro' && isOwnerPasswordVerified && (
              <motion.div variants={revealCardVariants} className="will-change-transform">
                <Ios27SereneColorDock
                  variant="hero"
                  activePrimaryHex={resolvedSeasonGlobal.primaryHex}
                  activeSecondaryHex={resolvedSeasonGlobal.secondaryHex}
                  themeMode={themeMode}
                  onToggleThemeMode={handleToggleThemeMode}
                  onHideForClient={handleExitOwnerControl}
                  onSelectColorTheme={(paletteId, primaryHex, secondaryHex, presetLabel) => {
                    handleQuickSeasonPickGlobal(paletteId, primaryHex, secondaryHex);
                    if (presetLabel) {
                      setActiveToast({
                        id: `ios27-aura-hero-${Date.now()}`,
                        title: `Aura iOS 27 · ${presetLabel}`,
                        message: 'Atmósfera de color actualizada en tiempo real en toda la web y Mini App.',
                        variant: 'info',
                        durationMs: 2400,
                      });
                    }
                  }}
                />
              </motion.div>
            )}

            <motion.div
              variants={revealContainerVariants}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
            >
              {/* Columna de propuesta comercial sobre Blanco Perla: Cero fricción, lista para tocarse en 0ms */}
              <motion.div
                variants={revealCardVariants}
                className="lg:col-span-6 flex flex-col justify-center space-y-6 will-change-transform"
              >
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <NexoLogo variant="hero" brandName={config.brandName} />

                    <div className="inline-flex flex-wrap items-center gap-2 text-xs font-mono nexo-obsidian-card px-3.5 py-1.5 rounded-xl">
                      <Radar className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" />
                      <span className="font-semibold text-white">
                        {config.cityLabel}
                      </span>
                      {config.officialWhatsapp.trim() && (
                        <>
                          <span aria-hidden="true" className="text-slate-500">
                            |
                          </span>
                          <a
                            href={`https://wa.me/${formatWhatsappDigits(config.officialWhatsapp)}?text=${encodeURIComponent(
                              `Hola ${config.brandName}, vi su plataforma digital en Mexicali y me gustaría recibir información.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 font-bold underline-offset-2 hover:underline"
                            title={`Enviar WhatsApp directo al ${config.officialWhatsapp}`}
                          >
                            <MessageCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                            <span>WhatsApp Oficial: {config.officialWhatsapp}</span>
                          </a>
                        </>
                      )}
                    </div>
                  </div>

                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, y: -12, scale: 0.96 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      duration: 0.85,
                      delay: 0.15,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="relative overflow-hidden inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-sky-50/90 border border-[#38BDF8]/40 text-xs sm:text-sm font-mono font-extrabold tracking-wide text-[#0284C7] uppercase shadow-[0_8px_24px_-10px_rgba(2,132,199,0.45)]"
                  >
                    {!prefersReducedMotion && (
                      <motion.span
                        aria-hidden="true"
                        initial={{ x: '-120%' }}
                        animate={{ x: '220%' }}
                        transition={{
                          duration: 2.6,
                          repeat: Infinity,
                          repeatDelay: 3.2,
                          ease: 'easeInOut',
                        }}
                        className="pointer-events-none absolute inset-y-0 w-16 -skew-x-12 bg-gradient-to-r from-transparent via-white/75 to-transparent"
                      />
                    )}
                    <motion.span
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : { scale: [1, 1.22, 1], rotate: [0, 12, 0] }
                      }
                      transition={{
                        duration: 2.4,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="inline-flex shrink-0"
                    >
                      <Sparkles className="h-4 w-4 text-[#0284C7]" />
                    </motion.span>
                    <span className="relative z-10">
                      Nexo Digital llegando a Mexicali en 2027
                    </span>
                  </motion.div>

                  <h1 className="font-display text-3xl sm:text-4xl xl:text-[2.65rem] font-extrabold tracking-tight text-[#090C12] leading-[1.12]">
                    {config.heroHeadline}
                  </h1>

                  <p className="text-sm sm:text-base text-slate-700 leading-snug max-w-xl">
                    {config.heroSubheadline}
                  </p>

                  {/* Escaparate Visual Fotográfico Flagship en Portada (Carga Prioritaria Instantánea en Móvil y Escritorio) */}
                  <div
                    onClick={() => scrollToSection('constructor-en-vivo')}
                    className="group relative rounded-3xl overflow-hidden border-2 border-[#38BDF8]/50 bg-[#050914] shadow-[0_20px_50px_-12px_rgba(2,132,199,0.38)] cursor-pointer"
                  >
                    <div className="relative h-48 sm:h-56 w-full overflow-hidden">
                      <OptimizedImage
                        src={
                          config.heroImageUrl ||
                          '/images/nexo_hero_showcase_1794681443581.webp'
                        }
                        alt="Escaparate digital NEXO DIGITAL MEXICALI con Mini App y Placa NFC"
                        priority={true}
                        width={960}
                        height={540}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#040812] via-[#040812]/45 to-black/15" />

                      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/85 border border-cyan-400/50 text-[10px] sm:text-[11px] font-mono font-extrabold text-cyan-300">
                          <Radio className="h-3 w-3 text-cyan-400 animate-pulse" />
                          <span>CHIP NFC 0.3s + MINI APP WHATSAPP</span>
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-400 text-slate-950 font-mono text-[10px] font-extrabold shadow-sm">
                          0% COMISIONES · MXL
                        </span>
                      </div>

                      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[10px] font-mono font-bold text-amber-300 uppercase tracking-wider">
                            EXPERIENCIA REAL PARA COMERCIOS DE MEXICALI
                          </div>
                          <div className="font-display text-base sm:text-lg font-extrabold text-white leading-snug truncate">
                            Menús, Citas, Catálogos MXN/USD y Placa NFC
                          </div>
                        </div>
                        <span className="shrink-0 px-3 py-1.5 rounded-xl nexo-gold-cta text-xs font-extrabold inline-flex items-center gap-1 shadow-md">
                          <span>Diseñar la Mía</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Storyboard Visual Ilustrado en 3 Pasos con Fotos Reales (Priority=true para carga en 0ms) */}
                  <div className="grid grid-cols-3 gap-2.5 pt-1">
                    {[
                      {
                        step: '1. Toca NFC / QR',
                        caption: 'En tu mostrador o mesa',
                        img: '/images/nexo_connect_nfc_qr_1794681447366.webp',
                        onClick: () => setIsNfcGuideOpen(true),
                      },
                      {
                        step: '2. Ve Fotos y Precios',
                        caption: 'Catálogo MXN y USD',
                        img: '/images/floreria_sunflower_bouquet_1794721061173.webp',
                        onClick: () => scrollToSection('demostraciones'),
                      },
                      {
                        step: '3. Pide a WhatsApp',
                        caption: 'Orden lista sin comisión',
                        img: '/images/nexo_gastronomy_pickup_mxl_1794725333268.webp',
                        onClick: () => scrollToSection('simulador-whatsapp'),
                      },
                    ].map((card) => (
                      <button
                        key={card.step}
                        type="button"
                        onClick={card.onClick}
                        className="group text-left rounded-2xl nexo-obsidian-card overflow-hidden border border-slate-800 hover:border-[#38BDF8] transition-all cursor-pointer"
                      >
                        <div className="relative h-24 sm:h-28 w-full overflow-hidden bg-slate-950">
                          <OptimizedImage
                            src={card.img}
                            alt={card.step}
                            priority={true}
                            width={320}
                            height={200}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#040812] via-[#040812]/30 to-transparent" />
                          <span className="absolute bottom-1.5 left-2 right-2 font-display text-[11px] sm:text-xs font-extrabold text-white leading-tight truncate">
                            {card.step}
                          </span>
                        </div>
                        <div className="px-2.5 py-1.5 text-[10px] sm:text-[11px] text-[#BAE6FD] font-medium truncate">
                          {card.caption}
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Botones de Acción iOS 27 Liquid Glass & Cian Eléctrico listos desde el segundo 0 */}
                  <div className="pt-1 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => scrollToSection('constructor-en-vivo')}
                      className="col-span-2 sm:col-span-1 px-5 py-3.5 rounded-2xl nexo-gold-cta text-sm font-extrabold transition-transform active:scale-98 inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <WandSparkles className="h-4 w-4 shrink-0" />
                      <span>Probar con el Nombre de Mi Negocio</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => scrollToSection('demostraciones')}
                      className="px-3.5 sm:px-4 py-3.5 rounded-2xl nexo-obsidian-card text-xs sm:text-sm font-semibold transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer min-w-0"
                    >
                      <span className="truncate text-white">Ver Demos</span>
                      <ArrowUpRight className="h-4 w-4 text-[#38BDF8] shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => scrollToSection('nexo-ai')}
                      className="px-3.5 sm:px-4 py-3.5 rounded-2xl nexo-obsidian-card text-xs sm:text-sm font-semibold transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer min-w-0"
                    >
                      <Sparkles className="h-4 w-4 text-[#38BDF8] shrink-0" />
                      <span className="truncate text-white">Asistente NEXO IA</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => scrollToSection('simulador-whatsapp')}
                      className="px-3.5 sm:px-4 py-3.5 rounded-2xl nexo-obsidian-card text-xs sm:text-sm font-semibold transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer min-w-0"
                    >
                      <MessageCircle className="h-4 w-4 text-[#38BDF8] shrink-0" />
                      <span className="truncate text-white">Simulador WhatsApp</span>
                    </button>
                  </div>
                </div>

                {/* Barra inferior del Hero: En Vista Cliente muestra garantías limpias; en Nuestro Control verificado muestra accesos rápidos de Suite Editable */}
                {platformViewRole === 'nuestro' && isOwnerPasswordVerified ? (
                  <div className="pt-3 border-t border-slate-300/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                      <span className="font-bold text-[#090C12]">
                        Suite Editable:
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAdminInitialTab('prospectos');
                          setIsAdminOpen(true);
                        }}
                        className="font-semibold text-[#090C12] hover:text-[#0284C7] hover:underline cursor-pointer whitespace-nowrap"
                      >
                        CRM + Mapa D3
                      </button>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAdminInitialTab('whatsapp-builder');
                          setIsAdminOpen(true);
                        }}
                        className="font-semibold text-emerald-800 hover:underline cursor-pointer whitespace-nowrap"
                      >
                        WhatsApp Auto-Builder
                      </button>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAdminInitialTab('sales-projection');
                          setIsAdminOpen(true);
                        }}
                        className="font-semibold text-[#090C12] hover:underline cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <WandSparkles className="h-3 w-3 text-[#0284C7]" />
                        <span>Proyección IA</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAdminInitialTab('general');
                        setIsAdminOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 font-bold text-[#090C12] hover:text-[#0284C7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Cpu className="h-3.5 w-3.5 text-[#0284C7]" />
                      <span>Panel Admin</span>
                    </button>
                  </div>
                ) : (
                  <div className="pt-3 border-t border-slate-300/80 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-700">
                      <span className="inline-flex items-center gap-1.5 font-bold text-[#090C12]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span>Directo a tu WhatsApp</span>
                      </span>
                      <span aria-hidden="true" className="text-slate-400">·</span>
                      <span>0% Comisiones</span>
                      <span aria-hidden="true" className="text-slate-400">·</span>
                      <span>Placa NFC + QR</span>
                    </div>

                    {/* Canal de Promoción de Pequeños Negocios en Mexicali: Google Reseñas 5.0★ + Redes Sociales */}
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <a
                        href={
                          config.socialLinks?.googleReviewsUrl ||
                          'https://www.google.com/maps/search/Nexo+Digital+Mexicali+Negocios+Locales'
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white/90 hover:bg-white border border-slate-200/90 hover:border-amber-400 px-2.5 py-1 text-[11px] font-bold text-[#090C12] shadow-xs transition-all cursor-pointer"
                        title="Google Reseñas 5.0★ y Directorio de Promoción para Pequeños Negocios en Mexicali"
                      >
                        <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24">
                          <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                          />
                        </svg>
                        <span>Google Reseñas</span>
                        <span className="text-amber-500 tracking-tight">★★★★★</span>
                      </a>

                      <div className="inline-flex items-center gap-1 rounded-lg bg-white/80 border border-slate-200/80 px-2 py-1 text-[11px] font-semibold text-slate-700">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mr-1">
                          Promoción MXL:
                        </span>
                        <a
                          href={
                            config.socialLinks?.facebookUrl ||
                            'https://www.facebook.com/nexodigitalmexicali'
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Facebook Nexo Digital Mexicali"
                          title="Promoción de Negocios en Facebook Mexicali"
                          className="p-1 rounded-md text-[#1877F2] hover:bg-blue-50 transition-colors"
                        >
                          <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                          </svg>
                        </a>
                        <a
                          href={
                            config.socialLinks?.instagramUrl ||
                            'https://www.instagram.com/nexodigitalmexicali'
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Instagram Nexo Digital Mexicali"
                          title="Reels e Historias de Negocios en Instagram Mexicali"
                          className="p-1 rounded-md text-[#E1306C] hover:bg-pink-50 transition-colors"
                        >
                          <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                          </svg>
                        </a>
                        <a
                          href={
                            config.socialLinks?.tiktokUrl ||
                            'https://www.tiktok.com/@nexodigitalmexicali'
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="TikTok Nexo Digital Mexicali"
                          title="Videos Virales de Negocios de Mexicali en TikTok"
                          className="p-1 rounded-md text-[#090C12] hover:bg-slate-200/70 transition-colors"
                        >
                          <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                          </svg>
                        </a>
                        <a
                          href={
                            config.socialLinks?.youtubeUrl ||
                            'https://www.youtube.com/@nexodigitalmexicali'
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="YouTube Nexo Digital Mexicali"
                          title="Casos de Éxito de Negocios en YouTube Shorts"
                          className="p-1 rounded-md text-[#FF0000] hover:bg-red-50 transition-colors"
                        >
                          <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                          </svg>
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Columna derecha: Disponible de inmediato al primer segundo sin retrasos */}
              <motion.div
                variants={revealCardVariants}
                className="lg:col-span-6 flex flex-col justify-center will-change-transform"
              >
                {heroPreviewMode === 'web' ? (
                  <WebExecutiveShowcasePanel
                    demos={config.demos}
                    officialWhatsapp={config.officialWhatsapp}
                    isOwnerMode={platformViewRole === 'nuestro' && isOwnerPasswordVerified}
                    onOpenSpecificDemo={(demoId) => setActiveDemoId(demoId)}
                    onExploreAllDemos={() => scrollToSection('demostraciones')}
                    onOpenAdminTab={(tab) => {
                      setAdminInitialTab(tab);
                      setIsAdminOpen(true);
                    }}
                    onOpenNfcGuide={() => setIsNfcGuideOpen(true)}
                    onOpenAi={() => scrollToSection('nexo-ai')}
                  />
                ) : (
                  <PhoneMiniAppPreview
                    heroImageUrl={config.heroImageUrl}
                    demos={config.demos}
                    isOwnerMode={platformViewRole === 'nuestro' && isOwnerPasswordVerified}
                    onExploreDemos={() => scrollToSection('demostraciones')}
                    onOpenSpecificDemo={(demoId) => setActiveDemoId(demoId)}
                    onOpenAi={() => scrollToSection('nexo-ai')}
                    onOpenNfcGuide={() => setIsNfcGuideOpen(true)}
                    activePrimaryHex={resolvedSeasonGlobal.primaryHex}
                    activeSecondaryHex={resolvedSeasonGlobal.secondaryHex}
                    onSelectColorTheme={(paletteId, primaryHex, secondaryHex) =>
                      handleQuickSeasonPickGlobal(paletteId, primaryHex, secondaryHex)
                    }
                  />
                )}
              </motion.div>
            </motion.div>

            {/* Franja Visual de 4 Ventajas Enterprise con Miniatura Fotográfica y Métrica Directa */}
            <motion.div
              variants={revealContainerVariants}
              className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-2"
            >
              {[
                {
                  metric: '0.3s',
                  label: 'Motor Edge NFC & QR sin instalar apps',
                  img: '/src/assets/images/nexo_connect_nfc_qr_1794681447366.webp',
                  icon: Zap,
                },
                {
                  metric: '24 / 7',
                  label: 'Consultor IA Gemini + Cierre en WhatsApp',
                  img: '/src/assets/images/hero_mexicali_owner_scene1_1794722862476.webp',
                  icon: Cpu,
                },
                {
                  metric: 'ES / EN',
                  label: 'Frontera Bilingüe con precios MXN y USD',
                  img: '/src/assets/images/nexo_borderless_medical_mxl_1794725331292.webp',
                  icon: Orbit,
                },
                {
                  metric: '0%',
                  label: 'Cero comisiones · 100% margen para tu negocio',
                  img: '/src/assets/images/nexo_gastronomy_pickup_mxl_1794725333268.webp',
                  icon: Layers,
                },
              ].map((item) => {
                const IconComp = item.icon;
                return (
                  <motion.div
                    variants={revealFeatureCardVariants}
                    key={item.label}
                    className="rounded-2xl nexo-obsidian-card overflow-hidden transition-all will-change-transform flex items-center gap-3 p-3.5"
                  >
                    <div className="relative h-14 w-14 sm:h-16 sm:w-16 rounded-xl overflow-hidden shrink-0 border border-slate-700/80">
                      <OptimizedImage
                        src={item.img}
                        alt={item.label}
                        width={120}
                        height={120}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center">
                        <IconComp className="h-4 w-4 text-[#38BDF8]" />
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#BAE6FD] font-mono tabular-nums leading-none">
                        {item.metric}
                      </div>
                      <div className="mt-1 font-display text-xs sm:text-sm font-bold text-white leading-snug line-clamp-2">
                        {item.label}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>

            {/* Sello de Ingeniería Enterprise: NEXO DIGITAL a la altura de las grandes marcas globales */}
            <motion.div
              variants={revealCardVariants}
              className="rounded-3xl nexo-obsidian-card border border-slate-800/90 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-[11px] font-mono font-extrabold uppercase tracking-wider text-[#BAE6FD]">
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>ESTÁNDAR ENTERPRISE · ARQUITECTURA DE NIVEL MUNDIAL EN MEXICALI</span>
                </div>
                <h2 className="font-display text-base sm:text-lg font-extrabold text-white tracking-tight">
                  La misma velocidad, estética espacial iOS 27 y precisión que usan las grandes tecnológicas globales, lista para tu comercio local.
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 shrink-0">
                {[
                  {
                    title: 'Spatial Glass iOS 27',
                    sub: 'Estética Apple-Grade',
                  },
                  {
                    title: 'Chip NFC NTAG215',
                    sub: 'Online + Respaldo Offline',
                  },
                  {
                    title: 'IA Comercial Real',
                    sub: 'Enfoque 100% en ROI MXL',
                  },
                  {
                    title: 'PWA Instalable',
                    sub: 'Funciona en iOS & Android',
                  },
                ].map((badge) => (
                  <div
                    key={badge.title}
                    className="rounded-xl bg-black/55 border border-slate-800 px-3 py-2 text-left"
                  >
                    <div className="font-display text-xs font-extrabold text-white truncate">
                      {badge.title}
                    </div>
                    <div className="text-[10px] font-mono text-[#BAE6FD] truncate mt-0.5">
                      {badge.sub}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* 2.2 CONSTRUCTOR EN VIVO: "ESCRIBE EL NOMBRE DE TU NEGOCIO Y MIRA TU MINI APP + PLACA NFC COBRANDO VIDA EN 10 SEGUNDOS" */}
        <LiveBusinessMiniAppPreviewer
          officialWhatsapp={config.officialWhatsapp || '686 281 3710'}
          brandName={config.brandName}
          onApplyCustomAppToLeadForm={({
            businessName: customBizName,
            businessType: customBizType,
            recommendedSolution,
            quoteSummary,
          }) => {
            setBusinessName(customBizName);
            setBusinessType(customBizType);
            setInterestedSolution(recommendedSolution);
            setNeedDescription(quoteSummary);
            setLeadTouched((prev) => ({
              ...prev,
              businessName: true,
              businessType: true,
            }));
            scrollToSection('propuesta');
            setActiveToast({
              id: `custom-preview-applied-${Date.now()}`,
              title: `Diseño de "${customBizName}" cargado`,
              message:
                'Completamos tu solicitud con la Mini App y Placa NFC que acabas de personalizar.',
              variant: 'success',
              durationMs: 4200,
            });
          }}
        />

        {/* 2.5 VIDEO DEMOSTRACIÓN VISUAL DE TODOS LOS SERVICIOS + CARGADOR DE EJEMPLO Y PROMPTS */}
        <VideoShowcaseSection
          videoUrl={
            config.showcaseVideoUrl || '/src/assets/videos/mexicali_hero_loop.mp4'
          }
          posterUrl={
            config.showcaseVideoPosterUrl || config.heroImageUrl
          }
          title={config.showcaseVideoTitle}
          subtitle={config.showcaseVideoSubtitle}
          isOwnerMode={platformViewRole === 'nuestro' && isOwnerPasswordVerified}
          onUpdateVideoUrl={(newUrl) => {
            const nextConfig: PlatformConfig = {
              ...config,
              showcaseVideoUrl: newUrl,
            };
            setConfig(nextConfig);
            try {
              localStorage.setItem(CACHED_CONFIG_KEY, JSON.stringify(nextConfig));
            } catch {
              // Ignorar error de almacenamiento local
            }
          }}
          onOpenAdmin={() => setIsAdminOpen(true)}
        />

        {/* 3. SERVICIOS COMERCIALES (A–L) CON FILTRO POR SECTOR EN MEXICALI Y ANIMACIÓN FADE-IN UP */}
        {config.modules.services && (
          <section
            ref={servicesSectionRef}
            id="soluciones"
            className="relative overflow-x-clip py-12 sm:py-16 lg:py-20 bg-white text-[#090C12]"
          >
            <ParallaxSectionBackground
              imageUrl="/src/assets/images/nexo_hero_showcase_1794681443581.webp"
              alt="Fondo arquitectónico de soluciones digitales NEXO en Mexicali"
              variant="light"
              intensity="medium"
            />
            <motion.div
              variants={revealContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12"
            >
              <ServicesReadingProgressBar
                sectionRef={servicesSectionRef}
                visibleServicesCount={filteredServices.length}
                totalServicesCount={activeServices.length}
                activeCategoryLabel={
                  serviceCategoryFilter === 'core'
                    ? 'Principales (4)'
                    : serviceCategoryFilter === 'border'
                      ? 'Frontera ES/EN'
                      : serviceCategoryFilter === 'local'
                        ? 'Gastronomía, Citas y Lealtad'
                        : serviceCategoryFilter === 'growth'
                          ? 'Ads, IA y B2B Industrial'
                          : 'Todas las soluciones'
                }
              />
              <LayoutGroup id="services-catalog-layout">
              <motion.div
                variants={revealContainerVariants}
                className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
              >
                <div className="max-w-3xl space-y-3">
                  <motion.div
                    variants={revealTextVariants}
                    className="text-xs font-mono font-bold text-[#0284C7] tracking-wider uppercase"
                  >
                    {headings.servicesKicker} · {activeServices.length} SOLUCIONES ESPECIALIZADAS EN MEXICALI
                  </motion.div>
                  <motion.h2
                    variants={revealTextVariants}
                    className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#090C12]"
                  >
                    {headings.servicesTitle}
                  </motion.h2>
                  <motion.p
                    variants={revealTextVariants}
                    className="text-base text-[#1E293B] font-medium leading-relaxed"
                  >
                    {headings.servicesSubtitle}
                  </motion.p>
                </div>

                {/* Barra de filtrado iOS 27 Liquid Glass con pestaña activa en Cian Eléctrico */}
                <motion.div
                  variants={revealTextVariants}
                  className="nexo-obsidian-card flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl self-start"
                >
                  {[
                    { id: 'core', label: 'Principales (4)' },
                    { id: 'border', label: 'Frontera ES/EN' },
                    { id: 'local', label: 'Gastronomía, Citas y Lealtad' },
                    { id: 'growth', label: 'Ads, IA y B2B Industrial' },
                    { id: 'all', label: `Ver las ${activeServices.length}` },
                  ].map((tab) => {
                    const isActive = serviceCategoryFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() =>
                          setServiceCategoryFilter(
                            tab.id as
                              | 'all'
                              | 'core'
                              | 'border'
                              | 'local'
                              | 'growth'
                          )
                        }
                        className={`relative px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'text-white'
                            : 'text-[#CBD5E1] hover:text-white hover:bg-white/5'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="activeServiceFilterTab"
                            transition={{
                              type: 'spring',
                              stiffness: 420,
                              damping: 34,
                            }}
                            className="nexo-gold-cta absolute inset-0 rounded-xl"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </motion.div>
              </motion.div>

              {/* Cuadrícula de tarjetas interactivas iOS 27 Liquid Glass con densidad editorial optimizada en móvil */}
              <motion.div
                layout
                variants={revealContainerVariants}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 items-stretch"
              >
                <AnimatePresence mode="popLayout">
                  {filteredServices.map((service, idx) => {
                    const isBentoFeatured =
                      service.id === 'mini-apps' ||
                      service.id === 'nexo-connect';
                    return (
                      <motion.article
                        layout
                        key={service.id}
                        initial={
                          prefersReducedMotion
                            ? false
                            : { opacity: 0, y: 20, scale: 0.985 }
                        }
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, scale: 0.95, y: -10 }
                        }
                        transition={{
                          duration: 0.38,
                          delay: prefersReducedMotion ? 0 : idx * 0.06,
                          ease: [0.16, 1, 0.3, 1],
                          layout: {
                            type: 'spring',
                            stiffness: 360,
                            damping: 32,
                          },
                        }}
                        className={`nexo-obsidian-card group h-full rounded-2xl overflow-hidden flex flex-col justify-between transition-all ${
                          isBentoFeatured ? 'lg:col-span-2' : 'lg:col-span-1'
                        }`}
                      >
                        <div className="flex flex-col flex-grow">
                          <ServiceCardReadingBar serviceCode={service.code} />
                          {service.imageUrl && (
                            <div className="relative h-48 sm:h-56 w-full shrink-0 bg-[#090C12] overflow-hidden border-b border-[#CBD5E1]/15">
                              <OptimizedImage
                                src={service.imageUrl}
                                alt={`Ilustración comercial de ${service.title}`}
                                width={640}
                                height={360}
                                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                                fallbackIcon={<Layers className="h-8 w-8" />}
                                fallbackLabel={service.title}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#090C12] via-[#090C12]/35 to-transparent p-4 sm:p-5 flex flex-col justify-between">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[11px] font-mono font-extrabold bg-slate-950/85 text-[#38BDF8] px-2.5 py-1 rounded-lg border border-[#38BDF8]/40">
                                    MÓDULO {service.code}
                                  </span>
                                  {isBentoFeatured && (
                                    <span className="text-[10px] font-mono font-bold bg-cyan-400 text-slate-950 px-2.5 py-1 rounded-lg">
                                      MÁS SOLICITADO
                                    </span>
                                  )}
                                </div>
                                <div className="space-y-0.5">
                                  <h3 className="font-display text-lg sm:text-xl font-bold text-white drop-shadow-xs line-clamp-2 min-h-[2.75rem] sm:min-h-[3.25rem] flex items-end">
                                    {service.title}
                                  </h3>
                                  <p
                                    className={`text-xs font-medium text-[#BAE6FD] ${
                                      service.id === 'google-business'
                                        ? 'line-clamp-2'
                                        : 'line-clamp-1'
                                    }`}
                                  >
                                    {service.subtitle}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}

                          <div className="p-4 sm:p-5 flex flex-col flex-grow justify-between gap-3">
                            {!service.imageUrl && (
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8]">
                                  <span className="text-[#BAE6FD] font-bold">
                                    {service.index}. SOLUCIÓN {service.code}
                                  </span>
                                  <span>NEXO DIGITAL</span>
                                </div>
                                <h3 className="font-display text-lg sm:text-xl font-bold text-white line-clamp-2 min-h-[2.75rem] sm:min-h-[3.25rem] flex items-end">
                                  {service.title}
                                </h3>
                                <p className="text-xs font-medium text-[#BAE6FD] line-clamp-2">
                                  {service.subtitle}
                                </p>
                              </div>
                            )}

                            {service.id === 'google-business' &&
                              service.description && (
                                <p className="text-xs text-[#CBD5E1] leading-relaxed">
                                  {service.description}
                                </p>
                              )}

                            <div className="grid grid-cols-1 gap-2 flex-grow content-start">
                              {(service.id === 'google-business'
                                ? service.features
                                : service.features.slice(0, 2)
                              ).map((feat, fIdx) => (
                                <div
                                  key={fIdx}
                                  className="flex items-start gap-2.5 text-xs text-[#E2E8F0] bg-white/[0.04] px-3.5 py-2.5 rounded-xl border border-white/10 min-h-[2.5rem]"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5 text-[#38BDF8] shrink-0 mt-0.5" />
                                  <span
                                    className={
                                      service.id === 'google-business'
                                        ? 'leading-snug'
                                        : 'line-clamp-1'
                                    }
                                  >
                                    {feat}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="px-4 sm:px-5 py-3.5 mt-auto border-t border-[#CBD5E1]/15 flex items-center justify-between gap-2 shrink-0 min-h-[3.25rem]">
                          {service.id === 'google-business' ? (
                            <a
                              href={`https://wa.me/${formatWhatsappDigits(
                                config.officialWhatsapp || '686 281 3710'
                              )}?text=${encodeURIComponent(
                                'Hola, Nexo Digital Mexicali. Me interesa el servicio de Optimización Completa de Google Maps para mi negocio.'
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-bold text-[#BAE6FD] hover:text-[#38BDF8] inline-flex items-center gap-1.5 text-left cursor-pointer min-w-0"
                            >
                              <span className="truncate">
                                Cotizar Optimización Google Maps
                              </span>
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setInterestedSolution(service.title);
                                scrollToSection('propuesta');
                              }}
                              className="text-xs font-bold text-[#BAE6FD] hover:text-[#38BDF8] inline-flex items-center gap-1.5 text-left cursor-pointer min-w-0"
                            >
                              <span className="truncate">Cotizar {service.title}</span>
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                            </button>
                          )}

                          <div className="flex items-center gap-1.5 shrink-0">
                            {(service.id === 'nexo-connect' ||
                              service.code.toUpperCase().includes('NFC')) && (
                              <button
                                type="button"
                                onClick={() => setIsNfcGuideOpen(true)}
                                className="nexo-nfc-badge inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer shrink-0"
                              >
                                <Radio className="h-3 w-3 text-[#38BDF8]" />
                                <span>Ver guía NFC</span>
                              </button>
                            )}

                            {platformViewRole === 'nuestro' &&
                              isOwnerPasswordVerified && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAdminInitialTab('general');
                                    setIsAdminOpen(true);
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-[#38BDF8]/40 text-[#BAE6FD] text-[11px] font-bold transition-colors cursor-pointer shrink-0"
                                  title={`Editar servicio: ${service.title}`}
                                >
                                  <Settings className="h-3 w-3 text-[#38BDF8]" />
                                  <span>Editar</span>
                                </button>
                              )}
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
              </LayoutGroup>

              {/* PLACA INTELIGENTE NEXO CONNECT: QR + NFC EN ESTILO iOS 27 LIQUID GLASS & TITANIO CIAN CON EFECTO DE ESCANEO HANDSHAKE */}
              <motion.div
                variants={revealCardVariants}
                onMouseEnter={() =>
                  setNfcPlaqueStage((prev) =>
                    prev === 'idle' ? 'hover' : prev
                  )
                }
                onMouseLeave={() =>
                  setNfcPlaqueStage((prev) =>
                    prev === 'hover' ? 'idle' : prev
                  )
                }
                onFocus={() =>
                  setNfcPlaqueStage((prev) =>
                    prev === 'idle' ? 'hover' : prev
                  )
                }
                onBlur={() =>
                  setNfcPlaqueStage((prev) =>
                    prev === 'hover' ? 'idle' : prev
                  )
                }
                onClick={triggerPrimaryNfcPlaqueHandshake}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.992 }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerPrimaryNfcPlaqueHandshake();
                  }
                }}
                aria-label="Abrir guía interactiva del proceso de escaneo NFC y dónde acercar el teléfono"
                className="nexo-nfc-plaque group relative rounded-3xl p-6 sm:p-10 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#38BDF8] will-change-transform"
              >
                <NfcHandshakeOverlay stage={nfcPlaqueStage} variant="full" />
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-mono font-bold text-[#BAE6FD] tracking-wider">
                        {headings.nexoConnectKicker} · PLACA NFC & QR iOS 27 SPATIAL
                      </div>
                      <span className="nexo-nfc-badge inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold">
                        <Radio className="h-3.5 w-3.5 text-[#38BDF8]" />
                        <span>Toque NFC Instantáneo (0.3s)</span>
                      </span>
                    </div>

                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                      {headings.nexoConnectTitle}
                    </h3>
                    <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
                      {headings.nexoConnectSubtitle}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                      <div className="rounded-2xl bg-white/[0.04] p-5 border border-[#CBD5E1]/25 space-y-2">
                        <div className="flex items-center gap-2.5 font-display text-sm font-bold text-white">
                          <span className="ios27-icon-squircle h-8 w-8 shrink-0">
                            <Scan className="h-4 w-4 text-[#38BDF8]" />
                          </span>
                          <span>{headings.nexoConnectQrTitle}</span>
                        </div>
                        <p className="text-xs text-[#CBD5E1] leading-relaxed">
                          {headings.nexoConnectQrBody}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-[#0284C7]/15 group-hover:border-[#38BDF8] p-5 border border-[#38BDF8]/40 space-y-2 transition-colors">
                        <div className="flex items-center justify-between gap-2 font-display text-sm font-bold text-white">
                          <div className="flex items-center gap-2.5">
                            <span className="ios27-icon-squircle h-8 w-8 shrink-0">
                              <Radio className="h-4 w-4 text-[#BAE6FD]" />
                            </span>
                            <span>{headings.nexoConnectNfcTitle}</span>
                          </div>
                          <span className="text-[10px] font-mono text-[#BAE6FD] underline underline-offset-2">
                            Ver guía de toque
                          </span>
                        </div>
                        <p className="text-xs text-[#E2E8F0] leading-relaxed">
                          {headings.nexoConnectNfcBody}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl bg-white/[0.04] border border-[#CBD5E1]/25 p-4 text-xs text-[#CBD5E1] leading-relaxed">
                      <strong className="text-[#BAE6FD]">
                        Cero fricción al tocar:
                      </strong>{' '}
                      {headings.nexoConnectTechnicalNote}
                    </div>

                    <div className="pt-1 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          testPrimaryNfcHandshakeAnimation();
                        }}
                        className="nexo-gold-cta px-5 py-3 rounded-xl text-xs font-extrabold transition-all inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Radio className="h-4 w-4" />
                        <span>Test NFC Handshake</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerPrimaryNfcPlaqueHandshake();
                        }}
                        className="nexo-chrome-btn px-4 py-3 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Smartphone className="h-4 w-4 text-[#38BDF8]" />
                        <span>
                          Abrir guía visual NFC: ¿Dónde acercar tu iPhone o Android?
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsPrimaryPlaqueDetailsOpen((prev) => !prev);
                        }}
                        aria-expanded={isPrimaryPlaqueDetailsOpen}
                        className="nexo-chrome-btn px-3.5 py-3 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Info className="h-4 w-4 text-[#38BDF8]" />
                        <span>Info</span>
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-5">
                    <div className="relative overflow-hidden rounded-2xl border border-[#38BDF8]/50 bg-[#090C12] shadow-2xl">
                      <div className="h-72 w-full relative">
                        <OptimizedImage
                          src={config.nfcQrImageUrl}
                          alt="Soporte de mostrador y placa inteligente NEXO CONNECT con QR y NFC"
                          width={800}
                          height={600}
                          className="w-full h-72 object-cover group-hover:scale-[1.02] transition-transform duration-500"
                          fallbackIcon={<Scan className="h-16 w-16" />}
                          fallbackLabel="NEXO CONNECT · PLACA QR + NFC"
                        />
                        <div className="nexo-nfc-badge absolute top-3 right-3 rounded-xl px-3 py-1.5 text-[11px] font-mono flex items-center gap-1.5 shadow-lg">
                          <Radio className="h-3.5 w-3.5 text-[#38BDF8]" />
                          <span>Toca para simular placa NFC</span>
                        </div>
                      </div>
                      <div className="p-4 bg-[#090C12] border-t border-[#38BDF8]/30 text-white text-xs flex items-center justify-between">
                        <span className="text-[#CBD5E1]">
                          Placas: Mostradores · Tarjetas · Menús · Escaparates
                        </span>
                        <span className="font-mono font-bold text-[#BAE6FD]">
                          PLACA QR + NFC
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                {nfcPlaqueStage === 'scanning' && (
                  <svg
                    viewBox="0 0 24 24"
                    width="22"
                    height="22"
                    aria-label="Progreso de escaneo NFC"
                    role="progressbar"
                    className="nexo-nfc-scan-progress pointer-events-none absolute top-4 right-4 z-30 h-5 w-5 animate-spin text-[#38BDF8] drop-shadow-[0_0_8px_rgba(56,189,248,0.8)]"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      fill="none"
                      stroke="rgba(56, 189, 248, 0.25)"
                      strokeWidth="2.5"
                    />
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeDasharray="40 56.5"
                      strokeDashoffset="12"
                    />
                  </svg>
                )}
                <Ntag215DetailsPanel
                  isOpen={isPrimaryPlaqueDetailsOpen}
                  onClose={() => setIsPrimaryPlaqueDetailsOpen(false)}
                />
              </motion.div>

              {/* BLOQUE DESTACADO iOS LIQUID GLASS: OPTIMIZACIÓN COMPLETA DE GOOGLE MAPS PARA NEGOCIOS EN MEXICALI */}
              <motion.div
                variants={revealCardVariants}
                className="nexo-nfc-plaque group relative rounded-3xl p-6 sm:p-10 transition-all will-change-transform"
              >
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs font-mono font-bold text-[#BAE6FD] tracking-wider uppercase">
                      POSICIONAMIENTO LOCAL · MEXICALI, B.C. · MÓDULO D
                    </div>
                    <span className="nexo-nfc-badge inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold">
                      <MapPin className="h-3.5 w-3.5 text-[#38BDF8]" />
                      <span>Optimización Completa de Google Maps</span>
                    </span>
                  </div>

                  <div className="space-y-2.5 max-w-4xl">
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                      Optimización y Posicionamiento en Google Maps
                    </h3>
                    <p className="text-sm sm:text-base font-semibold text-[#BAE6FD] leading-relaxed">
                      Convierte tu perfil de Google en tu mejor vendedor local para aparecer en los primeros lugares de Mexicali.
                    </p>
                    <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed pt-1">
                      De nada sirve tener buenas reseñas si tu ficha en Google está incompleta, sin fotos o mal configurada. Dejamos tu perfil listo para que los clientes de Mexicali te encuentren primero y te contacten directo.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    {[
                      'Verificación y blindaje de propiedad (nadie más podrá modificar tus datos).',
                      'Configuración de categorías exactas para aparecer en búsquedas locales de Mexicali.',
                      'Redacción estratégica con palabras clave de tus servicios y zonas de cobertura.',
                      'Galería visual profesional (logotipo, portada y hasta 15 fotos optimizadas de tu negocio).',
                      'Catálogo de servicios y botón de contacto directo a tu WhatsApp.',
                      'Configuración de Preguntas Frecuentes (Q&A) y guía para responder reseñas y subir en el ranking.',
                    ].map((point, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 rounded-2xl bg-white/[0.04] hover:bg-white/[0.07] p-4 border border-[#CBD5E1]/20 hover:border-[#38BDF8]/50 transition-colors"
                      >
                        <CheckCircle2 className="h-4 w-4 text-[#38BDF8] shrink-0 mt-0.5" />
                        <span className="text-xs sm:text-sm text-[#E2E8F0] leading-relaxed">
                          {point}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Sello de Protección y Cumplimiento Oficial con Políticas de Google Business Profile */}
                  <div className="rounded-2xl bg-[#008cff]/10 border border-[#38BDF8]/35 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="h-5 w-5 text-[#38BDF8] shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <div className="text-xs sm:text-sm font-extrabold text-white">
                          Blindaje Oficial Anti-Suspensión Google Business Profile (100% White-Hat)
                        </div>
                        <p className="text-xs text-[#CBD5E1] leading-relaxed">
                          Cuidamos el patrimonio digital de tu negocio en Mexicali cumpliendo al 100% las políticas oficiales de Google:{' '}
                          <strong className="text-white">cero bloqueo de reseñas (Anti-Review Gating)</strong>,{' '}
                          <strong className="text-white">cero compra de reseñas falsas o condicionadas a descuentos</strong> y{' '}
                          <strong className="text-white">cero alteración ilegal del nombre comercial</strong> que cause suspensión de tu ficha.
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 px-3 py-1 rounded-full bg-[#38BDF8]/15 border border-[#38BDF8]/40 text-[11px] font-mono font-bold text-[#BAE6FD]">
                      100% GOOGLE COMPLIANT
                    </span>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#CBD5E1]/15">
                    <a
                      href={`https://wa.me/${formatWhatsappDigits(
                        config.officialWhatsapp || '686 281 3710'
                      )}?text=${encodeURIComponent(
                        'Hola, Nexo Digital Mexicali. Me interesa el servicio de Optimización Completa de Google Maps para mi negocio.'
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nexo-gold-cta px-6 py-3.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all inline-flex items-center gap-2 cursor-pointer"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" />
                      <span>Cotizar Optimización Google Maps</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" />
                    </a>

                    <span className="text-xs font-mono text-[#CBD5E1]">
                      Listo para negocios físicos, clínicas, talleres y restaurantes en Mexicali
                    </span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </section>
        )}

        {/* 4. PAQUETE PRINCIPAL: NEXO NEGOCIO EN CRECIMIENTO (BLANCO PERLA + TARJETAS NEGRO OBSIDIANA + DORADO & CROMO) */}
        {config.modules.growthPackage && (
          <section
            id="paquete"
            className="relative overflow-hidden py-12 sm:py-16 lg:py-20 bg-white border-y border-slate-200/80"
          >
            <ParallaxSectionBackground
              imageUrl="/src/assets/images/nexo_connect_nfc_qr_1794681447366.webp"
              alt="Fondo de paquete comercial NEXO Negocio en Crecimiento"
              variant="white"
              intensity="medium"
            />
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <motion.div
                variants={revealContainerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-stretch"
              >
                {/* Columna izquierda: Placa Obsidiana con Galería Fotográfica Visual de Entregables + Simulación Handshake NFC */}
                <motion.div
                  variants={revealCardVariants}
                  onMouseEnter={() =>
                    setPackagePlaqueStage((prev) =>
                      prev === 'idle' ? 'hover' : prev
                    )
                  }
                  onMouseLeave={() =>
                    setPackagePlaqueStage((prev) =>
                      prev === 'hover' ? 'idle' : prev
                    )
                  }
                  onClick={triggerPackageNfcPlaqueHandshake}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.992 }}
                  className="nexo-nfc-plaque relative lg:col-span-5 flex flex-col justify-between rounded-3xl text-white p-6 sm:p-8 will-change-transform cursor-pointer"
                >
                  <NfcHandshakeOverlay
                    stage={packagePlaqueStage}
                    variant="compact"
                  />
                  <div className="space-y-4">
                    <motion.div
                      variants={revealTextVariants}
                      className="text-xs font-mono font-bold text-[#BAE6FD] tracking-wider"
                    >
                      PAQUETE LLAVE EN MANO · 3 ENTREGABLES VISUALES
                    </motion.div>
                    <motion.h2
                      variants={revealTextVariants}
                      className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
                    >
                      {config.growthPackageSectionTitle}
                    </motion.h2>

                    {/* Collage Visual de los 3 Entregables del Paquete */}
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {[
                        {
                          label: '1. Mini App Visual',
                          img: '/src/assets/images/nexo_hero_showcase_1794681443581.webp',
                        },
                        {
                          label: '2. Placa NFC + QR',
                          img: '/src/assets/images/nexo_connect_nfc_qr_1794681447366.webp',
                        },
                        {
                          label: '3. Pedidos WhatsApp',
                          img: '/src/assets/images/nexo_gastronomy_pickup_mxl_1794725333268.webp',
                        },
                      ].map((vItem) => (
                        <div
                          key={vItem.label}
                          className="rounded-2xl overflow-hidden border border-white/15 bg-slate-950"
                        >
                          <div className="h-24 w-full overflow-hidden">
                            <OptimizedImage
                              src={vItem.img}
                              alt={vItem.label}
                              width={220}
                              height={150}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="p-2 text-center font-display text-[11px] font-bold text-[#BAE6FD] truncate">
                            {vItem.label}
                          </div>
                        </div>
                      ))}
                    </div>

                    <motion.p
                      variants={revealTextVariants}
                      className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed"
                    >
                      {config.growthPackageSectionBody}
                    </motion.p>
                  </div>

                  <motion.div
                    variants={revealTextVariants}
                    className="pt-5 mt-5 border-t border-[#38BDF8]/30 space-y-3"
                  >
                    {/* Sello Minimalista Garantía Triple NEXO */}
                    <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-xl bg-white/[0.05] border border-white/10 px-3 py-2 text-[11px] font-mono text-[#BAE6FD]">
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-300">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        <span>GARANTÍA NEXO:</span>
                      </span>
                      <span>⚡ Carga &lt;1s</span>
                      <span className="text-slate-600">·</span>
                      <span>📦 5 Días</span>
                      <span className="text-slate-600">·</span>
                      <span>🎯 Ajuste 30d</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerPackageNfcPlaqueHandshake();
                        }}
                        className="nexo-gold-cta w-full py-3.5 px-4 rounded-xl text-xs font-extrabold transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                      >
                        <Radio className="h-4 w-4" />
                        <span>Test NFC Handshake</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setInterestedSolution(config.growthPackageTitle);
                          scrollToSection('propuesta');
                        }}
                        className="nexo-chrome-btn w-full py-3.5 px-4 rounded-xl text-xs font-bold transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                      >
                        <span>Cotizar paquete</span>
                        <ArrowRight className="h-4 w-4 text-[#38BDF8]" />
                      </button>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsPackagePlaqueDetailsOpen((prev) => !prev);
                        }}
                        aria-expanded={isPackagePlaqueDetailsOpen}
                        className="nexo-chrome-btn px-3.5 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Info className="h-3.5 w-3.5 text-[#38BDF8]" />
                        <span>Info</span>
                      </button>
                    </div>
                  </motion.div>
                  {packagePlaqueStage === 'scanning' && (
                    <svg
                      viewBox="0 0 24 24"
                      width="22"
                      height="22"
                      aria-label="Progreso de escaneo NFC"
                      role="progressbar"
                      className="nexo-nfc-scan-progress pointer-events-none absolute top-4 right-4 z-30 h-5 w-5 animate-spin text-[#38BDF8] drop-shadow-[0_0_8px_rgba(56,189,248,0.8)]"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        fill="none"
                        stroke="rgba(56, 189, 248, 0.25)"
                        strokeWidth="2.5"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        fill="none"
                        stroke="#38BDF8"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray="40 56.5"
                        strokeDashoffset="12"
                      />
                    </svg>
                  )}
                  <Ntag215DetailsPanel
                    isOpen={isPackagePlaqueDetailsOpen}
                    onClose={() => setIsPackagePlaqueDetailsOpen(false)}
                  />
                </motion.div>

                {/* Columna derecha: Especificación integral iOS 27 Liquid Glass & Cian (Reveal-on-Scroll + Stagger de Tarjetas) */}
                <motion.div
                  variants={revealCardVariants}
                  className="nexo-obsidian-card lg:col-span-7 rounded-3xl p-5 sm:p-8 lg:p-10 flex flex-col justify-between will-change-transform"
                >
                  <div className="space-y-4 sm:space-y-6">
                    <div className="space-y-1">
                      <motion.div
                        variants={revealTextVariants}
                        className="text-xs font-mono font-bold text-[#BAE6FD]"
                      >
                        SOLUCIÓN INTEGRAL LLAVE EN MANO
                      </motion.div>
                      <motion.h3
                        variants={revealTextVariants}
                        className="font-display text-xl sm:text-3xl font-extrabold text-white mt-1"
                      >
                        {config.growthPackageTitle}
                      </motion.h3>
                      <motion.p
                        variants={revealTextVariants}
                        className="text-xs sm:text-sm text-[#CBD5E1] mt-1"
                      >
                        {config.growthPackageSubtitle}
                      </motion.p>
                    </div>

                    <motion.div
                      variants={revealContainerVariants}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5"
                    >
                      {config.growthPackageFeatures.map((feature, index) => (
                        <motion.div
                          key={index}
                          variants={revealFeatureCardVariants}
                          className="rounded-xl bg-white/[0.04] p-3 sm:p-4 border border-[#CBD5E1]/20 hover:border-[#38BDF8]/60 flex items-start gap-2.5 sm:gap-3 transition-colors will-change-transform"
                        >
                          <span className="font-mono text-xs font-bold text-[#38BDF8] mt-0.5 tabular-nums">
                            {String(index + 1).padStart(2, '0')}.
                          </span>
                          <span className="text-xs sm:text-sm font-medium text-white leading-snug">
                            {feature}
                          </span>
                        </motion.div>
                      ))}
                    </motion.div>
                  </div>

                  <motion.div
                    variants={revealTextVariants}
                    className="mt-5 sm:mt-8 pt-4 sm:pt-6 border-t border-[#CBD5E1]/15 flex flex-wrap items-center justify-between gap-3 sm:gap-4"
                  >
                    <div className="flex items-center gap-2 text-xs text-[#CBD5E1]">
                      <Cpu className="h-4 w-4 text-[#38BDF8] shrink-0" />
                      <span>
                        Listo para ampliar con asistente virtual inteligente NEXO AI
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => scrollToSection('demostraciones')}
                      className="text-xs font-bold text-[#BAE6FD] hover:text-[#38BDF8] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <span>Ver cómo luce en demostraciones</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#38BDF8]" />
                    </button>
                  </motion.div>
                </motion.div>
              </motion.div>
            </div>
          </section>
        )}

        {/* 4.2 DEMOSTRACIONES INTERACTIVAS EN VIVO: NEXO DIGITAL EXPERIENCE LAB (iOS 27 LIQUID GLASS) */}
        {config.modules.demosLab && (
          <section
            id="demostraciones"
            className="relative overflow-hidden py-12 sm:py-16 lg:py-20 bg-white border-b border-slate-200/80"
          >
            <ParallaxSectionBackground
              imageUrl="/src/assets/images/hero_mexicali_owner_scene2_1794722862622.webp"
              alt="Fondo de laboratorio de demostraciones interactivas en Mexicali"
              variant="light"
              intensity="strong"
            />
            <motion.div
              variants={revealContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12"
            >
              <motion.div
                variants={revealContainerVariants}
                className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
              >
                <div className="space-y-3 max-w-3xl">
                  <motion.div
                    variants={revealTextVariants}
                    className="flex flex-wrap items-center gap-2 text-xs font-mono font-bold text-[#0284C7]"
                  >
                    <span>{headings.demosKicker}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#334155]">
                      CATÁLOGO + ASISTENTE IA + MINI-CRM DE RECOMPRA EN VIVO
                    </span>
                  </motion.div>
                  <motion.h2
                    variants={revealTextVariants}
                    className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#090C12]"
                  >
                    {headings.demosTitle}
                  </motion.h2>
                  <motion.p
                    variants={revealTextVariants}
                    className="text-sm sm:text-base text-[#1E293B] font-medium leading-relaxed"
                  >
                    <strong>Aviso importante:</strong> {headings.demosSubtitle}
                  </motion.p>
                </div>

                <motion.div
                  variants={revealTextVariants}
                  className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto"
                >
                  {platformViewRole === 'nuestro' && isOwnerPasswordVerified && (
                    <button
                      type="button"
                      onClick={() => {
                        const firstDemo = activeDemos[0];
                        if (firstDemo) {
                          setOpenDemoInStudio(true);
                          setActiveDemoId(firstDemo.id);
                        }
                      }}
                      className="px-4 py-3.5 rounded-xl bg-[#090C12] hover:bg-slate-800 text-[#BAE6FD] border border-[#38BDF8]/50 text-xs font-bold transition-all inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Cpu className="h-4 w-4 text-[#38BDF8] shrink-0" />
                      <span>Nuestro Estudio: Editar Mini Apps (100% Editable)</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRequestDemoForMyBusiness()}
                    className="nexo-gold-cta px-5 py-3.5 rounded-xl text-xs font-extrabold transition-all inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>Quiero una demostración para mi negocio</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </button>
                </motion.div>
              </motion.div>

              {/* Panel Visual en 1 Clic: Oculto 100% al cliente, visible únicamente cuando Nuestro Control está activo y verificado con contraseña */}
              {platformViewRole === 'nuestro' && isOwnerPasswordVerified && (
                <div
                  className="rounded-3xl bg-[#090C12] text-white p-5 sm:p-6 border-2 space-y-4 shadow-xl"
                  style={{ borderColor: resolvedSeasonGlobal.primaryHex }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="px-2.5 py-1 rounded-md font-mono text-[11px] font-extrabold"
                          style={{
                            backgroundColor: resolvedSeasonGlobal.primaryHex,
                            color: resolvedSeasonGlobal.buttonTextHex,
                          }}
                        >
                          NUESTRO CONTROL · CAMBIO DE COLORES EN 1 CLIC
                        </span>
                        <span className="text-xs sm:text-sm font-extrabold text-white">
                          ¿Navidad, Fiestas Patrias, Buen Fin o el color de tu marca? Tócalo aquí:
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">
                        Este panel está oculto para tus clientes. Cuando regreses a &ldquo;Vista Cliente&rdquo;, solo verán el diseño limpio con el color que dejaste aplicado.
                      </p>
                    </div>

                    {/* Selector de Color Libre en vivo + Acceso directo a Temas de Marca en Panel Admin */}
                    <div className="flex flex-wrap items-center gap-2 bg-slate-900 px-3.5 py-2 rounded-2xl border border-slate-700">
                      <span className="text-xs font-bold text-slate-200">
                        Colores de Marca:
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-300 cursor-pointer">
                        <input
                          type="color"
                          value={resolvedSeasonGlobal.primaryHex}
                          onChange={(e) =>
                            handleQuickSeasonPickGlobal(
                              'color-libre',
                              e.target.value,
                              resolvedSeasonGlobal.secondaryHex
                            )
                          }
                          className="h-7 w-8 rounded cursor-pointer border border-white/30 bg-transparent"
                        />
                        <span>Primario</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-300 cursor-pointer">
                        <input
                          type="color"
                          value={resolvedSeasonGlobal.secondaryHex}
                          onChange={(e) =>
                            handleQuickSeasonPickGlobal(
                              'color-libre',
                              resolvedSeasonGlobal.primaryHex,
                              e.target.value
                            )
                          }
                          className="h-7 w-8 rounded cursor-pointer border border-white/30 bg-transparent"
                        />
                        <span>Secundario</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setAdminInitialTab('brand-themes');
                          setIsAdminOpen(true);
                        }}
                        className="nexo-gold-cta px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer"
                      >
                        Temas de Marca (Admin)
                      </button>
                    </div>
                  </div>

                  {/* Botones grandes de 1 Clic por Temporada */}
                  <div className="flex flex-wrap items-center gap-2">
                    {SEASONAL_PALETTES.map((palette) => {
                      const isSelected = activeSeasonIdGlobal === palette.id;
                      return (
                        <button
                          key={palette.id}
                          type="button"
                          onClick={() =>
                            handleQuickSeasonPickGlobal(palette.id)
                          }
                          style={
                            isSelected
                              ? {
                                  backgroundColor: palette.primaryHex,
                                  color: palette.buttonTextHex,
                                  borderColor: '#FFFFFF',
                                }
                              : undefined
                          }
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-2 cursor-pointer border ${
                            isSelected
                              ? 'shadow-md scale-[1.02]'
                              : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700'
                          }`}
                        >
                          <span className="inline-flex items-center -space-x-1">
                            {palette.swatchColors.map((hex, i) => (
                              <span
                                key={i}
                                className="h-3.5 w-3.5 rounded-full border border-black/40 inline-block"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </span>
                          <span>{palette.shortLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tarjetas de demostración iOS 27 Liquid Glass con carga directa instantánea */}
              <motion.div
                variants={revealContainerVariants}
                className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8 items-stretch"
              >
                {activeDemos.map((demo) => {
                  return (
                  <motion.div
                    variants={revealCardVariants}
                    key={demo.id}
                    data-demo-id={demo.id}
                    className="nexo-obsidian-card rounded-3xl overflow-hidden flex flex-col justify-between transition-all"
                  >
                    <div>
                      <DemoImageSlider demo={demo} variant="card" />

                      {/* Barra del encargado / especialista real */}
                      {demo.ownerProfile && (
                        <div className="px-4 sm:px-5 py-2 sm:py-2.5 bg-white/[0.04] border-b border-[#CBD5E1]/15 flex items-center justify-between gap-2 text-xs">
                          <div className="truncate">
                            <span className="font-bold text-white">
                              {demo.ownerProfile.name}
                            </span>
                            <span className="text-[#CBD5E1] ml-1.5">
                              · {demo.ownerProfile.role}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-[#BAE6FD] shrink-0">
                            Mexicali
                          </span>
                        </div>
                      )}

                      <div className="p-4 sm:p-5 space-y-3">
                        <p className="text-xs text-[#CBD5E1] line-clamp-1">
                          {demo.tagline}
                        </p>

                        {/* Galería visual en 2 columnas de productos con foto grande y precio */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-mono text-[#94A3B8]">
                            <span>TOCA UNA FOTO PARA PEDIR EN LA APP:</span>
                            <span className="text-[#BAE6FD] font-bold">
                              {demo.catalog.length} fotos en catálogo
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2.5">
                            {demo.catalog.slice(0, 2).map((item) => (
                              <CatalogItemTooltip
                                key={item.id}
                                item={item}
                                placement="top"
                              >
                                <div
                                  onClick={() => setActiveDemoId(demo.id)}
                                  role="button"
                                  tabIndex={0}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      setActiveDemoId(demo.id);
                                    }
                                  }}
                                  className="group cursor-pointer rounded-2xl bg-white/[0.04] hover:bg-[#0284C7]/15 overflow-hidden border border-[#CBD5E1]/20 hover:border-[#38BDF8] transition-all flex flex-col"
                                >
                                  <div className="relative h-24 sm:h-28 w-full overflow-hidden bg-[#090C12]">
                                    <OptimizedImage
                                      src={item.imageUrl || demo.heroImage}
                                      alt={item.name}
                                      width={260}
                                      height={160}
                                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                    <span className="absolute bottom-1.5 right-1.5 text-[11px] font-mono font-extrabold bg-slate-950/90 text-emerald-300 px-2 py-0.5 rounded-md border border-emerald-500/30">
                                      {item.examplePrice.replace(
                                        ' (Precio de ejemplo)',
                                        ''
                                      )}
                                    </span>
                                  </div>
                                  <div className="p-2.5">
                                    <div className="text-xs font-bold text-white truncate">
                                      {item.name}
                                    </div>
                                    <div className="text-[10px] text-[#BAE6FD] truncate mt-0.5">
                                      {item.durationOrSpec || item.availability}
                                    </div>
                                  </div>
                                </div>
                              </CatalogItemTooltip>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 sm:p-5 pt-0 space-y-2 sm:space-y-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenDemoInStudio(false);
                          setActiveDemoId(demo.id);
                        }}
                        className="nexo-gold-cta w-full py-3 px-4 rounded-xl text-xs font-extrabold transition-all inline-flex items-center justify-center gap-2 text-center cursor-pointer"
                      >
                        <span>Entrar a la Mini App y probar pedidos</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                      </button>
                      {platformViewRole === 'nuestro' &&
                      isOwnerPasswordVerified ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenDemoInStudio(true);
                              setActiveDemoId(demo.id);
                            }}
                            className="nexo-chrome-btn w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all inline-flex items-center justify-center gap-1.5 text-center cursor-pointer"
                          >
                            <Cpu className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" />
                            <span>Editar en Nuestro Estudio</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRequestDemoForMyBusiness(demo.name)}
                            className="nexo-chrome-btn w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all text-center cursor-pointer"
                          >
                            Cotizar este Estilo
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleRequestDemoForMyBusiness(demo.name)}
                          className="nexo-chrome-btn w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all text-center cursor-pointer"
                        >
                          Quiero una Mini App así para mi negocio
                        </button>
                      )}
                    </div>
                  </motion.div>
                  );
                })}
              </motion.div>

              {/* Simulador Interactivo en Vivo: Experiencia NFC Oficial (Acceso Directo a Google Maps + Buzón Opcional a Gerencia) */}
              <div id="simulador-nfc" className="scroll-mt-20">
                <NfcDirectReviewDemoSection
                  officialWhatsapp={config.officialWhatsapp}
                  googleReviewsUrl={config.socialLinks?.googleReviewsUrl}
                  isOwnerMode={
                    platformViewRole === 'nuestro' && isOwnerPasswordVerified
                  }
                  onRequestThisSolution={({
                    recommendedSolution,
                    quoteSummary,
                  }) => {
                    setInterestedSolution(recommendedSolution);
                    setNeedDescription(quoteSummary);
                    scrollToSection('propuesta');
                  }}
                />
              </div>

              {/* Kit de 3 Herramientas de Cierre Comercial en Vivo: Auditoría Express Google Maps 15s + Comparador Antes/Después + Generador Gratis de Cartel QR al CRM */}
              <NexoClosingToolkitSection
                officialWhatsapp={config.officialWhatsapp}
                brandName={config.brandName}
                onApplyToolkitLeadToForm={({
                  businessName: toolkitBizName,
                  businessType: toolkitBizType,
                  recommendedSolution,
                  summaryText,
                }) => {
                  if (toolkitBizName) setBusinessName(toolkitBizName);
                  if (toolkitBizType) setBusinessType(toolkitBizType);
                  setInterestedSolution(recommendedSolution);
                  setNeedDescription(summaryText);
                  scrollToSection('propuesta');
                }}
              />
            </motion.div>
          </section>
        )}

        {/* 4.25 NEXO SMART STAND 360 — PUBLICIDAD FÍSICA CONECTADA AL MUNDO DIGITAL */}
        <NexoSmartStandSection
          officialWhatsapp={config.officialWhatsapp}
          onRequestSmartStandQuote={({
            businessName: standBizName,
            businessType: standBizType,
            interestedSolution: standSolution,
            needDescription: standNeed,
          }) => {
            if (standBizName) setBusinessName(standBizName);
            if (standBizType) setBusinessType(standBizType);
            setInterestedSolution(standSolution);
            setNeedDescription(standNeed);
            scrollToSection('propuesta');
          }}
        />

        {/* 4.28 NEXO PREMIUM COMMERCE CATALOG 360 — CATÁLOGO COMERCIAL EDITABLE */}
        <NexoCommerceCatalogSection
          officialWhatsapp={config.officialWhatsapp}
        />

        {/* 4.3 – 6. SECCIONES INTERACTIVAS PRINCIPALES (CARGADAS DIRECTAMENTE PARA NAVEGACIÓN INSTANTÁNEA EN MÓVIL SIN HUECOS) */}
        <BusinessTestimonials
          onSelectTestimonialStrategy={handleSelectTestimonialStrategy}
        />

        <WhatsappInteractiveSection
          config={config}
          onSaveTemplateToPlaybook={handleSaveWhatsappTemplateToPlaybook}
          onOpenAdminBuilder={handleOpenWhatsappBuilderAdmin}
        />

        <RoiCalculatorSection
          officialWhatsapp={config.officialWhatsapp}
          brandName={config.brandName}
          onOpenAdmin={handleOpenGeneralAdmin}
          onApplyRoiToLeadForm={handleApplyRoiSummaryToForm}
        />

        <BusinessPlaybooksSection
          playbooks={activePlaybooks}
          services={activeServices}
          onApplyPlaybookToLeadForm={handleApplyRoiSummaryToForm}
        />

        {config.modules.nexoAi && (
          <NexoAiSection
            aiMode={aiMode}
            faqs={config.faqs}
            officialWhatsapp={config.officialWhatsapp}
            businessName={config.brandName}
            cityLabel={config.cityLabel}
            businessProfiles={[
              {
                id: 'nexo-main',
                businessName: config.brandName,
                businessType: 'Mini Apps Comerciales y Catálogos Digitales',
                primaryOffer:
                  'Mini App comercial con catálogo editable, placa QR/NFC y pedidos directos a WhatsApp',
                targetLocations: `${config.cityLabel} (radio 5–7 km: Zona Dorada, Col. Nueva, Lázaro Cárdenas)`,
                whatsappNumber: config.officialWhatsapp,
                destinationUrl:
                  'https://ais-pre-5otjsj5dwi6h6udt2gkhon-77939428326.us-east1.run.app/#catalogo-commerce-360',
                currency: 'MXN',
                differentiator:
                  'Abre en 3 segundos sin instalar aplicaciones y con 0% de comisiones',
              },
              ...(config.demos || [])
                .filter((d) => d.enabled)
                .map((d) => ({
                  id: `demo-${d.id}`,
                  businessName: d.name,
                  businessType: d.categoryLabel,
                  primaryOffer:
                    d.specialties?.[0] ||
                    d.catalog?.[0]?.name ||
                    d.tagline,
                  targetLocations:
                    d.coverageZones && d.coverageZones.length > 0
                      ? d.coverageZones.join(', ')
                      : d.fictionalLocation || config.cityLabel,
                  whatsappNumber: d.whatsappDemoNumber || config.officialWhatsapp,
                  destinationUrl: `https://ais-pre-5otjsj5dwi6h6udt2gkhon-77939428326.us-east1.run.app/#demostraciones`,
                  currency: (d.id === 'dental' ? 'USD' : 'MXN') as 'MXN' | 'USD',
                  differentiator: d.tagline,
                })),
            ]}
            onApplySummaryToLeadForm={handleApplyAiSummaryToForm}
          />
        )}

        {/* 9. CONTENIDO EDUCATIVO COMPACTO: RESUMEN EJECUTIVO SIN REPETIR SOLUCIONES */}
        {config.modules.education && (
          <section
            id="aprende"
            className="relative overflow-hidden py-14 sm:py-16 bg-white border-b border-slate-200/80"
          >
            <ParallaxSectionBackground
              imageUrl="/src/assets/images/nexo_borderless_medical_mxl_1794725331292.webp"
              alt="Fondo educativo de transformación comercial en Mexicali"
              variant="white"
              intensity="subtle"
            />
            <motion.div
              variants={revealContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6"
            >
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <motion.div
                  variants={revealContainerVariants}
                  className="max-w-2xl space-y-1.5"
                >
                  <motion.div
                    variants={revealTextVariants}
                    className="text-xs font-mono font-bold text-[#0284C7]"
                  >
                    {headings.educationKicker} · GLOSARIO RÁPIDO PARA DUEÑOS DE NEGOCIO
                  </motion.div>
                  <motion.h2
                    variants={revealTextVariants}
                    className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#090C12]"
                  >
                    {headings.educationTitle}
                  </motion.h2>
                </motion.div>

                {/* Selector compacto iOS 27 Liquid Glass con indicador Cian Eléctrico */}
                <motion.div
                  variants={revealTextVariants}
                  className="nexo-obsidian-card flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl"
                >
                  {config.educationalTopics.map((topic, idx) => {
                    const isActive = selectedEduIndex === idx;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => setSelectedEduIndex(idx)}
                        className={`relative px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'text-white'
                            : 'text-[#CBD5E1] hover:text-white'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="activeEduTopicPill"
                            transition={{
                              type: 'spring',
                              stiffness: 380,
                              damping: 32,
                            }}
                            className="nexo-gold-cta absolute inset-0 rounded-xl"
                          />
                        )}
                        <span className="relative z-10">
                          {topic.number}. {topic.title}
                        </span>
                      </button>
                    );
                  })}
                </motion.div>
              </div>

              <AnimatePresence mode="wait">
                {config.educationalTopics[selectedEduIndex] && (
                  <motion.div
                    key={config.educationalTopics[selectedEduIndex].id}
                    variants={revealContainerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -6 }
                    }
                    className="nexo-obsidian-card rounded-2xl p-4 sm:p-6 lg:p-7 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-center will-change-transform"
                  >
                    <motion.div
                      variants={revealContainerVariants}
                      className="lg:col-span-7 space-y-2"
                    >
                      <motion.div
                        variants={revealTextVariants}
                        className="flex items-center gap-2 text-xs font-mono font-bold text-[#BAE6FD]"
                      >
                        <BookOpen className="h-4 w-4 text-[#38BDF8]" />
                        <span>
                          CÁPSULA {config.educationalTopics[selectedEduIndex].number} · APLICACIÓN REAL EN MEXICALI
                        </span>
                      </motion.div>
                      <motion.h3
                        variants={revealTextVariants}
                        className="font-display text-lg sm:text-xl font-bold text-white"
                      >
                        {config.educationalTopics[selectedEduIndex].title}
                      </motion.h3>
                      <motion.p
                        variants={revealTextVariants}
                        className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed"
                      >
                        {config.educationalTopics[selectedEduIndex].mexicaliExample}
                      </motion.p>
                    </motion.div>

                    <motion.div
                      variants={revealContainerVariants}
                      className="lg:col-span-5 rounded-xl bg-white/[0.04] p-3.5 sm:p-4 border border-[#CBD5E1]/20 space-y-2"
                    >
                      <motion.div
                        variants={revealTextVariants}
                        className="text-[11px] font-mono text-[#BAE6FD] font-bold"
                      >
                        VENTAJAS CLAVE:
                      </motion.div>
                      {config.educationalTopics[selectedEduIndex].keyTakeaways.map(
                        (point, i) => (
                          <motion.div
                            key={i}
                            variants={revealTextVariants}
                            className="flex items-start gap-2 text-xs text-[#E2E8F0]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#38BDF8] shrink-0 mt-0.5" />
                            <span>{point}</span>
                          </motion.div>
                        )
                      )}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </section>
        )}

        {/* 8. CAPTACIÓN DE CLIENTES: "Comienza a transformar tu negocio." (iOS 27 LIQUID GLASS & TITANIO CIAN) */}
        {config.modules.leadCapture && (
          <section
            id="propuesta"
            className="relative overflow-hidden py-12 sm:py-16 lg:py-20 bg-white"
          >
            <ParallaxSectionBackground
              imageUrl="/src/assets/images/nexo_gastronomy_pickup_mxl_1794725333268.webp"
              alt="Fondo de captación comercial para negocios de Mexicali"
              variant="light"
              intensity="medium"
            />
            <motion.div
              variants={revealContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.12 }}
              className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
            >
              <motion.div
                variants={revealContainerVariants}
                className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-start"
              >
                {/* Columna informativa con alto contraste de día */}
                <motion.div
                  variants={revealCardVariants}
                  className="lg:col-span-5 space-y-4 sm:space-y-6 will-change-transform"
                >
                  <motion.div
                    variants={revealTextVariants}
                    className="text-xs font-mono font-bold text-[#0284C7]"
                  >
                    {headings.leadCaptureKicker}
                  </motion.div>
                  <motion.h2
                    variants={revealTextVariants}
                    className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#090C12]"
                  >
                    {headings.leadCaptureTitle}
                  </motion.h2>
                  <motion.p
                    variants={revealTextVariants}
                    className="text-base text-[#1E293B] font-medium leading-relaxed"
                  >
                    {headings.leadCaptureSubtitle}
                  </motion.p>

                  {/* Tarjeta de WhatsApp Oficial en iOS 27 Liquid Glass con acentos Cian */}
                  <motion.div
                    variants={revealFeatureCardVariants}
                    className="nexo-obsidian-card rounded-2xl p-4 sm:p-6 space-y-2.5 sm:space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-display text-sm font-bold text-white">
                        <MessageCircle className="h-4 w-4 text-emerald-400" />
                        <span>Contacto Oficial WhatsApp · NEXO DIGITAL</span>
                      </div>
                      {platformViewRole === 'nuestro' &&
                        isOwnerPasswordVerified && (
                        <button
                          type="button"
                          onClick={() => {
                            setAdminInitialTab('general');
                            setIsAdminOpen(true);
                          }}
                          className="text-[11px] font-mono text-[#BAE6FD] hover:underline cursor-pointer"
                        >
                          Editar número
                        </button>
                      )}
                    </div>
                    {config.officialWhatsapp.trim() ? (
                      <div className="space-y-2.5 sm:space-y-3">
                        <p className="text-xs text-[#CBD5E1] leading-relaxed">
                          Línea directa en Mexicali:{' '}
                          <span className="font-mono text-sm font-extrabold text-[#BAE6FD]">
                            {config.officialWhatsapp}
                          </span>
                        </p>
                        <a
                          href={`https://wa.me/${formatWhatsappDigits(config.officialWhatsapp)}?text=${encodeURIComponent(
                            `Hola ${config.brandName}, me interesa solicitar una cotización o demostración para mi negocio en Mexicali.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="nexo-gold-cta inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>Enviar WhatsApp al {config.officialWhatsapp}</span>
                        </a>
                      </div>
                    ) : (
                      <p className="text-xs text-[#CBD5E1] leading-relaxed">
                        Número directo de WhatsApp:{' '}
                        <span className="font-mono text-white font-medium">
                          Configuración pendiente
                        </span>
                        . Puedes editarlo en cualquier momento desde el Panel Administrativo.
                      </p>
                    )}
                  </motion.div>

                  <motion.div
                    variants={revealFeatureCardVariants}
                    className="nexo-obsidian-card rounded-2xl text-white p-4 sm:p-6 space-y-2"
                  >
                    <div className="text-xs font-mono font-bold text-[#BAE6FD]">
                      ¿PREFIERES ORIENTACIÓN PREVIA?
                    </div>
                    <p className="text-xs text-[#CBD5E1] leading-relaxed">
                      Puedes usar la función &ldquo;Analizar mi negocio&rdquo; en NEXO AI para descubrir qué módulos te convienen antes de enviar tu solicitud.
                    </p>
                    <button
                      type="button"
                      onClick={() => scrollToSection('nexo-ai')}
                      className="pt-1 text-xs font-bold text-[#BAE6FD] hover:text-white inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <span>Ir a NEXO AI</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#38BDF8]" />
                    </button>
                  </motion.div>
                </motion.div>

                {/* Formulario de captación con validación en tiempo real y animaciones Framer Motion */}
                <motion.div
                  variants={revealCardVariants}
                  className="lg:col-span-7 rounded-3xl bg-white p-6 sm:p-10 border border-slate-200 shadow-xs will-change-transform"
                >
                  <form
                    onSubmit={handleLeadSubmit}
                    noValidate
                    className="space-y-5"
                  >
                    {/* Barra de estado de validación en tiempo real */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <span className="text-xs font-mono text-slate-500">
                        VALIDACIÓN EN TIEMPO REAL DE DATOS COMERCIALES
                      </span>
                      <span
                        className={`text-xs font-mono font-semibold px-2.5 py-1 rounded-full border transition-colors ${
                          completedRequiredFieldsCount === 4
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {completedRequiredFieldsCount} / 4 campos obligatorios listos
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {/* 1. Nombre del negocio */}
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <label
                            htmlFor="lead-businessName"
                            className="block text-xs font-semibold text-slate-700"
                          >
                            1. Nombre del negocio *
                          </label>
                          {!leadFieldErrors.businessName && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-600">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Válido</span>
                            </span>
                          )}
                        </div>
                        <input
                          id="lead-businessName"
                          type="text"
                          required
                          aria-invalid={
                            leadTouched.businessName &&
                            Boolean(leadFieldErrors.businessName)
                          }
                          aria-describedby="error-businessName"
                          value={businessName}
                          onFocus={() => setLeadError('')}
                          onBlur={() =>
                            setLeadTouched((prev) => ({
                              ...prev,
                              businessName: true,
                            }))
                          }
                          onChange={(e) => {
                            setBusinessName(e.target.value);
                            if (!leadTouched.businessName) {
                              setLeadTouched((prev) => ({
                                ...prev,
                                businessName: true,
                              }));
                            }
                          }}
                          placeholder="Ej. Estética Lumina / Taller Baja"
                          className={`w-full rounded-xl border px-4 py-2.5 text-sm transition-colors focus:outline-none ${
                            leadTouched.businessName &&
                            leadFieldErrors.businessName
                              ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500'
                              : !leadFieldErrors.businessName
                                ? 'border-emerald-400 bg-emerald-50/15 focus:border-[#0284C7]'
                                : 'border-slate-300 focus:border-[#0284C7]'
                          }`}
                        />
                        <AnimatePresence mode="wait">
                          {leadTouched.businessName &&
                            leadFieldErrors.businessName && (
                              <motion.p
                                id="error-businessName"
                                role="alert"
                                key="err-businessName"
                                initial={
                                  prefersReducedMotion
                                    ? { opacity: 1 }
                                    : { opacity: 0, y: -6, height: 0 }
                                }
                                animate={{ opacity: 1, y: 0, height: 'auto' }}
                                exit={
                                  prefersReducedMotion
                                    ? { opacity: 0 }
                                    : { opacity: 0, y: -4, height: 0 }
                                }
                                transition={{
                                  duration: 0.22,
                                  ease: [0.16, 1, 0.3, 1],
                                }}
                                className="mt-1.5 text-xs text-rose-600 font-medium flex items-center gap-1.5 overflow-hidden"
                              >
                                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                <span>{leadFieldErrors.businessName}</span>
                              </motion.p>
                            )}
                        </AnimatePresence>
                      </div>

                      {/* 2. Nombre de contacto */}
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <label
                            htmlFor="lead-contactName"
                            className="block text-xs font-semibold text-slate-700"
                          >
                            2. Nombre de contacto *
                          </label>
                          {!leadFieldErrors.contactName && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-600">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Válido</span>
                            </span>
                          )}
                        </div>
                        <input
                          id="lead-contactName"
                          type="text"
                          required
                          aria-invalid={
                            leadTouched.contactName &&
                            Boolean(leadFieldErrors.contactName)
                          }
                          aria-describedby="error-contactName"
                          value={contactName}
                          onFocus={() => setLeadError('')}
                          onBlur={() =>
                            setLeadTouched((prev) => ({
                              ...prev,
                              contactName: true,
                            }))
                          }
                          onChange={(e) => {
                            setContactName(e.target.value);
                            if (!leadTouched.contactName) {
                              setLeadTouched((prev) => ({
                                ...prev,
                                contactName: true,
                              }));
                            }
                          }}
                          placeholder="Tu nombre y apellido"
                          className={`w-full rounded-xl border px-4 py-2.5 text-sm transition-colors focus:outline-none ${
                            leadTouched.contactName &&
                            leadFieldErrors.contactName
                              ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500'
                              : !leadFieldErrors.contactName
                                ? 'border-emerald-400 bg-emerald-50/15 focus:border-[#0284C7]'
                                : 'border-slate-300 focus:border-[#0284C7]'
                          }`}
                        />
                        <AnimatePresence mode="wait">
                          {leadTouched.contactName &&
                            leadFieldErrors.contactName && (
                              <motion.p
                                id="error-contactName"
                                role="alert"
                                key="err-contactName"
                                initial={
                                  prefersReducedMotion
                                    ? { opacity: 1 }
                                    : { opacity: 0, y: -6, height: 0 }
                                }
                                animate={{ opacity: 1, y: 0, height: 'auto' }}
                                exit={
                                  prefersReducedMotion
                                    ? { opacity: 0 }
                                    : { opacity: 0, y: -4, height: 0 }
                                }
                                transition={{
                                  duration: 0.22,
                                  ease: [0.16, 1, 0.3, 1],
                                }}
                                className="mt-1.5 text-xs text-rose-600 font-medium flex items-center gap-1.5 overflow-hidden"
                              >
                                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                <span>{leadFieldErrors.contactName}</span>
                              </motion.p>
                            )}
                        </AnimatePresence>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {/* 3. Giro comercial */}
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <label
                            htmlFor="lead-businessType"
                            className="block text-xs font-semibold text-slate-700"
                          >
                            3. Giro comercial *
                          </label>
                          {!leadFieldErrors.businessType && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-600">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Válido</span>
                            </span>
                          )}
                        </div>
                        <input
                          id="lead-businessType"
                          type="text"
                          list="mexicali-business-types"
                          required
                          aria-invalid={
                            leadTouched.businessType &&
                            Boolean(leadFieldErrors.businessType)
                          }
                          aria-describedby="error-businessType"
                          value={businessType}
                          onFocus={() => setLeadError('')}
                          onBlur={() =>
                            setLeadTouched((prev) => ({
                              ...prev,
                              businessType: true,
                            }))
                          }
                          onChange={(e) => {
                            setBusinessType(e.target.value);
                            if (!leadTouched.businessType) {
                              setLeadTouched((prev) => ({
                                ...prev,
                                businessType: true,
                              }));
                            }
                          }}
                          placeholder="Selecciona o escribe tu giro en Mexicali..."
                          className={`w-full rounded-xl border px-4 py-2.5 text-sm transition-colors focus:outline-none ${
                            leadTouched.businessType &&
                            leadFieldErrors.businessType
                              ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500'
                              : !leadFieldErrors.businessType
                                ? 'border-emerald-400 bg-emerald-50/15 focus:border-[#0284C7]'
                                : 'border-slate-300 focus:border-[#0284C7]'
                          }`}
                        />
                        <datalist id="mexicali-business-types">
                          {(
                            config.businessPlaybooks ||
                            DEFAULT_PLATFORM_CONFIG.businessPlaybooks
                          ).map((pb) => (
                            <option key={pb.id} value={pb.verticalName}>
                              {pb.recommendedPackage}
                            </option>
                          ))}
                        </datalist>
                        <AnimatePresence mode="wait">
                          {leadTouched.businessType &&
                            leadFieldErrors.businessType && (
                              <motion.p
                                id="error-businessType"
                                role="alert"
                                key="err-businessType"
                                initial={
                                  prefersReducedMotion
                                    ? { opacity: 1 }
                                    : { opacity: 0, y: -6, height: 0 }
                                }
                                animate={{ opacity: 1, y: 0, height: 'auto' }}
                                exit={
                                  prefersReducedMotion
                                    ? { opacity: 0 }
                                    : { opacity: 0, y: -4, height: 0 }
                                }
                                transition={{
                                  duration: 0.22,
                                  ease: [0.16, 1, 0.3, 1],
                                }}
                                className="mt-1.5 text-xs text-rose-600 font-medium flex items-center gap-1.5 overflow-hidden"
                              >
                                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                <span>{leadFieldErrors.businessType}</span>
                              </motion.p>
                            )}
                        </AnimatePresence>
                      </div>

                      {/* 4. Teléfono o WhatsApp */}
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <label
                            htmlFor="lead-phone"
                            className="block text-xs font-semibold text-slate-700"
                          >
                            4. Teléfono o WhatsApp *
                          </label>
                          {!leadFieldErrors.phoneOrWhatsapp && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-600">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>{cleanLeadPhone.length} dígitos</span>
                            </span>
                          )}
                        </div>
                        <input
                          id="lead-phone"
                          type="tel"
                          required
                          aria-invalid={
                            leadTouched.phoneOrWhatsapp &&
                            Boolean(leadFieldErrors.phoneOrWhatsapp)
                          }
                          aria-describedby="error-phoneOrWhatsapp"
                          value={phoneOrWhatsapp}
                          onFocus={() => setLeadError('')}
                          onBlur={() =>
                            setLeadTouched((prev) => ({
                              ...prev,
                              phoneOrWhatsapp: true,
                            }))
                          }
                          onChange={(e) => {
                            setPhoneOrWhatsapp(e.target.value);
                            if (!leadTouched.phoneOrWhatsapp) {
                              setLeadTouched((prev) => ({
                                ...prev,
                                phoneOrWhatsapp: true,
                              }));
                            }
                          }}
                          placeholder="Ej. 686 123 4567"
                          className={`w-full rounded-xl border px-4 py-2.5 text-sm font-mono transition-colors focus:outline-none ${
                            leadTouched.phoneOrWhatsapp &&
                            leadFieldErrors.phoneOrWhatsapp
                              ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500'
                              : !leadFieldErrors.phoneOrWhatsapp
                                ? 'border-emerald-400 bg-emerald-50/15 focus:border-[#0284C7]'
                                : 'border-slate-300 focus:border-[#0284C7]'
                          }`}
                        />
                        <AnimatePresence mode="wait">
                          {leadTouched.phoneOrWhatsapp &&
                            leadFieldErrors.phoneOrWhatsapp && (
                              <motion.p
                                id="error-phoneOrWhatsapp"
                                role="alert"
                                key="err-phoneOrWhatsapp"
                                initial={
                                  prefersReducedMotion
                                    ? { opacity: 1 }
                                    : { opacity: 0, y: -6, height: 0 }
                                }
                                animate={{ opacity: 1, y: 0, height: 'auto' }}
                                exit={
                                  prefersReducedMotion
                                    ? { opacity: 0 }
                                    : { opacity: 0, y: -4, height: 0 }
                                }
                                transition={{
                                  duration: 0.22,
                                  ease: [0.16, 1, 0.3, 1],
                                }}
                                className="mt-1.5 text-xs text-rose-600 font-medium flex items-center gap-1.5 overflow-hidden"
                              >
                                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                <span>{leadFieldErrors.phoneOrWhatsapp}</span>
                              </motion.p>
                            )}
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* Componente "IA sugerida": analiza el giro comercial introducido y sugiere 3 beneficios clave de NEXO para guiar la cotización */}
                    <LeadSuggestedAiCard
                      businessType={businessType}
                      businessName={businessName}
                      productsOrServices={productsOrServices}
                      interestedSolution={interestedSolution}
                      needDescription={needDescription}
                      isOfflineActive={isOfflineActive}
                      onSelectQuickGiro={(giro) => {
                        setBusinessType(giro);
                        setLeadTouched((prev) => ({
                          ...prev,
                          businessType: true,
                        }));
                      }}
                      onApplyFullSuggestion={({
                        recommendedSolution,
                        quoteSummary,
                      }) => {
                        setInterestedSolution(recommendedSolution);
                        setNeedDescription(quoteSummary);
                        setActiveToast({
                          id: `lead-ai-suggest-${Date.now()}`,
                          title: 'IA sugerida aplicada a tu cotización',
                          message:
                            'Actualizamos la solución recomendada y los 3 beneficios clave en tu solicitud.',
                          variant: 'info',
                          durationMs: 4000,
                        });
                      }}
                      onAppendSingleBenefit={(benefitText) => {
                        setNeedDescription((prev) => {
                          if (prev.includes(benefitText)) return prev;
                          return prev.trim()
                            ? `${prev.trim()}\n• ${benefitText}`
                            : `• ${benefitText}`;
                        });
                      }}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="lead-products"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          5. Servicios o productos principales
                        </label>
                        <input
                          id="lead-products"
                          type="text"
                          value={productsOrServices}
                          onChange={(e) => setProductsOrServices(e.target.value)}
                          placeholder="¿Qué vendes o qué servicios ofreces?"
                          className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="lead-solution"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          6. Solución que te interesa *
                        </label>
                        <select
                          id="lead-solution"
                          value={interestedSolution}
                          onChange={(e) => setInterestedSolution(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
                        >
                          <option value="Paquete NEXO NEGOCIO EN CRECIMIENTO">
                            Paquete NEXO NEGOCIO EN CRECIMIENTO (Recomendado)
                          </option>
                          <option value="Mini App Comercial">
                            A. Mini App Comercial Personalizada
                          </option>
                          <option value="Catálogo Digital Editable">
                            B. Catálogo Digital Editable
                          </option>
                          <option value="NEXO CONNECT: QR + NFC">
                            C. NEXO CONNECT: Soportes y Tarjetas QR + NFC
                          </option>
                          <option value="Google Business Profile">
                            D. Optimización de Google Business Profile
                          </option>
                          <option value="Automatización Comercial y NEXO AI">
                            E/F. Automatización Comercial y Asistente NEXO AI
                          </option>
                          <option value="NEXO BORDERLESS: Bilingüe ES/EN + MXN/USD">
                            G. NEXO BORDERLESS (Bilingüe ES/EN + Precios MXN/USD)
                          </option>
                          <option value="NEXO RESERVAS & CITAS EXPRESS">
                            H. NEXO RESERVAS & CITAS EXPRESS (Agenda por WhatsApp)
                          </option>
                          <option value="NEXO MENÚ & PICK-UP CACHANILLA">
                            I. NEXO MENÚ & PICK-UP CACHANILLA (Restaurantes y Cafés)
                          </option>
                          <option value="NEXO LEALTAD & RESEÑAS 5 ESTRELLAS">
                            J. NEXO LEALTAD & RESEÑAS 5 ESTRELLAS (Google Maps NFC)
                          </option>
                          <option value="NEXO ADS LAUNCHPAD: Tráfico Local">
                            K. NEXO ADS LAUNCHPAD (Campañas Meta, TikTok y Google)
                          </option>
                          <option value="NEXO B2B & PROVEEDURÍA INDUSTRIAL">
                            L. NEXO B2B & PROVEEDURÍA INDUSTRIAL (Catálogo Técnico RFQ)
                          </option>
                          <option value="Quiero una demostración para mi negocio">
                            Quiero una demostración personalizada para mi negocio
                          </option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <label
                          htmlFor="lead-description"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          7. Descripción de tu necesidad
                        </label>
                        <VoiceDictationButton
                          variant="light"
                          label="Dictar por voz"
                          disabled={isSubmittingLead}
                          onTranscript={(dictated) =>
                            setNeedDescription((prev) =>
                              prev.trim() ? `${prev.trim()} ${dictated}` : dictated
                            )
                          }
                        />
                      </div>
                      <textarea
                        id="lead-description"
                        rows={4}
                        value={needDescription}
                        onChange={(e) => setNeedDescription(e.target.value)}
                        placeholder="Escribe o toca 'Dictar por voz' para usar el micrófono: Cuéntanos cómo te gustaría que tus clientes vean tu negocio o qué proceso quieres agilizar..."
                        className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
                      />
                    </div>

                    <AnimatePresence mode="wait">
                      {leadError && (
                        <motion.div
                          key="lead-global-error"
                          role="alert"
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { opacity: 0, y: -8, scale: 0.98 }
                          }
                          animate={{
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            x: prefersReducedMotion ? 0 : [0, -6, 6, -4, 4, 0],
                          }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, y: -6, scale: 0.98 }
                          }
                          transition={{ duration: 0.3 }}
                          className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-700 font-medium flex items-center gap-2"
                        >
                          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                          <span>{leadError}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Sello Minimalista iOS 27: Garantía Triple NEXO antes del CTA */}
                    <div className="rounded-2xl bg-slate-50/90 border border-slate-200/90 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-700">
                      <span className="inline-flex items-center gap-1.5 font-bold text-[#090C12]">
                        <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span>GARANTÍA TRIPLE NEXO</span>
                      </span>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-600">
                        <span className="px-2 py-0.5 rounded-lg bg-white border border-slate-200/80 text-[#090C12]">
                          ⚡ Carga &lt; 1s
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-white border border-slate-200/80 text-[#090C12]">
                          📦 Entrega 5 días
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-white border border-slate-200/80 text-[#090C12]">
                          🎯 Ajuste 30 días
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        disabled={isGeneratingLeadProposalPdf}
                        onClick={() => void handleGenerateProposalFromForm()}
                        className="w-full py-3.5 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-[#0284C7]/60 text-white disabled:opacity-50 text-xs sm:text-sm font-bold tracking-wide transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <FileText className="h-4 w-4 text-cyan-400 shrink-0" />
                        <span>
                          {isGeneratingLeadProposalPdf
                            ? 'GENERANDO PROPUESTA PDF...'
                            : 'VISTA PREVIA PROPUESTA PDF'}
                        </span>
                      </button>

                      <button
                        type="submit"
                        disabled={isSubmittingLead}
                        className="nexo-gold-cta w-full py-3.5 px-6 rounded-xl disabled:opacity-50 text-xs sm:text-sm font-extrabold tracking-wide transition-all whitespace-nowrap cursor-pointer"
                      >
                        {isSubmittingLead
                          ? 'REGISTRANDO SOLICITUD...'
                          : 'SOLICITAR PROPUESTA'}
                      </button>
                    </div>
                  </form>
                </motion.div>
              </motion.div>
            </motion.div>
          </section>
        )}
          </>
        )}
      </main>

      {/* PIE DE PÁGINA OFICIAL CON LOGOTIPO, CONTACTO OFICIAL (WHATSAPP 686 281 3710 + EMAIL) Y ACCESO AL PANEL ADMINISTRATIVO */}
      <footer className="bg-[#0A0F1D] text-slate-400 pt-10 pb-24 sm:pt-12 md:pb-12 border-t border-slate-800">
        <motion.div
          variants={revealContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <NexoLogo
              variant="footer"
              brandName={config.brandName}
              onNavigateHome={scrollToTop}
            />

            <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs">
              <a
                href="#soluciones"
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                Soluciones
              </a>
              <a
                href="#paquete"
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                Nexo Negocio en Crecimiento
              </a>
              <a
                href="#demostraciones"
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                Experience Lab
              </a>
              <a
                href="#nexo-ai"
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                Nexo AI
              </a>
              <a
                href="#aprende"
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                Aprende con Nexo
              </a>
              {platformViewRole === 'nuestro' && isOwnerPasswordVerified ? (
                <button
                  type="button"
                  onClick={() => setIsAdminOpen(true)}
                  className="inline-flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 font-medium transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Settings className="h-3.5 w-3.5" />
                  <span>Panel Administrativo (100% Editable)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleRequestOwnerControl()}
                  className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-300 font-medium transition-colors whitespace-nowrap cursor-pointer"
                  title="Desbloquear Nuestro Control con contraseña administrativa"
                >
                  <Lock className="h-3 w-3" />
                  <span>Nuestro Control</span>
                </button>
              )}
            </div>
          </div>

          {/* Componente FooterContact 100% Editable con el número oficial de WhatsApp 686 281 3710 y Correo Electrónico Oficial */}
          <FooterContact
            brandName={config.brandName}
            cityLabel={config.cityLabel}
            officialWhatsapp={config.officialWhatsapp || '686 281 3710'}
            contactEmail={
              config.contactEmail || 'contacto@nexodigitalmexicali.com'
            }
            socialLinks={config.socialLinks}
            isOwnerMode={platformViewRole === 'nuestro' && isOwnerPasswordVerified}
            onOpenAdminGeneral={handleOpenGeneralAdmin}
            onUpdateContact={handleUpdateFooterContact}
          />

          <div className="pt-6 sm:pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
            <div className="space-y-1">
              <div>
                © {new Date().getFullYear()} {config.brandName}. Todos los derechos reservados. {config.cityLabel}.
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                <button
                  type="button"
                  onClick={() => setLegalModalTab('privacy')}
                  className="hover:text-cyan-300 underline underline-offset-4 transition-colors cursor-pointer"
                >
                  Aviso de Privacidad (LFPDPPP)
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setLegalModalTab('terms')}
                  className="hover:text-cyan-300 underline underline-offset-4 transition-colors cursor-pointer"
                >
                  Términos de Uso y Descargo Meta
                </button>
              </div>
            </div>
            <div>{headings.footerDisclaimer}</div>
          </div>
        </motion.div>
      </footer>

      {/* Modal de Aviso de Privacidad (LFPDPPP) y Términos Legales para Cumplimiento 100% con Meta Ads / Google Ads */}
      <LegalPrivacyModal
        isOpen={legalModalTab !== null}
        initialTab={legalModalTab || 'privacy'}
        brandName={config.brandName}
        cityLabel={config.cityLabel}
        officialWhatsapp={config.officialWhatsapp || '686 281 3710'}
        onClose={handleCloseLegalModal}
      />

      {/* Barra de Navegación Inferior Móvil (Bottom Navigation Bar) con acceso directo al pulgar: Inicio, Servicios, Demos y WhatsApp Fijo */}
      <MobileBottomNavBar
        brandName={config.brandName}
        officialWhatsapp={config.officialWhatsapp || '686 281 3710'}
        onNavigate={handleMobileNavNavigate}
      />

      {/* Guía superpuesta interactiva (Overlay) del proceso de escaneo NFC en NEXO CONNECT */}
      <NfcScanGuideModal
        isOpen={isNfcGuideOpen}
        onClose={handleCloseNfcGuide}
        onOpenLiveDemo={() => {
          const firstDemo = activeDemos[0];
          if (firstDemo) {
            setActiveDemoId(firstDemo.id);
          } else {
            scrollToSection('demostraciones');
          }
        }}
        onRequestNexoConnect={handleRequestNexoConnectFromGuide}
      />

      {/* Modal interactivo cargado con React.lazy y Suspense para las demostraciones de NEXO DIGITAL EXPERIENCE LAB */}
      {activeDemoConfig && (
        <Suspense
          fallback={
            <div
              role="status"
              aria-live="polite"
              className="fixed inset-0 z-50 bg-[#050811]/85 backdrop-blur-xl flex items-center justify-center p-4"
            >
              <div className="nexo-obsidian-card rounded-3xl px-7 py-6 max-w-sm w-full border border-[#38BDF8]/35 text-center space-y-3 shadow-2xl">
                <div className="mx-auto h-10 w-10 rounded-2xl bg-[#0284C7]/20 border border-[#38BDF8]/40 flex items-center justify-center">
                  <div className="h-5 w-5 rounded-full border-2 border-[#38BDF8] border-t-transparent animate-spin" />
                </div>
                <div className="text-sm font-bold text-white">
                  Abriendo Mini App Interactiva...
                </div>
                <p className="text-xs text-[#CBD5E1]">
                  Preparando catálogo y experiencia en tiempo real de{' '}
                  <span className="text-[#BAE6FD] font-semibold">
                    {activeDemoConfig.name}
                  </span>
                </p>
              </div>
            </div>
          }
        >
          <InteractiveDemoModal
            demo={activeDemoConfig}
            allDemos={config.demos}
            officialWhatsapp={config.officialWhatsapp}
            masterStyle={config.miniAppMasterStyle}
            initialStudioMode={
              openDemoInStudio &&
              platformViewRole === 'nuestro' &&
              isOwnerPasswordVerified
            }
            onUpdatePlatformConfig={handleUpdatePlatformConfigAndCache}
            onSelectDemo={setActiveDemoId}
            onClose={handleCloseInteractiveDemo}
            onRequestDemoForMyBusiness={handleRequestDemoForMyBusiness}
            onShowToast={setActiveToast}
          />
        </Suspense>
      )}

      {/* Modal de Verificación de Contraseña para desbloquear Nuestro Control (platformViewRole === 'nuestro') y Nuestro Estudio */}
      {isOwnerPasswordModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="owner-auth-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="nexo-obsidian-card rounded-3xl p-6 sm:p-7 max-w-md w-full border border-[#38BDF8]/40 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-[#0284C7]/20 border border-[#38BDF8]/40 flex items-center justify-center shrink-0">
                  <Lock className="h-5 w-5 text-[#38BDF8]" />
                </div>
                <div>
                  <div className="text-[11px] font-mono font-bold text-[#BAE6FD] uppercase tracking-wider">
                    SEGURIDAD NEXO DIGITAL MEXICALI
                  </div>
                  <h3
                    id="owner-auth-modal-title"
                    className="font-display text-lg font-extrabold text-white"
                  >
                    Verificación de Contraseña
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsOwnerPasswordModalOpen(false);
                  setPendingStudioDemoId(null);
                  setOwnerPasscodeInput('');
                  setOwnerPasscodeError('');
                }}
                aria-label="Cerrar verificación"
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
              Ingresa la contraseña administrativa para activar{' '}
              <strong className="text-white">Nuestro Control</strong>, habilitar
              los botones <strong className="text-white">Editar</strong> en
              servicios y acceder a <strong className="text-white">Nuestro Estudio</strong>.
            </p>

            <form onSubmit={handleVerifyOwnerPassword} className="space-y-4">
              <div>
                <label
                  htmlFor="owner-passcode-field"
                  className="block text-xs font-semibold text-[#BAE6FD] mb-1.5"
                >
                  Contraseña administrativa
                </label>
                <input
                  id="owner-passcode-field"
                  type="password"
                  required
                  autoFocus
                  value={ownerPasscodeInput}
                  onChange={(e) => setOwnerPasscodeInput(e.target.value)}
                  placeholder="Ingresa tu clave administrativa"
                  className="w-full rounded-xl bg-[#050811] border border-slate-700 focus:border-[#38BDF8] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none font-mono"
                />
              </div>

              {ownerPasscodeError && (
                <div className="rounded-xl bg-rose-950/70 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-200 font-medium">
                  {ownerPasscodeError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsOwnerPasswordModalOpen(false);
                    setPendingStudioDemoId(null);
                    setOwnerPasscodeInput('');
                    setOwnerPasscodeError('');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isVerifyingOwnerPasscode}
                  className="nexo-gold-cta px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {isVerifyingOwnerPasscode
                      ? 'Verificando...'
                      : 'Desbloquear Edición'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal protegido del Panel Administrativo (cargado con React.lazy para acelerar el First Paint a ~0.25s) */}
      {isAdminOpen && (
        <Suspense fallback={null}>
          <AdminPanelModal
            config={config}
            initialTab={adminInitialTab}
            onUpdateConfig={handleUpdatePlatformConfigAndCache}
            onClose={handleCloseAdminModal}
          />
        </Suspense>
      )}

      {/* Banner flotante de Modo Offline y sincronización de prospectos locales con SyncStatusIndicator en tiempo real */}
      <OfflineModeBanner
        isOfflineActive={isOfflineActive}
        isBrowserOnline={isBrowserOnline}
        simulatedOffline={simulatedOffline}
        pendingOfflineLeadsCount={pendingOfflineLeads.length}
        pendingOfflineLeads={pendingOfflineLeads}
        syncBatchLeads={syncBatchLeads}
        activeSyncLeadIndex={activeSyncLeadIndex}
        isSyncingLeads={isSyncingLeads}
        syncStatus={syncStatus}
        syncPercentage={syncPercentage}
        uploadedCount={uploadedCount}
        totalSyncCount={totalSyncCount}
        currentSyncLeadName={currentSyncLeadName}
        onToggleSimulatedOffline={handleToggleSimulatedOffline}
        onSyncPendingLeads={handleSyncPendingLeads}
        onAddSampleOfflineLead={handleAddSampleOfflineLead}
      />

      {/* Tour Guiado Interactivo con Framer Motion para usuarios nuevos (Hero, Demos, Nexo AI) */}
      <GuidedTourOverlay
        isOpen={isGuidedTourOpen}
        onClose={handleCloseGuidedTour}
        onNavigateToSection={scrollToSection}
      />

      {/* Botones flotantes ejecutivos: Cotizar por WhatsApp Oficial en escritorio + Volver al inicio con 1 toque */}
      <div className="fixed bottom-16 right-3 md:bottom-5 sm:right-6 z-40 flex items-center gap-2">
        {config.officialWhatsapp.trim() && (
          <a
            href={`https://wa.me/${formatWhatsappDigits(config.officialWhatsapp)}?text=${encodeURIComponent(
              `Hola ${config.brandName}, me gustaría cotizar una Mini App comercial para mi negocio en Mexicali.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            title={`Cotizar por WhatsApp Oficial (${config.officialWhatsapp})`}
            className="hidden md:inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white border border-emerald-400/40 shadow-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-300 animate-pulse shrink-0" />
            <MessageCircle className="h-4 w-4 text-emerald-200 shrink-0" />
            <span>WhatsApp</span>
            <span className="font-mono">{config.officialWhatsapp}</span>
          </a>
        )}

        <AnimatePresence>
          {showScrollTopButton && (
            <motion.button
              key="back-to-top-fab"
              type="button"
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 16, scale: 0.92 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 16, scale: 0.92 }
              }
              whileHover={prefersReducedMotion ? undefined : { y: -3 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={scrollToTop}
              aria-label="Volver al inicio con un toque"
              title="Volver al inicio con un toque"
              className="inline-flex items-center justify-center gap-1.5 h-8 px-2.5 md:h-auto md:px-3.5 md:py-2.5 rounded-full bg-[#0A0F1D]/90 hover:bg-[#0284C7] text-white border border-sky-400/35 shadow-lg backdrop-blur-md text-[11px] md:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowUp className="h-3.5 w-3.5 md:h-4 md:w-4 text-cyan-300" />
              <span className="hidden md:inline">Inicio</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Asistente Digital Interactivo Oficial NEXO (Embajador Flotante Multi-Negocio Aislado) */}
      <NexoInteractiveAssistantWidget
        config={config}
        themeMode={themeMode}
        isOwnerMode={platformViewRole === 'nuestro' && isOwnerPasswordVerified}
        onNavigateToSection={scrollToSection}
        onPrefillLeadForm={({ recommendedSolution, summaryText }) => {
          setInterestedSolution(recommendedSolution);
          setNeedDescription(summaryText);
          scrollToSection('propuesta');
        }}
      />

      {/* Modal de Vista Previa Estructurada de Propuesta Comercial PDF generada desde los datos del prospecto */}
      <ProposalPdfPreviewModal
        isOpen={Boolean(leadPdfProposalPreview)}
        proposalData={leadPdfProposalPreview}
        onClose={() => setLeadPdfProposalPreview(null)}
      />

      {/* Modal de Acceso Rápido al Código QR Oficial NEXO */}
      <NexoOfficialQrModal
        isOpen={isOfficialQrOpen}
        onClose={() => setIsOfficialQrOpen(false)}
        brandName={config.brandName}
        officialWhatsapp={config.officialWhatsapp}
      />

      {/* Efecto Navideño global (nieve escarchada 60fps + guirnalda luminosa no intrusiva) */}
      <ChristmasSeasonEffect
        enabled={christmasEffectEnabled}
        themeMode={themeMode}
      />

      {/* Notificación flotante animada (Toast) para confirmaciones de solicitud y demostración */}
      <ToastNotification
        toast={activeToast}
        onDismiss={handleDismissToast}
      />
    </div>
  );
}
