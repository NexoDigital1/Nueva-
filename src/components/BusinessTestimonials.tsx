import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Quote,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { createSectionRevealVariants } from '../utils/motionVariants.ts';
import { OptimizedImage } from './OptimizedImage.tsx';

export interface MexicaliTestimonialItem {
  id: string;
  businessName: string;
  ownerName: string;
  ownerRole: string;
  neighborhood: string;
  giroCategory: string;
  recommendedSolution: string;
  quote: string;
  impactMetric: string;
  impactSubLabel: string;
  moduleTag: string;
  imageUrl: string;
}

const MEXICALI_TESTIMONIALS: MexicaliTestimonialItem[] = [
  {
    id: 'test-gastronomia-justo-sierra',
    businessName: 'Asadero & Pick-Up Justo Sierra',
    ownerName: 'Lic. Karla Valenzuela',
    ownerRole: 'Propietaria · Calz. Justo Sierra',
    neighborhood: 'Calz. Justo Sierra, Mexicali',
    giroCategory: 'Restaurante / Pick-Up Cachanilla',
    recommendedSolution: 'NEXO MENÚ & PICK-UP CACHANILLA',
    quote:
      'Dejamos de perder el 30% en plataformas de reparto. Ahora el cliente toca la placa NFC en mesa o entra desde WhatsApp, elige su combo con bebidas extras y la comanda llega lista a cocina en segundos.',
    impactMetric: '+38% en Ticket Promedio',
    impactSubLabel: '0% comisiones por pedido Pick-Up',
    moduleTag: 'Módulo I + Placa NFC en Mesas',
    imageUrl: '/src/assets/images/nexo_gastronomy_pickup_mxl_1794725333268.webp',
  },
  {
    id: 'test-tienda-independencia',
    businessName: 'Minisúper & Abarrotes Independencia',
    ownerName: 'Ing. Marco Antonio Ríos',
    ownerRole: 'Fundador · Col. Independencia',
    neighborhood: 'Col. Independencia, Mexicali',
    giroCategory: 'Tienda / Abarrotes / Minisúper',
    recommendedSolution: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
    quote:
      'Antes solo vendíamos productos sueltos en mostrador. Con el catálogo de Combos Gancho y la placa NFC junto a la caja, los vecinos piden su paquete de fin de semana directo a nuestro WhatsApp.',
    impactMetric: '+32% Recompra Semanal',
    impactSubLabel: 'Pedidos de vecinos listos para recoger',
    moduleTag: 'Paquete Crecimiento + Combos Gancho',
    imageUrl: '/src/assets/images/hero_mexicali_owner_scene1_1794722862476.webp',
  },
  {
    id: 'test-dental-zona-medica',
    businessName: 'Clínica Dental San Pedro',
    ownerName: 'Dr. Roberto Méndez',
    ownerRole: 'Director Clínico · Zona Médica',
    neighborhood: 'Zona Médica / Garita Centro, Mexicali',
    giroCategory: 'Clínica Dental / Consultorio',
    recommendedSolution: 'NEXO BORDERLESS: Bilingüe ES/EN + MXN/USD',
    quote:
      'Nuestros pacientes de Calexico y Yuma abren la Mini App en inglés, ven los tratamientos en dólares con el mapa GPS desde la garita y agendan su valoración directo a nuestro WhatsApp sin llamadas perdidas.',
    impactMetric: '+24 Pacientes USD / mes',
    impactSubLabel: '40% menos inasistencias en agenda',
    moduleTag: 'Módulo G Borderless + Agenda Express',
    imageUrl: '/src/assets/images/nexo_borderless_medical_mxl_1794725331292.webp',
  },
  {
    id: 'test-taller-rio-nuevo',
    businessName: 'Taller A/C & Servicio Automotriz Río Nuevo',
    ownerName: 'Mtro. Héctor Osuna',
    ownerRole: 'Jefe de Taller · Eje Río Nuevo',
    neighborhood: 'Río Nuevo / Lázaro Cárdenas, Mexicali',
    giroCategory: 'Taller Mecánico / A/C',
    recommendedSolution: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
    quote:
      'En pleno verano de 50°C en Mexicali perdíamos horas preguntando por chat qué carro traían. Ahora la Mini App nos manda marca, modelo, año y paquete preventivo de A/C listo para recibirlos en bahía.',
    impactMetric: '-70% Tiempo al Cotizar',
    impactSubLabel: 'Bahías agendadas con datos del auto',
    moduleTag: 'Módulo B Paquetes A/C + Mini-CRM',
    imageUrl: '/src/assets/images/auto_ac_service_mexicali_1794721058955.webp',
  },
  {
    id: 'test-boutique-colonia-nueva',
    businessName: 'Atelier Floral & Repostería Col. Nueva',
    ownerName: 'Sofía Castellanos',
    ownerRole: 'Directora Creativa · Col. Nueva',
    neighborhood: 'Col. Nueva, Mexicali',
    giroCategory: 'Pequeño Negocio / Boutique',
    recommendedSolution: 'NEXO LEALTAD & RESEÑAS 5 ESTRELLAS',
    quote:
      'La presentación visual enamoró a nuestros clientes. Al recoger su pedido acercan su celular a la placa acrílica NFC del mostrador y en 10 segundos nos dejan su reseña de 5 estrellas en Google Maps.',
    impactMetric: '+140 Reseñas 5★ Reales',
    impactSubLabel: 'Top 3 en Google Maps Mexicali',
    moduleTag: 'Módulo C + J (Placa NFC + Google Maps)',
    imageUrl: '/src/assets/images/floreria_luxury_hatbox_roses_1794721061981.webp',
  },
];

