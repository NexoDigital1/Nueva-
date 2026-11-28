import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Flame,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  Target,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface SuggestedBenefitsResponse {
  detectedGiro: string;
  specialistRole?: string;
  recommendedSolution: string;
  marketingHook?: string;
  benefits: string[];
  quickWinPromo?: string;
  quoteSummarySuggestion: string;
  mode?: 'LIVE_AI' | 'DEMO_FALLBACK';
}

interface LeadSuggestedAiCardProps {
  businessType: string;
  businessName: string;
  productsOrServices: string;
  interestedSolution: string;
  needDescription: string;
  isOfflineActive: boolean;
  onSelectQuickGiro: (giro: string) => void;
  onApplyFullSuggestion: (payload: {
    recommendedSolution: string;
    quoteSummary: string;
  }) => void;
  onAppendSingleBenefit: (benefitText: string) => void;
}

function normalizeGiroDisplay(raw: string): string {
  const clean = raw.trim();
  const lower = clean.toLowerCase();
  if (
    lower === 'tipo tien' ||
    lower === 'tien' ||
    lower === 'tipo tienda' ||
    lower === 'tienda'
  ) {
    return 'Tienda / Comercio Local';
  }
  if (lower.startsWith('tipo tien')) {
    return 'Tienda / Comercio Minorista';
  }
  if (
    lower === 'peque' ||
    lower === 'pequeño' ||
    lower === 'pequeno' ||
    lower === 'pequeño negocio' ||
    lower === 'pequeno negocio'
  ) {
    return 'Pequeño Negocio Local';
  }
  return clean;
}

