import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  Layers,
  MapPin,
  Megaphone,
  MessageCircle,
  Mic,
  MicOff,
  Radio,
  RefreshCw,
  Send,
  Sparkles,
  Target,
  UserCheck,
  Volume2,
  VolumeX,
  WandSparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type {
  BusinessAnalysisResult,
  BusinessContextualizerProfile,
  ChatMessage,
  FaqItem,
} from '../types/nexo.ts';
import { createSectionRevealVariants } from '../utils/motionVariants.ts';
import { ParallaxSectionBackground } from './ParallaxSectionBackground.tsx';
import { VoiceDictationButton } from './VoiceDictationButton.tsx';
import { NexoSalesAgentConsole } from './NexoSalesAgentConsole.tsx';
import { NexoRobotAvatar } from './NexoRobotAvatar.tsx';
import { NexoGoogleMapsExpertPanel } from './NexoGoogleMapsExpertPanel.tsx';
import { NexoGoogleAdsExpertPanel } from './NexoGoogleAdsExpertPanel.tsx';
import type { GoogleAdsBusinessProfileOption } from '../types/googleAdsExpert.ts';
import {
  extractFirstSpokenSentence,
  hasCachedPcmClip,
  MobileStreamingVoicePlayer,
  prefetchStreamingPcmClip,
  transcribeRecordedAudioBlob,
  unlockMobileAudioContext,
} from '../utils/mobileVoiceEngine.ts';

// Subcomponente aislado (React.memo) para evitar re-renderizar los 3,000+ nodos de NexoAiSection en cada tecla en móvil
const AvatarCustomQueryBar = React.memo(
  ({
    consultantName,
    isSending,
    voiceAutoSpeakEnabled,
    onSubmitQuery,
  }: {
    consultantName: string;
    isSending: boolean;
    voiceAutoSpeakEnabled: boolean;
    onSubmitQuery: (query: string, fromVoice: boolean) => void;
  }) => {
    const [queryText, setQueryText] = useState('');

    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = queryText.trim();
          if (!trimmed || isSending) return;
          unlockMobileAudioContext();
          setQueryText('');
          onSubmitQuery(trimmed, voiceAutoSpeakEnabled);
        }}
        className="relative z-10 pt-3 border-t border-slate-800/90 flex flex-wrap sm:flex-nowrap items-center gap-2"
      >
        <input
          type="text"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          disabled={isSending}
          placeholder={`Pregúntale a ${consultantName} sobre combos, ROI o competencia en Mexicali...`}
          className="flex-1 min-w-[180px] rounded-xl bg-slate-950 border border-slate-700/90 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
        />
        <VoiceDictationButton
          variant="dark"
          label="Hablar"
          disabled={isSending}
          onTranscript={(dictated) => {
            unlockMobileAudioContext();
            setQueryText('');
            onSubmitQuery(dictated, voiceAutoSpeakEnabled);
          }}
        />
        <button
          type="submit"
          disabled={isSending || !queryText.trim()}
          className="px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white text-xs font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <span>Consultar Estrategia</span>
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    );
  }
);
AvatarCustomQueryBar.displayName = 'AvatarCustomQueryBar';

interface VoiceSpeechRecognitionResultItem {
  transcript: string;
  confidence: number;
}

interface VoiceSpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: VoiceSpeechRecognitionResultItem;
}

interface VoiceSpeechRecognitionResultList {
  length: number;
  [index: number]: VoiceSpeechRecognitionResult;
}

interface VoiceSpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: VoiceSpeechRecognitionResultList;
}

interface VoiceSpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

