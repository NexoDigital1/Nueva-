import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  DollarSign,
  Edit3,
  Info,
  MessageCircle,
  Send,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { createSectionRevealVariants } from '../utils/motionVariants.ts';
import { ParallaxSectionBackground } from './ParallaxSectionBackground.tsx';

interface RoiPreset {
  id: string;
  label: string;
  shortTag: string;
  avgTicketMxn: number;
  extraOrdersPerWeek: number;
  directPickupOrdersPerWeek: number;
  dailyChatMinutesSaved: number;
  recommendedSolution: string;
  suggestedInvestmentLabel: string;
  insightText: string;
}

const MEXICALI_ROI_PRESETS: RoiPreset[] = [
  {
    id: 'border-clinic',
    label: 'Clínica Dental / Consultorio / Frontera',
    shortTag: 'Zona Médica · ES/EN',
    avgTicketMxn: 1850,
    extraOrdersPerWeek: 4,
    directPickupOrdersPerWeek: 0,
    dailyChatMinutesSaved: 60,
    recommendedSolution: 'NEXO BORDERLESS: Bilingüe ES/EN + MXN/USD',
    suggestedInvestmentLabel: 'Desde $5,900 MXN (Pago único de implementación)',
    insightText:
      'En Mexicali, captar tan solo 1 paciente adicional de Calexico/El Centro o local por semana con precios claros en MXN/USD y cita directa por WhatsApp multiplica el retorno desde el primer mes.',
  },
  {
    id: 'auto-service',
    label: 'Taller Mecánico / A/C Automotriz',
    shortTag: 'Automotriz · Citas',
    avgTicketMxn: 1250,
    extraOrdersPerWeek: 5,
    directPickupOrdersPerWeek: 0,
    dailyChatMinutesSaved: 50,
    recommendedSolution: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
    suggestedInvestmentLabel: 'Desde $4,900 MXN (Mini App + Catálogo + QR/NFC)',
    insightText:
      'Durante la temporada de calor en Mexicali, muchos automovilistas eligen al primer taller que les muestra claramente sus paquetes de refrigeración/frenos y les confirma bahía por WhatsApp.',
  },
  {
    id: 'food-pickup',
    label: 'Restaurante / Café / Repostería',
    shortTag: 'Pick-Up 0% Comisión',
    avgTicketMxn: 380,
    extraOrdersPerWeek: 8,
    directPickupOrdersPerWeek: 15,
    dailyChatMinutesSaved: 75,
    recommendedSolution: 'NEXO MENÚ & PICK-UP CACHANILLA',
    suggestedInvestmentLabel: 'Desde $4,500 MXN (0% comisiones por pedido)',
    insightText:
      'Al recibir pedidos de recolección (Pick-Up) o desde tus mesas con soportes QR + NFC directamente en tu WhatsApp, conservas el 100% de tu venta sin pagar hasta 28%–30% de comisión a plataformas.',
  },
  {
    id: 'beauty-florist',
    label: 'Estética / Barbería / Florería / Boutique',
    shortTag: 'Catálogo + Agenda',
    avgTicketMxn: 680,
    extraOrdersPerWeek: 6,
    directPickupOrdersPerWeek: 4,
    dailyChatMinutesSaved: 65,
    recommendedSolution: 'NEXO RESERVAS & CITAS EXPRESS',
    suggestedInvestmentLabel: 'Desde $3,900 MXN (Catálogo + Agenda WhatsApp)',
    insightText:
      'Cuando el cliente entra directo a la Mini App de tu negocio (vía QR/NFC, Google Maps o enlace directo), ve tu catálogo real con precios y agenda o aparta en 30 segundos sin abandonar la compra por demoras.',
  },
  {
    id: 'industrial-b2b',
    label: 'Refaccionaria / Proveeduría Industrial B2B',
    shortTag: 'Catálogo Técnico RFQ',
    avgTicketMxn: 3400,
    extraOrdersPerWeek: 3,
    directPickupOrdersPerWeek: 0,
    dailyChatMinutesSaved: 80,
    recommendedSolution: 'NEXO B2B & PROVEEDURÍA INDUSTRIAL',
    suggestedInvestmentLabel: 'Desde $6,900 MXN (Catálogo Técnico + Cotizador B2B)',
    insightText:
      'Un catálogo técnico con buscador y cotizador por volumen permite que compradores de talleres y maquiladoras en Mexicali envíen solicitudes completas sin esperar al teléfono.',
  },
];

function formatCleanWaPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) {
    return `52${digits}`;
  }
  return digits;
}

interface RoiCalculatorSectionProps {
  officialWhatsapp?: string;
  brandName?: string;
  onOpenAdmin?: () => void;
  onApplyRoiToLeadForm: (payload: {
    businessType: string;
    interestedSolution: string;
    needDescription: string;
  }) => void;
}

export const RoiCalculatorSection: React.FC<RoiCalculatorSectionProps> = React.memo(({
  officialWhatsapp = '686 281 3710',
  brandName = 'NEXO DIGITAL MEXICALI',
  onOpenAdmin,
  onApplyRoiToLeadForm,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const reveal = createSectionRevealVariants(prefersReducedMotion);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    MEXICALI_ROI_PRESETS[0].id
  );
  const [currencyDisplay, setCurrencyDisplay] = useState<'MXN' | 'USD'>('MXN');
  const [avgTicketMxn, setAvgTicketMxn] = useState<number>(
    MEXICALI_ROI_PRESETS[0].avgTicketMxn
  );
  const [extraOrdersPerWeek, setExtraOrdersPerWeek] = useState<number>(
    MEXICALI_ROI_PRESETS[0].extraOrdersPerWeek
  );
  const [directPickupOrdersPerWeek, setDirectPickupOrdersPerWeek] =
    useState<number>(MEXICALI_ROI_PRESETS[0].directPickupOrdersPerWeek);
  const [dailyChatMinutesSaved, setDailyChatMinutesSaved] = useState<number>(
    MEXICALI_ROI_PRESETS[0].dailyChatMinutesSaved
  );

  // Estado del Cotizador Rápido por WhatsApp (100% Editable para el asesor o cliente)
  const [isAdvisorQuoteOpen, setIsAdvisorQuoteOpen] = useState<boolean>(false);
  const [prospectBusinessName, setProspectBusinessName] = useState<string>('');
  const [prospectPhone, setProspectPhone] = useState<string>('');
  const [customPriceOffer, setCustomPriceOffer] = useState<string>(
    MEXICALI_ROI_PRESETS[0].suggestedInvestmentLabel
  );
  const [editableQuoteMessage, setEditableQuoteMessage] = useState<string>('');
  const [isQuoteManuallyEdited, setIsQuoteManuallyEdited] =
    useState<boolean>(false);
  const [copiedQuote, setCopiedQuote] = useState<boolean>(false);

  const EXCHANGE_RATE = 17.5; // Tipo de cambio referencial MXN/USD en Mexicali

  const currentPreset =
    MEXICALI_ROI_PRESETS.find((p) => p.id === selectedPresetId) ||
    MEXICALI_ROI_PRESETS[0];

  const handleSelectPreset = (preset: RoiPreset) => {
    setSelectedPresetId(preset.id);
    setAvgTicketMxn(preset.avgTicketMxn);
    setExtraOrdersPerWeek(preset.extraOrdersPerWeek);
    setDirectPickupOrdersPerWeek(preset.directPickupOrdersPerWeek);
    setDailyChatMinutesSaved(preset.dailyChatMinutesSaved);
    setCustomPriceOffer(preset.suggestedInvestmentLabel);
    setIsQuoteManuallyEdited(false);
  };

  // Cálculos mensuales (4.33 semanas promedio por mes)
  const monthlyExtraRevenueMxn = Math.round(
    avgTicketMxn * extraOrdersPerWeek * 4.33
  );
  // Ahorro promedio del 26% de comisión en pedidos que pasan a Pick-Up directo con NEXO
  const monthlyCommissionSavedMxn = Math.round(
    avgTicketMxn * directPickupOrdersPerWeek * 0.26 * 4.33
  );
  const totalMonthlyImpactMxn =
    monthlyExtraRevenueMxn + monthlyCommissionSavedMxn;
  const totalAnnualImpactMxn = totalMonthlyImpactMxn * 12;
  const monthlyHoursSaved = Math.round((dailyChatMinutesSaved * 26) / 60);

  const formatMoney = (amountMxn: number) => {
    if (currencyDisplay === 'USD') {
      const usd = Math.round(amountMxn / EXCHANGE_RATE);
      return `$${usd.toLocaleString('en-US')} USD`;
    }
    return `$${amountMxn.toLocaleString('es-MX')} MXN`;
  };

  // Generar automáticamente la plantilla de cotización cuando cambian los controles (si no fue editada manualmente)
  useEffect(() => {
    if (isQuoteManuallyEdited) return;
    const targetName = prospectBusinessName.trim()
      ? `*${prospectBusinessName.trim()}*`
      : `tu negocio (${currentPreset.label})`;
    const commissionLine =
      monthlyCommissionSavedMxn > 0
        ? `\n• Ahorro en comisiones Pick-Up (0%): *+${formatMoney(
            monthlyCommissionSavedMxn
          )}/mes*`
        : '';
    const nexoContactDisplay = officialWhatsapp.trim() || '686 281 3710';

    const generated = `Hola, te comparto la cotización y diagnóstico digital de *${brandName}* para ${targetName}:

📊 *PROYECCIÓN COMERCIAL ESTIMADA:*
• Ventas/citas recuperadas: *+${formatMoney(monthlyExtraRevenueMxn)}/mes* (${extraOrdersPerWeek} adicionales por semana)${commissionLine}
• Impacto económico total estimado: *+${formatMoney(totalMonthlyImpactMxn)} al mes* (*+${formatMoney(totalAnnualImpactMxn)} al año*)
• Tiempo operativo ahorrado en WhatsApp: *${monthlyHoursSaved} horas/mes*

🚀 *SOLUCIÓN RECOMENDADA:*
• *${currentPreset.recommendedSolution}* (Mini App Comercial + Catálogo Editable + Enlace directo a WhatsApp + QR/NFC + Mini-CRM de Recompra).
• *Inversión estimada:* ${customPriceOffer}

📞 *Atención directa NEXO en Mexicali:* ${nexoContactDisplay}
¿Agendamos 10 minutos para mostrarte tu Mini App funcionando en vivo?`;

    setEditableQuoteMessage(generated);
  }, [
    avgTicketMxn,
    extraOrdersPerWeek,
    directPickupOrdersPerWeek,
    dailyChatMinutesSaved,
    currencyDisplay,
    currentPreset.label,
    currentPreset.recommendedSolution,
    prospectBusinessName,
    customPriceOffer,
    officialWhatsapp,
    brandName,
    isQuoteManuallyEdited,
    monthlyExtraRevenueMxn,
    monthlyCommissionSavedMxn,
    totalMonthlyImpactMxn,
    totalAnnualImpactMxn,
    monthlyHoursSaved,
  ]);

  const handleCopyQuote = async () => {
    try {
      await navigator.clipboard.writeText(editableQuoteMessage);
      setCopiedQuote(true);
      window.setTimeout(() => setCopiedQuote(false), 2500);
    } catch {
      // Ignorar si el navegador bloquea portapapeles
    }
  };

  const cleanNexoWa = formatCleanWaPhone(officialWhatsapp || '686 281 3710');
  const cleanProspectWa = formatCleanWaPhone(prospectPhone);

  const clientToNexoMessage = `Hola ${brandName}, acabo de calcular el retorno (ROI) para mi negocio (${currentPreset.label}):\n• Ticket promedio: $${avgTicketMxn.toLocaleString('es-MX')} MXN\n• Impacto estimado: +${formatMoney(totalMonthlyImpactMxn)}/mes (+${formatMoney(totalAnnualImpactMxn)}/año)\n• Solución de interés: ${currentPreset.recommendedSolution}\nMe gustaría recibir una cotización personalizada.`;

  const handleSendToProposal = () => {
    const summaryText = `Simulación de Impacto Comercial (ROI): Giro ${
      currentPreset.label
    } | Ticket promedio: $${avgTicketMxn.toLocaleString(
      'es-MX'
    )} MXN | Clientes/pedidos adicionales estimados: ${extraOrdersPerWeek}/semana${
      directPickupOrdersPerWeek > 0
        ? ` | Pedidos Pick-Up sin comisión: ${directPickupOrdersPerWeek}/semana`
        : ''
    } | Impacto mensual estimado: $${totalMonthlyImpactMxn.toLocaleString(
      'es-MX'
    )} MXN y ${monthlyHoursSaved} hrs/mes ahorradas en atención repetitiva.`;

    onApplyRoiToLeadForm({
      businessType: currentPreset.label,
      interestedSolution: currentPreset.recommendedSolution,
      needDescription: summaryText,
    });
  };

  return (
    <section
      id="roi"
      className="relative overflow-hidden py-20 sm:py-24 bg-[#F8FAFC] border-b border-slate-200"
    >
      <ParallaxSectionBackground
        imageUrl="/src/assets/images/demo_cake_pastry_1794681446474.webp"
        alt="Fondo en paralaje de calculadora de retorno de inversión ROI en Mexicali"
        variant="light"
        intensity="medium"
      />
      <motion.div
        variants={reveal.sectionContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.14 }}
        className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10"
      >
        {/* Encabezado de la Calculadora ROI */}
        <motion.div
          variants={reveal.headerContainer}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="max-w-3xl space-y-3">
            <motion.div
              variants={reveal.fadeUpItem}
              className="inline-flex items-center gap-2 text-xs font-mono text-[#0284C7]"
            >
              <Calculator className="h-4 w-4" />
              <span>SIMULADOR DE RETORNO E IMPACTO COMERCIAL (ROI MEXICALI)</span>
            </motion.div>
            <motion.h2
              variants={reveal.fadeUpItem}
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0A0F1D]"
            >
              ¿Cuánto le conviene a tu comercio digitalizarse con NEXO?
            </motion.h2>
            <motion.p
              variants={reveal.fadeUpItem}
              className="text-sm sm:text-base text-slate-600 leading-relaxed"
            >
              Ajusta los valores reales de tu negocio en Mexicali para estimar
              cuántos ingresos puedes recuperar al evitar consultas perdidas,
              ahorrar comisiones en pedidos Pick-Up y automatizar preguntas
              frecuentes por WhatsApp.
            </motion.p>
          </div>

          {/* Conmutador de visualización de moneda MXN / USD */}
          <motion.div
            variants={reveal.fadeUpItem}
            className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs self-start"
          >
            <span className="pl-2.5 text-xs font-mono text-slate-500">
              Moneda:
            </span>
            <button
              type="button"
              onClick={() => setCurrencyDisplay('MXN')}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer ${
                currencyDisplay === 'MXN'
                  ? 'bg-[#0A0F1D] text-cyan-300'
                  : 'text-slate-600 hover:text-[#0A0F1D]'
              }`}
            >
              $ MXN (Pesos)
            </button>
            <button
              type="button"
              onClick={() => setCurrencyDisplay('USD')}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer ${
                currencyDisplay === 'USD'
                  ? 'bg-[#0284C7] text-white'
                  : 'text-slate-600 hover:text-[#0A0F1D]'
              }`}
            >
              $ USD (Dólares)
            </button>
          </motion.div>
        </motion.div>

        {/* Selector rápido de Giro Comercial en Mexicali */}
        <motion.div variants={reveal.staggerGrid} className="space-y-2">
          <motion.div
            variants={reveal.subtleItem}
            className="text-xs font-mono text-slate-500"
          >
            1. ELIGE UN GIRO DE REFERENCIA EN MEXICALI (O AJUSTA LOS DESLIZADORES):
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {MEXICALI_ROI_PRESETS.map((preset) => {
              const isSelected = preset.id === selectedPresetId;
              return (
                <motion.button
                  variants={reveal.subtleItem}
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'bg-[#0A0F1D] text-white border-[#0284C7] shadow-md'
                      : 'bg-white text-[#0A0F1D] border-slate-200/90 hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`text-[10px] font-mono uppercase tracking-wider font-semibold ${
                      isSelected ? 'text-cyan-300' : 'text-[#0284C7]'
                    }`}
                  >
                    {preset.shortTag}
                  </span>
                  <span className="font-display text-xs font-bold leading-snug">
                    {preset.label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Cuerpo principal del Simulador: Controles a la izquierda + Resultados a la derecha */}
        <motion.div
          variants={reveal.staggerGrid}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
        >
          {/* Columna izquierda: 4 Deslizadores interactivos */}
          <motion.div
            variants={reveal.cardItem}
            className="lg:col-span-7 rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 space-y-6 flex flex-col justify-between will-change-transform"
          >
            <div className="space-y-6">
              {/* Control 1: Ticket Promedio */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="roi-ticket"
                    className="text-xs sm:text-sm font-bold text-[#0A0F1D]"
                  >
                    A. Ticket promedio por venta, cita o servicio
                  </label>
                  <span className="px-3 py-1 rounded-xl bg-sky-50 border border-sky-200 text-xs font-mono font-bold text-[#0284C7]">
                    ${avgTicketMxn.toLocaleString('es-MX')} MXN (~$
                    {Math.round(avgTicketMxn / EXCHANGE_RATE)} USD)
                  </span>
                </div>
                <input
                  id="roi-ticket"
                  type="range"
                  min={150}
                  max={8000}
                  step={50}
                  value={avgTicketMxn}
                  onChange={(e) => setAvgTicketMxn(Number(e.target.value))}
                  className="w-full accent-[#0284C7] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>$150 MXN</span>
                  <span>$2,500 MXN</span>
                  <span>$8,000 MXN</span>
                </div>
              </div>

              {/* Control 2: Clientes o pedidos recuperados por semana */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="roi-extra-orders"
                    className="text-xs sm:text-sm font-bold text-[#0A0F1D]"
                  >
                    B. Nuevos pedidos o citas recuperadas por semana
                  </label>
                  <span className="px-3 py-1 rounded-xl bg-sky-50 border border-sky-200 text-xs font-mono font-bold text-[#0284C7]">
                    {extraOrdersPerWeek} clientes / semana (~
                    {Math.round(extraOrdersPerWeek * 4.33)} al mes)
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Clientes que antes se perdían por no ver tu catálogo/precios al
                  instante o por escribir fuera de horario.
                </p>
                <input
                  id="roi-extra-orders"
                  type="range"
                  min={1}
                  max={30}
                  step={1}
                  value={extraOrdersPerWeek}
                  onChange={(e) =>
                    setExtraOrdersPerWeek(Number(e.target.value))
                  }
                  className="w-full accent-[#0284C7] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>1 / sem</span>
                  <span>15 / sem</span>
                  <span>30 / sem</span>
                </div>
              </div>

              {/* Control 3: Pedidos Pick-Up sin comisiones de apps */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="roi-pickup-orders"
                    className="text-xs sm:text-sm font-bold text-[#0A0F1D]"
                  >
                    C. Pedidos semanales directos (Pick-Up / QR sin 26% de
                    comisión)
                  </label>
                  <span className="px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-mono font-bold text-emerald-700">
                    {directPickupOrdersPerWeek === 0
                      ? 'No aplica a mi giro'
                      : `${directPickupOrdersPerWeek} pedidos / semana`}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Si vendes alimentos, postres, café o flores: pedidos que
                  recibes directo en tu WhatsApp sin pagar comisiones a terceros.
                </p>
                <input
                  id="roi-pickup-orders"
                  type="range"
                  min={0}
                  max={50}
                  step={1}
                  value={directPickupOrdersPerWeek}
                  onChange={(e) =>
                    setDirectPickupOrdersPerWeek(Number(e.target.value))
                  }
                  className="w-full accent-[#0284C7] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>0 (No aplica)</span>
                  <span>25 / sem</span>
                  <span>50 / sem</span>
                </div>
              </div>

              {/* Control 4: Tiempo diario invertido en responder preguntas repetitivas */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="roi-time-saved"
                    className="text-xs sm:text-sm font-bold text-[#0A0F1D]"
                  >
                    D. Minutos al día enviando precios, fotos y ubicación por
                    chat
                  </label>
                  <span className="px-3 py-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-mono font-bold text-[#0A0F1D]">
                    {dailyChatMinutesSaved} min / día
                  </span>
                </div>
                <input
                  id="roi-time-saved"
                  type="range"
                  min={15}
                  max={180}
                  step={15}
                  value={dailyChatMinutesSaved}
                  onChange={(e) =>
                    setDailyChatMinutesSaved(Number(e.target.value))
                  }
                  className="w-full accent-[#0284C7] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>15 min/día</span>
                  <span>90 min/día</span>
                  <span>180 min/día</span>
                </div>
              </div>
            </div>

            {/* Nota estratégica según el giro seleccionado */}
            <div className="rounded-2xl bg-sky-50/80 border border-sky-200 p-4 flex items-start gap-3">
              <Sparkles className="h-4 w-4 text-[#0284C7] shrink-0 mt-0.5" />
              <div className="text-xs text-slate-700 leading-relaxed">
                <strong className="text-[#0A0F1D]">
                  Por qué conviene en {currentPreset.label}:
                </strong>{' '}
                {currentPreset.insightText}
              </div>
            </div>
          </motion.div>

          {/* Columna derecha: Tarjeta ejecutiva de Retorno e Impacto Mensual / Anual */}
          <motion.div
            variants={reveal.cardItem}
            className="lg:col-span-5 rounded-3xl bg-[#0A0F1D] text-white p-6 sm:p-8 border border-slate-800 flex flex-col justify-between space-y-6 shadow-xl will-change-transform"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-4">
                <div>
                  <div className="text-[11px] font-mono text-cyan-400 uppercase tracking-wider">
                    DIAGNÓSTICO DE VALOR ESTIMADO
                  </div>
                  <h3 className="font-display text-lg font-bold text-white mt-0.5">
                    Proyección para tu comercio
                  </h3>
                </div>
                <div className="h-10 w-10 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300 shrink-0">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </div>

              {/* Cifra principal: Impacto Mensual Estimado */}
              <div className="rounded-2xl bg-slate-900/95 border border-cyan-500/30 p-5 space-y-1.5">
                <div className="text-xs font-mono text-slate-400">
                  IMPACTO ECONÓMICO MENSUAL ESTIMADO:
                </div>
                <div className="font-display text-3xl sm:text-4xl font-extrabold text-cyan-300 tracking-tight">
                  +{formatMoney(totalMonthlyImpactMxn)}
                  <span className="text-sm font-normal text-slate-400 ml-1.5">
                    / mes
                  </span>
                </div>
                <div className="text-xs font-mono text-emerald-400 pt-1">
                  Proyección a 12 meses: +{formatMoney(totalAnnualImpactMxn)} /
                  año
                </div>
              </div>

              {/* Desglose de los 3 pilares de beneficio */}
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <DollarSign className="h-4 w-4 text-cyan-400 shrink-0" />
                    <div className="text-xs text-slate-300 truncate">
                      Ventas / citas recuperadas al mes
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-white shrink-0">
                    +{formatMoney(monthlyExtraRevenueMxn)}
                  </span>
                </div>

                {monthlyCommissionSavedMxn > 0 && (
                  <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <div className="text-xs text-slate-300 truncate">
                        Ahorro en comisiones Pick-Up (0%)
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400 shrink-0">
                      +{formatMoney(monthlyCommissionSavedMxn)}
                    </span>
                  </div>
                )}

                <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Clock className="h-4 w-4 text-cyan-400 shrink-0" />
                    <div className="text-xs text-slate-300 truncate">
                      Tiempo operativo liberado al mes
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-cyan-300 shrink-0">
                    {monthlyHoursSaved} horas / mes
                  </span>
                </div>
              </div>

              {/* Solución NEXO sugerida */}
              <div className="rounded-xl bg-[#0284C7]/15 border border-[#0284C7]/40 p-3.5 space-y-1">
                <div className="text-[10px] font-mono text-cyan-300 uppercase tracking-wider">
                  SOLUCIÓN RECOMENDADA PARA ESTE ESCENARIO:
                </div>
                <div className="text-xs sm:text-sm font-bold text-white">
                  {currentPreset.recommendedSolution}
                </div>
              </div>
            </div>

            {/* Acciones de Cotización Inmediata (WhatsApp directo, Formulario y Modo Asesor) */}
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <div className="flex items-start gap-2 text-[11px] text-slate-400 leading-relaxed">
                <Info className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  Estimación interactiva calculada con los datos ingresados; los
                  resultados reales dependen de la operación de cada comercio.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {cleanNexoWa && (
                  <a
                    href={`https://wa.me/${cleanNexoWa}?text=${encodeURIComponent(
                      clientToNexoMessage
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" />
                    <span>Cotizar por WhatsApp ({officialWhatsapp.trim() || '686 281 3710'})</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleSendToProposal}
                  className="w-full py-3 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  <span>Pasar a Solicitud Formal</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsAdvisorQuoteOpen((prev) => !prev)}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-cyan-300 text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {isAdvisorQuoteOpen
                    ? 'Ocultar Cotizador Editable para Enviar a Cliente'
                    : 'Modo Asesor: Enviar esta Cotización al WhatsApp de un Cliente (100% Editable)'}
                </span>
              </button>
            </div>
          </motion.div>
        </motion.div>

        {/* Panel Desplegable: Cotizador Rápido y Editable para Enviar al WhatsApp del Cliente */}
        {isAdvisorQuoteOpen && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-white border-2 border-[#0284C7]/40 p-6 sm:p-8 shadow-lg space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="text-xs font-mono font-bold text-[#0284C7]">
                  COTIZADOR EN VIVO 100% EDITABLE · CIERRE EN CAMPO MEXICALI
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#0A0F1D] mt-0.5">
                  Envía este diagnóstico y cotización directo al WhatsApp del dueño del negocio
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Personaliza el nombre del comercio, el teléfono <span className="font-mono">686...</span>, el monto de inversión o cualquier línea del mensaje antes de enviarlo.
                </p>
              </div>

              {onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0A0F1D] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5 text-[#0284C7]" />
                  <span>
                    Tel. Oficial NEXO: {officialWhatsapp.trim() || '686 281 3710'} (Editable en Admin)
                  </span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Columna izquierda: Datos rápidos del prospecto y precio */}
              <div className="lg:col-span-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    1. Nombre del comercio o cliente (Opcional)
                  </label>
                  <input
                    type="text"
                    value={prospectBusinessName}
                    onChange={(e) => {
                      setProspectBusinessName(e.target.value);
                      setIsQuoteManuallyEdited(false);
                    }}
                    placeholder="Ej. Taller Baja / Clínica Dental San Pedro"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm focus:border-[#0284C7] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    2. WhatsApp del dueño del negocio (Para enviar directo)
                  </label>
                  <input
                    type="tel"
                    value={prospectPhone}
                    onChange={(e) => setProspectPhone(e.target.value)}
                    placeholder="Ej. 686 123 4567"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm font-mono focus:border-[#0284C7] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    3. Inversión / Precio propuesto (100% Editable)
                  </label>
                  <input
                    type="text"
                    value={customPriceOffer}
                    onChange={(e) => {
                      setCustomPriceOffer(e.target.value);
                      setIsQuoteManuallyEdited(false);
                    }}
                    placeholder="Ej. $4,900 MXN pago único (Entrega en 5 días)"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm focus:border-[#0284C7] focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {[
                      'Desde $3,900 MXN (Mini App + QR)',
                      'Desde $4,900 MXN (Paquete Crecimiento)',
                      'Desde $6,900 MXN (Suite Bilingüe + IA)',
                      'Cotización personalizada sin compromiso',
                    ].map((presetPrice) => (
                      <button
                        key={presetPrice}
                        type="button"
                        onClick={() => {
                          setCustomPriceOffer(presetPrice);
                          setIsQuoteManuallyEdited(false);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-50 hover:text-[#0284C7] border border-slate-200 text-[11px] font-medium text-slate-700 transition-colors cursor-pointer"
                      >
                        {presetPrice}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Columna derecha: Texto editable de la cotización + Botones de envío */}
              <div className="lg:col-span-7 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-bold text-slate-700">
                    4. Mensaje de cotización para WhatsApp (Puedes editar cualquier texto):
                  </label>
                  {isQuoteManuallyEdited && (
                    <button
                      type="button"
                      onClick={() => setIsQuoteManuallyEdited(false)}
                      className="text-[11px] font-mono text-[#0284C7] hover:underline cursor-pointer"
                    >
                      Restaurar texto automático
                    </button>
                  )}
                </div>

                <textarea
                  rows={9}
                  value={editableQuoteMessage}
                  onChange={(e) => {
                    setEditableQuoteMessage(e.target.value);
                    setIsQuoteManuallyEdited(true);
                  }}
                  className="w-full rounded-2xl border border-slate-300 bg-slate-50/70 p-3.5 text-xs font-mono text-slate-800 leading-relaxed focus:border-[#0284C7] focus:bg-white focus:outline-none"
                />

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {cleanProspectWa ? (
                    <a
                      href={`https://wa.me/${cleanProspectWa}?text=${encodeURIComponent(
                        editableQuoteMessage
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[220px] py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                    >
                      <Send className="h-4 w-4 shrink-0" />
                      <span>
                        Enviar Cotización al Cliente ({prospectPhone.trim()})
                      </span>
                    </a>
                  ) : (
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        editableQuoteMessage
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[220px] py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" />
                      <span>Elegir contacto en WhatsApp y enviar cotización</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={handleCopyQuote}
                    className="py-3 px-4 rounded-xl bg-[#0A0F1D] hover:bg-slate-800 text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {copiedQuote ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-400" />
                        <span>¡Cotización copiada!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>Copiar texto</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </section>
  );
});