function buildLocalOfflineSuggestion(giroRaw: string): SuggestedBenefitsResponse {
  const giro = normalizeGiroDisplay(giroRaw);
  const lower = giroRaw.toLowerCase();

  // 1. TIENDAS, ABARROTES, MINISÚPER, PEQUEÑO NEGOCIO, BOUTIQUE, COMERCIO LOCAL
  if (
    lower.includes('tien') ||
    lower.includes('abarrot') ||
    lower.includes('minisuper') ||
    lower.includes('minisúper') ||
    lower.includes('six') ||
    lower.includes('oxxo') ||
    lower.includes('peque') ||
    lower.includes('negocio') ||
    lower.includes('comercio') ||
    lower.includes('local') ||
    lower.includes('boutique') ||
    lower.includes('ropa') ||
    lower.includes('calzado') ||
    lower.includes('regalo') ||
    lower.includes('bazar') ||
    lower.includes('papeler') ||
    lower.includes('miscel') ||
    lower.includes('mercado') ||
    lower.includes('fruter') ||
    lower.includes('carnicer') ||
    lower.includes('tortiller') ||
    lower.includes('panader') ||
    lower.includes('licor') ||
    lower.includes('vape') ||
    lower.includes('celular') ||
    lower.includes('accesorio')
  ) {
    return {
      detectedGiro: giro,
      specialistRole: 'Estratega Senior en Retail, Tiendas & Growth Marketing NEXO',
      recommendedSolution: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
      marketingHook:
        'En una tienda o pequeño negocio, la ganancia real no está en vender 1 artículo suelto, sino en armar "Combos Gancho" que suban +30% el ticket promedio, capturar el WhatsApp del vecino que entra al mostrador y lograr que pida por apartado o domicilio 2 veces por semana.',
      benefits: [
        'Módulo B (Catálogo de Combos Gancho): Exhibe paquetes armados ("Combo Fin de Semana", "Paquete Familiar" o "Promoción 3x2 del Día") con precios claros para elevar +30% el ticket promedio por cliente.',
        'Módulo E + I (Apartado y Pedido Express a WhatsApp): El cliente elige sus productos en 15 segundos y te llega la orden lista con el total calculado para recoger sin fila (Pick-Up) o envío rápido en tu colonia.',
        'Módulo C + J (Placa NFC en Caja + QR en Bolsas): Convierte cada venta de mostrador en un cliente recurrente dentro de tu lista VIP de WhatsApp y suma reseñas 5★ en Google Maps.',
      ],
      quickWinPromo:
        'Gancho de Marketing Listo para Aplicar: Coloca tu Placa NFC + QR junto a la caja con el letrero: "Acerca tu celular, únete a las Ofertas Relámpago de la Colonia y recibe $20 MXN de bono o producto sorpresa en tu primer pedido por nuestra Mini App".',
      quoteSummarySuggestion: `Soy dueño de ${giro}. Busco el Paquete NEXO NEGOCIO EN CRECIMIENTO con Catálogo de Combos Gancho (Módulo B), Pedidos/Apartados estructurados por WhatsApp (Módulo E) y Placa NFC + QR en mostrador (Módulos C y J) para subir mi ticket promedio y fidelizar clientes.`,
      mode: 'DEMO_FALLBACK',
    };
  }

  // 2. SALUD, CLÍNICA DENTAL, CONSULTORIO MÉDICO
  if (
    lower.includes('dental') ||
    lower.includes('clínica') ||
    lower.includes('clinica') ||
    lower.includes('médic') ||
    lower.includes('medic') ||
    lower.includes('consultorio') ||
    lower.includes('salud') ||
    lower.includes('óptica') ||
    lower.includes('optica') ||
    lower.includes('fisio') ||
    lower.includes('nutri') ||
    lower.includes('veterin')
  ) {
    return {
      detectedGiro: giro,
      specialistRole: 'Estratega en Marketing Médico & Captación Fronteriza NEXO',
      recommendedSolution: 'NEXO BORDERLESS: Bilingüe ES/EN + MXN/USD',
      marketingHook:
        'En servicios de salud en Mexicali, el paciente decide por autoridad visual y facilidad para agendar; al mostrar paquetes de valoración claros en MXN/USD captas tanto pacientes locales como de Calexico/Yuma de alto ticket.',
      benefits: [
        'Módulo G + A (Mini App Bilingüe ES/EN + MXN/USD): Catálogo de tratamientos de alto margen (limpieza + blanqueamiento, ortodoncia, check-up) con precios transparentes en Pesos y Dólares.',
        'Módulo H (Triaje y Agenda Express a WhatsApp): El paciente selecciona tratamiento, síntoma y horario preferido antes de escribirte, reduciendo un 40% las inasistencias.',
        'Módulo C + J (Placa NFC en Recepción + Mini-CRM): Captura reseñas 5 estrellas en Google Maps al salir de consulta y automatiza recordatorios semestrales de seguimiento.',
      ],
      quickWinPromo:
        'Gancho de Marketing Listo para Aplicar: Activa un "Bono de Valoración + Diagnóstico Digital Preferencial" exclusivo para pacientes que agenden desde tu Mini App NEXO.',
      quoteSummarySuggestion: `Me interesa implementar NEXO BORDERLESS + Agenda Express (Módulos G, H y J) para mi ${giro}, con catálogo de tratamientos en MXN/USD, filtro de citas por WhatsApp y captación de reseñas 5 estrellas con NFC.`,
      mode: 'DEMO_FALLBACK',
    };
  }

  // 3. TALLER MECÁNICO, A/C, AUTOLAVADO, SERVICIO TÉCNICO
  if (
    lower.includes('taller') ||
    lower.includes('mecánic') ||
    lower.includes('mecanic') ||
    lower.includes('auto') ||
    lower.includes('a/c') ||
    lower.includes('freno') ||
    lower.includes('llant') ||
    lower.includes('detailing') ||
    lower.includes('lavado') ||
    lower.includes('refrigeraci')
  ) {
    return {
      detectedGiro: giro,
      specialistRole: 'Estratega en Marketing Automotriz & Servicios Técnicos NEXO',
      recommendedSolution: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
      marketingHook:
        'Los talleres en Mexicali pierden horas cotizando fallas mal explicadas por teléfono. Empaquetar tus mantenimientos preventivos con precio claro y recibir citas con marca, modelo y falla exacta duplica tu cierre en bahía.',
      benefits: [
        'Módulo B (Catálogo de Paquetes Preventivos): Exhibe paquetes de alta demanda ("Check-Up A/C Verano 50°C", "Afinación Mayor", "Frenos Completos") con entregables claros que inspiran confianza.',
        'Módulo H + E (Orden de Recepción por WhatsApp): El cliente agenda enviando marca, modelo, año y síntoma del vehículo para que prepares refacciones antes de que llegue.',
        'Módulo C + F (Placa NFC en Recepción + Mini-CRM de Mantenimiento): Registra cada servicio para recordar al cliente por WhatsApp su próximo cambio de aceite o revisión a los 3/6 meses.',
      ],
      quickWinPromo:
        'Gancho de Marketing Listo para Aplicar: Ofrece "Escaneo o Revisión de 15 Puntos de Seguridad Sin Costo" al agendar cualquier paquete preventivo desde tu Mini App NEXO.',
      quoteSummarySuggestion: `Busco digitalizar mi ${giro} con el Paquete NEXO NEGOCIO EN CRECIMIENTO: catálogo de paquetes preventivos (Módulo B), recepción de citas con datos del auto por WhatsApp (Módulo H) y Mini-CRM de mantenimiento (Módulo F).`,
      mode: 'DEMO_FALLBACK',
    };
  }

  // 4. RESTAURANTES, CAFÉS, TAQUERÍAS, REPOSTERÍA, COMIDA
  if (
    lower.includes('restaurante') ||
    lower.includes('café') ||
    lower.includes('cafe') ||
    lower.includes('comida') ||
    lower.includes('taquer') ||
    lower.includes('asadero') ||
    lower.includes('reposter') ||
    lower.includes('pastel') ||
    lower.includes('food') ||
    lower.includes('pizza') ||
    lower.includes('sushi') ||
    lower.includes('burger') ||
    lower.includes('hamburgues') ||
    lower.includes('marisco')
  ) {
    return {
      detectedGiro: giro,
      specialistRole: 'Estratega Senior en Marketing Gastronómico & Pick-Up Directo NEXO',
      recommendedSolution: 'NEXO MENÚ & PICK-UP CACHANILLA',
      marketingHook:
        'Las apps de reparto se quedan con hasta el 30% de tu venta y con los datos de tus comensales. Tu estrategia debe convertir cada pedido en cliente propio con 0% de comisión y modificadores que suban el ticket.',
      benefits: [
        'Módulo I (Menú Interactivo de Antojo + Upselling): Fotos de alta conversión con extras obligatorios (bebidas, complementos y combos familiares) que suben +25% el ticket promedio.',
        'Módulo E (Comanda Pick-Up / Domicilio Directo a Cocina): El pedido llega a tu WhatsApp desglosado con platillos, extras, total exacto y ubicación GPS con 0% de comisiones.',
        'Módulo C + J (Placa NFC en Mesas + QR en Bolsas de Entrega): Cada empaque lleva un QR con promoción para su siguiente compra directa y la placa NFC en mesa multiplica tus reseñas 5★.',
      ],
      quickWinPromo:
        'Gancho de Marketing Listo para Aplicar: "Pide directo en nuestra Mini App NEXO (sin apps intermediarias) y recibe Bebida o Complemento Gratis en tu primera orden Pick-Up".',
      quoteSummarySuggestion: `Quiero implementar NEXO MENÚ & PICK-UP CACHANILLA (Módulos I, E, C y J) para mi ${giro} con menú interactivo de combos, pedidos sin comisiones directos a WhatsApp y QR/NFC para recompra.`,
      mode: 'DEMO_FALLBACK',
    };
  }

  // 5. ESTÉTICA, BARBERÍA, SALÓN, SPA, UÑAS
  if (
    lower.includes('estética') ||
    lower.includes('estetica') ||
    lower.includes('barber') ||
    lower.includes('salón') ||
    lower.includes('salon') ||
    lower.includes('spa') ||
    lower.includes('uñas') ||
    lower.includes('belleza') ||
    lower.includes('lash')
  ) {
    return {
      detectedGiro: giro,
      specialistRole: 'Estratega en Marketing para Belleza, Barberías & Retención NEXO',
      recommendedSolution: 'NEXO RESERVAS & CITAS EXPRESS',
      marketingHook:
        'El mayor freno de una estética o barbería son las sillas vacías por inasistencias y el cliente que tarda 45 días en volver en lugar de 21. Vende paquetes de alto valor y automatiza el recordatorio de retoque.',
      benefits: [
        'Módulo H + B (Catálogo Visual de Paquetes + Agenda Express): Tus clientes ven fotos reales de tus trabajos, eligen paquete ("Corte + Barba VIP" o "Set Completo + Spa") y agendan en 20 segundos.',
        'Módulo E + F (Confirmación por WhatsApp y Mini-CRM de Retoque): Reduce plantones con confirmación previa y envía recordatorio personalizado a las 3 semanas para su retoque.',
        'Módulo C + J (Placa NFC en Espejo / Estación): Justo cuando el cliente ve su resultado al espejo, acerca su celular a la placa NFC para dejarte 5 estrellas en Google Maps.',
      ],
      quickWinPromo:
        'Gancho de Marketing Listo para Aplicar: "Agenda tu paquete en nuestra Mini App y recibe un upgrade de mascarilla facial, diseño de ceja o hidratación capilar de cortesía en tu cita".',
      quoteSummarySuggestion: `Me interesa NEXO RESERVAS & CITAS EXPRESS (Módulos H, B, C y J) para mi ${giro} con catálogo de paquetes, agenda rápida por WhatsApp y Placa NFC en espejo para reseñas 5 estrellas.`,
      mode: 'DEMO_FALLBACK',
    };
  }

  // 6. DEFAULT EXPERTO PARA CUALQUIER PEQUEÑO NEGOCIO O GIRO COMERCIAL
  return {
    detectedGiro: giro,
    specialistRole: 'Estratega Senior de Growth Marketing & Especialista NEXO para PyMEs',
    recommendedSolution: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
    marketingHook: `Para escalar las ventas de un negocio de "${giro}" en Mexicali, necesitas eliminar la fricción entre quien pregunta precio y el pago, empaquetando tu oferta en combos de alto margen con pedido directo a WhatsApp.`,
    benefits: [
      `Módulo A + B (Mini App + Catálogo de Combos Gancho): Presenta tus productos o servicios estrella de ${giro} en paquetes armados que suben +30% el ticket promedio frente a vender artículos sueltos.`,
      `Módulo E (Embudo de Cierre Directo en WhatsApp): En vez de chats largos preguntando "¿cuánto cuesta?", recibes el pedido o cotización ya armado con selección y total listo para confirmar.`,
      `Módulo C + J (Placa NFC en Mostrador + QR y Reseñas 5★): Convierte cada visita física en un cliente recurrente en tu WhatsApp y multiplica tus reseñas de 5 estrellas en Google Maps.`,
    ],
    quickWinPromo:
      'Gancho de Marketing Listo para Aplicar: Activa un "Combo o Bono Exclusivo de Primera Compra" visible al escanear tu placa NFC/QR en mostrador o desde tu perfil de Instagram y WhatsApp.',
    quoteSummarySuggestion: `Quiero cotizar el Paquete NEXO NEGOCIO EN CRECIMIENTO (Módulos A, B, C, E y J) para mi negocio (${giro}) en Mexicali, enfocado en catálogo de paquetes gancho, cierre rápido en WhatsApp y retención con QR/NFC.`,
    mode: 'DEMO_FALLBACK',
  };
}