interface VoiceBrowserSpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: VoiceSpeechRecognitionEvent) => void) | null;
  onerror: ((event: VoiceSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

interface NexoAiSectionProps {
  aiMode: 'LIVE_AI' | 'DEMO_FALLBACK';
  faqs: FaqItem[];
  officialWhatsapp?: string;
  businessName?: string;
  cityLabel?: string;
  businessProfiles?: GoogleAdsBusinessProfileOption[];
  onApplySummaryToLeadForm: (summary: {
    businessType: string;
    interestedSolution: string;
    needDescription: string;
  }) => void;
}

function formatWaPhone(raw?: string): string {
  const digits = (raw || '686 281 3710').replace(/\D/g, '');
  if (!digits) return '526862813710';
  if (digits.length === 10) return `52${digits}`;
  return digits;
}

const QUICK_BUSINESS_PRESETS = [
  'Tienda / Abarrotes / Minisúper',
  'Pequeño Negocio / Boutique',
  'Restaurante / Pick-Up Cachanilla',
  'Taller A/C / Refaccionaria',
  'Estética / Barbería / Spa',
  'Clínica Dental / Zona Médica',
];

interface MexicaliAvatarConsultant {
  id: 'nexo-growth' | 'nexo-roi';
  name: string;
  roleTitle: string;
  specialtyBadge: string;
  credentials: string;
  corridors: string;
  voicePersona: 'Kore' | 'Puck';
  accentGradient: string;
  avatarBadgeColor: string;
  greetingQuote: string;
}

type AvatarStrategyTopicKey =
  | 'pitch'
  | 'roi'
  | 'competencia'
  | 'combos'
  | 'maps'
  | 'custom';

interface MexicaliPymeAvatarPlaybook {
  id: string;
  shortLabel: string;
  businessType: string;
  emoji: string;
  corridorFocus: string;
  roiEstimate: string;
  ticketLift: string;
  recommendedPackage: string;
  executiveHeadline: string;
  spokenPitch: string;
  roiFormulaScript: string;
  competitiveEdgeScript: string;
  combosStrategyScript: string;
  mapsDominanceScript: string;
  step1Diagnosis: string;
  step2Architecture: string[];
  step3HookToday: string;
  promptQuestion: string;
}

const MEXICALI_AVATAR_CONSULTANTS: MexicaliAvatarConsultant[] = [
  {
    id: 'nexo-growth',
    name: 'NEXO · Growth & Ticket MXL',
    roleTitle: 'Estratega Digital de Combos Gancho & Retención WhatsApp',
    specialtyBadge: 'MODO GROWTH · TICKET PROMEDIO Y COMPETITIVIDAD LOCAL',
    credentials: 'Especialista en Combos Gancho (+30% Ticket), Catálogos Visuales y Retención Directa en WhatsApp',
    corridors: 'Zona Dorada · San Pedro · Col. Nueva · Centro Cívico · Nuevo Mexicali',
    voicePersona: 'Kore',
    accentGradient: 'from-cyan-500 via-sky-500 to-blue-600',
    avatarBadgeColor: 'text-cyan-300 border-cyan-400/40 bg-cyan-500/15',
    greetingQuote:
      'En Mexicali, para superar a tu competencia local no necesitas quemar presupuesto en anuncios sin retorno: empaquetamos tus productos en tres Combos Gancho para elevar tu ticket promedio y convertimos a cada cliente presencial en comprador recurrente por WhatsApp.',
  },
  {
    id: 'nexo-roi',
    name: 'NEXO · ROI & Frontera MXL',
    roleTitle: 'Estratega de Pick-Up 0% Comisión, Google Maps NFC y Mercado Binacional',
    specialtyBadge: 'MODO ROI · RETORNO EN 14–21 DÍAS Y ZONA FRONTERIZA',
    credentials: 'Especialista en Punto de Equilibrio PyME, Pick-Up 0% Comisión, Google Maps Oficial NFC y Captación Calexico/Yuma',
    corridors: 'Blvd. Lázaro Cárdenas · Zona Médica · Garita Centro/Oriente · Independencia',
    voicePersona: 'Puck',
    accentGradient: 'from-sky-500 via-cyan-500 to-blue-700',
    avatarBadgeColor: 'text-sky-200 border-sky-400/40 bg-sky-500/15',
    greetingQuote:
      'Con solo dos pedidos o citas adicionales al día cerrados directo en tu WhatsApp con cero por ciento de comisión, aceleras tu retorno en pocas semanas y superas a los competidores lentos de tu corredor comercial en Mexicali.',
  },
];

const MEXICALI_PYME_AVATAR_PLAYBOOKS: MexicaliPymeAvatarPlaybook[] = [
  {
    id: 'tienda-abarrotes',
    shortLabel: 'Tienda / Minisúper / Abarrotes',
    businessType: 'Tienda / Abarrotes / Minisúper en Mexicali',
    emoji: '🛒',
    corridorFocus: 'Colonias residenciales, fraccionamientos y avenidas comerciales MXL',
    roiEstimate: 'Retorno acelerado con pedidos recurrentes por colonia',
    ticketLift: 'Elevación de ticket promedio con Combos Gancho',
    recommendedPackage: 'Ecosistema NEXO Negocio en Crecimiento (a medida)',
    executiveHeadline:
      'Convierte a los vecinos de tu colonia en clientes recurrentes que piden paquetes completos por WhatsApp.',
    spokenPitch:
      'En tu tienda o minisúper en Mexicali, la ganancia real está en pasar de artículos sueltos a paquetes completos armando tres combos gancho de fin de semana. Con tu placa inteligente en la caja, cada vecino que entra guarda tu catálogo y te pide directo desde su casa.',
    roiFormulaScript:
      'Para mejorar la rentabilidad en tu tienda de Mexicali, el secreto está en dos palancas medibles: subir el valor de cada compra mediante combos familiares y cerrar pedidos Pick-Up directo a tu WhatsApp sin pagar comisiones a intermediarios. Nuestro equipo te ayuda a simular el punto de equilibrio según tu ticket real.',
    competitiveEdgeScript:
      'Para destacar frente a cadenas y abarrotes vecinos en tu colonia de Mexicali, tu ventaja competitiva es el apartado Pick-Up sin fila: con el calor extremo del verano, el vecino prefiere pedirte su combo por WhatsApp en segundos y solo pasar a recogerlo listo.',
    combosStrategyScript:
      'Activa hoy estos tres combos gancho en tu catálogo: primero, Combo Carnita Asada Fin de Semana con bebidas, hielo y botana; segundo, Paquete Despensa Express de la Semana; y tercero, Combo Reunión Nocturna con entrega o recolección rápida.',
    mapsDominanceScript:
      'Al colocar la placa inteligente junto a tu caja registradora, cada vecino frecuente acerca su celular un segundo y accede libremente a tu ficha de Google Maps para compartir su opinión real, fortaleciendo tu visibilidad en tu colonia.',
    step1Diagnosis:
      'Muchas tiendas locales pierden margen porque el vecino solo entra por 1 artículo de urgencia. Cuando exhibes "Combos Familiares o de Fin de Semana" en una Mini App accesible con 1 toque en caja, elevas el valor de cada compra.',
    step2Architecture: [
      'Módulo B (Catálogo de Combos Gancho): Publica paquetes listos ("Combo Carne Asada", "Despensa Express", "Promo Fin de Semana") editables desde tu celular.',
      'Módulo E + I (Pedido Pick-Up o Domicilio a WhatsApp): El vecino arma su pedido en segundos y te llega desglosado con total calculado para que solo lo entregues.',
      'Módulo C + J (Placa NFC en Caja + Google Maps Oficial): Quien paga acerca su celular, abre tu catálogo o accede libremente a dejarte su opinión real en Google Maps.',
    ],
    step3HookToday:
      'Coloca la Placa NFC junto a la caja registradora con el mensaje: "Acerca tu celular y desbloquea las Ofertas VIP de la Colonia en tu pedido Pick-Up".',
    promptQuestion:
      'Tengo una tienda o minisúper en Mexicali, ¿cómo aplico el plan de combos gancho y pedidos por WhatsApp?',
  },
  {
    id: 'restaurante-pickup',
    shortLabel: 'Restaurante / Taquería / Café',
    businessType: 'Restaurante / Taquería / Cafetería Pick-Up en Mexicali',
    emoji: '🌮',
    corridorFocus: 'Zona Dorada, Cuauhtémoc, Aviación, San Pedro y Blvd. Benito Juárez',
    roiEstimate: 'Ahorro directo al eliminar comisiones de apps externas',
    ticketLift: 'Mayor ticket por orden con modificadores y extras visuales',
    recommendedPackage: 'Ecosistema NEXO Menú & Pick-Up Cachanilla (a medida)',
    executiveHeadline:
      'Reduce la dependencia de comisiones externas con tu propio sistema Pick-Up Cachanilla (pide en ruta y recoge sin hacer fila bajo el calor).',
    spokenPitch:
      'En Mexicali con el calor extremo del verano, tus clientes prefieren pedir desde el celular con el aire acondicionado encendido y solo estacionarse un minuto a recoger su orden lista. Con tu menú Pick-Up propio recibes pedidos directo a WhatsApp sin comisiones externas y elevas cada cuenta sugiriendo bebidas y extras.',
    roiFormulaScript:
      'Cada pedido que migras de plataformas intermediarias hacia tu propia Mini App conserva el margen completo para tu cocina porque recibes la comanda directo en WhatsApp con cero por ciento de comisión. Además, conservas relación directa con el cliente para futuras compras.',
    competitiveEdgeScript:
      'Mientras otros restaurantes en Zona Dorada o Aviación hacen esperar al cliente bajo el sol o elevan sus precios en aplicaciones externas, tu diferenciador es el carril Pick-Up Express: el cliente ordena en pocos toques y recoge sin demoras.',
    combosStrategyScript:
      'Configura tres modificadores claros antes de enviar la comanda a WhatsApp: primero, opción de bebida grande fría o bebida de temporada; segundo, paquete familiar para compartir; y tercero, postre o entrada sugerida al pedir directo.',
    mapsDominanceScript:
      'Con la placa inteligente en cada mesa y stickers QR en tus bolsas de entrega, tus comensales acceden en un toque al enlace directo de Google Maps para compartir su experiencia real, además de contar con un botón opcional de atención directa a gerencia.',
    step1Diagnosis:
      'Con el clima extremo de Mexicali, el cliente prefiere ordenar por adelantado desde su oficina o auto. Si lo obligas a esperar o a usar apps que encarecen tu menú, pierdes margen y recompra directa.',
    step2Architecture: [
      'Módulo I (Menú Digital & Pick-Up Cachanilla): Modificadores automáticos (bebidas, extras y paquetes) antes de enviar la comanda.',
      'Módulo E (Comanda Directa a Cocina por WhatsApp): Recibes platillos, extras, hora exacta de recolección (Pick-Up) o ubicación GPS sin pagar comisiones.',
      'Módulo C + J (Placas NFC en Mesas + Sticker QR en Bolsas): Convierte cada pedido de plataforma externa en cliente directo para su próxima compra.',
    ],
    step3HookToday:
      'Incluye en cada bolsa de entrega una tarjeta QR: "En tu próximo pedido ordena directo en nuestra Mini App Pick-Up sin filas".',
    promptQuestion:
      'Tengo un restaurante o cafetería en Mexicali, ¿cómo activo mi sistema Pick-Up con 0% comisión?',
  },
  {
    id: 'taller-ac-servicios',
    shortLabel: 'Taller A/C / Mecánica / Servicios',
    businessType: 'Taller de A/C Automotriz, Mecánica o Servicios Técnicos MXL',
    emoji: '❄️',
    corridorFocus: 'Blvd. Lázaro Cárdenas, López Mateos, Anáhuac e Industrial',
    roiEstimate: 'Mayor conversión de citas preventivas en temporada de calor',
    ticketLift: 'Mejor margen vendiendo paquetes preventivos estructurados',
    recommendedPackage: 'Ecosistema NEXO Taller & Reservas Express (a medida)',
    executiveHeadline:
      'Destaca en temporada de calor extremo en Mexicali pre-filtrando diagnósticos por WhatsApp y fortaleciendo tu reputación orgánica en Google Maps.',
    spokenPitch:
      'En Mexicali, cuando sube la temperatura todos buscan taller de aire acondicionado o mecánica confiable en Google Maps. Si tu taller recibe al cliente con paquetes preventivos claros y captura marca, modelo, año y síntoma en segundos hacia tu WhatsApp, cierras citas mejor calificadas sin saturar tu teléfono.',
    roiFormulaScript:
      'En un taller de aire acondicionado automotriz o mecánica en Mexicali, ordenar la recepción mediante paquetes preventivos y citas pre-calificadas ahorra horas de cotizaciones sueltas y convierte más visitas en servicios completos de mantenimiento.',
    competitiveEdgeScript:
      'Muchos talleres en Lázaro Cárdenas o Río Nuevo tardan horas en contestar mensajes y dan cotizaciones ambiguas. Tu ventaja competitiva es mostrar paquetes claros, agendar bahía por horario y enviar recordatorios de mantenimiento preventivo.',
    combosStrategyScript:
      'Publica tres paquetes cerrados de alta conversión: primero, Paquete Blindaje Verano A/C con revisión integral; segundo, Kit Afinación Mayor más Escaneo Computarizado; y tercero, Paquete Frenos Seguros con inspección de suspensión.',
    mapsDominanceScript:
      'Al entregar las llaves con el aire enfriando al máximo, invita al conductor a acercar su celular a la placa inteligente de recepción para acceder directo a Google Maps y compartir su experiencia real.',
    step1Diagnosis:
      'Los talleres en Mexicali se saturan contestando "¿cuánto sale?" por WhatsApp sin saber marca, modelo ni síntoma, y pierden clientes nuevos cuando su ficha en Google Maps está desactualizada.',
    step2Architecture: [
      'Módulo H + E (Cotizador y Cita con Pre-diagnóstico): El cliente selecciona marca, año, síntoma de A/C o mecánica y horario antes de abrir tu WhatsApp.',
      'Módulo B (Paquetes de Temporada 50°C): Exhibe "Paquete Blindaje Verano A/C", "Afinación Mayor" o "Check-up Preventivo" con alcances claros.',
      'Módulo C + J (Placa NFC en Mostrador + Google Maps Oficial): Al entregar las llaves, el cliente acerca su celular para acceder directo a Google Maps o escribir a gerencia si requiere seguimiento.',
    ],
    step3HookToday:
      'Activa una agenda preferencial de lunes a jueves desde tu Mini App NEXO con pre-diagnóstico rápido por WhatsApp.',
    promptQuestion:
      'Tengo un taller de A/C o servicios en Mexicali, ¿cómo lleno mi agenda y fortalezco mi presencia en Google Maps?',
  },
  {
    id: 'estetica-barberia',
    shortLabel: 'Estética / Barbería / Spa',
    businessType: 'Estética, Barbería, Salón de Uñas o Spa en Mexicali',
    emoji: '💇‍♀️',
    corridorFocus: 'Zona Dorada, San Pedro, Montecarlo, Villafontana y Col. Nueva',
    roiEstimate: 'Mejor ocupación entre martes y jueves con reservas 24/7',
    ticketLift: 'Incremento de ticket sumando tratamientos en paquetes VIP',
    recommendedPackage: 'Ecosistema NEXO Reservas & Paquetes VIP (a medida)',
    executiveHeadline:
      'Llena tus horas muertas de martes a jueves y deja de interrumpir tus cortes o servicios para contestar mensajes de precios.',
    spokenPitch:
      'En una estética o barbería en Mexicali, cada silla vacía entre martes y jueves y cada cliente que olvida agendar su retoque es ingreso que se escapa. Con tu catálogo de paquetes VIP y agenda express a WhatsApp, facilitas reservas 24/7 y elevas el valor de cada cita.',
    roiFormulaScript:
      'Al agrupar servicios básicos en experiencias completas y permitir reservas nocturnas automáticas hacia WhatsApp sin esperar respuesta manual, recuperas citas que antes se perdían fuera de horario y mejoras la rotación por estación.',
    competitiveEdgeScript:
      'Mientras otros salones en San Pedro o Montecarlo obligan al cliente a preguntar horarios por mensaje y esperar horas, tu Mini App permite solicitar cita en segundos a cualquier hora y facilita el seguimiento de retoque.',
    combosStrategyScript:
      'Diseña tres experiencias VIP en tu menú: primero, Paquete Ejecutivo Corte más Barba con Toalla Caliente; segundo, Set Completo de Uñas más Hidratación Spa; y tercero, Paquete Martes y Miércoles para impulsar horarios de menor demanda.',
    mapsDominanceScript:
      'Coloca tu placa inteligente junto al espejo o recepción. Cuando el cliente termina su servicio satisfecho con su imagen, acerca su teléfono un segundo y accede directo a tu ficha oficial de Google Maps.',
    step1Diagnosis:
      'El principal freno de crecimiento en salones y barberías son las horas muertas entre semana y los prospectos que escriben por la noche y reservan en otro lugar si no ven servicios y horarios disponibles al instante.',
    step2Architecture: [
      'Módulo H (Agenda Express 24/7 a WhatsApp): El cliente elige servicio, especialista, día y bloque horario sin esperarte.',
      'Módulo B (Menú Visual de Combos VIP): "Corte + Barba + Mascarilla" o "Gelish + Spa Pedicure" que elevan el valor desde la reserva.',
      'Módulo C + J (Placa NFC en Espejo/Estación · Google Maps Oficial): Acceso en 1 toque a tu ficha de Google Maps y a tu agenda de próximo retoque.',
    ],
    step3HookToday:
      'Pon la Placa NFC en cada espejo: "Acerca tu celular para reservar tu próximo retoque en 20 segundos o compartir tu opinión en Google Maps".',
    promptQuestion:
      'Tengo una estética o barbería en Mexicali, ¿cómo lleno mis horas muertas y automatizo mis citas?',
  },
  {
    id: 'clinica-frontera',
    shortLabel: 'Consultorio / Clínica Frontera',
    businessType: 'Consultorio Dental, Médico o Clínica Fronteriza Mexicali',
    emoji: '🦷',
    corridorFocus: 'Col. Nueva, Zona Médica, Madero, Reforma y Línea Internacional',
    roiEstimate: 'Captación más ágil de pacientes locales y fronterizos',
    ticketLift: 'Proyección bilingüe para pacientes de Calexico, Imperial Valley y Yuma',
    recommendedPackage: 'Ecosistema NEXO Borderless ES/EN (a medida)',
    executiveHeadline:
      'Capta pacientes locales y de Estados Unidos con una experiencia bilingüe ES/EN, referencia MXN/USD y reputación orgánica transparente en Google Maps.',
    spokenPitch:
      'Cerca de la garita de Calexico, tu clínica en Mexicali genera confianza inmediata cuando el paciente de Estados Unidos y local ve en un segundo tus tratamientos en español e inglés, ubicación clara desde la línea y agenda pre-calificada a tu WhatsApp.',
    roiFormulaScript:
      'Para consultorios y clínicas en Zona Médica, facilitar la consulta en español e inglés con ruta GPS desde la garita y triaje previo a WhatsApp reduce la fricción de pacientes transfronterizos y eleva la tasa de citas confirmadas.',
    competitiveEdgeScript:
      'Muchos consultorios en Zona Médica tienen sitios lentos o solo atienden llamadas en español. Tu ventaja competitiva es ofrecer cambio de idioma ES/EN y referencia MXN/USD en un toque, ruta GPS directa desde garita y pre-registro rápido.',
    combosStrategyScript:
      'Destaca tres programas claros en tu catálogo informativo: primero, Valoración Diagnóstica Integral; segundo, Programa de Tratamiento Cross-Border con orientación en inglés; y tercero, Plan Preventivo Familiar Semestral.',
    mapsDominanceScript:
      'Para el paciente de Estados Unidos, tus reseñas reales en Google Maps lo son todo. Con la placa inteligente en recepción, cada paciente accede de forma libre y directa a Google Maps para compartir su experiencia, y además dispone de un canal opcional de atención a dirección médica.',
    step1Diagnosis:
      'El paciente de Calexico, El Centro o Yuma busca primero en Google Maps, revisa tus reseñas recientes y necesita ver en inglés qué incluye su valoración y cómo llegar desde la garita sin perderse.',
    step2Architecture: [
      'Módulo G (NEXO Borderless ES/EN + MXN/USD): Selector instantáneo de idioma y referencia de moneda con ruta GPS desde Garita Centro y Garita Oriente.',
      'Módulo H (Triaje y Cita Médica Pre-filtrada): El paciente indica motivo de consulta, urgencia y disponibilidad antes de llegar a recepción.',
      'Módulo C + J (Placa NFC en Recepción · Google Maps 100% Oficial): Enlace directo y libre a reseñas en Google Maps (sin bloqueos) más buzón opcional de atención a dirección médica.',
    ],
    step3HookToday:
      'Activa en tu Mini App NEXO el acceso rápido "Bilingual Appointment Request · 5 min from Calexico Border".',
    promptQuestion:
      'Tengo un consultorio o clínica en Mexicali, ¿cómo capto más pacientes locales y de Calexico/Yuma?',
  },
  {
    id: 'boutique-floreria',
    shortLabel: 'Boutique / Florería / Regalos',
    businessType: 'Boutique, Florería, Repostería o Tienda de Regalos en Mexicali',
    emoji: '🛍️',
    corridorFocus: 'Zona Dorada, Nuevo Mexicali, San Pedro, Centro y Ventas por Instagram/FB',
    roiEstimate: 'Cierre de pedidos 24/7 sin enfriar prospectos de redes',
    ticketLift: 'Mayor valor por orden con complementos de regalo en 1 toque',
    recommendedPackage: 'Ecosistema NEXO Catálogo Visual & WhatsApp (a medida)',
    executiveHeadline:
      'Transforma a tus seguidores de Instagram y Facebook en pedidos cerrados por WhatsApp con dedicatoria y entrega programada.',
    spokenPitch:
      'En una boutique, florería o repostería en Mexicali, muchos clientes que piden precio por inbox se enfrían si tardas en mandarles fotos. Con tu catálogo visual en tu biografía, el comprador elige arreglo o prenda, suma extras VIP y te envía el pedido listo a WhatsApp.',
    roiFormulaScript:
      'Sumar complementos opcionales en un toque dentro de tu catálogo visual y capturar pedidos nocturnos que antes se perdían en mensajes directos de Instagram mejora tu conversión sin aumentar tu gasto en publicidad.',
    competitiveEdgeScript:
      'Mientras tu competencia en Mexicali sigue contestando "precio por inbox" o enviando archivos PDF pesados que tardan en abrir, tu Mini App arma el pedido en segundos con fecha, dedicatoria y colonia de entrega lista.',
    combosStrategyScript:
      'Activa tres paquetes de impulso visual: primero, Arreglo o Prenda Estrella más Tarjeta Caligrafiada y Globo; segundo, Paquete Aniversario o Cumpleaños con Entrega Programada en Mexicali; y tercero, Caja de Regalo con Complemento Artesanal.',
    mapsDominanceScript:
      'Coloca tu placa inteligente en mostrador y etiquetas QR en cada bolsa o arreglo entregado. Así facilitas reseñas orgánicas en Google Maps y la persona que recibe el regalo en Mexicali también descubre tu catálogo al escanear.',
    step1Diagnosis:
      'Las ventas por DM de Instagram o Messenger se enfrían cuando tardas demasiado en responder tallas, modelos disponibles o zonas de entrega en Mexicali.',
    step2Architecture: [
      'Módulo B + I (Catálogo Visual 24/7 con Extras): El cliente elige arreglo/prenda y suma complementos ("+Globo Metálico", "+Empaque Premium") en 1 toque.',
      'Módulo E (Apartado Express a WhatsApp): Recibes modelo exacto, fecha de entrega, colonia en Mexicali y mensaje de tarjeta listo para confirmar.',
      'Módulo C (Tarjeta NFC en Mostrador + QR en Etiquetas): Quien recibe un regalo tuyo escanea la etiqueta y se convierte en tu nuevo comprador.',
    ],
    step3HookToday:
      'Coloca el enlace de tu Mini App en tu biografía de Instagram/Facebook con el gancho: "Arma tu pedido en 30 segundos aquí y recibe Empaque VIP o Envío Preferencial en Mexicali".',
    promptQuestion:
      'Tengo una boutique, florería o tienda de regalos en Mexicali, ¿cómo cierro más pedidos por WhatsApp?',
  },
];

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome-msg',
  role: 'assistant',
  content:
    '🎯 **NEXO Estratega · Marketing Local que Funciona en Mexicali:**\n\nMuchos negocios locales en corredores como **Zona Dorada, San Pedro, Col. Nueva/Zona Médica, Blvd. Lázaro Cárdenas y Nuevo Mexicali** pierden ventas diarias por 3 fugas críticas que hoy puedes convertir en tu ventaja competitiva:\n\n1. 📈 **Ingeniería de Combos Gancho (+Ticket Promedio):** Empaqueta tus productos o servicios en **3 Combos Claros** (Módulos B e I) y cierra pedidos o citas directo en tu WhatsApp con **0% de comisión**.\n2. ⚡ **Cierre en < 20 Segundos (Hábito Cachanilla 50°C):** El cliente en Mexicali evita filas bajo el sol y abandona chats lentos; con tu Mini App arma su pedido Pick-Up o cita al instante.\n3. 🏆 **Google Maps Mexicali + NFC 100% Oficial:** Tu Placa Inteligente **NFC + QR** en mostrador (Módulos C y J) brinda acceso libre y directo para reseñas reales en Google Maps (100% apego a políticas oficiales de Google) más buzón opcional de atención directa a gerencia.\n\n💡 **Toca tu giro abajo o cuéntame de tu negocio para diseñar tu plan práctico de marketing en Mexicali:**',
  timestamp: 'Ahora',
  suggestedFollowUps: [
    'Tengo una tienda o comercio local en Mexicali, ¿cómo subo mi ticket y atraigo vecinos?',
    'Tengo un restaurante o cafetería, ¿cómo activo Pick-Up 0% comisión?',
    'Tengo una estética o barbería, ¿cómo lleno mis horas muertas y mejoro Google Maps?',
    'Tengo un taller o clínica en Mexicali, ¿cómo capto clientes locales y de Calexico?',
  ],
};

export const NexoAiSection: React.FC<NexoAiSectionProps> = React.memo(({
  aiMode,
  faqs,
  officialWhatsapp = '686 281 3710',
  businessName = 'NEXO DIGITAL MEXICALI',
  cityLabel = 'Mexicali, Baja California',
  businessProfiles = [],
  onApplySummaryToLeadForm,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const reveal = useMemo(
    () => createSectionRevealVariants(prefersReducedMotion),
    [prefersReducedMotion]
  );
  const [activeModeTab, setActiveModeTab] = useState<'chat' | 'voice' | 'analyze' | 'faqs' | 'google-maps' | 'google-ads'>('voice');
  const [selectedAvatarId, setSelectedAvatarId] = useState<'nexo-growth' | 'nexo-roi'>('nexo-growth');
  const [selectedPlaybookId, setSelectedPlaybookId] = useState<string>('tienda-abarrotes');
  const [avatarStrategyTopic, setAvatarStrategyTopic] =
    useState<AvatarStrategyTopicKey>('pitch');
  const [avatarCustomAnswerText, setAvatarCustomAnswerText] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [detectedSector, setDetectedSector] = useState<string>('');
  const [currentAiStatus, setCurrentAiStatus] = useState<'LIVE_AI' | 'DEMO_FALLBACK'>(aiMode);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  // Estado para el modo Avatar Experto MXL (Streaming Gemini Neural PCM + Diagnóstico Visual VIP)
  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const [voiceInterimTranscript, setVoiceInterimTranscript] = useState('');
  const [voiceLastTranscript, setVoiceLastTranscript] = useState('');
  const [voiceAutoSpeakEnabled, setVoiceAutoSpeakEnabled] = useState(true);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isSynthesizingNeuralAudio, setIsSynthesizingNeuralAudio] = useState(false);
  const [selectedNeuralVoice, setSelectedNeuralVoice] = useState<'Kore' | 'Puck'>('Kore');
  const [activeVoiceEngineLabel, setActiveVoiceEngineLabel] = useState<string>(
    'Gemini Neural ES-MX Streaming'
  );
  const [voiceStatusError, setVoiceStatusError] = useState('');
  const [isSectionInViewport, setIsSectionInViewport] = useState(false);
  const sectionContainerRef = useRef<HTMLElement | null>(null);
  const voiceRecognitionRef = useRef<VoiceBrowserSpeechRecognition | null>(null);
  const voiceMediaRecorderRef = useRef<MediaRecorder | null>(null);
  const voiceMediaStreamRef = useRef<MediaStream | null>(null);
  const streamingVoicePlayerRef = useRef<MobileStreamingVoicePlayer | null>(null);
  if (!streamingVoicePlayerRef.current) {
    streamingVoicePlayerRef.current = new MobileStreamingVoicePlayer();
  }

  const activeAvatarConsultant = useMemo(
    () =>
      MEXICALI_AVATAR_CONSULTANTS.find((a) => a.id === selectedAvatarId) ||
      MEXICALI_AVATAR_CONSULTANTS[0],
    [selectedAvatarId]
  );
  const activeAvatarPlaybook = useMemo(
    () =>
      MEXICALI_PYME_AVATAR_PLAYBOOKS.find((p) => p.id === selectedPlaybookId) ||
      MEXICALI_PYME_AVATAR_PLAYBOOKS[0],
    [selectedPlaybookId]
  );

  const activeAvatarTeleprompterInfo = useMemo(() => {
    const isRoiFocus = activeAvatarConsultant.id === 'nexo-roi';

    if (avatarStrategyTopic === 'custom' && avatarCustomAnswerText.trim()) {
      return {
        badge: isRoiFocus
          ? 'CONSULTA PERSONALIZADA · ENFOQUE ROI & FRONTERA'
          : 'CONSULTA PERSONALIZADA · ENFOQUE GROWTH & COMBOS',
        badgeColor: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50',
        title: 'Diagnóstico Personalizado en Tiempo Real',
        script: avatarCustomAnswerText,
      };
    }
    if (avatarStrategyTopic === 'roi') {
      return {
        badge: `RENTABILIDAD (${activeAvatarPlaybook.roiEstimate.toUpperCase()})`,
        badgeColor: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50',
        title: isRoiFocus
          ? 'Margen Operativo, 0% Comisión y Mercado Fronterizo'
          : 'Rentabilidad por Elevación de Ticket y Recompra Local',
        script: isRoiFocus
          ? `${activeAvatarPlaybook.roiFormulaScript} En corredores como ${activeAvatarConsultant.corridors}, priorizamos reducir fricción operativa y capturar demanda local y fronteriza.`
          : `${activeAvatarPlaybook.roiFormulaScript} Desde el enfoque Growth, el mayor salto viene de convertir cada visita en combos de mayor valor y retención en WhatsApp.`,
      };
    }
    if (avatarStrategyTopic === 'competencia') {
      return {
        badge: isRoiFocus
          ? 'VENTAJA OPERATIVA · CORREDORES Y FRONTERA MXL'
          : 'VENTAJA COMERCIAL · COMBOS Y VELOCIDAD EN REDES',
        badgeColor: 'bg-amber-500/20 text-amber-200 border-amber-400/50',
        title: 'Diferenciación Directa frente a Competidores Locales',
        script: isRoiFocus
          ? `${activeAvatarPlaybook.competitiveEdgeScript} Clave en ${activeAvatarConsultant.corridors}: atención rápida sin filas y señalización clara para clientes locales y de Calexico.`
          : `${activeAvatarPlaybook.competitiveEdgeScript} Clave en ${activeAvatarConsultant.corridors}: transformar prospectos de Instagram y Facebook en pedidos cerrados en segundos.`,
      };
    }
    if (avatarStrategyTopic === 'combos') {
      return {
        badge: `INGENIERÍA DE 3 COMBOS GANCHO (${activeAvatarPlaybook.ticketLift.toUpperCase()})`,
        badgeColor: 'bg-rose-500/20 text-rose-200 border-rose-400/50',
        title: isRoiFocus
          ? 'Paquetes Diseñados para Maximizar Margen por Operación'
          : 'Arquitectura de Ofertas para Elevar Ticket y Recompra',
        script: activeAvatarPlaybook.combosStrategyScript,
      };
    }
    if (avatarStrategyTopic === 'maps') {
      return {
        badge: 'GOOGLE MAPS OFICIAL MEXICALI · PLACA NFC + QR',
        badgeColor: 'bg-purple-500/20 text-purple-200 border-purple-400/50',
        title: 'Visibilidad Orgánica Local (100% Políticas Oficiales de Google)',
        script: activeAvatarPlaybook.mapsDominanceScript,
      };
    }
    if (isRoiFocus) {
      return {
        badge: `PLAN ROI & FRONTERA · ${activeAvatarPlaybook.shortLabel.toUpperCase()}`,
        badgeColor: 'bg-sky-500/20 text-sky-200 border-sky-400/50',
        title: 'Estrategia de Margen, Pick-Up 0% Comisión y Visibilidad Maps',
        script: `${activeAvatarPlaybook.roiFormulaScript} ${activeAvatarPlaybook.competitiveEdgeScript}`,
      };
    }
    return {
      badge: `PLAN GROWTH & TICKET · ${activeAvatarPlaybook.shortLabel.toUpperCase()}`,
      badgeColor: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50',
      title: 'Estrategia de Combos Gancho, Catálogo Visual y Retención WhatsApp',
      script: `${activeAvatarPlaybook.spokenPitch} ${activeAvatarPlaybook.combosStrategyScript}`,
    };
  }, [
    avatarStrategyTopic,
    avatarCustomAnswerText,
    activeAvatarPlaybook,
    activeAvatarConsultant,
  ]);

  // Estado para el Contextualizador de Negocio ("Business Contextualizer") y Persona Experta Dinámica
  const [contextualizerInput, setContextualizerInput] = useState('');
  const [isContextualizing, setIsContextualizing] = useState(false);
  const [activePersona, setActivePersona] = useState<BusinessContextualizerProfile | null>(null);

  // Estado para la función "Analizar mi negocio"
  const [businessTypeInput, setBusinessTypeInput] = useState('');
  const [currentSituationInput, setCurrentSituationInput] = useState('');
  const [mainGoalInput, setMainGoalInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<BusinessAnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState('');

  // Control de sugerencia automática "Continuar por WhatsApp" cuando la respuesta supera los 5 segundos (5000ms)
  const [showChatWhatsappSuggestion, setShowChatWhatsappSuggestion] = useState(false);
  const [showAnalyzeWhatsappSuggestion, setShowAnalyzeWhatsappSuggestion] = useState(false);
  const [lastPendingQuestion, setLastPendingQuestion] = useState('');

  // Pre-cargar catálogo de voces del navegador para evitar que el primer uso caiga en la voz robótica por defecto
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.getVoices();
    const handleVoicesChanged = () => {
      window.speechSynthesis.getVoices();
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', handleVoicesChanged);
    return () => {
      window.speechSynthesis.removeEventListener?.(
        'voiceschanged',
        handleVoicesChanged
      );
    };
  }, []);

  // Detectar entrada de #nexo-ai al viewport antes de hacer cualquier pre-carga de audio en móviles
  useEffect(() => {
    const el = sectionContainerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsSectionInViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsSectionInViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '220px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const stopAiSpeech = useCallback(() => {
    streamingVoicePlayerRef.current?.stop();
    // Solo invocar speechSynthesis.cancel() si realmente hay audio activo o en cola para evitar micro-lags IPC en móviles
    if (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      (window.speechSynthesis.speaking || window.speechSynthesis.pending)
    ) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignorar errores de síntesis
      }
    }
    setIsSynthesizingNeuralAudio(false);
    setIsAiSpeaking(false);
  }, []);

  // Convierte respuestas estructuradas con Markdown/símbolos en un resumen hablado fluido, eliminando cualquier frase de auto-presentación para que el Avatar vaya 100% al grano sobre ROI y estrategia en Mexicali
  const formatTextForNaturalMexicanSpeech = useCallback((rawText: string): string => {
    const cleaned = rawText
      // Eliminar prefijos entre corchetes como [Estratega Senior · Tienda]
      .replace(/^\[.*?\]\s*/g, '')
      // Eliminar emojis e iconos que suenan robóticos al leerse
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
      // Eliminar cualquier oración inicial donde el asistente hable de sí mismo ("Hola, soy NEXO AI...", "Soy tu Agente...", "He activado mi perfil...", "Mi enfoque es...")
      .replace(
        /^(\s*(?:¡?hola!?|buen día|qué tal|bienvenido)[^.?!\n]*[.?!]\s*)?(?:\s*(?:soy\s+(?:nexo\s+ai|tu\s+agente|tu\s+consultor|tu\s+estratega)|he\s+(?:activado|configurado)\s+mi\s+perfil|ahora\s+te\s+asesoro\s+como|perfil\s+activado|no\s+doy\s+respuestas\s+genéricas|mi\s+enfoque\s+es)[^.?!\n]*[.?!:]\s*)+/gi,
        ''
      )
      // Transformar encabezados numerados de consultoría en transiciones ejecutivas directas
      .replace(/\*\*1\.\s*Diagnóstico[^*]*\*\*:?/gi, 'Diagnóstico directo en Mexicali: ')
      .replace(/\*\*1\.\s*Estrategia[^*]*\*\*:?/gi, 'Estrategia competitiva en Mexicali: ')
      .replace(/\*\*2\.\s*Matemática[^*]*\*\*:?/gi, 'En retorno de inversión: ')
      .replace(/\*\*2\.\s*Captación[^*]*\*\*:?/gi, 'Para tu retorno de inversión: ')
      .replace(/\*\*2\.\s*Arquitectura[^*]*\*\*:?/gi, 'Activa en tu negocio: ')
      .replace(/\*\*3\.\s*Arquitectura[^*]*\*\*:?/gi, 'En tu arquitectura comercial: ')
      .replace(/\*\*3\.\s*Gancho[^*]*\*\*:?/gi, 'Acción inmediata para hoy: ')
      // Reemplazar códigos técnicos de módulos ("Módulo E + I:", "Módulo B:") por lenguaje natural de asesor
      .replace(/•\s*\*\*Módulo\s+[A-L](?:\s*\+\s*[A-L])?\s*\(([^)]+)\):\*\*/gi, '$1: ')
      .replace(/\*\*Módulo\s+[A-L](?:\s*\+\s*[A-L])?\s*\(([^)]+)\):\*\*/gi, '$1: ')
      .replace(/\(Módulos?\s*[A-L][–+-][A-L]\)/gi, '')
      .replace(/Módulos\s*A[–-]L/gi, 'nuestras herramientas comerciales')
      .replace(/Módulo\s+([A-L])\s*\+\s*([A-L])/gi, '')
      .replace(/Módulo\s+[A-L]\b:?\s*/gi, '')
      // Expandir símbolos, porcentajes y siglas en palabras naturales
      .replace(/5\.0\s*★|5\s*★|★★★★★/g, 'cinco estrellas')
      .replace(/4★[–-]5★/g, 'cuatro y cinco estrellas')
      .replace(/1★[–-]3★/g, 'una a tres estrellas')
      .replace(/\+35%/g, 'más treinta y cinco por ciento')
      .replace(/\+32%/g, 'más treinta y dos por ciento')
      .replace(/\+30%/g, 'más treinta por ciento')
      .replace(/\+28%/g, 'más veintiocho por ciento')
      .replace(/\+25%/g, 'más veinticinco por ciento')
      .replace(/30%/g, 'treinta por ciento')
      .replace(/0%/g, 'cero por ciento')
      .replace(/50°C/gi, 'cincuenta grados')
      .replace(/24\/7/g, 'las veinticuatro horas')
      .replace(/MXN\/USD/gi, 'pesos y dólares')
      .replace(/ES\/EN/gi, 'español e inglés')
      .replace(/A\/C/gi, 'aire acondicionado')
      .replace(/QR\s*\+\s*NFC/gi, 'código QR y placa inteligente')
      .replace(/NFC\s*\+\s*QR/gi, 'placa inteligente y código QR')
      .replace(/\bNFC\b/gi, 'placa inteligente')
      .replace(/Pick-Up/gi, 'para recoger sin fila')
      .replace(/\$2,950\s*MXN/gi, 'dos mil novecientos cincuenta pesos')
      .replace(/\$5,950\s*MXN/gi, 'cinco mil novecientos cincuenta pesos')
      .replace(/\+\$(\d+)\s*(MXN)?/gi, '$1 pesos adicionales')
      .replace(/\$(\d+)\s*MXN/gi, '$1 pesos')
      // Limpiar formato Markdown restante
      .replace(/\*\*/g, '')
      .replace(/[#*_`~]/g, '')
      .replace(/\[(.*?)\]/g, '$1')
      .replace(/•/g, '. ')
      .replace(/\s*\n+\s*/g, ' ')
      .replace(/\.{2,}/g, '.')
      .replace(/\s{2,}/g, ' ')
      .trim();

    // Filtrar oraciones que solo sean auto-presentación por si vienen en la segunda línea
    const sentences = cleaned
      .split(/(?<=[.?!])\s+/)
      .map((s) => s.trim())
      .filter(
        (s) =>
          s.length > 3 &&
          !/^(?:¡?hola|soy\s+nexo|soy\s+tu\s+agente|soy\s+tu\s+consultor|no\s+doy\s+respuestas\s+genéricas)/i.test(
            s
          )
      );

    let spokenSummary = '';
    for (const sentence of sentences) {
      if ((spokenSummary + ' ' + sentence).trim().length <= 460) {
        spokenSummary = (spokenSummary + ' ' + sentence).trim();
      } else if (!spokenSummary) {
        spokenSummary = sentence.slice(0, 460);
        break;
      } else {
        break;
      }
    }

    return spokenSummary || cleaned.slice(0, 460);
  }, []);

  // Selecciona la voz más humana y natural (Neural / Natural / Online / Google / Siri / Paulina / Dalia / Jorge) evitando voces robóticas Desktop
  const selectBestHumanSpanishVoice = useCallback(
    (
      voices: SpeechSynthesisVoice[],
      voicePersona: 'Kore' | 'Puck'
    ): SpeechSynthesisVoice | undefined => {
      const spanishVoices = voices.filter((v) =>
        v.lang.toLowerCase().startsWith('es')
      );
      if (spanishVoices.length === 0) return undefined;

      const wantsMale = voicePersona === 'Puck';

      const scoreVoice = (v: SpeechSynthesisVoice): number => {
        const name = v.name.toLowerCase();
        const lang = v.lang.toLowerCase();
        let score = 0;

        // Priorizar español de México y Latinoamérica
        if (lang.includes('es-mx') || lang.includes('es_mx')) score += 45;
        else if (lang.includes('es-us') || lang.includes('es-419')) score += 35;
        else if (lang.startsWith('es')) score += 20;

        // Priorizar motores Neurales / Naturales / Online en alta definición
        if (name.includes('natural')) score += 80;
        if (name.includes('neural')) score += 75;
        if (name.includes('online')) score += 60;
        if (name.includes('premium') || name.includes('enhanced')) score += 55;
        if (name.includes('siri')) score += 50;
        if (name.includes('google')) score += 45;

        // Voces mexicanas humanas reconocidas (Dalia, Jorge, Paulina, Juan, Carlos)
        if (
          !wantsMale &&
          (name.includes('dalia') ||
            name.includes('paulina') ||
            name.includes('paloma') ||
            name.includes('sabina online'))
        ) {
          score += 40;
        }
        if (
          wantsMale &&
          (name.includes('jorge') ||
            name.includes('juan') ||
            name.includes('carlos') ||
            name.includes('alonso') ||
            name.includes('rodrigo'))
        ) {
          score += 40;
        }

        // Penalizar sintetizadores robóticos antiguos de escritorio
        if (name.includes('desktop')) score -= 65;
        if (name.includes('espeak') || name.includes('compact')) score -= 90;

        return score;
      };

      return [...spanishVoices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
    },
    []
  );

  const speakWithEnhancedBrowserNeural = useCallback(
    (naturalScript: string, voicePersona: 'Kore' | 'Puck') => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setIsAiSpeaking(false);
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const voices = window.speechSynthesis.getVoices();
        const bestVoice = selectBestHumanSpanishVoice(voices, voicePersona);

        if (!naturalScript.trim()) {
          setIsAiSpeaking(false);
          return;
        }

        setActiveVoiceEngineLabel(
          bestVoice
            ? `Voz Natural (${bestVoice.name.replace(/Microsoft |Google /g, '')})`
            : 'Voz Natural ES-MX'
        );
        setIsAiSpeaking(true);

        // Un solo utterance continuo con pitch=1.0 y rate=1.0 evita el filtro DSP metálico y las pausas robóticas entre frases
        const utterance = new SpeechSynthesisUtterance(naturalScript);
        utterance.lang = bestVoice?.lang || 'es-MX';
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        if (bestVoice) {
          utterance.voice = bestVoice;
        }
        utterance.onstart = () => setIsAiSpeaking(true);
        utterance.onend = () => setIsAiSpeaking(false);
        utterance.onerror = () => setIsAiSpeaking(false);
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsAiSpeaking(false);
      }
    },
    [selectBestHumanSpanishVoice]
  );

  const speakAssistantReply = useCallback(
    async (
      rawText: string,
      overrideVoice?: 'Kore' | 'Puck',
      options?: { appendToQueue?: boolean }
    ) => {
      if (typeof window === 'undefined' || !rawText.trim()) {
        return;
      }
      const voiceToUse = overrideVoice || selectedNeuralVoice;
      const appendToQueue = Boolean(options?.appendToQueue);

      if (!appendToQueue) {
        stopAiSpeech();
      }

      const naturalScript = formatTextForNaturalMexicanSpeech(rawText);
      if (!naturalScript) return;

      const player = streamingVoicePlayerRef.current;
      if (!player) {
        speakWithEnhancedBrowserNeural(naturalScript, voiceToUse);
        return;
      }

      const cacheKey = `${voiceToUse}::${naturalScript.slice(0, 420).toLowerCase()}`;
      const isCached = hasCachedPcmClip(cacheKey);
      if (!isCached && !appendToQueue) {
        setIsSynthesizingNeuralAudio(true);
      }
      setIsAiSpeaking(true);

      await player.speak(
        naturalScript,
        voiceToUse,
        {
          onEngineResolved: (engineLabel) => {
            setActiveVoiceEngineLabel(engineLabel);
          },
          onFirstAudioStart: () => {
            setIsSynthesizingNeuralAudio(false);
            setIsAiSpeaking(true);
          },
          onComplete: () => {
            setIsSynthesizingNeuralAudio(false);
            setIsAiSpeaking(false);
          },
          onFallbackRequired: () => {
            setIsSynthesizingNeuralAudio(false);
            if (!appendToQueue) {
              speakWithEnhancedBrowserNeural(naturalScript, voiceToUse);
            }
          },
        },
        { appendToQueue, timeoutMs: 5500 }
      );
    },
    [
      formatTextForNaturalMexicanSpeech,
      selectedNeuralVoice,
      speakWithEnhancedBrowserNeural,
      stopAiSpeech,
    ]
  );

  // Pre-calentamiento inteligente en binario PCM solo cuando #nexo-ai entra al viewport (cero desperdicio de datos móviles al cargar la landing)
  useEffect(() => {
    if (!isSectionInViewport || activeModeTab !== 'voice' || typeof window === 'undefined') {
      return;
    }
    const naturalScript = formatTextForNaturalMexicanSpeech(
      activeAvatarTeleprompterInfo.script
    );
    const voiceToUse = activeAvatarConsultant.voicePersona;
    if (!naturalScript) return;
    const cacheKey = `${voiceToUse}::${naturalScript.slice(0, 420).toLowerCase()}`;
    if (hasCachedPcmClip(cacheKey)) return;

    const prefetchController = new AbortController();
    const timerId = window.setTimeout(() => {
      void prefetchStreamingPcmClip(
        naturalScript,
        voiceToUse,
        prefetchController.signal
      );
    }, 350);

    return () => {
      window.clearTimeout(timerId);
      prefetchController.abort();
    };
  }, [
    isSectionInViewport,
    activeModeTab,
    activeAvatarConsultant.voicePersona,
    activeAvatarTeleprompterInfo.script,
    formatTextForNaturalMexicanSpeech,
  ]);

  useEffect(() => {
    return () => {
      if (voiceRecognitionRef.current) {
        try {
          voiceRecognitionRef.current.abort();
        } catch {
          // Ignorar al desmontar
        }
      }
      if (voiceMediaRecorderRef.current && voiceMediaRecorderRef.current.state !== 'inactive') {
        try {
          voiceMediaRecorderRef.current.stop();
        } catch {
          // Ignorar
        }
      }
      if (voiceMediaStreamRef.current) {
        voiceMediaStreamRef.current.getTracks().forEach((t) => t.stop());
        voiceMediaStreamRef.current = null;
      }
      stopAiSpeech();
    };
  }, [stopAiSpeech]);

  useEffect(() => {
    if (!isSending) return;
    const slowTimer = window.setTimeout(() => {
      setShowChatWhatsappSuggestion(true);
    }, 5000);
    return () => window.clearTimeout(slowTimer);
  }, [isSending]);

  useEffect(() => {
    if (!isAnalyzing) return;
    const slowTimer = window.setTimeout(() => {
      setShowAnalyzeWhatsappSuggestion(true);
    }, 5000);
    return () => window.clearTimeout(slowTimer);
  }, [isAnalyzing]);

  const buildWhatsappContinueUrl = (mode: 'chat' | 'analyze'): string => {
    const cleanPhone = formatWaPhone(officialWhatsapp);
    if (mode === 'analyze') {
      const giro = businessTypeInput.trim() || detectedSector || 'Mi negocio en Mexicali';
      const goal = mainGoalInput.trim() || 'Modernizar mi atención digital y catálogo';
      const sit = currentSituationInput.trim();
      const text = `Hola NEXO DIGITAL MEXICALI, estaba realizando el diagnóstico en NEXO AI y prefiero continuar por WhatsApp:\n• Giro comercial: ${giro}${sit ? `\n• Situación actual: ${sit}` : ''}\n• Objetivo principal: ${goal}\n¿Me pueden orientar con una propuesta personalizada?`;
      return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    }

    const recentUserQuestions = messages
      .filter((m) => m.role === 'user')
      .slice(-2)
      .map((m) => m.content)
      .join(' | ');
    const queryContext = lastPendingQuestion || recentUserQuestions || inputValue.trim();
    const text = queryContext
      ? `Hola NEXO DIGITAL MEXICALI, estaba consultando en NEXO AI y quiero continuar por WhatsApp.\n• Mi consulta: "${queryContext}"${detectedSector ? `\n• Giro: ${detectedSector}` : ''}\n¿Me pueden brindar orientación directa?`
      : 'Hola NEXO DIGITAL MEXICALI, quiero continuar mi consulta de NEXO AI directamente por WhatsApp para conocer qué solución se adapta a mi negocio.';
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  // Desplazamiento suave automático cuando llegan nuevos mensajes, se activa el skeleton o aparece la sugerencia de WhatsApp
  useEffect(() => {
    const container = chatScrollRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [messages, isSending, showChatWhatsappSuggestion, prefersReducedMotion]);

  const buildClientContextualizerFallback = (
    rawType: string
  ): BusinessContextualizerProfile => {
    const clean = rawType.trim() || 'Pequeño Negocio en Mexicali';
    const lower = clean.toLowerCase();

    if (
      lower.includes('tien') ||
      lower.includes('abarrot') ||
      lower.includes('minisuper') ||
      lower.includes('minisúper') ||
      lower.includes('peque') ||
      lower.includes('negocio') ||
      lower.includes('comercio') ||
      lower.includes('boutique') ||
      lower.includes('ropa') ||
      lower.includes('regalo') ||
      lower.includes('papeler') ||
      lower.includes('bazar') ||
      lower.includes('fruter') ||
      lower.includes('carnicer')
    ) {
      return {
        businessType: clean,
        personaTitle: 'Estratega Senior en Retail, Tiendas & Growth Marketing NEXO',
        personaBadge: 'ESPECIALISTA TIENDAS & PYMES',
        industryNeeds: [
          'Módulo B (Catálogo de Combos Gancho): Armar paquetes ("Combo Fin de Semana", "Paquete Familiar" o "3x2 del Día") para subir +30% el ticket promedio en lugar de vender artículos sueltos',
          'Módulo E + I (Apartado y Pedido Express por WhatsApp): Que los vecinos seleccionen productos en 15 segundos y te manden el pedido listo con total calculado para Pick-Up sin fila o envío a domicilio',
          'Módulo C + J (Placa NFC en Caja + QR en Bolsas): Convertir cada venta de mostrador en miembro de tu lista VIP de ofertas por WhatsApp y sumar reseñas 5★ en Google Maps',
        ],
        strategicFocus:
          'Paquete NEXO NEGOCIO EN CRECIMIENTO (Módulos A, B, C, E y J) diseñado para subir ticket promedio con combos y provocar recompra semanal.',
        systemPersonaPrompt: `Actúa como Estratega Senior en Retail, Tiendas y Pequeños Negocios (${clean}) en Mexicali. Diseña tácticas de combos gancho, apartado express por WhatsApp y retención con Placa NFC + QR en mostrador.`,
        welcomeGreeting: `Perfil activado: Estratega Senior en Retail, Tiendas & Growth Marketing NEXO para "${clean}".\n\nEn una tienda o pequeño comercio, el secreto para multiplicar ganancias es dejar de vender productos sueltos y empezar a vender Combos Gancho + capturar el WhatsApp de cada vecino que entra al mostrador. ¿Qué quieres implementar primero?`,
        tailoredQuestions: [
          `Dame 3 ideas de Combos Gancho para subir el ticket en mi ${clean}`,
          `¿Cómo recibo pedidos de vecinos por WhatsApp con el Módulo E?`,
          `¿Cómo uso la Placa NFC en la caja para que mis clientes regresen cada semana?`,
        ],
        mode: 'DEMO_FALLBACK',
      };
    }

    if (
      lower.includes('dental') ||
      lower.includes('clínica') ||
      lower.includes('clinica') ||
      lower.includes('médic') ||
      lower.includes('medic') ||
      lower.includes('consultorio')
    ) {
      return {
        businessType: clean,
        personaTitle: 'Estratega en Marketing Médico & Captación Fronteriza NEXO',
        personaBadge: 'ESPECIALISTA SALUD & BORDERLESS',
        industryNeeds: [
          'Módulo G + A (Mini App Bilingüe ES/EN + MXN/USD): Catálogo de tratamientos de alto margen para captar pacientes locales y de Calexico/Yuma',
          'Módulo H (Triaje y Agenda Express a WhatsApp): Solicitudes de cita pre-filtradas con tratamiento y horario para reducir 40% las inasistencias',
          'Módulo C + J (Placa NFC en Recepción + Mini-CRM): Captura inmediata de reseñas 5★ en Google Maps al salir de consulta y recordatorios semestrales',
        ],
        strategicFocus:
          'Arquitectura NEXO BORDERLESS (Módulo G) + NEXO RESERVAS & CITAS EXPRESS (Módulo H) + Placa NFC (Módulos C y J).',
        systemPersonaPrompt: `Actúa como Estratega Senior de Marketing Médico y Turismo Fronterizo para ${clean} en Mexicali. Recomienda los Módulos G, H, C y J de NEXO.`,
        welcomeGreeting: `He activado mi perfil como Estratega en Marketing Médico & Captación Fronteriza NEXO para "${clean}". Analicé las 3 palancas de mayor retorno para tu consultorio en Mexicali. ¿Sobre cuál profundizamos?`,
        tailoredQuestions: [
          `¿Cómo capto más pacientes de Calexico/Yuma para mi ${clean}?`,
          '¿Cómo funciona el triaje de citas directo a WhatsApp (Módulo H)?',
          '¿Cómo uso la placa NFC en recepción para reseñas 5★ en Google Maps?',
        ],
        mode: 'DEMO_FALLBACK',
      };
    }

    if (
      lower.includes('restaurante') ||
      lower.includes('comida') ||
      lower.includes('café') ||
      lower.includes('cafe') ||
      lower.includes('pick-up') ||
      lower.includes('taquer') ||
      lower.includes('reposter')
    ) {
      return {
        businessType: clean,
        personaTitle: 'Estratega Senior en Marketing Gastronómico & Pick-Up Directo NEXO',
        personaBadge: 'ESPECIALISTA GASTRONÓMICO 0% COMISIÓN',
        industryNeeds: [
          'Módulo I (Menú Interactivo de Antojo + Upselling): Modificadores obligatorios de extras, bebidas y combos que suben +25% el ticket promedio',
          'Módulo E (Comanda Pick-Up / Domicilio Directo a Cocina): Órdenes desglosadas en tu WhatsApp con 0% de comisiones frente a apps de reparto',
          'Módulo C + J (Placa NFC en Mesas + QR en Bolsas): Convierte clientes de plataformas externas en clientes directos recurrentes',
        ],
        strategicFocus:
          'Implementación de NEXO MENÚ & PICK-UP CACHANILLA (Módulos I, E, C y J) con ingeniería de menú para subir ticket y 0% comisión.',
        systemPersonaPrompt: `Actúa como Estratega Senior en Marketing Gastronómico y Pick-Up para ${clean} en Mexicali.`,
        welcomeGreeting: `Modo Estratega Senior en Marketing Gastronómico & Pick-Up activado para "${clean}". He diseñado las 3 tácticas clave para subir tu ticket promedio y vender sin comisiones en Mexicali. ¿Qué flujo deseas optimizar primero?`,
        tailoredQuestions: [
          `¿Cómo subo +25% el ticket promedio de cada orden en mi ${clean}?`,
          '¿Cómo operan las Placas NFC en mesas y los QR en bolsas de entrega?',
          '¿Cómo funciona el carrito de pedidos directos a WhatsApp (Módulo I)?',
        ],
        mode: 'DEMO_FALLBACK',
      };
    }

    if (
      lower.includes('taller') ||
      lower.includes('refaccionaria') ||
      lower.includes('mecánic') ||
      lower.includes('mecanic') ||
      lower.includes('a/c') ||
      lower.includes('auto')
    ) {
      return {
        businessType: clean,
        personaTitle: 'Estratega en Marketing Automotriz, A/C & Servicios Técnicos NEXO',
        personaBadge: 'ESPECIALISTA AUTOMOTRIZ MEXICALI',
        industryNeeds: [
          'Módulo B (Catálogo de Paquetes Preventivos): Exhibir paquetes cerrados ("Check-Up A/C Verano 50°C", "Afinación Mayor", "Frenos") que generan confianza inmediata',
          'Módulo H + E (Recepción en Bahía por WhatsApp): El cliente agenda enviando marca, modelo, año y falla exacta del vehículo',
          'Módulo C + F (Mini-CRM de Mantenimiento): Recordatorios por WhatsApp a los 3 o 6 meses para asegurar el próximo cambio de aceite o servicio',
        ],
        strategicFocus:
          'Paquete NEXO NEGOCIO EN CRECIMIENTO (Módulos B, H, E y F) para filtrar consultas técnicas y asegurar recompra estacional.',
        systemPersonaPrompt: `Actúa como Estratega Senior en Marketing Automotriz (${clean}) en Mexicali.`,
        welcomeGreeting: `Ahora te asesoro como Estratega en Marketing Automotriz & Servicios Técnicos NEXO enfocado en "${clean}". Analicé las 3 tácticas clave para llenar tus bahías y fidelizar clientes en Mexicali. ¿Qué área quieres potenciar?`,
        tailoredQuestions: [
          `¿Qué paquetes preventivos gancho debo publicar en la Mini App de mi ${clean}?`,
          '¿Cómo recibo citas con marca, modelo y falla exacta en WhatsApp?',
          '¿Cómo funciona el Mini-CRM para recordatorios de mantenimiento o A/C?',
        ],
        mode: 'DEMO_FALLBACK',
      };
    }

    if (
      lower.includes('estética') ||
      lower.includes('estetica') ||
      lower.includes('barber') ||
      lower.includes('salón') ||
      lower.includes('salon') ||
      lower.includes('spa')
    ) {
      return {
        businessType: clean,
        personaTitle: 'Estratega en Marketing para Belleza, Barberías & Retención NEXO',
        personaBadge: 'ESPECIALISTA RESERVAS & FIDELIZACIÓN',
        industryNeeds: [
          'Módulo H + B (Catálogo Visual de Paquetes + Agenda Express): Vender paquetes de mayor margen ("Corte + Barba VIP", "Uñas + Spa") con reserva en 20 segundos',
          'Módulo E + F (Confirmación por WhatsApp y Mini-CRM de Retoque): Reducir plantones y reactivar al cliente cada 21 días para su retoque',
          'Módulo C + J (Placa NFC en Espejo / Estación): Capturar reseñas 5★ en Google Maps justo cuando el cliente ve su resultado en el espejo',
        ],
        strategicFocus:
          'Despliegue de NEXO RESERVAS & CITAS EXPRESS (Módulos H, B, C, F y J) para eliminar horas muertas y acortar el ciclo de recompra.',
        systemPersonaPrompt: `Actúa como Estratega Senior en Marketing para Belleza y Barberías (${clean}) en Mexicali.`,
        welcomeGreeting: `He activado mi perfil como Estratega en Marketing para Belleza & Retención NEXO para "${clean}". Identifiqué las 3 tácticas para llenar tu agenda y acortar el tiempo entre visitas. ¿Por dónde empezamos?`,
        tailoredQuestions: [
          `¿Cómo empaqueto mis servicios en ${clean} para subir el ticket por cita?`,
          '¿Cómo envío recordatorios de retoque cada 21 días con el Mini-CRM?',
          '¿Cómo funciona la placa NFC en mi espejo para conseguir reseñas 5★?',
        ],
        mode: 'DEMO_FALLBACK',
      };
    }

    return {
      businessType: clean,
      personaTitle: `Estratega Senior de Growth Marketing & Especialista NEXO en ${clean}`,
      personaBadge: 'ESTRATEGIA DE MARKETING & NEXO',
      industryNeeds: [
        `Módulo A + B (Mini App + Catálogo de Combos Gancho): Empaquetar los productos o servicios estrella de ${clean} en ofertas de alto margen que suban +30% el ticket promedio`,
        'Módulo E (Embudo de Cierre Directo en WhatsApp): Recibir pedidos o solicitudes ya estructuradas con selección y total listo para cobrar',
        'Módulo C + J (Placa NFC en Mostrador + QR y Reseñas 5★): Convertir cada visita física en un cliente recurrente en tu WhatsApp y dominar Google Maps en Mexicali',
      ],
      strategicFocus: `Implementar el Paquete NEXO NEGOCIO EN CRECIMIENTO (Módulos A, B, C, E y J) con estrategia de respuesta directa para ${clean} en Mexicali.`,
      systemPersonaPrompt: `Actúa como Estratega Senior de Growth Marketing y Especialista Técnico en los 12 Módulos NEXO (A–L) para "${clean}" en Mexicali.`,
      welcomeGreeting: `He configurado mi perfil como Estratega Senior de Growth Marketing & Especialista NEXO en "${clean}". Diseñé las 3 tácticas comerciales de mayor retorno para tu giro en Mexicali. ¿Qué te gustaría implementar primero?`,
      tailoredQuestions: [
        `Dame una estrategia de oferta gancho y combos para mi ${clean}`,
        `¿Qué módulos exactos de NEXO (A–L) incluye la arquitectura para ${clean}?`,
        '¿Cómo uso la Placa NFC + QR en mi mostrador para que mis clientes compren de nuevo?',
      ],
      mode: 'DEMO_FALLBACK',
    };
  };

  const handleContextualizeBusiness = async (overrideType?: string) => {
    const targetType = (overrideType ?? contextualizerInput).trim();
    if (!targetType || isContextualizing) return;

    setContextualizerInput(targetType);
    setIsContextualizing(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 11000);

    try {
      const response = await fetch('/api/nexo-ai/contextualize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ businessType: targetType }),
      });

      const data = (await response.json()) as {
        profile?: BusinessContextualizerProfile;
        error?: string;
      };

      const profile =
        response.ok && data.profile
          ? data.profile
          : buildClientContextualizerFallback(targetType);

      setActivePersona(profile);
      setDetectedSector(profile.businessType);
      setBusinessTypeInput(profile.businessType);
      if (profile.mode) {
        setCurrentAiStatus(profile.mode);
      }
      if (!mainGoalInput.trim() && profile.industryNeeds.length > 0) {
        setMainGoalInput(profile.industryNeeds[0]);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `persona-${Date.now()}`,
          role: 'assistant',
          content: `🎯 [${profile.personaBadge} · ${profile.personaTitle}]\n\n${profile.welcomeGreeting}\n\n• ${profile.industryNeeds.join('\n• ')}`,
          timestamp: new Date().toLocaleTimeString('es-MX', {
            hour: '2-digit',
            minute: '2-digit',
          }),
          detectedBusinessType: profile.businessType,
          suggestedFollowUps: profile.tailoredQuestions,
          mode: profile.mode,
        },
      ]);
    } catch {
      const fallbackProfile = buildClientContextualizerFallback(targetType);
      setActivePersona(fallbackProfile);
      setDetectedSector(fallbackProfile.businessType);
      setBusinessTypeInput(fallbackProfile.businessType);
      if (!mainGoalInput.trim() && fallbackProfile.industryNeeds.length > 0) {
        setMainGoalInput(fallbackProfile.industryNeeds[0]);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `persona-fb-${Date.now()}`,
          role: 'assistant',
          content: `🎯 [${fallbackProfile.personaBadge} · ${fallbackProfile.personaTitle}]\n\n${fallbackProfile.welcomeGreeting}\n\n• ${fallbackProfile.industryNeeds.join('\n• ')}`,
          timestamp: new Date().toLocaleTimeString('es-MX', {
            hour: '2-digit',
            minute: '2-digit',
          }),
          detectedBusinessType: fallbackProfile.businessType,
          suggestedFollowUps: fallbackProfile.tailoredQuestions,
          mode: fallbackProfile.mode,
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      setIsContextualizing(false);
    }
  };

  const buildClientChatFallback = (userText: string) => {
    const lower = userText.toLowerCase();
    const personaPrefix = activePersona
      ? `[${activePersona.personaTitle} · ${activePersona.businessType}]\n`
      : '';

    if (
      lower.includes('tien') ||
      lower.includes('abarrot') ||
      lower.includes('minisuper') ||
      lower.includes('minisúper') ||
      lower.includes('peque') ||
      lower.includes('negocio') ||
      lower.includes('comercio') ||
      lower.includes('boutique') ||
      lower.includes('ropa') ||
      lower.includes('regalo') ||
      lower.includes('bazar') ||
      lower.includes('papeler')
    ) {
      return {
        reply: `${personaPrefix}🎯 **1. Diagnóstico & Estrategia de Marketing (Pequeño Negocio / Tienda):**\nEn una tienda o comercio local no ganas más vendiendo 1 artículo suelto; la ganancia está en **subir el ticket promedio con "Combos Gancho"** y capturar el WhatsApp de cada vecino que entra al local para que te pida 2 o 3 veces por semana.\n\n⚡ **2. Arquitectura Exacta NEXO (Paquete NEXO NEGOCIO EN CRECIMIENTO):**\n• **Módulo B (Catálogo de Combos Gancho):** Publica paquetes de alta rotación ("Combo Fin de Semana", "Paquete Familiar" o "Oferta Relámpago") editables desde tu celular en 10 segundos.\n• **Módulo E + I (Pedido y Apartado Express por WhatsApp):** El cliente toca los productos en tu Mini App y te llega la nota lista con nombre, lista de artículos, total calculado y si pasa a recoger (Pick-Up) o requiere entrega a domicilio.\n• **Módulo C + J (Placa NFC en Caja + QR en Bolsas):** Cada cliente que paga en mostrador acerca su celular para unirse a tus ofertas VIP y dejarte 5★ en Google Maps.\n\n💡 **3. Gancho Práctico Listo para Aplicar:**\nPon la Placa NFC junto a tu caja con el letrero: *"Acerca tu celular, entra a las Ofertas VIP de la Colonia y llévate $20 MXN de descuento o regalo en tu primer pedido por la Mini App"*.\n\n¿Qué productos son los que más se venden hoy en tu tienda para diseñarte 3 combos gancho?`,
        detectedBusinessType: activePersona?.businessType || 'Tienda / Abarrotes / Pequeño Comercio',
        suggestedFollowUps: activePersona?.tailoredQuestions || [
          'Diseña 3 combos gancho para mi tienda',
          '¿Qué incluye el Paquete NEXO NEGOCIO EN CRECIMIENTO?',
          'Quiero cargar esta estrategia en mi cotización',
        ],
      };
    }

    if (
      lower.includes('dental') ||
      lower.includes('clínica') ||
      lower.includes('clinica') ||
      lower.includes('médic') ||
      lower.includes('medic') ||
      lower.includes('consultorio') ||
      lower.includes('bilingüe')
    ) {
      return {
        reply: `${personaPrefix}🎯 **1. Diagnóstico & Estrategia de Marketing Médico:**\nEn Mexicali, un consultorio multiplica su rentabilidad cuando vende tratamientos de alto ticket (rehabilitación, ortodoncia, paquetes preventivos) y elimina la fricción para pacientes de Calexico, Yuma e Imperial Valley.\n\n⚡ **2. Arquitectura Exacta NEXO:**\n• **Módulo G (NEXO BORDERLESS ES/EN + MXN/USD):** Mini App con cambio de idioma en 1 toque, precios transparentes en Pesos y Dólares y mapa GPS directo desde la Garita.\n• **Módulo H (NEXO RESERVAS & CITAS EXPRESS):** Triaje previo donde el paciente elige tratamiento, síntoma y horario antes de llegar a tu WhatsApp.\n• **Módulo C + J (Placa NFC en Recepción + Mini-CRM):** Al terminar la consulta, el paciente acerca su celular para dejar 5★ en Google Maps.\n\n💡 **3. Gancho Práctico:**\nCrea un *"Bono de Valoración Diagnóstica Preferencial"* exclusivo para quienes agenden desde tu Mini App.\n\n¿Atiendes pacientes tanto locales como de Estados Unidos?`,
        detectedBusinessType: activePersona?.businessType || 'Turismo Médico / Consultorio / Frontera',
        suggestedFollowUps: activePersona?.tailoredQuestions || [
          '¿Cómo capto pacientes de Calexico y Yuma con el Módulo G?',
          '¿Cómo funciona la Placa NFC para reseñas 5★ en recepción?',
          'Quiero analizar mi consultorio a detalle',
        ],
      };
    }
    if (
      lower.includes('restaurante') ||
      lower.includes('comida') ||
      lower.includes('café') ||
      lower.includes('cafe') ||
      lower.includes('pick-up') ||
      lower.includes('pastel') ||
      lower.includes('reposter') ||
      lower.includes('taquer')
    ) {
      return {
        reply: `${personaPrefix}🎯 **1. Diagnóstico & Estrategia de Marketing Gastronómico:**\nLas plataformas de reparto se quedan con hasta el 30% de tu venta y con los datos de tus clientes. Tu estrategia debe convertir cada comensal en cliente directo con **0% de comisión** y modificadores que suban el ticket.\n\n⚡ **2. Arquitectura Exacta NEXO:**\n• **Módulo I (NEXO MENÚ & PICK-UP CACHANILLA):** Menú digital interactivo con modificadores obligatorios de upselling ("¿Agregar bebida grande o papas por +$35?") que suben +25% el ticket promedio.\n• **Módulo E (Comanda Directa a WhatsApp):** El pedido llega a cocina desglosado con platillos, extras, hora de recolección (Pick-Up) o ubicación GPS.\n• **Módulo C + J (Placa NFC en Mesas + QR en Empaques):** En cada bolsa de entrega grapas un sticker QR para que su próximo pedido sea directo contigo.\n\n💡 **3. Gancho Práctico:**\n*"Pide directo en nuestra Mini App NEXO (sin apps intermediarias) y recibe Bebida o Complemento Gratis en tu primera orden Pick-Up"*.\n\n¿Manejas servicio en comedor, Pick-Up o entrega a domicilio propia?`,
        detectedBusinessType: activePersona?.businessType || 'Gastronomía / Restaurante / Pick-Up',
        suggestedFollowUps: activePersona?.tailoredQuestions || [
          '¿Cómo subo +25% el ticket promedio con el Módulo I?',
          '¿Cómo funcionan las placas QR + NFC en las mesas?',
          'Quiero analizar mi restaurante',
        ],
      };
    }
    if (
      lower.includes('estética') ||
      lower.includes('estetica') ||
      lower.includes('barber') ||
      lower.includes('salón') ||
      lower.includes('salon') ||
      lower.includes('spa') ||
      lower.includes('uñas')
    ) {
      return {
        reply: `${personaPrefix}🎯 **1. Diagnóstico & Estrategia de Marketing para Belleza y Barberías:**\nTu rentabilidad cae cuando tienes horas muertas por cancelaciones y cuando el cliente tarda 45 días en volver en lugar de 21. Debes vender paquetes de mayor margen y automatizar la recompra.\n\n⚡ **2. Arquitectura Exacta NEXO:**\n• **Módulo H + B (NEXO RESERVAS & CITAS EXPRESS + Catálogo Visual):** Portafolio con fotos reales, duración y precios de paquetes ("Corte + Barba VIP", "Set Completo + Spa") con solicitud de cita en 20 segundos a WhatsApp.\n• **Módulo F (Mini-CRM de Retoque):** Registra a cada cliente y envíale recordatorio personalizado por WhatsApp a los 21 días.\n• **Módulo C + J (Placa NFC en Espejo):** Justo cuando el cliente se ve al espejo, acerca su celular para dejarte 5★ en Google Maps.\n\n💡 **3. Gancho Práctico:**\n*"Agenda tu paquete desde nuestra Mini App y recibe un upgrade de mascarilla facial o hidratación de cortesía"*.\n\n¿Cuántas estaciones o sillas manejas actualmente en tu negocio?`,
        detectedBusinessType: activePersona?.businessType || 'Estética / Barbería / Cuidado Personal',
        suggestedFollowUps: activePersona?.tailoredQuestions || [
          '¿Cómo armo paquetes VIP para subir mi ticket por cita?',
          '¿Cómo funciona la Placa NFC en el espejo para reseñas 5★?',
          '¿Qué incluye el Paquete NEXO NEGOCIO EN CRECIMIENTO?',
        ],
      };
    }
    if (
      lower.includes('refaccionaria') ||
      lower.includes('taller') ||
      lower.includes('mecánic') ||
      lower.includes('mecanic') ||
      lower.includes('auto') ||
      lower.includes('a/c')
    ) {
      return {
        reply: `${personaPrefix}🎯 **1. Diagnóstico & Estrategia de Marketing Automotriz:**\nEn Mexicali (especialmente con el calor extremo de 50°C), los clientes buscan rapidez y claridad técnica. Si pierdes tiempo preguntando por WhatsApp qué carro tienen y qué falla presenta, el cliente se va con otro taller.\n\n⚡ **2. Arquitectura Exacta NEXO:**\n• **Módulo B (Catálogo de Paquetes Preventivos):** Exhibe paquetes gancho con precio transparente ("Check-Up A/C Verano", "Afinación Mayor", "Frenos") como en nuestra **AUTO SERVICE DEMO**.\n• **Módulo H + E (Orden de Recepción a WhatsApp):** El cliente agenda bahía o pide refacción enviando Marca, Modelo, Año y síntoma exacto.\n• **Módulo F (Mini-CRM de Mantenimiento):** Recordatorio automático a los 3 o 6 meses para su próximo servicio.\n\n💡 **3. Gancho Práctico:**\n*"Agenda tu servicio preventivo en nuestra Mini App y recibe Escaneo o Revisión de 15 Puntos de Seguridad Sin Costo"*.\n\n¿Qué servicios o líneas principales manejas en tu taller o refaccionaria?`,
        detectedBusinessType: activePersona?.businessType || 'Automotriz / Taller / Refaccionaria',
        suggestedFollowUps: activePersona?.tailoredQuestions || [
          '¿Qué paquetes preventivos gancho me recomiendas publicar?',
          '¿Cómo recibo citas con marca, modelo y falla en WhatsApp?',
          '¿Qué incluye el Paquete NEXO NEGOCIO EN CRECIMIENTO?',
        ],
      };
    }
    if (lower.includes('nfc') || lower.includes('qr')) {
      return {
        reply: `${personaPrefix}🎯 **Estrategia de Marketing Físico-Digital con NEXO CONNECT (Módulo C + Módulo J):**\nEl cliente que ya está parado frente a tu mostrador en Mexicali es tu activo más valioso. Con una **Placa Inteligente NFC + Código QR de alto contraste**, logras 3 objetivos de marketing en 1 segundo (sin que descarguen ninguna app):\n\n1. **Captura de WhatsApp VIP:** El cliente acerca su teléfono para activar un cupón o combo exclusivo en tu Mini App y queda registrado en tu WhatsApp.\n2. **Catálogo de Bolsillo:** Se lleva tu Mini App guardada en su celular para pedirte desde su casa la próxima vez.\n3. **Dominio en Google Maps (Módulo J):** Si quedó satisfecho, acerca su celular a la placa y te deja una reseña de 5 estrellas en 10 segundos.\n\n¿En qué parte de tu negocio te gustaría colocar tu soporte QR + NFC (caja, mesas, recepción o espejo)?`,
        detectedBusinessType: activePersona?.businessType,
        suggestedFollowUps: activePersona?.tailoredQuestions || [
          'Tengo una tienda o pequeño negocio, ¿cómo uso la Placa NFC?',
          '¿Qué incluye el Paquete NEXO NEGOCIO EN CRECIMIENTO?',
          'Quiero cotizar mi sistema NEXO',
        ],
      };
    }
    if (
      lower.includes('cuánto cuesta') ||
      lower.includes('cuanto cuesta') ||
      lower.includes('precio') ||
      lower.includes('costo') ||
      lower.includes('paquete') ||
      lower.includes('crecimiento')
    ) {
      return {
        reply: `${personaPrefix}🎯 **Arquitectura Recomendada: Paquete Estrella "NEXO NEGOCIO EN CRECIMIENTO":**\nEs el sistema integral diseñado para que una tienda, comercio o PyME en Mexicali multiplique sus ventas y retención desde la primera semana. Integra:\n\n• **Módulo A (Mini App Comercial):** Carga en 1 segundo sin descargas con tu marca, ubicación GPS y botones de acción.\n• **Módulo B (Catálogo Digital de Combos y Ofertas):** Editable en tiempo real desde tu celular para subir +30% tu ticket promedio.\n• **Módulo E (Embudo de Pedidos / Citas a WhatsApp):** Recibes la orden lista para cobrar, sin perder horas respondiendo "¿cuánto cuesta?".\n• **Módulo C + D + J (Placa NFC + QR + Google Maps):** Para capturar clientes recurrentes y reseñas 5 estrellas en tu mostrador.\n\nLa inversión se ajusta exactamente a los módulos que requiera tu giro y suele recuperarse con los primeros 8 a 15 pedidos adicionales del mes.\n\n¿Cuál es el giro de tu negocio para decirte exactamente cómo configurar tus módulos?`,
        detectedBusinessType: activePersona?.businessType,
        suggestedFollowUps: activePersona?.tailoredQuestions || [
          'Tengo una tienda o pequeño negocio, ¿qué estrategia me recomiendas?',
          'Quiero analizar mi negocio paso a paso',
          'Cargar propuesta en el formulario de cotización',
        ],
      };
    }
    if (activePersona) {
      return {
        reply: `🎯 **[${activePersona.personaTitle}]**\nPara escalar las ventas de tu negocio de **"${activePersona.businessType}"** en Mexicali, mi recomendación estratégica es implementar: **${activePersona.strategicFocus}**\n\n⚡ **Tus 3 palancas de crecimiento inmediato:**\n• ${activePersona.industryNeeds.join('\n• ')}\n\n💡 **Siguiente paso recomendado:**\nPodemos diseñar ahora mismo tus primeros 3 paquetes o combos gancho para el **Módulo B (Catálogo Digital)** o pasar este diagnóstico directo a tu solicitud de cotización. ¿Qué prefieres?`,
        detectedBusinessType: activePersona.businessType,
        suggestedFollowUps: activePersona.tailoredQuestions,
      };
    }
    return {
      reply: `🎯 **1. Diagnóstico de Competitividad y ROI en Mexicali (${activeAvatarPlaybook.businessType}):**\nEn Mexicali el cliente decide en menos de 15 segundos buscando en Google Maps o WhatsApp. Si tu competidor tarda 20 minutos en contestar precios sueltos y tú le abres un catálogo interactivo con combos gancho en 1 segundo, te quedas con la venta y subes tu ticket promedio entre +25% y +35%.\n\n⚡ **2. Arquitectura Exacta NEXO (${activeAvatarPlaybook.recommendedPackage}):**\n• **Módulo A + B (Mini App + Combos Gancho):** ${activeAvatarPlaybook.combosStrategyScript}\n• **Módulo E (Cierre Directo en WhatsApp):** El cliente elige su paquete y te llega el pedido o cita estructurada con total calculado, listo para cobrar.\n• **Módulo C + J (Placa NFC + Dominio Google Maps 5★):** ${activeAvatarPlaybook.mapsDominanceScript}\n\n💰 **3. Matemática de ROI Local:**\n${activeAvatarPlaybook.roiFormulaScript}`,
      detectedBusinessType: activeAvatarPlaybook.businessType,
      suggestedFollowUps: [
        `Dame 3 combos gancho para mi ${activeAvatarPlaybook.shortLabel}`,
        '¿Cómo recupero mi inversión en los primeros 14 a 21 días?',
        '¿Cómo uso la Placa NFC para superar a mi competencia en Google Maps?',
      ],
    };
  };

  const sendMessage = async (
    textToSend: string,
    options?: { fromVoiceSession?: boolean }
  ) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    // Desbloquear AudioContext sincrónicamente dentro del evento del usuario para iOS Safari / Android Chrome
    unlockMobileAudioContext();
    stopAiSpeech();

    const nowTimestamp = new Date().toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: nowTimestamp,
    };

    const streamingBotId = `bot-stream-${Date.now()}`;
    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setLastPendingQuestion(trimmed);
    setShowChatWhatsappSuggestion(false);
    setInputValue('');
    setIsSending(true);

    const shouldSpeakReply =
      (options?.fromVoiceSession || activeModeTab === 'voice') &&
      voiceAutoSpeakEnabled;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      setShowChatWhatsappSuggestion(true);
      controller.abort();
    }, 12000);

    const voicePersona = activeAvatarConsultant.voicePersona;
    let firstSentenceSpoken = false;
    let spokenPrefixLength = 0;

    try {
      const response = await fetch('/api/nexo-ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream, application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          stream: true,
          message: trimmed,
          history: updatedHistory.slice(-4).map((m) => ({
            role: m.role,
            content: m.content,
          })),
          businessContext: activePersona
            ? {
                businessType: activePersona.businessType,
                personaTitle: activePersona.personaTitle,
                systemPersonaPrompt: activePersona.systemPersonaPrompt,
                industryNeeds: activePersona.industryNeeds,
              }
            : {
                businessType: activeAvatarPlaybook.businessType,
                personaTitle: `${activeAvatarConsultant.name} · ${activeAvatarConsultant.roleTitle}`,
                systemPersonaPrompt:
                  activeAvatarConsultant.id === 'nexo-roi'
                    ? `Eres NEXO en modo ROI, Pick-Up 0% Comisión y Mercado Fronterizo en Mexicali (${activeAvatarConsultant.corridors}). PROHIBIDO presentarte o inventar precios/estadísticas. Enfócate exclusivamente en eliminar comisiones de intermediarios, agilizar atención bajo calor de 50°C, visibilidad oficial en Google Maps + NFC (sin review gating) y captación local/Calexico para "${activeAvatarPlaybook.businessType}".`
                    : `Eres NEXO en modo Growth, Combos Gancho y Retención WhatsApp en Mexicali (${activeAvatarConsultant.corridors}). PROHIBIDO presentarte o inventar precios/estadísticas. Enfócate exclusivamente en diseñar 3 Combos Gancho para elevar ticket promedio, convertir seguidores de Instagram/Facebook a WhatsApp y fidelizar clientes de colonia para "${activeAvatarPlaybook.businessType}".`,
                industryNeeds: activeAvatarPlaybook.step2Architecture,
              },
        }),
      });

      const contentType = response.headers.get('content-type') || '';

      // Ruta principal: Streaming SSE en tiempo real (primer texto en ~500ms + voz en paralelo en ~1.1s)
      if (response.ok && contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let sseBuffer = '';
        let accumulatedReply = '';
        let bubbleInserted = false;
        let finalMeta: {
          reply?: string;
          detectedBusinessType?: string;
          suggestedFollowUps?: string[];
          mode?: 'LIVE_AI' | 'DEMO_FALLBACK';
        } | null = null;

        const upsertStreamingBubble = (
          text: string,
          meta?: {
            detectedBusinessType?: string;
            suggestedFollowUps?: string[];
            mode?: 'LIVE_AI' | 'DEMO_FALLBACK';
          }
        ) => {
          setAvatarCustomAnswerText(text);
          setAvatarStrategyTopic('custom');
          setMessages((prev) => {
            if (!bubbleInserted) {
              bubbleInserted = true;
              return [
                ...prev,
                {
                  id: streamingBotId,
                  role: 'assistant',
                  content: text,
                  timestamp: nowTimestamp,
                  detectedBusinessType: meta?.detectedBusinessType,
                  suggestedFollowUps: meta?.suggestedFollowUps,
                  mode: meta?.mode,
                },
              ];
            }
            return prev.map((m) =>
              m.id === streamingBotId
                ? {
                    ...m,
                    content: text,
                    detectedBusinessType:
                      meta?.detectedBusinessType ?? m.detectedBusinessType,
                    suggestedFollowUps:
                      meta?.suggestedFollowUps ?? m.suggestedFollowUps,
                    mode: meta?.mode ?? m.mode,
                  }
                : m
            );
          });
        };

        let rafScheduled = false;
        const scheduleUiFlush = () => {
          if (rafScheduled) return;
          rafScheduled = true;
          window.requestAnimationFrame(() => {
            rafScheduled = false;
            if (accumulatedReply) {
              upsertStreamingBubble(accumulatedReply);
            }
          });
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          sseBuffer += decoder.decode(value, { stream: true });
          const frames = sseBuffer.split('\n\n');
          sseBuffer = frames.pop() || '';

          for (const frame of frames) {
            const dataLine = frame
              .split('\n')
              .find((line) => line.startsWith('data: '));
            if (!dataLine) continue;
            try {
              const evt = JSON.parse(dataLine.slice(6)) as {
                type?: 'delta' | 'done';
                text?: string;
                reply?: string;
                detectedBusinessType?: string;
                suggestedFollowUps?: string[];
                mode?: 'LIVE_AI' | 'DEMO_FALLBACK';
              };

              if (evt.type === 'delta' && evt.text) {
                accumulatedReply += evt.text;
                scheduleUiFlush();

                // Pipeline paralelo Chat -> TTS: en cuanto llega la primera oración, inicia la voz de inmediato
                if (shouldSpeakReply && !firstSentenceSpoken) {
                  const firstSentence = extractFirstSpokenSentence(accumulatedReply);
                  if (firstSentence) {
                    firstSentenceSpoken = true;
                    spokenPrefixLength = accumulatedReply.length;
                    void speakAssistantReply(firstSentence, voicePersona, {
                      appendToQueue: false,
                    });
                  }
                }
              } else if (evt.type === 'done') {
                finalMeta = evt;
              }
            } catch {
              // Ignorar fragmento SSE parcial
            }
          }
        }

        const finalReply = (finalMeta?.reply || accumulatedReply).trim();
        if (!finalReply) {
          throw new Error('EMPTY_STREAM_REPLY');
        }

        if (finalMeta?.detectedBusinessType) {
          setDetectedSector(finalMeta.detectedBusinessType);
        }
        if (finalMeta?.mode) {
          setCurrentAiStatus(finalMeta.mode);
        }

        upsertStreamingBubble(finalReply, {
          detectedBusinessType: finalMeta?.detectedBusinessType,
          suggestedFollowUps: finalMeta?.suggestedFollowUps,
          mode: finalMeta?.mode,
        });

        if (shouldSpeakReply) {
          if (!firstSentenceSpoken) {
            void speakAssistantReply(finalReply, voicePersona, {
              appendToQueue: false,
            });
          } else {
            const remainder = finalReply.slice(spokenPrefixLength).trim();
            if (remainder.length > 24) {
              void speakAssistantReply(remainder, voicePersona, {
                appendToQueue: true,
              });
            }
          }
        }
        return;
      }

      // Ruta secundaria JSON compatible
      const data = (await response.json()) as {
        reply?: string;
        error?: string;
        detectedBusinessType?: string;
        suggestedFollowUps?: string[];
        mode?: 'LIVE_AI' | 'DEMO_FALLBACK';
      };

      if (!response.ok || data.error || !data.reply) {
        const fb = buildClientChatFallback(trimmed);
        if (fb.detectedBusinessType) {
          setDetectedSector(fb.detectedBusinessType);
        }
        setCurrentAiStatus('DEMO_FALLBACK');
        setAvatarCustomAnswerText(fb.reply);
        setAvatarStrategyTopic('custom');
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-fb-${Date.now()}`,
            role: 'assistant',
            content: fb.reply,
            timestamp: nowTimestamp,
            detectedBusinessType: fb.detectedBusinessType,
            suggestedFollowUps: fb.suggestedFollowUps,
            mode: 'DEMO_FALLBACK',
          },
        ]);
        if (shouldSpeakReply) {
          void speakAssistantReply(fb.reply, voicePersona);
        }
      } else {
        if (data.detectedBusinessType) {
          setDetectedSector(data.detectedBusinessType);
        }
        if (data.mode) {
          setCurrentAiStatus(data.mode);
        }
        const assistantReply = data.reply || '';
        setAvatarCustomAnswerText(assistantReply);
        setAvatarStrategyTopic('custom');
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            role: 'assistant',
            content: assistantReply,
            timestamp: nowTimestamp,
            detectedBusinessType: data.detectedBusinessType,
            suggestedFollowUps: data.suggestedFollowUps,
            mode: data.mode,
          },
        ]);
        if (shouldSpeakReply) {
          void speakAssistantReply(assistantReply, voicePersona);
        }
      }
    } catch {
      const fb = buildClientChatFallback(trimmed);
      if (fb.detectedBusinessType) {
        setDetectedSector(fb.detectedBusinessType);
      }
      setCurrentAiStatus('DEMO_FALLBACK');
      setAvatarCustomAnswerText(fb.reply);
      setAvatarStrategyTopic('custom');
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-local-${Date.now()}`,
          role: 'assistant',
          content: fb.reply,
          timestamp: nowTimestamp,
          detectedBusinessType: fb.detectedBusinessType,
          suggestedFollowUps: fb.suggestedFollowUps,
          mode: 'DEMO_FALLBACK',
        },
      ]);
      if (shouldSpeakReply) {
        void speakAssistantReply(fb.reply, voicePersona);
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsSending(false);
    }
  };

  const toggleVoiceChatSession = () => {
    if (isSending) return;
    unlockMobileAudioContext();
    setVoiceStatusError('');
    stopAiSpeech();

    if (isVoiceListening && voiceMediaRecorderRef.current) {
      try {
        if (voiceMediaRecorderRef.current.state === 'recording') {
          voiceMediaRecorderRef.current.stop();
        }
      } catch {
        setIsVoiceListening(false);
      }
      return;
    }

    if (isVoiceListening && voiceRecognitionRef.current) {
      try {
        voiceRecognitionRef.current.stop();
      } catch {
        // Ignorar
      }
      setIsVoiceListening(false);
      setVoiceInterimTranscript('');
      return;
    }

    const SpeechRecognitionApi =
      typeof window !== 'undefined'
        ? (
            window as unknown as {
              SpeechRecognition?: new () => VoiceBrowserSpeechRecognition;
              webkitSpeechRecognition?: new () => VoiceBrowserSpeechRecognition;
            }
          ).SpeechRecognition ||
          (
            window as unknown as {
              SpeechRecognition?: new () => VoiceBrowserSpeechRecognition;
              webkitSpeechRecognition?: new () => VoiceBrowserSpeechRecognition;
            }
          ).webkitSpeechRecognition
        : undefined;

    if (!SpeechRecognitionApi) {
      // Respaldo móvil (Firefox / WebViews de Instagram, Facebook o WhatsApp): MediaRecorder + Gemini 3.5 Transcribe
      if (
        typeof navigator !== 'undefined' &&
        navigator.mediaDevices?.getUserMedia &&
        typeof MediaRecorder !== 'undefined'
      ) {
        void (async () => {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            voiceMediaStreamRef.current = stream;
            const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
              ? 'audio/webm;codecs=opus'
              : MediaRecorder.isTypeSupported('audio/webm')
                ? 'audio/webm'
                : MediaRecorder.isTypeSupported('audio/mp4')
                  ? 'audio/mp4'
                  : '';
            const recorder = preferredMime
              ? new MediaRecorder(stream, { mimeType: preferredMime })
              : new MediaRecorder(stream);
            const chunks: Blob[] = [];
            recorder.ondataavailable = (ev) => {
              if (ev.data && ev.data.size > 0) chunks.push(ev.data);
            };
            recorder.onstop = async () => {
              setIsVoiceListening(false);
              stream.getTracks().forEach((t) => t.stop());
              voiceMediaStreamRef.current = null;
              voiceMediaRecorderRef.current = null;
              if (chunks.length === 0) return;
              const blob = new Blob(chunks, {
                type: recorder.mimeType || preferredMime || 'audio/webm',
              });
              setVoiceInterimTranscript('Transcribiendo audio...');
              try {
                const transcript = await transcribeRecordedAudioBlob(blob);
                setVoiceInterimTranscript('');
                if (transcript) {
                  setVoiceLastTranscript(transcript);
                  void sendMessage(transcript, { fromVoiceSession: true });
                } else {
                  setVoiceStatusError(
                    'No detectamos voz clara. Toca el micrófono e intenta hablar un poco más cerca.'
                  );
                }
              } catch {
                setVoiceInterimTranscript('');
                setVoiceStatusError(
                  'No se pudo transcribir la nota de voz. Intenta de nuevo o usa las consultas rápidas.'
                );
              }
            };
            voiceMediaRecorderRef.current = recorder;
            recorder.start();
            setIsVoiceListening(true);
            window.setTimeout(() => {
              if (
                voiceMediaRecorderRef.current &&
                voiceMediaRecorderRef.current.state === 'recording'
              ) {
                voiceMediaRecorderRef.current.stop();
              }
            }, 12000);
          } catch {
            setIsVoiceListening(false);
            setVoiceStatusError(
              'Permiso de micrófono denegado. Habilita el micrófono en tu navegador o selecciona una consulta rápida.'
            );
          }
        })();
        return;
      }

      setVoiceStatusError(
        'Tu navegador actual no soporta reconocimiento de voz directo. Te recomendamos usar Chrome, Edge o Safari, o tocar una de las consultas de voz rápidas abajo.'
      );
      return;
    }

    try {
      const recognition = new SpeechRecognitionApi();
      recognition.lang = 'es-MX';
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onresult = (event: VoiceSpeechRecognitionEvent) => {
        let finalChunk = '';
        let interimChunk = '';

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = result[0]?.transcript || '';
          if (result.isFinal) {
            finalChunk += text;
          } else {
            interimChunk += text;
          }
        }

        if (interimChunk) {
          setVoiceInterimTranscript(interimChunk);
        }

        if (finalChunk.trim()) {
          const cleanSpokenText = finalChunk.trim();
          setVoiceLastTranscript(cleanSpokenText);
          setVoiceInterimTranscript('');
          setIsVoiceListening(false);
          void sendMessage(cleanSpokenText, { fromVoiceSession: true });
        }
      };

      recognition.onerror = (event: VoiceSpeechRecognitionErrorEvent) => {
        setIsVoiceListening(false);
        setVoiceInterimTranscript('');
        if (
          event.error === 'not-allowed' ||
          event.error === 'service-not-allowed'
        ) {
          setVoiceStatusError(
            'Permiso de micrófono denegado. Habilita el micrófono en la barra de tu navegador o selecciona una consulta hablada de ejemplo abajo.'
          );
        } else if (event.error === 'no-speech') {
          setVoiceStatusError(
            'No detectamos audio. Toca el botón central del micrófono y habla cerca de tu dispositivo.'
          );
        } else if (event.error !== 'aborted') {
          setVoiceStatusError(
            'No se pudo procesar la entrada de audio. Intenta de nuevo o usa los comandos rápidos.'
          );
        }
      };

      recognition.onend = () => {
        setIsVoiceListening(false);
        setVoiceInterimTranscript('');
      };

      voiceRecognitionRef.current = recognition;
      recognition.start();
      setIsVoiceListening(true);
    } catch {
      setIsVoiceListening(false);
      setVoiceStatusError(
        'No fue posible iniciar el micrófono en este momento.'
      );
    }
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    unlockMobileAudioContext();
    void sendMessage(inputValue);
  };

  const handleGenerateProspectSummary = () => {
    const userMessages = messages
      .filter((m) => m.role === 'user')
      .map((m) => m.content)
      .join(' | ');

    const personaSummary = activePersona
      ? `[Especialista Activo: ${activePersona.personaTitle} | Estrategias clave: ${activePersona.industryNeeds.join('; ')}] `
      : '';

    onApplySummaryToLeadForm({
      businessType:
        activePersona?.businessType ||
        detectedSector ||
        businessTypeInput ||
        'Comercio en Mexicali',
      interestedSolution: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
      needDescription: userMessages
        ? `${personaSummary}Diagnóstico de Marketing & Módulos NEXO AI: ${userMessages}`
        : `${personaSummary}Solicito estrategia de marketing y propuesta personalizada sobre soluciones digitales de NEXO.`,
    });
  };

  const buildClientAnalysisFallback = (
    bType: string,
    situation: string,
    goal: string
  ): BusinessAnalysisResult => ({
    businessType: bType,
    recommendedSolutionTitle: `Paquete NEXO NEGOCIO EN CRECIMIENTO + Estrategia de Combos & Retención para ${bType}`,
    whyItFits: `Diagnóstico de Marketing Experto: Considerando tu situación actual ("${situation || 'Atención tradicional y ventas sueltas'}") y tu meta ("${goal}"), el mayor crecimiento para tu ${bType} está en empaquetar tu oferta en "Combos Gancho" (+30% ticket promedio), eliminar el cuello de botella de cotizar por chat recibiendo órdenes listas en WhatsApp y capturar a cada cliente físico con Placa NFC + QR.`,
    includedModules: [
      'Módulo A (Mini App Comercial): Escaparate móvil de carga en 1 segundo con identidad de alto contraste, GPS y horarios',
      'Módulo B (Catálogo Digital de Combos Gancho): Paquetes y ofertas de alto margen editables en tiempo real desde tu celular',
      'Módulo E (Embudo de Cierre Directo en WhatsApp): Recepción de pedidos, apartados o citas ya desglosadas con total calculado',
      'Módulo C + J (Kit NEXO CONNECT NFC + QR y Reseñas 5★): Placa inteligente en mostrador para club VIP de recompra y Google Maps',
      'Módulo F (Mini-CRM de Recompra): Seguimiento por WhatsApp con 1 toque para reactivar clientes cada semana',
    ],
    qrNfcStrategy:
      'Estrategia de Mostrador: Colocar tu Placa Acrílica NFC + QR junto a la caja con un incentivo de primera compra ("Acerca tu celular y desbloquea nuestro Combo VIP"), convirtiendo tráfico físico en clientes recurrentes de WhatsApp y reseñas 5 estrellas.',
    aiAssistantRole:
      'Tu Agente IA 24/7 actúa como vendedor consultivo: recomienda tus paquetes de mayor margen, resuelve dudas de precios/disponibilidad y empuja al cliente a enviarte el pedido estructurado a WhatsApp.',
    nextStepSummary:
      'Haz clic en el botón para transferir esta arquitectura de marketing y módulos NEXO directamente al formulario de cotización.',
    mode: 'DEMO_FALLBACK',
  });

  const handleRunBusinessAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessTypeInput.trim() || !mainGoalInput.trim() || isAnalyzing) return;

    setIsAnalyzing(true);
    setShowAnalyzeWhatsappSuggestion(false);
    setAnalysisError('');

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      setShowAnalyzeWhatsappSuggestion(true);
      controller.abort();
    }, 11000);

    try {
      const response = await fetch('/api/nexo-ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          businessType: businessTypeInput,
          currentSituation: currentSituationInput,
          mainGoal: mainGoalInput,
        }),
      });

      const data = (await response.json()) as {
        analysis?: BusinessAnalysisResult;
        error?: string;
      };

      if (!response.ok || !data.analysis) {
        setAnalysisResult(
          buildClientAnalysisFallback(
            businessTypeInput.trim(),
            currentSituationInput.trim(),
            mainGoalInput.trim()
          )
        );
      } else {
        setAnalysisResult(data.analysis);
        setCurrentAiStatus(data.analysis.mode);
      }
    } catch {
      setAnalysisResult(
        buildClientAnalysisFallback(
          businessTypeInput.trim(),
          currentSituationInput.trim(),
          mainGoalInput.trim()
        )
      );
    } finally {
      window.clearTimeout(timeoutId);
      setIsAnalyzing(false);
    }
  };

  const lastMessage = messages[messages.length - 1];

  return (
    <section
      id="nexo-ai"
      ref={sectionContainerRef}
      className="relative overflow-hidden py-20 sm:py-24 bg-[#0A0F1D] text-white border-y border-slate-800"
    >
      <ParallaxSectionBackground
        imageUrl="/src/assets/images/nexo_connect_nfc_qr_1794681447366.webp"
        alt="Fondo en paralaje del asistente inteligente NEXO AI"
        variant="dark"
        intensity="medium"
      />
      <motion.div
        variants={reveal.sectionContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.12 }}
        className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        {/* Encabezado de la sección NEXO AI */}
        <motion.div
          variants={reveal.headerContainer}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8"
        >
          <div className="space-y-3 max-w-2xl">
            <motion.div
              variants={reveal.fadeUpItem}
              className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-400"
            >
              <span>MÓDULO ESTRATÉGICO DE INTELIGENCIA COMERCIAL</span>
              <span aria-hidden="true">·</span>
              <span>
                {currentAiStatus === 'LIVE_AI'
                  ? 'CONEXIÓN API IA ACTIVA'
                  : 'MODO DEMOSTRACIÓN IDENTIFICADO'}
              </span>
            </motion.div>
            <motion.h2
              variants={reveal.fadeUpItem}
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white"
            >
              NEXO AI: Tu Asesor Comercial Inteligente
            </motion.h2>
            <motion.p
              variants={reveal.fadeUpItem}
              className="text-base text-slate-300 leading-relaxed"
            >
              Elige tu tipo de negocio o cuéntanos con tus propias palabras qué necesitas mejorar en tus ventas. En segundos recibirás una solución clara, sin tecnicismos y con precios oficiales.
            </motion.p>
          </div>

          {/* Selector de herramientas de NEXO AI adaptable sin desbordamiento */}
          <motion.div
            variants={reveal.fadeUpItem}
            className="flex flex-wrap items-center gap-1.5 bg-slate-900 p-1.5 rounded-xl border border-slate-800 self-start max-w-full"
          >
            <button
              type="button"
              onClick={() => {
                stopAiSpeech();
                setActiveModeTab('chat');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                activeModeTab === 'chat'
                  ? 'bg-[#0284C7] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Asesor Comercial (Fácil)
            </button>
            <button
              type="button"
              onClick={() => setActiveModeTab('voice')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                activeModeTab === 'voice'
                  ? 'bg-gradient-to-r from-[#0284C7] via-cyan-500 to-amber-500 text-white shadow-[0_0_20px_rgba(56,189,248,0.45)]'
                  : 'text-cyan-200 hover:text-white bg-gradient-to-r from-cyan-500/15 to-amber-500/10 border border-cyan-400/40'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>NEXO Estratega MXL · Voz &amp; ROI</span>
              <span className="px-1.5 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/40 text-[9px] font-mono font-bold text-amber-200">
                UNIFICADO
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopAiSpeech();
                setActiveModeTab('analyze');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                activeModeTab === 'analyze'
                  ? 'bg-[#0284C7] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Analizar mi negocio
            </button>
            <button
              type="button"
              onClick={() => {
                stopAiSpeech();
                setActiveModeTab('faqs');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                activeModeTab === 'faqs'
                  ? 'bg-[#0284C7] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Preguntas Frecuentes
            </button>
            <button
              type="button"
              onClick={() => {
                stopAiSpeech();
                setActiveModeTab('google-maps');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeModeTab === 'google-maps'
                  ? 'bg-[#0284C7] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>Experto en Google</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopAiSpeech();
                setActiveModeTab('google-ads');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeModeTab === 'google-ads'
                  ? 'bg-[#0284C7] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Megaphone className="h-3.5 w-3.5 shrink-0" />
              <span>Google Ads Expert</span>
            </button>
          </motion.div>
        </motion.div>

        {/* CONTEXTUALIZADOR DE NEGOCIO E INDUSTRIA (visible cuando se explora Avatar o Diagnóstico) */}
        {activeModeTab !== 'chat' && activeModeTab !== 'google-maps' && activeModeTab !== 'google-ads' && (
        <motion.div
          variants={reveal.cardItem}
          className="mb-8 rounded-2xl bg-slate-900/90 border border-cyan-500/30 p-5 sm:p-6 shadow-[0_16px_40px_rgba(2,132,199,0.12)] backdrop-blur-xl will-change-transform"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800/90">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-400">
                <WandSparkles className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                <span>BUSINESS CONTEXTUALIZER · PERSONA EXPERTA DINÁMICA CON GEMINI</span>
              </div>
              <h3 className="font-display text-base sm:text-lg font-bold text-white">
                Ingresa tu giro comercial para transformar a NEXO AI en tu consultor especialista
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Analizamos en tiempo real las necesidades específicas de tu industria en Mexicali y actualizamos el rol experto de la IA para asesorarte con el vocabulario y estrategias exactas de tu sector.
              </p>
            </div>

            {activePersona && (
              <div className="flex items-center gap-2 self-start lg:self-center">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-[11px] font-mono font-semibold text-cyan-300">
                  <Sparkles className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  <span>{activePersona.personaBadge}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActivePersona(null);
                    setContextualizerInput('');
                  }}
                  title="Restablecer persona estándar de NEXO AI"
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Barra de entrada de giro comercial + Giros rápidos */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleContextualizeBusiness();
            }}
            className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
          >
            <div className="relative flex-1">
              <input
                type="text"
                value={contextualizerInput}
                onChange={(e) => setContextualizerInput(e.target.value)}
                disabled={isContextualizing}
                placeholder="Escribe tu tipo de negocio (ej. Clínica Dental, Taller de A/C, Restaurante, Despacho Contable, Boutique)..."
                className="w-full rounded-xl bg-slate-950 border border-slate-700/90 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none disabled:opacity-60"
              />
            </div>

            <div className="flex items-center gap-2">
              <VoiceDictationButton
                variant="dark"
                label="Dictar giro"
                disabled={isContextualizing}
                onTranscript={(dictated) => {
                  setContextualizerInput(dictated);
                  void handleContextualizeBusiness(dictated);
                }}
              />

              <button
                type="submit"
                disabled={isContextualizing || !contextualizerInput.trim()}
                className="flex-1 sm:flex-initial px-5 py-3 rounded-xl bg-gradient-to-r from-[#0284C7] to-cyan-600 hover:from-[#0369A1] hover:to-cyan-500 disabled:opacity-50 text-white text-xs font-bold transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer shadow-sm"
              >
                <Compass className={`h-4 w-4 shrink-0 ${isContextualizing ? 'animate-spin' : ''}`} />
                <span>
                  {isContextualizing
                    ? 'Analizando industria...'
                    : 'Activar Consultor Experto'}
                </span>
              </button>
            </div>
          </form>

          {/* Chips de selección rápida de giro */}
          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono text-slate-400 mr-1">
              GIROS FRECUENTES EN MEXICALI:
            </span>
            {QUICK_BUSINESS_PRESETS.map((preset) => {
              const isSelected =
                activePersona?.businessType.toLowerCase() === preset.toLowerCase();
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={isContextualizing}
                  onClick={() => {
                    setContextualizerInput(preset);
                    void handleContextualizeBusiness(preset);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
                    isSelected
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-slate-950/70 hover:bg-slate-800 border-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>

          {/* Panel dinámico con el análisis de industria y la persona activa */}
          <AnimatePresence mode="wait">
            {isContextualizing && (
              <motion.div
                key="contextualizer-loading"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="mt-5 rounded-xl bg-slate-950/80 border border-cyan-500/30 p-4 space-y-3"
              >
                <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                  <Sparkles className="h-4 w-4 animate-spin shrink-0" />
                  <span>
                    Gemini está analizando las necesidades específicas de &ldquo;{contextualizerInput}&rdquo; y calibrando la persona del consultor...
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="h-16 rounded-xl bg-slate-900/90 border border-slate-800 animate-pulse" />
                  <div className="h-16 rounded-xl bg-slate-900/90 border border-slate-800 animate-pulse" />
                  <div className="h-16 rounded-xl bg-slate-900/90 border border-slate-800 animate-pulse" />
                </div>
              </motion.div>
            )}

            {!isContextualizing && activePersona && (
              <motion.div
                key={`persona-active-${activePersona.businessType}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="mt-5 rounded-xl bg-slate-950/90 border border-cyan-500/40 p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-400">
                        PERSONA IA ACTIVA:
                      </span>
                      <span className="font-display text-sm sm:text-base font-bold text-white">
                        {activePersona.personaTitle}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">
                      <span className="font-semibold text-cyan-300">Enfoque estratégico:</span>{' '}
                      {activePersona.strategicFocus}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveModeTab('analyze')}
                      className="px-3 py-1.5 rounded-lg bg-[#0284C7]/20 hover:bg-[#0284C7]/30 border border-[#0284C7]/50 text-xs font-semibold text-cyan-300 transition-colors cursor-pointer"
                    >
                      Abrir diagnóstico prellenado
                    </button>
                  </div>
                </div>

                {/* 3 Necesidades de industria detectadas por Gemini */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 uppercase">
                    <Layers className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                    <span>
                      NECESIDADES CLAVE IDENTIFICADAS PARA {activePersona.businessType.toUpperCase()}:
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {activePersona.industryNeeds.map((need, index) => (
                      <div
                        key={index}
                        className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 flex items-start gap-2.5"
                      >
                        <Target className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                        <p className="text-xs text-slate-200 leading-relaxed">{need}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Preguntas sugeridas por el consultor especializado */}
                {activePersona.tailoredQuestions.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono text-cyan-300">
                      CONSULTAR AL ESPECIALISTA:
                    </span>
                    {activePersona.tailoredQuestions.map((question, qIndex) => (
                      <button
                        key={qIndex}
                        type="button"
                        disabled={isSending}
                        onClick={() => {
                          setActiveModeTab('chat');
                          void sendMessage(question);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-cyan-500/30 text-xs text-slate-200 hover:text-cyan-200 transition-colors text-left cursor-pointer"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
        )}

        <motion.div variants={reveal.cardItem} className="will-change-transform">
        <AnimatePresence mode="wait">
          {activeModeTab === 'chat' && (
            <motion.div
              key="tab-chat"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            >
              <NexoSalesAgentConsole
                officialWhatsapp={officialWhatsapp}
                onApplySummaryToLeadForm={onApplySummaryToLeadForm}
              />
            </motion.div>
          )}

          {activeModeTab === 'voice' && (
            <motion.div
              key="tab-voice"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
            >
              {/* Escenario Izquierdo: Avatar Ejecutivo VIP Experto en Marketing para Pequeños Negocios en Mexicali */}
              <div className="lg:col-span-6 rounded-3xl bg-slate-900/95 border border-cyan-500/40 p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-[0_24px_60px_rgba(2,132,199,0.22)] relative overflow-hidden">
                {/* Destello ambiental de estudio ejecutivo */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl"
                />

                {/* Barra superior del Estudio Avatar VIP */}
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/90">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          isAiSpeaking
                            ? 'bg-cyan-400 animate-ping'
                            : isSending || isSynthesizingNeuralAudio
                              ? 'bg-amber-400 animate-pulse'
                              : 'bg-emerald-400'
                        }`}
                      />
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300">
                        {isAiSpeaking
                          ? `NEXO EN VIVO · ESTRATEGIA PARA ${activeAvatarPlaybook.shortLabel.toUpperCase()}`
                          : isSending || isSynthesizingNeuralAudio
                            ? 'NEXO PREPARANDO PLAN DE MARKETING MEXICALI...'
                            : 'NEXO ESTRATEGA · MARKETING REAL PARA MEXICALI'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      El mismo embajador digital NEXO en modo consultor de voz: combos gancho, Pick-Up 0% comisión y Google Maps oficial.
                    </p>
                  </div>

                  {/* Controles de Voz Humana Opcional de NEXO */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = !voiceAutoSpeakEnabled;
                        setVoiceAutoSpeakEnabled(next);
                        if (!next) {
                          stopAiSpeech();
                        }
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                        voiceAutoSpeakEnabled
                          ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                          : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                      }`}
                    >
                      {voiceAutoSpeakEnabled ? (
                        <>
                          <Volume2 className="h-3.5 w-3.5 text-cyan-400" />
                          <span>Voz NEXO: ON</span>
                        </>
                      ) : (
                        <>
                          <VolumeX className="h-3.5 w-3.5" />
                          <span>Solo Visual (Mudo)</span>
                        </>
                      )}
                    </button>

                    {isAiSpeaking && (
                      <button
                        type="button"
                        onClick={stopAiSpeech}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Detener audio
                      </button>
                    )}
                  </div>
                </div>

                {/* Selector de Modo Estratégico y Voz de NEXO (Unificado) */}
                <div className="relative z-10 space-y-2">
                  <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                    1. ELIGE EL ENFOQUE ESTRATÉGICO Y VOZ DE NEXO EN MEXICALI:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {MEXICALI_AVATAR_CONSULTANTS.map((consultant) => {
                      const isSelected = consultant.id === activeAvatarConsultant.id;
                      return (
                        <button
                          key={consultant.id}
                          type="button"
                          onClick={() => {
                            unlockMobileAudioContext();
                            setSelectedAvatarId(consultant.id);
                            setSelectedNeuralVoice(consultant.voicePersona);
                            if (isAiSpeaking || voiceAutoSpeakEnabled) {
                              void speakAssistantReply(
                                activeAvatarTeleprompterInfo.script,
                                consultant.voicePersona
                              );
                            }
                          }}
                          className={`rounded-2xl p-3.5 text-left transition-all cursor-pointer border flex items-start gap-3 ${
                            isSelected
                              ? 'bg-gradient-to-br from-slate-900 via-cyan-950/60 to-slate-900 border-cyan-400 shadow-[0_0_25px_rgba(34,211,238,0.22)]'
                              : 'bg-slate-950/80 hover:bg-slate-900 border-slate-800 text-slate-300'
                          }`}
                        >
                          <div className="shrink-0">
                            <NexoRobotAvatar
                              size="sm"
                              expression={isSelected ? 'happy' : 'idle'}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-display text-sm font-bold text-white truncate">
                                {consultant.name}
                              </span>
                              {isSelected && (
                                <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/40 text-[9px] font-mono font-bold text-cyan-300 shrink-0">
                                  ACTIVO
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-cyan-300 font-medium line-clamp-1">
                              {consultant.roleTitle}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                              {consultant.corridors}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Escenario Holográfico del Avatar Ejecutivo con Animación Fluida Framer Motion + Teleprompter Estratégico */}
                <div className="relative z-10 rounded-3xl bg-gradient-to-b from-slate-950 via-[#07111E] to-slate-950 border border-cyan-500/35 p-5 sm:p-6 flex flex-col gap-5 shadow-inner">
                  <div className="flex flex-col sm:flex-row items-center gap-5">
                    {/* Retrato Ejecutivo Holográfico Animado con Framer Motion */}
                    <div className="relative shrink-0 flex items-center justify-center py-1 px-2">
                      {/* Anillo orbital exterior giratorio Framer Motion */}
                      <motion.div
                        aria-hidden="true"
                        animate={
                          prefersReducedMotion
                            ? undefined
                            : {
                                rotate: 360,
                                scale: isAiSpeaking ? [1, 1.07, 1] : [1, 1.02, 1],
                              }
                        }
                        transition={{
                          rotate: { duration: 18, repeat: Infinity, ease: 'linear' },
                          scale: {
                            duration: isAiSpeaking ? 1.1 : 3.2,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          },
                        }}
                        className="pointer-events-none absolute -inset-2 rounded-[30px] border border-dashed border-cyan-400/40"
                      />

                      {/* Pulso de onda expansiva cuando el Avatar habla */}
                      {isAiSpeaking && !prefersReducedMotion && (
                        <motion.span
                          aria-hidden="true"
                          initial={{ scale: 0.92, opacity: 0.65 }}
                          animate={{ scale: [0.95, 1.16, 0.95], opacity: [0.6, 0.12, 0.6] }}
                          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                          className="pointer-events-none absolute h-36 w-36 rounded-3xl border-2 border-cyan-400/50 bg-cyan-500/10"
                        />
                      )}

                      {/* Badge flotante superior: Meta de ROI */}
                      <motion.div
                        animate={
                          prefersReducedMotion
                            ? undefined
                            : { y: [0, -3, 0] }
                        }
                        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute -top-2.5 -left-2 z-20 px-2 py-0.5 rounded-full bg-emerald-950/95 border border-emerald-400/60 text-[9px] font-mono font-bold text-emerald-300 shadow-md"
                      >
                        ROI 14–21 DÍAS
                      </motion.div>

                      {/* Badge flotante inferior derecho: Ticket Lift */}
                      <motion.div
                        animate={
                          prefersReducedMotion
                            ? undefined
                            : { y: [0, 3, 0] }
                        }
                        transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                        className="absolute -bottom-2 -right-2 z-20 px-2 py-0.5 rounded-full bg-amber-950/95 border border-amber-400/60 text-[9px] font-mono font-bold text-amber-300 shadow-md"
                      >
                        +30% TICKET MXL
                      </motion.div>

                      {/* Contenedor principal del Avatar con respiración flotante Framer Motion */}
                      <motion.div
                        animate={
                          prefersReducedMotion
                            ? undefined
                            : {
                                y: isAiSpeaking ? [0, -4, 0, -2, 0] : [0, -3, 0],
                                rotateZ: isAiSpeaking ? [0, -1.2, 1.2, 0] : [0, 0.5, -0.5, 0],
                              }
                        }
                        transition={{
                          duration: isAiSpeaking ? 1.8 : 4,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className={`relative h-32 w-32 sm:h-36 sm:w-36 rounded-3xl bg-gradient-to-br ${activeAvatarConsultant.accentGradient} p-[2px] shadow-[0_0_35px_rgba(6,182,212,0.35)]`}
                      >
                        <div className="h-full w-full rounded-[22px] bg-gradient-to-b from-slate-900 via-slate-950 to-[#061320] flex flex-col items-center justify-between p-2 relative overflow-hidden">
                          {/* Embajador Digital Oficial NEXO Unificado con Expresiones y Ondas NFC en Vivo */}
                          <div className="flex-1 flex items-center justify-center pt-0.5">
                            <NexoRobotAvatar
                              size="xl"
                              expression={
                                isAiSpeaking
                                  ? 'speaking'
                                  : isSending || isSynthesizingNeuralAudio
                                    ? 'thinking'
                                    : 'happy'
                              }
                            />
                          </div>

                          {/* Ecualizador de Voz Framer Motion de 9 barras en la base de NEXO */}
                          <div className="w-full flex items-end justify-center gap-1 h-4 pb-0.5">
                            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
                              <motion.span
                                key={idx}
                                animate={
                                  isAiSpeaking && !prefersReducedMotion
                                    ? {
                                        height: [
                                          '4px',
                                          `${10 + ((idx * 5) % 9)}px`,
                                          '5px',
                                          `${12 + ((idx * 3) % 7)}px`,
                                          '4px',
                                        ],
                                      }
                                    : { height: '4px' }
                                }
                                transition={{
                                  duration: 0.65,
                                  repeat: isAiSpeaking ? Infinity : 0,
                                  delay: idx * 0.06,
                                  ease: 'easeInOut',
                                }}
                                className={`w-1 rounded-full ${
                                  isAiSpeaking ? 'bg-cyan-400 shadow-[0_0_8px_#22d3ee]' : 'bg-cyan-500/40'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    </div>

                    {/* Tarjeta de Identidad y Teleprompter Estratégico Dinámico (CERO Auto-Presentación) */}
                    <div className="flex-1 space-y-2.5 text-center sm:text-left min-w-0">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${activeAvatarConsultant.avatarBadgeColor}`}
                        >
                          {activeAvatarConsultant.specialtyBadge}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${activeAvatarTeleprompterInfo.badgeColor}`}
                        >
                          {activeAvatarTeleprompterInfo.badge}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                          {activeAvatarConsultant.name} ·{' '}
                          <span className="text-cyan-300 text-sm sm:text-base font-semibold">
                            {activeAvatarPlaybook.shortLabel}
                          </span>
                        </h3>
                        <p className="text-xs text-slate-400">
                          {activeAvatarTeleprompterInfo.title} ({activeAvatarPlaybook.corridorFocus})
                        </p>
                      </div>

                      {/* Teleprompter con AnimatePresence para transición fluida entre tácticas de ROI */}
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`${activeAvatarPlaybook.id}-${avatarStrategyTopic}-${activeAvatarTeleprompterInfo.script.slice(0, 24)}`}
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                          transition={{ duration: 0.2 }}
                          className="text-xs sm:text-[13px] text-slate-100 leading-relaxed bg-slate-900/95 border border-cyan-500/30 rounded-2xl p-3.5 shadow-inner text-left max-h-36 overflow-y-auto"
                        >
                          <span className="text-cyan-400 font-bold mr-1">▸</span>
                          {activeAvatarTeleprompterInfo.script}
                        </motion.div>
                      </AnimatePresence>

                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (isAiSpeaking) {
                              stopAiSpeech();
                            } else {
                              unlockMobileAudioContext();
                              void speakAssistantReply(
                                activeAvatarTeleprompterInfo.script,
                                activeAvatarConsultant.voicePersona
                              );
                            }
                          }}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer shadow-sm ${
                            isAiSpeaking
                              ? 'bg-rose-500/25 border border-rose-400/50 text-rose-200'
                              : 'bg-gradient-to-r from-[#0284C7] to-cyan-500 hover:from-[#0369A1] hover:to-cyan-400 text-white'
                          }`}
                        >
                          {isAiSpeaking ? (
                            <>
                              <VolumeX className="h-4 w-4 shrink-0" />
                              <span>Detener voz de NEXO</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-4 w-4 shrink-0" />
                              <span>Escuchar estrategia con NEXO</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Botonera Interactiva de Consultoría Directa: 5 Cápsulas de ROI y Competitividad en Mexicali */}
                  <div className="pt-3 border-t border-slate-800/90 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300">
                        ⚡ PÍDELE A NEXO UNA ESTRATEGIA DIRECTA (CERO ROLLOS, 100% MARKETING MEXICALI):
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          {
                            key: 'pitch' as AvatarStrategyTopicKey,
                            label: '🎯 Diagnóstico & Plan',
                            script: activeAvatarPlaybook.spokenPitch,
                          },
                          {
                            key: 'roi' as AvatarStrategyTopicKey,
                            label: '📈 Matemática de ROI (14–21 días)',
                            script: activeAvatarPlaybook.roiFormulaScript,
                          },
                          {
                            key: 'competencia' as AvatarStrategyTopicKey,
                            label: '🏆 Superar Competencia MXL',
                            script: activeAvatarPlaybook.competitiveEdgeScript,
                          },
                          {
                            key: 'combos' as AvatarStrategyTopicKey,
                            label: '🔥 3 Combos Gancho (+30%)',
                            script: activeAvatarPlaybook.combosStrategyScript,
                          },
                          {
                            key: 'maps' as AvatarStrategyTopicKey,
                            label: '⭐ Dominar Google Maps 5★',
                            script: activeAvatarPlaybook.mapsDominanceScript,
                          },
                        ]
                      ).map((topicBtn) => {
                        const isTopicActive = avatarStrategyTopic === topicBtn.key;
                        return (
                          <button
                            key={topicBtn.key}
                            type="button"
                            onClick={() => {
                              setAvatarStrategyTopic(topicBtn.key);
                              if (voiceAutoSpeakEnabled) {
                                unlockMobileAudioContext();
                                void speakAssistantReply(
                                  topicBtn.script,
                                  activeAvatarConsultant.voicePersona
                                );
                              }
                            }}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition-all cursor-pointer border ${
                              isTopicActive
                                ? 'bg-cyan-500/25 border-cyan-400 text-white shadow-[0_0_12px_rgba(34,211,238,0.25)]'
                                : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700/80 text-slate-300 hover:text-white'
                            }`}
                          >
                            {topicBtn.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Selector de Giro de Pequeño Negocio en Mexicali (6 Cápsulas VIP en 1 Toque) */}
                <div className="relative z-10 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold text-cyan-300 uppercase tracking-wider">
                      2. CAMBIA EL GIRO DE TU NEGOCIO EN MEXICALI:
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      6 PLAYBOOKS DE ROI LISTOS
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {MEXICALI_PYME_AVATAR_PLAYBOOKS.map((playbook) => {
                      const isActivePlaybook = playbook.id === activeAvatarPlaybook.id;
                      return (
                        <button
                          key={playbook.id}
                          type="button"
                          onClick={() => {
                            setSelectedPlaybookId(playbook.id);
                            setAvatarStrategyTopic('pitch');
                            setDetectedSector(playbook.businessType);
                            setBusinessTypeInput(playbook.businessType);
                            if (voiceAutoSpeakEnabled) {
                              unlockMobileAudioContext();
                              void speakAssistantReply(
                                playbook.spokenPitch,
                                activeAvatarConsultant.voicePersona
                              );
                            }
                          }}
                          className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                            isActivePlaybook
                              ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-[0_0_20px_rgba(34,211,238,0.2)]'
                              : 'bg-slate-950/85 hover:bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-lg">{playbook.emoji}</span>
                            {isActivePlaybook && (
                              <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
                            )}
                          </div>
                          <div className="font-display text-xs font-bold leading-snug">
                            {playbook.shortLabel}
                          </div>
                          <div className="text-[10px] font-mono text-amber-300/90 line-clamp-1">
                            {playbook.ticketLift}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Barra aislada (React.memo) de consulta personalizada al Avatar Experto (Texto o Voz) */}
                <AvatarCustomQueryBar
                  consultantName={activeAvatarConsultant.name}
                  isSending={isSending}
                  voiceAutoSpeakEnabled={voiceAutoSpeakEnabled}
                  onSubmitQuery={(q, fromVoice) => {
                    void sendMessage(q, { fromVoiceSession: fromVoice });
                  }}
                />
              </div>

              {/* Panel Derecho: Pizarra Ejecutiva del Avatar con Plan Maestro PyME en 3 Pasos + ROI Math */}
              <div className="lg:col-span-6 rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  {/* Encabezado del Plan Maestro seleccionado */}
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-800">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-cyan-400">
                        <Target className="h-4 w-4 text-cyan-400 shrink-0" />
                        <span>PLAYBOOK EJECUTIVO DE MARKETING · MEXICALI</span>
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                        <span>{activeAvatarPlaybook.emoji}</span>
                        <span>{activeAvatarPlaybook.businessType}</span>
                      </h3>
                      <p className="text-xs text-slate-400">
                        Corredores clave:{' '}
                        <span className="text-slate-200 font-medium">
                          {activeAvatarPlaybook.corridorFocus}
                        </span>
                      </p>
                    </div>

                    <span className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs font-mono font-bold text-amber-200">
                      {activeAvatarPlaybook.recommendedPackage}
                    </span>
                  </div>

                  {/* 3 Tarjetas de Impacto Financiero y ROI en Mexicali */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-2xl bg-slate-950/90 border border-emerald-500/30 p-3.5 space-y-1">
                      <div className="text-[10px] font-mono uppercase text-emerald-400 font-bold">
                        RETORNO DE INVERSIÓN (ROI)
                      </div>
                      <div className="text-xs font-bold text-white leading-snug">
                        {activeAvatarPlaybook.roiEstimate}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-slate-950/90 border border-cyan-500/30 p-3.5 space-y-1">
                      <div className="text-[10px] font-mono uppercase text-cyan-400 font-bold">
                        IMPACTO EN TICKET
                      </div>
                      <div className="text-xs font-bold text-white leading-snug">
                        {activeAvatarPlaybook.ticketLift}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-slate-950/90 border border-amber-500/30 p-3.5 space-y-1">
                      <div className="text-[10px] font-mono uppercase text-amber-300 font-bold">
                        GOOGLE MAPS OFICIAL
                      </div>
                      <div className="text-xs font-bold text-white leading-snug">
                        Placa NFC + Acceso Libre + Buzón Gerencia
                      </div>
                    </div>
                  </div>

                  {/* Paso 1, Paso 2 y Paso 3 de NEXO Estratega */}
                  <div className="space-y-3">
                    <div className="rounded-2xl bg-slate-950/85 border border-slate-800 p-4 space-y-1.5">
                      <div className="text-xs font-mono font-bold text-cyan-400">
                        1. DIAGNÓSTICO COMERCIAL EN MEXICALI
                      </div>
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                        {activeAvatarPlaybook.step1Diagnosis}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-slate-950/85 border border-slate-800 p-4 space-y-2">
                      <div className="text-xs font-mono font-bold text-cyan-400">
                        2. ARQUITECTURA NEXO RECOMENDADA PARA TU GIRO
                      </div>
                      <ul className="space-y-2">
                        {activeAvatarPlaybook.step2Architecture.map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-xs sm:text-sm text-slate-200 leading-relaxed"
                          >
                            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl bg-gradient-to-r from-amber-500/10 via-cyan-500/10 to-slate-950 border border-amber-400/40 p-4 space-y-1.5">
                      <div className="text-xs font-mono font-bold text-amber-300">
                        3. GANCHO PRÁCTICO PARA ACTIVAR ESTA MISMA SEMANA
                      </div>
                      <p className="text-xs sm:text-sm text-white font-medium leading-relaxed">
                        {activeAvatarPlaybook.step3HookToday}
                      </p>
                    </div>
                  </div>

                  {/* Si el usuario hizo una pregunta libre al Avatar, mostrar también la respuesta personalizada en vivo */}
                  {messages.length > 1 && lastMessage?.role === 'assistant' && (
                    <div className="rounded-2xl bg-slate-950/95 border border-cyan-500/40 p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono font-bold text-cyan-300 uppercase">
                          RESPUESTA PERSONALIZADA DE {activeAvatarConsultant.name.toUpperCase()}:
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (isAiSpeaking) {
                              stopAiSpeech();
                            } else {
                              unlockMobileAudioContext();
                              void speakAssistantReply(
                                lastMessage.content,
                                activeAvatarConsultant.voicePersona
                              );
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-mono text-cyan-300 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Volume2 className="h-3 w-3" />
                          <span>{isAiSpeaking ? 'Detener' : 'Escuchar'}</span>
                        </button>
                      </div>
                      <div className="text-xs sm:text-sm text-slate-200 whitespace-pre-line leading-relaxed max-h-44 overflow-y-auto">
                        {lastMessage.content}
                      </div>
                    </div>
                  )}
                </div>

                {/* Botones de Acción Directa: Cargar Plan a Cotización o Enviar a WhatsApp */}
                <div className="pt-4 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      stopAiSpeech();
                      onApplySummaryToLeadForm({
                        businessType: activeAvatarPlaybook.businessType,
                        interestedSolution: activeAvatarPlaybook.recommendedPackage,
                        needDescription: `[Plan Avatar VIP - ${activeAvatarConsultant.name}] ${activeAvatarPlaybook.executiveHeadline} | Meta: ${activeAvatarPlaybook.ticketLift}.`,
                      });
                    }}
                    className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#0284C7] to-cyan-500 hover:from-[#0369A1] hover:to-cyan-400 text-white text-xs font-bold transition-all inline-flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    <FileText className="h-4 w-4 shrink-0" />
                    <span>Aplicar Plan del Avatar a mi Solicitud</span>
                  </button>

                  <a
                    href={`https://wa.me/${formatWaPhone(officialWhatsapp)}?text=${encodeURIComponent(
                      `Hola NEXO DIGITAL Mexicali, revisé el Plan VIP del Avatar (${activeAvatarConsultant.name}) para mi *${activeAvatarPlaybook.businessType}*.\n\n• Paquete sugerido: *${activeAvatarPlaybook.recommendedPackage}*\n• Meta: *${activeAvatarPlaybook.ticketLift}*\n\nMe gustaría implementarlo en mi negocio.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 shadow-md"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" />
                    <span>Solicitar este Plan VIP por WhatsApp</span>
                  </a>
                </div>
              </div>
            </motion.div>
          )}

          {activeModeTab === 'analyze' && (
            <motion.div
              key="tab-analyze"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              <div className="lg:col-span-5 rounded-2xl bg-slate-900 border border-slate-800 p-6 sm:p-8">
                <div className="text-xs font-mono text-cyan-400 mb-2">
                  HERRAMIENTA DE DIAGNÓSTICO COMERCIAL
                </div>
                <h3 className="font-display text-xl font-bold text-white">
                  Analizar mi negocio
                </h3>
                <p className="text-sm text-slate-300 mt-1">
                  Indica tu giro comercial y qué buscas mejorar. NEXO AI generará una propuesta de arquitectura digital recomendada para tu comercio.
                </p>

                <form onSubmit={handleRunBusinessAnalysis} className="mt-6 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      1. ¿Cuál es el giro comercial de tu negocio? *
                    </label>
                    <input
                      type="text"
                      required
                      disabled={isAnalyzing}
                      value={businessTypeInput}
                      onChange={(e) => setBusinessTypeInput(e.target.value)}
                      placeholder="Ej. Estética, Refaccionaria, Taller de A/C, Florería, Consultorio..."
                      className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#0284C7] focus:outline-none disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      2. ¿Cómo muestras tus servicios o atiendes hoy a tus clientes?
                    </label>
                    <input
                      type="text"
                      disabled={isAnalyzing}
                      value={currentSituationInput}
                      onChange={(e) => setCurrentSituationInput(e.target.value)}
                      placeholder="Ej. Mando fotos sueltas por WhatsApp y atiendo en mostrador"
                      className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#0284C7] focus:outline-none disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="nexo-ai-main-goal"
                        className="block text-xs font-medium text-slate-300"
                      >
                        3. ¿Qué necesidad principal te gustaría resolver? *
                      </label>
                      <VoiceDictationButton
                        variant="dark"
                        label="Dictar necesidad"
                        disabled={isAnalyzing}
                        onTranscript={(dictated) =>
                          setMainGoalInput((prev) =>
                            prev.trim() ? `${prev.trim()} ${dictated}` : dictated
                          )
                        }
                      />
                    </div>
                    <textarea
                      id="nexo-ai-main-goal"
                      required
                      rows={3}
                      disabled={isAnalyzing}
                      value={mainGoalInput}
                      onChange={(e) => setMainGoalInput(e.target.value)}
                      placeholder="Escribe o toca 'Dictar necesidad' para hablar: Ej. Que mis clientes vean mi catálogo actualizado desde su celular y me manden su pedido o cita lista por WhatsApp."
                      className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#0284C7] focus:outline-none disabled:opacity-60"
                    />
                  </div>

                  {analysisError && (
                    <p className="text-xs text-amber-400">{analysisError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={isAnalyzing}
                    className="w-full py-3 px-5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <Sparkles className={`h-4 w-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
                    <span>
                      {isAnalyzing
                        ? 'Generando diagnóstico con NEXO AI...'
                        : 'Generar propuesta de solución NEXO'}
                    </span>
                  </button>
                </form>
              </div>

              <div
                aria-live="polite"
                aria-busy={isAnalyzing}
                className="lg:col-span-7 rounded-2xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 min-h-[420px] flex flex-col justify-between overflow-hidden"
              >
                <AnimatePresence mode="wait">
                  {isAnalyzing ? (
                    /* Skeleton completo de la tarjeta de diagnóstico mientras NEXO AI responde */
                    <motion.div
                      key="analysis-skeleton"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-6"
                    >
                      <div className="border-b border-slate-800 pb-4 space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                          <Sparkles className="h-3.5 w-3.5 animate-spin" />
                          <span>ANALIZANDO GIRO COMERCIAL Y ARQUITECTURA NEXO...</span>
                        </div>
                        <div className="h-6 w-3/4 rounded-lg bg-slate-800 animate-pulse" />
                      </div>

                      {/* Párrafo explicativo skeleton */}
                      <div className="space-y-2">
                        <div className="h-3.5 w-full rounded-md bg-slate-800/90 animate-pulse" />
                        <div className="h-3.5 w-11/12 rounded-md bg-slate-800/80 animate-pulse" />
                        <div className="h-3.5 w-2/3 rounded-md bg-slate-800/70 animate-pulse" />
                      </div>

                      {/* Lista de módulos recomendados skeleton */}
                      <div className="space-y-2.5">
                        <div className="h-3 w-56 rounded bg-slate-800 animate-pulse mb-3" />
                        {[1, 2, 3, 4].map((item) => (
                          <div key={item} className="flex items-center gap-3">
                            <div className="h-4 w-4 rounded-full bg-slate-800 animate-pulse shrink-0" />
                            <div
                              className={`h-3.5 rounded-md bg-slate-800/80 animate-pulse ${
                                item % 2 === 0 ? 'w-4/5' : 'w-11/12'
                              }`}
                            />
                          </div>
                        ))}
                      </div>

                      {/* Bloques de estrategia QR+NFC y Rol de IA skeleton */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                        <div className="rounded-xl bg-slate-950/70 p-4 border border-slate-800 space-y-2">
                          <div className="h-3 w-32 rounded bg-slate-800 animate-pulse" />
                          <div className="h-3 w-full rounded bg-slate-800/70 animate-pulse" />
                          <div className="h-3 w-4/5 rounded bg-slate-800/60 animate-pulse" />
                        </div>
                        <div className="rounded-xl bg-slate-950/70 p-4 border border-slate-800 space-y-2">
                          <div className="h-3 w-36 rounded bg-slate-800 animate-pulse" />
                          <div className="h-3 w-full rounded bg-slate-800/70 animate-pulse" />
                          <div className="h-3 w-3/4 rounded bg-slate-800/60 animate-pulse" />
                        </div>
                      </div>

                      {/* Barra inferior skeleton */}
                      <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-4">
                        <div className="h-3 w-1/2 rounded bg-slate-800 animate-pulse" />
                        <div className="h-9 w-44 rounded-xl bg-slate-800 animate-pulse shrink-0" />
                      </div>

                      {/* Sugerencia automática "Continuar por WhatsApp" en Analizar mi negocio si supera 5 segundos */}
                      {showAnalyzeWhatsappSuggestion && (
                        <div className="rounded-2xl bg-gradient-to-r from-[#090C12] via-emerald-950/90 to-[#090C12] border-2 border-emerald-500/60 p-4 space-y-3">
                          <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-emerald-300 uppercase">
                              <Clock className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                              <span>TIEMPO DE RESPUESTA MAYOR A 5 SEGUNDOS</span>
                            </div>
                            <h5 className="font-display text-sm font-bold text-white">
                              ¿Prefieres recibir tu diagnóstico directo en WhatsApp sin esperar?
                            </h5>
                            <p className="text-xs text-slate-300 leading-relaxed">
                              Continúa por WhatsApp con los datos de tu giro ya cargados o muestra ahora mismo la arquitectura recomendada.
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <a
                              href={buildWhatsappContinueUrl('analyze')}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors"
                            >
                              <MessageCircle className="h-4 w-4 shrink-0" />
                              <span>Continuar por WhatsApp</span>
                              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                setAnalysisResult(
                                  buildClientAnalysisFallback(
                                    businessTypeInput.trim() || 'Comercio en Mexicali',
                                    currentSituationInput.trim() || 'Atención tradicional',
                                    mainGoalInput.trim() || 'Aumentar ventas con Mini App'
                                  )
                                );
                                setIsAnalyzing(false);
                              }}
                              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                            >
                              Ver diagnóstico rápido aquí
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  ) : !analysisResult ? (
                    <motion.div
                      key="analysis-empty"
                      initial={prefersReducedMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="my-auto text-center max-w-md mx-auto space-y-3 py-12"
                    >
                      <div className="mx-auto h-12 w-12 rounded-2xl bg-slate-800 flex items-center justify-center text-cyan-400">
                        <Briefcase className="h-6 w-6" />
                      </div>
                      <h4 className="font-display text-lg font-bold text-white">
                        Tu recomendación personalizada aparecerá aquí
                      </h4>
                      <p className="text-sm text-slate-400 leading-relaxed">
                        Completa los datos de tu giro comercial a la izquierda para que NEXO AI estructure los módulos recomendados, el uso de QR/NFC en tu local y el flujo de atención ideal.
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="analysis-result"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
                        <div>
                          <div className="text-xs font-mono text-cyan-400">
                            PROPUESTA DE ARQUITECTURA NEXO ·{' '}
                            {analysisResult.businessType.toUpperCase()}
                          </div>
                          <h4 className="font-display text-xl font-bold text-white mt-1">
                            {analysisResult.recommendedSolutionTitle}
                          </h4>
                        </div>
                      </div>

                      <p className="text-sm text-slate-200 leading-relaxed">
                        {analysisResult.whyItFits}
                      </p>

                      <div>
                        <div className="text-xs font-mono text-slate-400 mb-2.5">
                          MÓDULOS INCLUIDOS EN LA RECOMENDACIÓN:
                        </div>
                        <div className="space-y-2">
                          {analysisResult.includedModules.map((mod, idx) => (
                            <motion.div
                              key={idx}
                              initial={
                                prefersReducedMotion ? false : { opacity: 0, x: -8 }
                              }
                              animate={{ opacity: 1, x: 0 }}
                              transition={{
                                duration: 0.25,
                                delay: prefersReducedMotion ? 0 : idx * 0.05,
                              }}
                              className="flex items-start gap-2.5 text-sm text-slate-200"
                            >
                              <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                              <span>{mod}</span>
                            </motion.div>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                        <div className="rounded-xl bg-slate-950/70 p-4 border border-slate-800 space-y-1">
                          <div className="text-xs font-mono text-cyan-400">
                            ESTRATEGIA QR + NFC
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {analysisResult.qrNfcStrategy}
                          </p>
                        </div>
                        <div className="rounded-xl bg-slate-950/70 p-4 border border-slate-800 space-y-1">
                          <div className="text-xs font-mono text-cyan-400">
                            FUNCIÓN DEL ASISTENTE IA
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {analysisResult.aiAssistantRole}
                          </p>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
                        <p className="text-xs text-slate-400 max-w-md">
                          {analysisResult.nextStepSummary}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            onApplySummaryToLeadForm({
                              businessType: analysisResult.businessType,
                              interestedSolution:
                                analysisResult.recommendedSolutionTitle,
                              needDescription: `${analysisResult.whyItFits} | Módulos sugeridos: ${analysisResult.includedModules.join(', ')}`,
                            })
                          }
                          className="px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                        >
                          <span>Solicitar esta propuesta</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {activeModeTab === 'faqs' && (
            <motion.div
              key="tab-faqs"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {faqs.map((faq, idx) => (
                <motion.div
                  key={faq.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: prefersReducedMotion ? 0 : idx * 0.05,
                  }}
                  className="rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-2.5"
                >
                  <div className="text-xs font-mono text-cyan-400">
                    {faq.category.toUpperCase()}
                  </div>
                  <h3 className="font-display text-base font-bold text-white">
                    {faq.question}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {faq.answer}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          )}

          {activeModeTab === 'google-maps' && (
            <NexoGoogleMapsExpertPanel
              initialAiMode={currentAiStatus}
              officialWhatsapp={officialWhatsapp}
              onApplySummaryToLeadForm={onApplySummaryToLeadForm}
            />
          )}

          {activeModeTab === 'google-ads' && (
            <NexoGoogleAdsExpertPanel
              businessName={businessName}
              cityLabel={cityLabel}
              officialWhatsapp={officialWhatsapp}
              businessProfiles={businessProfiles}
              onApplySummaryToLeadForm={onApplySummaryToLeadForm}
            />
          )}
        </AnimatePresence>
        </motion.div>
      </motion.div>
    </section>
  );
});