interface BusinessTestimonialsProps {
  onSelectTestimonialStrategy?: (payload: {
    businessType: string;
    recommendedSolution: string;
    summaryText: string;
  }) => void;
}

export const BusinessTestimonials: React.FC<BusinessTestimonialsProps> = React.memo(({
  onSelectTestimonialStrategy,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const reveal = createSectionRevealVariants(prefersReducedMotion);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPaused, setIsPaused] = useState(false);

  const total = MEXICALI_TESTIMONIALS.length;
  const activeItem = MEXICALI_TESTIMONIALS[activeIndex];

  const handleNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handlePrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleGoTo = (index: number) => {
    if (index === activeIndex) return;
    setDirection(index > activeIndex ? 1 : -1);
    setActiveIndex(index);
  };

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % total);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, prefersReducedMotion, total]);

  const slideVariants = {
    enter: (dir: number) => ({
      opacity: 0,
      x: prefersReducedMotion ? 0 : dir > 0 ? 48 : -48,
      scale: prefersReducedMotion ? 1 : 0.98,
    }),
    center: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        duration: 0.42,
        ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
      },
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: prefersReducedMotion ? 0 : dir > 0 ? -48 : 48,
      scale: prefersReducedMotion ? 1 : 0.98,
      transition: {
        duration: 0.28,
        ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
      },
    }),
  };

  return (
    <section
      id="testimonios"
      aria-label="Casos de éxito y testimonios de negocios en Mexicali"
      className="relative overflow-hidden py-12 sm:py-16 bg-white border-b border-slate-200/80"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <motion.div
        variants={reveal.sectionContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8"
      >
        {/* Cabecera Minimalista y Visual */}
        <motion.div
          variants={reveal.headerContainer}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div className="space-y-1.5 max-w-2xl">
            <motion.div
              variants={reveal.fadeUpItem}
              className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#0284C7]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#0284C7]" />
              <span>RESULTADOS REALES EN MEXICALI · CASOS POR GIRO</span>
            </motion.div>
            <motion.h2
              variants={reveal.fadeUpItem}
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#090C12]"
            >
              Comercios Cachanillas que ya Venden en 1 Toque
            </motion.h2>
          </div>

          {/* Controles del Carrusel iOS 27 Liquid Glass */}
          <motion.div
            variants={reveal.fadeUpItem}
            className="flex items-center gap-2 self-start sm:self-auto"
          >
            <span className="text-xs font-mono font-bold text-slate-500 mr-1 tabular-nums">
              0{activeIndex + 1} / 0{total}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Testimonio anterior"
              className="h-9 w-9 rounded-xl bg-slate-100 hover:bg-[#090C12] text-slate-700 hover:text-white border border-slate-200/90 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Siguiente testimonio"
              className="h-9 w-9 rounded-xl bg-slate-100 hover:bg-[#090C12] text-slate-700 hover:text-white border border-slate-200/90 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </motion.div>
        </motion.div>

        {/* Bloque Consultivo iOS Liquid Glass: Nuestra Filosofía y Cómo Ayudamos a tu Negocio */}
        <motion.div
          variants={reveal.fadeUpItem}
          className="nexo-obsidian-card rounded-3xl p-5 sm:p-7 border border-[#38BDF8]/30 shadow-xl"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#38BDF8]/15 border border-[#38BDF8]/35 text-[#BAE6FD] text-[11px] font-mono font-bold tracking-wider uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>NUESTRO ENFOQUE CON TU NEGOCIO EN MEXICALI</span>
              </div>
              <p className="text-sm sm:text-base font-bold text-white leading-relaxed">
                En <span className="text-[#38BDF8]">NEXO DIGITAL</span> ayudamos a negocios como el tuyo a fortalecer su presencia digital y atraer nuevas oportunidades comerciales.
              </p>
              <p className="text-xs sm:text-sm text-[#E2E8F0] leading-relaxed">
                Podemos desarrollar una estrategia de marketing personalizada, crear una mini app comercial para mostrar tus servicios, incorporar herramientas de inteligencia artificial y organizar el seguimiento de tus prospectos.
              </p>
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-white/[0.05] border border-[#38BDF8]/30 p-4 sm:p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono font-extrabold text-[#BAE6FD] uppercase">
                <CheckCircle2 className="h-4 w-4 text-[#38BDF8] shrink-0" />
                <span>PASO A PASO CONTIGO</span>
              </div>
              <p className="text-xs sm:text-sm text-white font-medium leading-relaxed">
                Primero conocemos tu negocio y sus necesidades. Después diseñamos una solución adaptada a tus objetivos para ayudarte a crecer.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Píldoras Rápidas por Giro para saltar directo al caso */}
        <motion.div
          variants={reveal.fadeUpItem}
          className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
        >
          {MEXICALI_TESTIMONIALS.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleGoTo(idx)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition-all cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-[#090C12] text-white border-[#38BDF8]/60 shadow-sm'
                    : 'bg-slate-100/90 hover:bg-slate-200/80 text-slate-700 border-slate-200/80'
                }`}
              >
                {item.giroCategory}
              </button>
            );
          })}
        </motion.div>

        {/* Tarjeta Principal del Carrusel con Framer Motion (Soporta Drag / Swipe en Móvil) */}
        <div className="relative">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={activeItem.id}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={(_, info) => {
                if (info.offset.x < -50) {
                  handleNext();
                } else if (info.offset.x > 50) {
                  handlePrev();
                }
              }}
              className="nexo-obsidian-card rounded-3xl overflow-hidden border border-slate-800 shadow-xl grid grid-cols-1 lg:grid-cols-12 items-stretch"
            >
              {/* Columna Izquierda: Fotografía Visual con Métrica de Impacto Flotante */}
              <div className="lg:col-span-5 relative min-h-[230px] sm:min-h-[270px] bg-slate-950 overflow-hidden">
                <OptimizedImage
                  src={activeItem.imageUrl}
                  alt={`${activeItem.businessName} en ${activeItem.neighborhood}`}
                  width={680}
                  height={460}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060A12] via-[#060A12]/35 to-transparent" />

                {/* Insignia Superior: Ubicación en Mexicali */}
                <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#060B16]/85 backdrop-blur-md border border-white/15 text-[11px] font-mono font-bold text-[#BAE6FD]">
                  <MapPin className="h-3 w-3 text-[#38BDF8] shrink-0" />
                  <span>{activeItem.neighborhood}</span>
                </div>

                {/* Tarjeta Flotante Inferior: Resultado Medible */}
                <div className="absolute bottom-3.5 inset-x-3.5 rounded-2xl bg-[#070C18]/90 backdrop-blur-xl border border-[#38BDF8]/40 p-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-base sm:text-lg font-display font-extrabold text-emerald-300">
                      <TrendingUp className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>{activeItem.impactMetric}</span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-300">
                      {activeItem.impactSubLabel}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-400 shrink-0">
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Columna Derecha: Testimonio Directo + Módulo Aplicado + CTA */}
              <div className="lg:col-span-7 p-5 sm:p-8 flex flex-col justify-between gap-5 text-white">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-sky-500/15 border border-sky-400/30 text-xs font-mono font-bold text-cyan-300">
                      <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span>{activeItem.moduleTag}</span>
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      Caso Verificado · Mexicali, B.C.
                    </span>
                  </div>

                  <div className="relative">
                    <Quote
                      aria-hidden="true"
                      className="h-7 w-7 text-sky-400/25 mb-1"
                    />
                    <blockquote className="font-display text-base sm:text-xl font-bold text-white leading-snug">
                      &ldquo;{activeItem.quote}&rdquo;
                    </blockquote>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="font-display text-sm sm:text-base font-extrabold text-white">
                      {activeItem.businessName}
                    </div>
                    <div className="text-xs text-[#BAE6FD] font-medium">
                      {activeItem.ownerName} ·{' '}
                      <span className="text-slate-400">
                        {activeItem.ownerRole}
                      </span>
                    </div>
                  </div>

                  {onSelectTestimonialStrategy && (
                    <button
                      type="button"
                      onClick={() =>
                        onSelectTestimonialStrategy({
                          businessType: activeItem.giroCategory,
                          recommendedSolution: activeItem.recommendedSolution,
                          summaryText: `Me interesó el caso de éxito de ${activeItem.businessName} (${activeItem.impactMetric}). Busco implementar ${activeItem.recommendedSolution} (${activeItem.moduleTag}) en mi negocio.`,
                        })
                      }
                      className="nexo-gold-cta px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <span>Quiero este resultado en mi negocio</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Indicadores inferiores de progreso del carrusel */}
        <div className="flex items-center justify-center gap-2 pt-1">
          {MEXICALI_TESTIMONIALS.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleGoTo(idx)}
                aria-label={`Ver testimonio de ${item.businessName}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  isSelected
                    ? 'w-8 bg-[#0284C7]'
                    : 'w-2 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            );
          })}
        </div>
      </motion.div>
    </section>
  );
});