export const LeadSuggestedAiCard: React.FC<LeadSuggestedAiCardProps> = ({
  businessType,
  businessName,
  productsOrServices,
  interestedSolution,
  needDescription,
  isOfflineActive,
  onSelectQuickGiro,
  onApplyFullSuggestion,
  onAppendSingleBenefit,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [suggestion, setSuggestion] =
    useState<SuggestedBenefitsResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [appliedFull, setAppliedFull] = useState<boolean>(false);

  const cleanType = businessType.trim();

  const fetchBenefitsForGiro = async (targetType: string) => {
    if (targetType.length < 3) {
      setSuggestion(null);
      return;
    }

    // Mostrar diagnóstico experto instantáneo mientras Gemini personaliza a fondo
    const instantLocal = buildLocalOfflineSuggestion(targetType);
    setSuggestion((prev) => prev ?? instantLocal);
    setAppliedFull(false);

    if (isOfflineActive) {
      setSuggestion(instantLocal);
      return;
    }

    setIsLoading(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 10500);
    try {
      const response = await fetch('/api/nexo-ai/suggest-benefits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          businessType: targetType,
          businessName: businessName.trim(),
          productsOrServices: productsOrServices.trim(),
        }),
      });
      if (!response.ok) {
        setSuggestion(instantLocal);
        return;
      }
      const data = (await response.json()) as SuggestedBenefitsResponse;
      if (data && Array.isArray(data.benefits) && data.benefits.length > 0) {
        setSuggestion({
          ...instantLocal,
          ...data,
          detectedGiro: normalizeGiroDisplay(data.detectedGiro || targetType),
        });
      } else {
        setSuggestion(instantLocal);
      }
    } catch {
      setSuggestion(instantLocal);
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (cleanType.length < 3) {
      setSuggestion(null);
      setIsLoading(false);
      return;
    }
    // Renderizado inmediato con playbook experto por giro
    setSuggestion(buildLocalOfflineSuggestion(cleanType));
    const timer = window.setTimeout(() => {
      void fetchBenefitsForGiro(cleanType);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [cleanType, isOfflineActive]);

  const QUICK_GIROS = [
    'Tienda / Abarrotes / Minisúper',
    'Pequeño Negocio / Boutique',
    'Restaurante / Comida / Café',
    'Taller Mecánico / A/C',
    'Estética / Barbería / Spa',
    'Clínica Dental / Consultorio',
  ];

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#0A0F1D] via-slate-900 to-[#0F172A] text-white p-4 sm:p-5 border border-cyan-500/30 shadow-md space-y-3.5">
      {/* Cabecera del Agente Especialista */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-cyan-300">
          <Sparkles className="h-4 w-4 text-cyan-400 shrink-0" />
          <span>AGENTE ESPECIALISTA NEXO · ESTRATEGIA DE MARKETING POR GIRO</span>
        </div>

        {cleanType.length >= 3 && (
          <button
            type="button"
            disabled={isLoading}
            onClick={() => void fetchBenefitsForGiro(cleanType)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-[11px] font-mono text-cyan-300 border border-slate-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`}
            />
            <span>
              {isLoading
                ? 'Diseñando estrategia con IA...'
                : 'Personalizar estrategia IA'}
            </span>
          </button>
        )}
      </div>

      {/* Chips rápidos de giros (siempre accesibles para completar con 1 toque) */}
      <div className="space-y-1.5">
        {cleanType.length < 3 && (
          <p className="text-xs text-slate-300 leading-relaxed">
            Selecciona tu tipo de negocio o escríbelo arriba para recibir un{' '}
            <strong className="text-cyan-300">
              Diagnóstico de Marketing Experto + Módulos NEXO (A–L)
            </strong>
            :
          </p>
        )}
        <div className="flex flex-wrap gap-1.5">
          {QUICK_GIROS.map((giro) => {
            const isSelected =
              cleanType.toLowerCase() === giro.toLowerCase();
            return (
              <button
                key={giro}
                type="button"
                onClick={() => onSelectQuickGiro(giro)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-medium border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#0284C7] text-white border-cyan-300'
                    : 'bg-slate-800/90 hover:bg-[#0284C7] text-slate-200 hover:text-white border-slate-700 hover:border-cyan-400/50'
                }`}
              >
                {isSelected ? `✓ ${giro}` : `+ ${giro}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Estado de carga inicial */}
      {cleanType.length >= 3 && isLoading && !suggestion && (
        <div className="py-3 flex items-center gap-2.5 text-xs text-cyan-300 font-mono">
          <Loader2 className="h-4 w-4 animate-spin shrink-0" />
          <span>
            Diseñando estrategia de marketing y arquitectura NEXO para &ldquo;
            {cleanType}&rdquo;...
          </span>
        </div>
      )}

      {/* Resultado del Agente Especialista */}
      <AnimatePresence mode="wait">
        {cleanType.length >= 3 && suggestion && (
          <motion.div
            key={suggestion.detectedGiro}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.22 }}
            className="space-y-3"
          >
            {/* Insignia del Rol Especialista + Diagnóstico de Marketing */}
            <div className="rounded-xl bg-cyan-950/50 border border-cyan-500/30 p-3 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-cyan-300">
                  <Target className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  <span>
                    {suggestion.specialistRole ||
                      'Estratega Senior de Growth Marketing & Especialista NEXO'}
                  </span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-200 border border-cyan-400/30">
                  Giro: {suggestion.detectedGiro}
                </span>
              </div>
              {suggestion.marketingHook && (
                <p className="text-xs text-slate-200 leading-relaxed">
                  <strong className="text-cyan-300">
                    Diagnóstico de Marketing:{' '}
                  </strong>
                  {suggestion.marketingHook}
                </p>
              )}
            </div>

            <div className="text-xs font-medium text-slate-300">
              3 tácticas de crecimiento + módulos exactos NEXO para{' '}
              <strong className="text-cyan-300">
                {suggestion.detectedGiro}
              </strong>
              :
            </div>

            <div className="space-y-2">
              {suggestion.benefits.map((benefit, index) => {
                const isAlreadyInDescription = needDescription.includes(benefit);
                return (
                  <div
                    key={index}
                    className="rounded-xl bg-slate-900/90 border border-slate-800 p-3 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5 text-xs text-slate-200 leading-relaxed">
                      <span className="font-mono font-bold text-cyan-400 shrink-0 mt-0.5">
                        0{index + 1}.
                      </span>
                      <span>{benefit}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAppendSingleBenefit(benefit)}
                      className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold border transition-colors cursor-pointer inline-flex items-center gap-1 ${
                        isAlreadyInDescription
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : 'bg-slate-800 hover:bg-slate-700 text-cyan-300 border-slate-700'
                      }`}
                    >
                      {isAlreadyInDescription ? (
                        <>
                          <Check className="h-3 w-3" />
                          <span>Incluido</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3 w-3" />
                          <span>Incluir</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Gancho Promocional / Quick Win de Marketing */}
            {suggestion.quickWinPromo && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2 text-xs text-amber-100 leading-relaxed">
                  <Flame className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{suggestion.quickWinPromo}</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onAppendSingleBenefit(suggestion.quickWinPromo!)
                  }
                  className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold border transition-colors cursor-pointer inline-flex items-center gap-1 ${
                    needDescription.includes(suggestion.quickWinPromo)
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border-amber-400/40'
                  }`}
                >
                  {needDescription.includes(suggestion.quickWinPromo) ? (
                    <>
                      <Check className="h-3 w-3" />
                      <span>Incluido</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-3 w-3" />
                      <span>Incluir gancho</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Barra inferior para aplicar toda la arquitectura y estrategia a la cotización */}
            <div className="pt-2 border-t border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="text-[11px] text-slate-300">
                <span className="font-mono text-slate-400">
                  ARQUITECTURA SUGERIDA:{' '}
                </span>
                <strong className="text-white">
                  {suggestion.recommendedSolution}
                </strong>
              </div>

              <button
                type="button"
                onClick={() => {
                  const fullSummary = [
                    suggestion.quoteSummarySuggestion,
                    suggestion.marketingHook
                      ? `• Meta de Marketing: ${suggestion.marketingHook}`
                      : '',
                    `• Módulos y tácticas clave: ${suggestion.benefits.join(' / ')}`,
                    suggestion.quickWinPromo
                      ? `• Gancho comercial a implementar: ${suggestion.quickWinPromo}`
                      : '',
                  ]
                    .filter(Boolean)
                    .join('\n');

                  onApplyFullSuggestion({
                    recommendedSolution: suggestion.recommendedSolution,
                    quoteSummary: fullSummary,
                  });
                  setAppliedFull(true);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${
                  appliedFull ||
                  interestedSolution === suggestion.recommendedSolution
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {appliedFull
                    ? 'Estrategia aplicada a tu cotización'
                    : 'Aplicar estrategia completa a mi cotización'}
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
