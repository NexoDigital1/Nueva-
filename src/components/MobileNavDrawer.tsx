import React, { useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Calculator,
  ChevronRight,
  CloudOff,
  Film,
  HelpCircle,
  Home,
  Layers,
  Lock,
  MessageSquare,
  Moon,
  Package,
  Settings,
  Smartphone,
  Sparkles,
  Sun,
  Wifi,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { DemoBusinessConfig } from '../types/nexo.ts';
import { NexoLogo } from './NexoLogo.tsx';
import { PWAInstallButton } from './PWAInstallButton.tsx';

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenDemo: (demoId: string) => void;
  onOpenAdmin: () => void;
  brandName: string;
  cityLabel: string;
  slogan: string;
  officialWhatsapp?: string;
  demos: DemoBusinessConfig[];
  themeMode: 'light' | 'amoled';
  onToggleThemeMode: () => void;
  isOfflineActive: boolean;
  onToggleOfflineMode: () => void;
  isOwnerMode?: boolean;
  onToggleOwnerMode?: () => void;
}

interface NavSectionItem {
  id: string;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const MAIN_SECTIONS: NavSectionItem[] = [
  {
    id: 'inicio',
    label: 'Inicio',
    subtitle: 'Portada y vista previa interactiva',
    icon: Home,
  },
  {
    id: 'nexo-ai',
    label: 'Asistente NEXO IA',
    subtitle: 'Contextualizador de giro y consultor experto Gemini',
    icon: Sparkles,
    badge: 'IA',
  },
  {
    id: 'video-demo',
    label: 'Video Demostración Visual',
    subtitle: 'Tu video de ejemplo + Prompts de IA',
    icon: Film,
    badge: 'Video',
  },
  {
    id: 'soluciones',
    label: 'Soluciones Comerciales',
    subtitle: 'Mini Apps, Catálogos, QR + NFC y Google',
    icon: Layers,
  },
  {
    id: 'paquete',
    label: 'Paquete Negocio en Crecimiento',
    subtitle: 'Nuestra solución integral prioritaria',
    icon: Package,
    badge: 'Prioritario',
  },
  {
    id: 'demostraciones',
    label: 'Demostraciones en Vivo (4 Giros)',
    subtitle: 'Catálogo, Asistente IA y Mini-CRM de Recompra',
    icon: Smartphone,
    badge: 'En Vivo',
  },
  {
    id: 'smart-stand-360',
    label: 'NEXO Smart Stand 360',
    subtitle: 'Stands Roll Up 85×200 cm, QR real y exportación PDF',
    icon: Layers,
    badge: 'Nuevo',
  },
  {
    id: 'simulador-whatsapp',
    label: 'Simulador Interactivo WhatsApp',
    subtitle: 'Flujos de atención y Auto-Builder por giro',
    icon: MessageSquare,
    badge: 'WhatsApp',
  },
  {
    id: 'roi',
    label: 'Calculadora ROI + Cotizador WhatsApp',
    subtitle: 'Simula ingresos extra y envía cotización editable',
    icon: Calculator,
    badge: 'Cotizador',
  },
  {
    id: 'giros',
    label: 'Giros de Negocio en Mexicali',
    subtitle: 'Qué servicios NEXO le convienen a cada giro',
    icon: Briefcase,
    badge: '12 Giros',
  },
  {
    id: 'aprende',
    label: 'Aprende con Nexo',
    subtitle: 'Guía práctica de herramientas digitales',
    icon: BookOpen,
  },
  {
    id: 'faq',
    label: 'Preguntas Frecuentes',
    subtitle: 'Respuestas claras sobre el servicio',
    icon: HelpCircle,
  },
  {
    id: 'propuesta',
    label: 'Solicitar Propuesta',
    subtitle: 'Cotiza la experiencia digital de tu negocio',
    icon: MessageSquare,
  },
];

export const MobileNavDrawer: React.FC<MobileNavDrawerProps> = ({
  isOpen,
  onClose,
  onNavigateSection,
  onOpenDemo,
  onOpenAdmin,
  brandName,
  cityLabel,
  slogan,
  officialWhatsapp = '686 281 3710',
  demos,
  themeMode,
  onToggleThemeMode,
  isOfflineActive,
  onToggleOfflineMode,
  isOwnerMode = false,
  onToggleOwnerMode,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const activeDemos = demos.filter((d) => d.enabled);
  const cleanWaDigits = (() => {
    const digits = (officialWhatsapp || '686 281 3710').replace(/\D/g, '');
    if (digits.length === 10) return `52${digits}`;
    return digits || '526862813710';
  })();

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleSelectSection = (sectionId: string) => {
    onClose();
    setTimeout(() => {
      onNavigateSection(sectionId);
    }, 120);
  };

  const handleSelectDemo = (demoId: string) => {
    onClose();
    setTimeout(() => {
      onOpenDemo(demoId);
    }, 120);
  };

  const handleSelectAdmin = () => {
    onClose();
    setTimeout(() => {
      onOpenAdmin();
    }, 120);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación móvil"
          className="fixed inset-0 z-50 md:hidden flex justify-end"
        >
          {/* Fondo translúcido con desenfoque */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-[#0A0F1D]/60 backdrop-blur-xs"
          />

          {/* Panel lateral deslizante (Drawer) */}
          <motion.aside
            initial={
              prefersReducedMotion ? { opacity: 0 } : { x: '100%', opacity: 0.9 }
            }
            animate={
              prefersReducedMotion ? { opacity: 1 } : { x: 0, opacity: 1 }
            }
            exit={
              prefersReducedMotion ? { opacity: 0 } : { x: '100%', opacity: 0.9 }
            }
            transition={{
              type: 'spring',
              stiffness: 340,
              damping: 34,
              mass: 0.85,
            }}
            className="relative z-10 w-full max-w-sm bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col justify-between overflow-hidden"
          >
            {/* Cabecera del Drawer */}
            <div className="px-5 py-4 border-b border-slate-200/90 bg-[#F8FAFC] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <NexoLogo
                  variant="header"
                  brandName={brandName}
                  onNavigateHome={() => handleSelectSection('inicio')}
                />
                <p className="mt-1 text-[11px] font-mono text-[#0284C7] truncate">
                  {slogan}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar menú de navegación"
                className="p-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/90 transition-colors focus-visible:outline-2 focus-visible:outline-[#0284C7] shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Controles rápidos de Tema AMOLED (y Modo Offline solo en Nuestro Control) */}
            <div className="px-4 py-3 border-b border-slate-200/80 bg-slate-50/70 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onToggleThemeMode}
                className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#0A0F1D] transition-colors"
              >
                {themeMode === 'amoled' ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-[#0284C7]" />
                    <span>Modo Claro</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-[#0284C7]" />
                    <span>Modo AMOLED</span>
                  </>
                )}
              </button>

              {isOwnerMode ? (
                <button
                  type="button"
                  onClick={onToggleOfflineMode}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                    isOfflineActive
                      ? 'bg-sky-500/20 border-sky-400/40 text-[#0284C7]'
                      : 'bg-white border-slate-200 text-[#0A0F1D]'
                  }`}
                >
                  {isOfflineActive ? (
                    <>
                      <CloudOff className="h-3.5 w-3.5 text-[#0284C7]" />
                      <span>Offline Activo</span>
                    </>
                  ) : (
                    <>
                      <Wifi className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Modo Offline</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSelectSection('demostraciones')}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#0A0F1D] transition-colors"
                >
                  <Smartphone className="h-3.5 w-3.5 text-[#0284C7]" />
                  <span>Ver Demos</span>
                </button>
              )}
            </div>

            {/* Cuerpo navegable con todas las secciones principales */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
              <div>
                <div className="px-2 mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                    Secciones Principales
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    {cityLabel}
                  </span>
                </div>

                <nav aria-label="Navegación móvil por secciones" className="space-y-1">
                  {MAIN_SECTIONS.map((item) => {
                    const IconComponent = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectSection(item.id)}
                        className="w-full group flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-slate-100/90 active:bg-slate-200/70 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#0284C7]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-9 w-9 rounded-xl bg-[#F8FAFC] group-hover:bg-white border border-slate-200/90 flex items-center justify-center text-[#0284C7] shrink-0 transition-colors">
                            <IconComponent className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-[#0A0F1D] group-hover:text-[#0284C7] transition-colors truncate">
                                {item.label}
                              </span>
                              {item.badge && (
                                <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wide rounded-md bg-sky-100 text-[#0284C7] shrink-0">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 truncate">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-[#0284C7] group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Acceso directo a las Demostraciones Interactivas en vivo */}
              {activeDemos.length > 0 && (
                <div className="pt-2 border-t border-slate-200/80">
                  <div className="px-2 mb-2.5 flex items-center justify-between">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                      Experience Lab · Demos en Vivo
                    </span>
                    <span className="text-[10px] font-mono text-[#0284C7] font-semibold">
                      Interactivas
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {activeDemos.map((demo) => (
                      <button
                        key={demo.id}
                        type="button"
                        onClick={() => handleSelectDemo(demo.id)}
                        className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-[#F8FAFC] hover:bg-sky-50/70 border border-slate-200/80 hover:border-sky-300/80 text-left transition-all"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#0A0F1D] truncate">
                            {demo.name}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {demo.categoryLabel} · {demo.neighborhood || 'Mexicali'}
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold text-[#0284C7] whitespace-nowrap shrink-0 inline-flex items-center gap-1">
                          <span>Probar</span>
                          <ArrowRight className="h-3 w-3" />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Pie del Drawer con WhatsApp Oficial Directo, Acción Principal, Instalación PWA y Acceso al Editor */}
            <div className="p-4 border-t border-slate-200/90 bg-[#F8FAFC] space-y-2">
              {officialWhatsapp.trim() && (
                <a
                  href={`https://wa.me/${cleanWaDigits}?text=${encodeURIComponent(
                    `Hola ${brandName}, me interesa cotizar una Mini App comercial para mi negocio en Mexicali.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors flex items-center justify-center gap-2 shadow-xs"
                >
                  <MessageSquare className="h-4 w-4 text-emerald-200 shrink-0" />
                  <span>WhatsApp Oficial:</span>
                  <span className="font-mono">{officialWhatsapp}</span>
                </a>
              )}

              <PWAInstallButton />

              <button
                type="button"
                onClick={() => handleSelectSection('propuesta')}
                className="w-full py-3 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 shadow-xs"
              >
                <span>Solicitar una propuesta</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {isOwnerMode ? (
                <button
                  type="button"
                  onClick={handleSelectAdmin}
                  className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/90 text-xs font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Settings className="h-3.5 w-3.5 text-[#0284C7]" />
                  <span>Abrir Editor y Panel Administrativo</span>
                </button>
              ) : (
                onToggleOwnerMode && (
                  <button
                    type="button"
                    onClick={() => {
                      onToggleOwnerMode();
                      onClose();
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-transparent hover:bg-slate-100 text-slate-400 hover:text-slate-700 text-[11px] font-medium transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Lock className="h-3 w-3" />
                    <span>Nuestro Control</span>
                  </button>
                )
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
