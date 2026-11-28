import React, { useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  QrCode,
  Sparkles,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { BusinessVerticalPlaybook, ServiceItem } from '../types/nexo.ts';
import { createSectionRevealVariants } from '../utils/motionVariants.ts';
import { ParallaxSectionBackground } from './ParallaxSectionBackground.tsx';
import { OptimizedImage } from './OptimizedImage.tsx';

interface BusinessPlaybooksSectionProps {
  playbooks: BusinessVerticalPlaybook[];
  services: ServiceItem[];
  onApplyPlaybookToLeadForm: (payload: {
    businessType: string;
    interestedSolution: string;
    needDescription: string;
  }) => void;
}

const STATUS_BADGE_MAP: Record<
  BusinessVerticalPlaybook['followUpStatus'],
  { label: string; className: string }
> = {
  alta_demanda: {
    label: 'ALTA DEMANDA EN MEXICALI',
    className: 'bg-emerald-500/90 text-slate-950 border-emerald-400',
  },
  prioritario_temporada: {
    label: 'IMPACTO POR TEMPORADA',
    className: 'bg-amber-400/90 text-slate-950 border-amber-300',
  },
  activo_prospeccion: {
    label: 'SOLUCIÓN RECOMENDADA',
    className: 'bg-cyan-400/90 text-slate-950 border-cyan-300',
  },
  seguimiento_continuo: {
    label: 'ENFOQUE CORPORATIVO / B2B',
    className: 'bg-slate-800/90 text-cyan-200 border-slate-600',
  },
};

function getPlaybookVisualImage(playbookId: string, verticalName: string): string {
  const key = `${playbookId} ${verticalName}`.toLowerCase();
  if (key.includes('dental') || key.includes('médic') || key.includes('medic') || key.includes('clínic')) {
    return '/src/assets/images/nexo_borderless_medical_mxl_1794725331292.webp';
  }
  if (key.includes('auto') || key.includes('taller') || key.includes('refrigeración') || key.includes('llant')) {
    return '/src/assets/images/auto_ac_service_mexicali_1794721058955.webp';
  }
  if (key.includes('flor') || key.includes('regalo') || key.includes('boutique')) {
    return '/src/assets/images/floreria_sunflower_bouquet_1794721061173.webp';
  }
  if (key.includes('pastel') || key.includes('reposter') || key.includes('panad')) {
    return '/src/assets/images/cake_mini_tarts_box_1794721063534.webp';
  }
  if (key.includes('restauran') || key.includes('taquer') || key.includes('café') || key.includes('comida') || key.includes('gastro')) {
    return '/src/assets/images/nexo_gastronomy_pickup_mxl_1794725333268.webp';
  }
  if (key.includes('industrial') || key.includes('b2b') || key.includes('proveedor')) {
    return '/src/assets/images/auto_brakes_suspension_mexicali_1794721060712.webp';
  }
  if (key.includes('barber') || key.includes('belleza') || key.includes('salon') || key.includes('spa')) {
    return '/src/assets/images/hero_mexicali_owner_scene2_1794722862622.webp';
  }
  return '/src/assets/images/hero_mexicali_owner_scene1_1794722862476.webp';
}

export const BusinessPlaybooksSection: React.FC<BusinessPlaybooksSectionProps> = React.memo(({
  playbooks,
  services,
  onApplyPlaybookToLeadForm,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const reveal = createSectionRevealVariants(prefersReducedMotion);
  const activePlaybooks = (playbooks || []).filter((pb) => pb.enabled);
  const [selectedId, setSelectedId] = useState<string>(
    activePlaybooks[0]?.id || ''
  );
  const [copiedId, setCopiedId] = useState<string>('');

  if (activePlaybooks.length === 0) {
    return null;
  }

  const currentPlaybook =
    activePlaybooks.find((pb) => pb.id === selectedId) || activePlaybooks[0];

  const matchedServices = currentPlaybook.recommendedServiceCodes
    .map((code) => services.find((s) => s.code === code))
    .filter((s): s is ServiceItem => Boolean(s));

  const currentVisualImage = getPlaybookVisualImage(
    currentPlaybook.id,
    currentPlaybook.verticalName
  );

  const handleApplyToForm = () => {
    const servicesListText = matchedServices
      .map((s) => `(${s.code}) ${s.title}`)
      .join(', ');

    onApplyPlaybookToLeadForm({
      businessType: currentPlaybook.verticalName,
      interestedSolution: currentPlaybook.recommendedPackage,
      needDescription: `Giro en Mexicali: ${currentPlaybook.verticalName} | Solución principal: ${currentPlaybook.recommendedPackage} | Servicios NEXO que le convienen: ${servicesListText} | Estrategia QR+NFC: ${currentPlaybook.qrNfcApplication}`,
    });
  };

  const handleCopyDiagnostic = async () => {
    const servicesListText = matchedServices
      .map((s) => `• Servicio ${s.code}: ${s.title} (${s.subtitle})`)
      .join('\n');

    const textToCopy = [
      `GUÍA COMERCIAL NEXO DIGITAL MEXICALI — ${currentPlaybook.verticalName.toUpperCase()}`,
      `Zonas clave: ${currentPlaybook.mexicaliZones}`,
      `Solución Principal: ${currentPlaybook.recommendedPackage}`,
      `Servicios que le convienen:\n${servicesListText}`,
      `Por qué funciona: ${currentPlaybook.whyItWorks}`,
      `Aplicación QR + NFC: ${currentPlaybook.qrNfcApplication}`,
    ].join('\n\n');

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedId(currentPlaybook.id);
      setTimeout(() => setCopiedId(''), 3000);
    } catch {
      // Ignorar si el navegador bloquea portapapeles
    }
  };

  const statusMeta =
    STATUS_BADGE_MAP[currentPlaybook.followUpStatus] ||
    STATUS_BADGE_MAP.activo_prospeccion;

  return (
    <section
      id="giros"
      className="relative overflow-hidden py-16 sm:py-20 bg-white border-b border-slate-200"
    >
      <ParallaxSectionBackground
        imageUrl="/src/assets/images/demo_floreria_bouquet_1794681445047.webp"
        alt="Fondo en paralaje del directorio de giros comerciales de Mexicali"
        variant="light"
        intensity="subtle"
      />
      <motion.div
        variants={reveal.sectionContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.14 }}
        className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8"
      >
        {/* Encabezado Conciso y Visual */}
        <motion.div
          variants={reveal.headerContainer}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-4"
        >
          <div className="max-w-2xl space-y-2">
            <motion.div
              variants={reveal.fadeUpItem}
              className="inline-flex items-center gap-2 text-xs font-mono text-[#0284C7] font-bold"
            >
              <Briefcase className="h-4 w-4" />
              <span>GUÍA VISUAL POR GIRO EN MEXICALI</span>
            </motion.div>
            <motion.h2
              variants={reveal.fadeUpItem}
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0A0F1D]"
            >
              Toca tu giro y mira tu combinación ideal
            </motion.h2>
          </div>

          <motion.div
            variants={reveal.fadeUpItem}
            className="text-xs font-mono text-slate-600 bg-slate-100 px-3.5 py-2 rounded-xl border border-slate-200 shrink-0 self-start"
          >
            {activePlaybooks.length} GIROS DE MEXICALI · 100% EDITABLE
          </motion.div>
        </motion.div>

        {/* Selector Visual de los 12 Giros con Miniatura Fotográfica */}
        <motion.div variants={reveal.staggerGrid}>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {activePlaybooks.map((pb, idx) => {
              const isSelected = pb.id === currentPlaybook.id;
              const thumbImg = getPlaybookVisualImage(pb.id, pb.verticalName);
              return (
                <motion.button
                  variants={reveal.subtleItem}
                  key={pb.id}
                  type="button"
                  onClick={() => setSelectedId(pb.id)}
                  className={`group text-left rounded-2xl border overflow-hidden transition-all cursor-pointer flex flex-col ${
                    isSelected
                      ? 'bg-[#0A0F1D] text-white border-cyan-400 ring-2 ring-cyan-400/30 shadow-md'
                      : 'bg-white hover:bg-slate-50 text-[#0A0F1D] border-slate-200'
                  }`}
                >
                  <div className="relative h-16 w-full overflow-hidden bg-slate-900">
                    <OptimizedImage
                      src={thumbImg}
                      alt={pb.shortLabel}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
                    <span
                      className={`absolute top-1.5 left-2 font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        isSelected
                          ? 'bg-cyan-400 text-slate-950'
                          : 'bg-slate-950/80 text-cyan-300'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="absolute bottom-1 right-2 text-[10px] font-mono text-white/90 font-semibold">
                      +{pb.recommendedServiceCodes.length} módulos
                    </span>
                  </div>
                  <div className="p-2.5 flex-1 flex items-center">
                    <div className="font-display text-xs font-bold leading-snug line-clamp-2">
                      {pb.shortLabel}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Panel Visual del Giro Seleccionado */}
        <motion.div
          variants={reveal.staggerGrid}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
        >
          {/* Columna izquierda: Tarjeta Visual del Giro */}
          <motion.div
            variants={reveal.cardItem}
            className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between will-change-transform"
          >
            <div>
              {/* Cabecera Fotográfica del Giro */}
              <div className="relative h-48 w-full overflow-hidden bg-slate-950">
                <OptimizedImage
                  src={currentVisualImage}
                  alt={currentPlaybook.verticalName}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#040812] via-[#040812]/45 to-transparent" />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg border ${statusMeta.className}`}
                  >
                    {statusMeta.label}
                  </span>
                  <span className="text-[11px] font-mono font-bold bg-slate-950/85 text-cyan-300 px-2.5 py-1 rounded-lg border border-cyan-500/30">
                    Módulos: {currentPlaybook.recommendedServiceCodes.join(' · ')}
                  </span>
                </div>
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
                    {currentPlaybook.verticalName}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-cyan-200 mt-1">
                    <MapPin className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                    <span className="truncate">{currentPlaybook.mexicaliZones}</span>
                  </div>
                </div>
              </div>

              {/* Resumen Visual en 2 Bloques Concisos */}
              <div className="p-5 space-y-3">
                <div className="rounded-2xl bg-sky-50/80 p-3.5 border border-sky-200/80 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#0284C7]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>PAQUETE RECOMENDADO</span>
                  </div>
                  <div className="font-display text-sm font-bold text-[#0A0F1D]">
                    {currentPlaybook.recommendedPackage}
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed line-clamp-2">
                    {currentPlaybook.whyItWorks}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-200 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#0A0F1D]">
                    <QrCode className="h-3.5 w-3.5 text-[#0284C7]" />
                    <span>DÓNDE VA TU PLACA QR + NFC</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {currentPlaybook.qrNfcApplication}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 pt-0 flex items-center gap-2">
              <button
                type="button"
                onClick={handleApplyToForm}
                className="flex-1 py-3 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Cotizar este giro</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
              <button
                type="button"
                onClick={handleCopyDiagnostic}
                className="py-3 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0A0F1D] text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                title="Copiar ficha de recomendación"
              >
                {copiedId === currentPlaybook.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-600" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>

          {/* Columna derecha: Galería Visual de Módulos que incluye */}
          <motion.div
            variants={reveal.cardItem}
            className="lg:col-span-7 rounded-3xl bg-[#0A0F1D] text-white p-5 sm:p-6 border border-slate-800 flex flex-col justify-between space-y-5 will-change-transform"
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <div className="text-[11px] font-mono text-cyan-400 font-bold">
                    MÓDULOS VISUALES INCLUIDOS
                  </div>
                  <h4 className="font-display text-lg sm:text-xl font-bold text-white">
                    Qué incluye para: {currentPlaybook.shortLabel}
                  </h4>
                </div>
                <span className="text-xs font-mono bg-slate-900 text-cyan-300 px-3 py-1 rounded-lg border border-slate-800">
                  {matchedServices.length} soluciones listas
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {matchedServices.map((srv) => (
                  <div
                    key={srv.id}
                    className="group rounded-2xl bg-slate-900/95 border border-slate-800 overflow-hidden flex flex-col"
                  >
                    {srv.imageUrl && (
                      <div className="relative h-28 w-full overflow-hidden bg-slate-950">
                        <OptimizedImage
                          src={srv.imageUrl}
                          alt={srv.title}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                        <span className="absolute top-2 left-2.5 text-[10px] font-mono font-bold text-slate-950 bg-cyan-400 px-2 py-0.5 rounded-md">
                          MÓDULO {srv.code}
                        </span>
                      </div>
                    )}
                    <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <h5 className="font-display text-sm font-bold text-white leading-snug">
                          {srv.title}
                        </h5>
                        <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                          {srv.subtitle}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-slate-800/80 space-y-1">
                        {srv.features.slice(0, 2).map((feat, fIdx) => (
                          <div
                            key={fIdx}
                            className="flex items-center gap-1.5 text-[11px] text-slate-200 truncate"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                            <span className="truncate">{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Barra de Acción Rápida */}
            <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span className="text-xs text-slate-200 font-medium">
                  Prueba cómo recibe pedidos un negocio de <strong className="text-white">{currentPlaybook.shortLabel}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href="#simulador-whatsapp"
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors whitespace-nowrap inline-flex items-center gap-1.5"
                >
                  <span>Simular WhatsApp</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={handleApplyToForm}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-[#0A0F1D] text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Armar paquete
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
});
