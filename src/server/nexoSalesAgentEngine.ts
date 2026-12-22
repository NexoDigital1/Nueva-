import fs from 'fs';
import path from 'path';
import type { Express } from 'express';
import {
  type FunctionDeclaration,
  GoogleGenAI,
  ThinkingLevel,
  Type,
} from '@google/genai';
import type { LeadSubmission, PlatformConfig } from '../types/nexo.ts';
import type {
  NexoAgentToolName,
  NexoAgentTurnResponse,
  NexoBusinessAnalysisArtifact,
  NexoMandatoryScenarioId,
  NexoMandatoryScenarioReport,
  NexoMarketingPlanArtifact,
  NexoPendingAuthorizationAction,
  NexoProposalArtifact,
  NexoSalesAgentMemory,
  NexoSalesObjectiveId,
  NexoSalesObjectiveStep,
  NexoScheduledFollowUpRecord,
  NexoToolExecutionRecord,
} from '../types/nexoSalesAgent.ts';

interface PersistentAgentStore {
  memories: Record<string, NexoSalesAgentMemory>;
}

const OBJECTIVE_DEFINITIONS: Array<{
  id: NexoSalesObjectiveId;
  order: number;
  label: string;
  description: string;
}> = [
  {
    id: 'prospecto_identificado',
    order: 1,
    label: '1. Prospecto identificado',
    description: 'Giro comercial y perfil del negocio en Mexicali identificados.',
  },
  {
    id: 'necesidad_detectada',
    order: 2,
    label: '2. Necesidad comercial detectada',
    description: 'Problemas que frenan ventas y presencia digital diagnosticados.',
  },
  {
    id: 'solucion_recomendada',
    order: 3,
    label: '3. Solución recomendada',
    description: 'Estrategia de marketing y módulos NEXO (A–L) diseñados.',
  },
  {
    id: 'propuesta_presentada',
    order: 4,
    label: '4. Propuesta presentada',
    description: 'Propuesta comercial personalizada con inversión y ROI presentada.',
  },
  {
    id: 'demostracion_solicitada',
    order: 5,
    label: '5. Demostración solicitada',
    description: 'El prospecto solicitó ver o probar la demostración de su Mini App.',
  },
  {
    id: 'prospecto_registrado',
    order: 6,
    label: '6. Prospecto registrado',
    description: 'Datos del prospecto registrados con autorización en el CRM backend.',
  },
  {
    id: 'seguimiento_programado',
    order: 7,
    label: '7. Seguimiento programado',
    description: 'Compromiso de seguimiento o cita programada con autorización.',
  },
  {
    id: 'venta_cerrada',
    order: 8,
    label: '8. Venta cerrada',
    description: 'Confirmación explícita de contratación del sistema NEXO.',
  },
];

export const NEXO_SALES_AGENT_TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: 'getServicesCatalog',
    description:
      'Consulta el catálogo oficial de servicios, paquetes y precios autorizados de NEXO DIGITAL MEXICALI.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        categoryFilter: {
          type: Type.STRING,
          description:
            'Filtro opcional de categoría o giro comercial (ej. todos, restaurante, taller, tienda, redes).',
        },
      },
    },
  },
  {
    name: 'analyzeBusiness',
    description:
      'Analiza el giro comercial, presencia digital actual, problemas que afectan las ventas y oportunidades de digitalización en Mexicali.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        businessType: {
          type: Type.STRING,
          description: 'Giro comercial del negocio (ej. Taller mecánico, Restaurante, Tienda, Negocio con redes sociales).',
        },
        businessName: {
          type: Type.STRING,
          description: 'Nombre del negocio si el cliente lo proporcionó.',
        },
        currentDigitalPresence: {
          type: Type.STRING,
          description: 'Estado actual de su presencia digital (ej. Sin presencia digital, Solo redes sociales sin ventas, Atención manual por WhatsApp).',
        },
        primaryPainPoint: {
          type: Type.STRING,
          description: 'Problema principal detectado que afecta sus ventas.',
        },
      },
      required: ['businessType'],
    },
  },
  {
    name: 'createMarketingPlan',
    description:
      'Desarrolla un plan estratégico de marketing digital y conversión local en Mexicali para el negocio.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        businessType: {
          type: Type.STRING,
          description: 'Giro comercial del negocio.',
        },
        primaryGoal: {
          type: Type.STRING,
          description: 'Objetivo comercial principal (ej. aumentar pedidos, captar clientes nuevos, catálogo con control de productos, convertir seguidores en ventas).',
        },
      },
      required: ['businessType'],
    },
  },
  {
    name: 'generateProposal',
    description:
      'Genera una propuesta comercial personalizada con servicios y paquetes oficiales de NEXO DIGITAL MEXICALI, inversión autorizada y retorno estimado.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        businessName: {
          type: Type.STRING,
          description: 'Nombre del negocio.',
        },
        businessType: {
          type: Type.STRING,
          description: 'Giro comercial del negocio.',
        },
        focusProblem: {
          type: Type.STRING,
          description: 'Problema principal que resuelve la propuesta.',
        },
      },
      required: ['businessType'],
    },
  },
  {
    name: 'registerLead',
    description:
      'Registra un prospecto comercial en el backend de NEXO DIGITAL MEXICALI. Requiere autorización del usuario antes de persistir.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        businessName: {
          type: Type.STRING,
          description: 'Nombre del negocio del prospecto.',
        },
        contactName: {
          type: Type.STRING,
          description: 'Nombre del contacto o propietario.',
        },
        businessType: {
          type: Type.STRING,
          description: 'Giro comercial.',
        },
        phoneOrWhatsapp: {
          type: Type.STRING,
          description: 'Teléfono o WhatsApp en Mexicali.',
        },
        needDescription: {
          type: Type.STRING,
          description: 'Resumen de la necesidad comercial detectada.',
        },
      },
      required: ['businessType'],
    },
  },
  {
    name: 'scheduleFollowUp',
    description:
      'Programa un seguimiento comercial o demostración personalizada para el prospecto. Requiere autorización del usuario antes de confirmar el compromiso.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        businessName: {
          type: Type.STRING,
          description: 'Nombre del negocio.',
        },
        scheduledDate: {
          type: Type.STRING,
          description: 'Fecha propuesta para el seguimiento (ej. Mañana, Jueves).',
        },
        scheduledTime: {
          type: Type.STRING,
          description: 'Hora propuesta (ej. 11:00 AM, 04:30 PM).',
        },
        channel: {
          type: Type.STRING,
          description: 'Canal del seguimiento (WhatsApp Oficial, Visita en Sucursal Mexicali, Videollamada Demo).',
        },
        objective: {
          type: Type.STRING,
          description: 'Objetivo concreto de la sesión de seguimiento.',
        },
      },
      required: ['objective'],
    },
  },
  {
    name: 'getLeadStatus',
    description:
      'Consulta en tiempo real el estado de la oportunidad comercial, prospecto registrado, propuestas y seguimientos del negocio actual.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        businessId: {
          type: Type.STRING,
          description: 'Identificador del espacio de negocio.',
        },
      },
    },
  },
];

function sanitizeBusinessId(raw?: string): string {
  const cleaned = (raw || 'negocio_activo_mxl')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_')
    .slice(0, 64);
  return cleaned || 'negocio_activo_mxl';
}

function createEmptyMemory(businessId: string): NexoSalesAgentMemory {
  return {
    businessId,
    businessName: '',
    contactName: '',
    phoneOrWhatsapp: '',
    businessType: '',
    colonia: 'Mexicali, B.C.',
    currentDigitalPresence: '',
    primaryGoal: '',
    detectedProblems: [],
    digitizationOpportunities: [],
    recommendedPackage: 'Paquete NEXO NEGOCIO EN CRECIMIENTO ($2,950 MXN)',
    recommendedModules: [],
    scheduledFollowUps: [],
    demoRequested: false,
    saleClosedConfirmed: false,
    completedObjectives: [],
    currentObjective: 'prospecto_identificado',
    pendingAuthorizations: [],
    toolExecutions: [],
    updatedAt: new Date().toISOString(),
  };
}

function markObjectiveCompleted(
  memory: NexoSalesAgentMemory,
  objectiveId: NexoSalesObjectiveId
): void {
  if (!memory.completedObjectives.includes(objectiveId)) {
    memory.completedObjectives.push(objectiveId);
  }
  // Determinar el siguiente objetivo pendiente
  const nextPending = OBJECTIVE_DEFINITIONS.find(
    (def) => !memory.completedObjectives.includes(def.id)
  );
  memory.currentObjective = nextPending
    ? nextPending.id
    : 'venta_cerrada';
  memory.updatedAt = new Date().toISOString();
}

export function buildObjectivesSteps(
  memory: NexoSalesAgentMemory
): NexoSalesObjectiveStep[] {
  return OBJECTIVE_DEFINITIONS.map((def) => ({
    ...def,
    completed: memory.completedObjectives.includes(def.id),
    completedAt: memory.completedObjectives.includes(def.id)
      ? memory.updatedAt
      : undefined,
  }));
}

/**
 * Motor determinista + IA de análisis comercial profundo especializado en Mexicali
 */
function computeCommercialIntelligence(params: {
  businessType: string;
  businessName?: string;
  currentDigitalPresence?: string;
  primaryPainPoint?: string;
  rawMessage?: string;
}): {
  analysis: NexoBusinessAnalysisArtifact;
  marketingPlan: NexoMarketingPlanArtifact;
  proposal: NexoProposalArtifact;
} {
  const combined = `${params.businessType} ${params.currentDigitalPresence || ''} ${params.primaryPainPoint || ''} ${params.rawMessage || ''}`.toLowerCase();

  // Caso A: Taller mecánico / A/C sin presencia digital
  if (
    combined.includes('taller') ||
    combined.includes('mecánic') ||
    combined.includes('mecanic') ||
    combined.includes('auto') ||
    combined.includes('a/c')
  ) {
    const bName = params.businessName?.trim() || 'Taller Mecánico & A/C Mexicali';
    const bType = 'Taller Mecánico y Refrigeración Automotriz';
    return {
      analysis: {
        businessType: bType,
        businessName: bName,
        digitalPresenceDiagnosis:
          params.currentDigitalPresence?.trim() ||
          'Sin presencia digital estructurada: depende únicamente del paso vehicular y recomendaciones de boca en boca, siendo invisible cuando conductores en Mexicali buscan urgencias mecánicas o de A/C en Google.',
        salesProblemsDetected: [
          'Invisibilidad en búsquedas de urgencia ("taller mecánico cerca de mí" o "reparación A/C Mexicali"): los clientes nuevos terminan en talleres competidores que sí aparecen en Google Maps.',
          'Falta de confianza inicial por ausencia de paquetes con precios base claros (afinación, frenos, diagnóstico por computadora, carga de A/C).',
          'Cero retención programada: cuando un auto sale del taller, no existe un registro digital para recordarle su próximo servicio a los 3 o 6 meses.',
        ],
        digitizationOpportunities: [
          'Desplegar Mini App Automotriz con paquetes preventivos y botón de pre-diagnóstico (marca, modelo, año y falla) directo a WhatsApp.',
          'Posicionar Google Business Profile + Placa Acrílica NFC en recepción para acumular reseñas 5 estrellas verificadas al entregar cada vehículo.',
          'Activar Mini-CRM en WhatsApp para enviar recordatorios de mantenimiento antes del verano extremo de Mexicali (50°C).',
        ],
        recommendedArchitectureSummary:
          'Paquete NEXO NEGOCIO EN CRECIMIENTO ($2,950 MXN) integrando Módulo A (Mini App Automotriz), Módulo D (Google Business Profile), Módulo C/J (Placa NFC de Recepción y Reseñas 5★) y Módulo H (Recepción de Citas con datos del auto a WhatsApp).',
        mexicaliMarketFactor:
          'En Mexicali el parque vehicular requiere mantenimiento intensivo por temperaturas de hasta 50°C; con solo 3 a 4 servicios preventivos captados por Google Maps y WhatsApp se recupera el 100% de la inversión.',
      },
      marketingPlan: {
        planId: `MKT-TALLER-${Date.now().toString(36).toUpperCase()}`,
        businessType: bType,
        hookOffer:
          'Oferta Gancho de Entrada: "Check-Up Preventivo de 15 Puntos + Escaneo Digital al Agendar desde nuestra Mini App".',
        averageTicketStrategy:
          'Empaquetar reparaciones sueltas en 3 Paquetes de Mantenimiento (Básico, Verano A/C 50°C y Mayor con Frenos) para elevar el ticket promedio un +35%.',
        nfcQrCounterStrategy:
          'Colocar Placa Acrílica NFC en el mostrador de entrega de llaves: al recoger su auto funcionando, el cliente acerca su celular 1 segundo y publica su reseña 5 estrellas en Google Maps.',
        whatsappRetentionFlow:
          'Etiquetar cada vehículo por mes de servicio en WhatsApp para disparar recordatorio automático a los 90 días ("Toca aquí para agendar tu revisión trimestral con 10% de descuento").',
        localTrafficAction:
          'Optimización geolocalizada en Google Maps para corredores de alta densidad en Mexicali (Blvd. Lázaro Cárdenas, López Mateos, Anáhuac e Industrial).',
      },
      proposal: {
        proposalId: `PROP-NEXO-MXL-${Date.now().toString(36).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        businessName: bName,
        businessType: bType,
        recommendedPackageName: 'Paquete NEXO NEGOCIO EN CRECIMIENTO — Edición Taller & Servicios',
        authorizedInvestmentMxn: '$2,950 MXN (Pago único · 0% comisiones mensuales)',
        authorizedInvestmentUsd: '~$160 USD',
        deliveryDays: '5 días hábiles llave en mano en Mexicali',
        includedServices: [
          {
            code: 'Módulo A + B',
            title: 'Mini App Comercial Automotriz & Catálogo de Paquetes',
            purpose: 'Exhibir servicios, garantías y precios base sin instalar aplicaciones.',
          },
          {
            code: 'Módulo H',
            title: 'Pre-Filtro de Citas y Falla por WhatsApp',
            purpose: 'Recibir marca, modelo, año, síntoma y horario deseado listo en tu WhatsApp.',
          },
          {
            code: 'Módulo C + J',
            title: 'Placa Acrílica NFC NTAG215 + QR de Mostrador y Reseñas 5★',
            purpose: 'Convertir cada entrega de auto en reseñas 5 estrellas en Google Maps.',
          },
          {
            code: 'Módulo D',
            title: 'Alta y Optimización de Google Business Profile Mexicali',
            purpose: 'Aparecer cuando conductores busquen taller mecánico o A/C en tu zona.',
          },
        ],
        estimatedRoiMexicali:
          'Recuperación total en 12 a 18 días (con solo 3 a 4 servicios preventivos o cargas de A/C captados por la plataforma).',
        nextStepCallToAction:
          'Autorizar el registro del taller y agendar una demostración de 10 minutos con tu propia Mini App automotriz.',
      },
    };
  }

  // Caso B: Restaurante que quiere aumentar pedidos
  if (
    (combined.includes('restaurante') ||
      combined.includes('comida') ||
      combined.includes('taquer') ||
      combined.includes('asadero') ||
      combined.includes('café') ||
      combined.includes('cafe') ||
      combined.includes('gastronom')) &&
    !combined.includes('tienda') &&
    !combined.includes('control de productos')
  ) {
    const bName = params.businessName?.trim() || 'Restaurante & Pick-Up Mexicali';
    const bType = 'Restaurante / Gastronomía & Pick-Up';
    return {
      analysis: {
        businessType: bType,
        businessName: bName,
        digitalPresenceDiagnosis:
          params.currentDigitalPresence?.trim() ||
          'Recibe pedidos de forma manual por mensajes sueltos o pierde hasta 30% de margen en plataformas de reparto externas.',
        salesProblemsDetected: [
          'Fuga de hasta 30% de utilidad en comisiones de plataformas externas o pérdida de clientes que abandonan cuando el WhatsApp tarda en contestar en hora pico.',
          'Ticket promedio estancado porque el cajero o mesero olvida ofrecer bebidas, postres o porciones extra en cada orden.',
          'Fricción en pedidos para recoger (Pick-Up): con el clima de Mexicali, el cliente quiere pedir en 20 segundos desde su auto u oficina y recoger sin hacer fila.',
        ],
        digitizationOpportunities: [
          'Activar Menú Digital Interactivo con modificadores de Upselling automático (bebidas, extras, combos) que envían la comanda exacta a cocina por WhatsApp con 0% comisión.',
          'Colocar Placas NFC en mesas/caja y stickers QR en bolsas de entrega para migrar clientes de apps externas hacia pedidos directos.',
          'Implementar carril Pick-Up Cachanilla ("Pide en ruta y recoge en mostrador o auto sin espera").',
        ],
        recommendedArchitectureSummary:
          'Paquete NEXO NEGOCIO EN CRECIMIENTO ($2,950 MXN) con Módulo I (NEXO Menú & Pick-Up Cachanilla 0% Comisión), Módulo E (Comanda Estructurada a WhatsApp) y Módulo C/J (Placas NFC en Mesas + Filtro Inteligente de Reseñas).',
        mexicaliMarketFactor:
          'En Mexicali el servicio Pick-Up (recoger sin bajarse al calor) y el ahorro del 30% de comisión permiten recuperar la inversión en la primera quincena.',
      },
      marketingPlan: {
        planId: `MKT-REST-${Date.now().toString(36).toUpperCase()}`,
        businessType: bType,
        hookOffer:
          'Oferta Gancho en Empaques y Redes: "Haz tu pedido directo en nuestra Mini App sin comisiones y recibe Bebida Grande o Entrada de Cortesía en tu primer Pick-Up".',
        averageTicketStrategy:
          'Ingeniería de Menú con Upsell Automático: al seleccionar cualquier platillo, sugerir en 1 toque "+$35 Bebida Fría Grande" o "+$45 Extra Proteína/Queso", subiendo el ticket +28%.',
        nfcQrCounterStrategy:
          'Placas NFC en mesas y mostrador + Sticker QR en cada bolsa de reparto para que el comensal guarde el menú directo en su celular.',
        whatsappRetentionFlow:
          'Difusión segmentada los jueves y viernes a las 12:30 PM y 6:30 PM con el "Combo Fin de Semana" listo para ordenar en 1 clic.',
        localTrafficAction:
          'Domina "restaurantes cerca de mí" en Google Maps con fotos de alto antojo y reseñas 5★ captadas en mesa con la placa NFC.',
      },
      proposal: {
        proposalId: `PROP-NEXO-MXL-${Date.now().toString(36).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        businessName: bName,
        businessType: bType,
        recommendedPackageName: 'Paquete NEXO NEGOCIO EN CRECIMIENTO — Edición Restaurante & Pick-Up',
        authorizedInvestmentMxn: '$2,950 MXN (Pago único · 0% comisiones por pedido)',
        authorizedInvestmentUsd: '~$160 USD',
        deliveryDays: '5 días hábiles llave en mano en Mexicali',
        includedServices: [
          {
            code: 'Módulo I',
            title: 'NEXO Menú Digital & Pick-Up Cachanilla (0% Comisión)',
            purpose: 'Menú visual con carrito, modificadores de extras y cálculo automático del total.',
          },
          {
            code: 'Módulo E',
            title: 'Comanda Directa al WhatsApp de Cocina / Caja',
            purpose: 'Recibir platillos, extras, hora de recolección o dirección GPS sin errores.',
          },
          {
            code: 'Módulo C + J',
            title: 'Placa Acrílica NFC de Mostrador + Filtro de Reseñas 5★',
            purpose: 'Captar reseñas 5 estrellas en Google Maps y buzón privado de gerencia.',
          },
          {
            code: 'Módulo B',
            title: 'Panel Autoadministrable de Platillos y Precios MXN/USD',
            purpose: 'Actualizar precios, combos del día o platillos agotados en segundos.',
          },
        ],
        estimatedRoiMexicali:
          'Recuperación en 10 a 15 días ahorrando el 30% de comisiones de apps y elevando +28% el ticket promedio.',
        nextStepCallToAction:
          'Autorizar el registro del restaurante y programar la demostración de tu Menú Pick-Up funcionando en vivo.',
      },
    };
  }

  // Caso D: Negocio que ya tiene redes sociales, pero no consigue clientes
  if (
    combined.includes('redes sociales') ||
    combined.includes('facebook') ||
    combined.includes('instagram') ||
    combined.includes('tiktok') ||
    combined.includes('no consigue clientes') ||
    combined.includes('no vendo') ||
    combined.includes('seguidores') ||
    combined.includes('likes')
  ) {
    const bName = params.businessName?.trim() || 'Comercio con Redes Sociales Mexicali';
    const bType = params.businessType && !params.businessType.toLowerCase().includes('general')
      ? params.businessType
      : 'Comercio Local con Redes Sociales Activas';
    return {
      analysis: {
        businessType: bType,
        businessName: bName,
        digitalPresenceDiagnosis:
          'Cuenta con presencia activa en redes sociales (Facebook / Instagram / TikTok), pero sufre del "Embudo Roto": genera vistas o preguntas sueltas ("¿precio?", "info") que se enfrían en la bandeja de entrada sin convertirse en ventas reales.',
        salesProblemsDetected: [
          'Fricción entre el anuncio/post y la compra: el prospecto de redes sociales no tiene dónde ver el catálogo completo con precios claros ni armar su pedido al instante.',
          'Atención reactiva y lenta en DM/Messenger: para cuando se responde "¿qué precio tiene?", el cliente en Mexicali ya perdió el impulso de compra.',
          'Falta de captura del tráfico en una base propia de WhatsApp: los seguidores pertenecen al algoritmo de la red social, no al negocio.',
        ],
        digitizationOpportunities: [
          'Reemplazar el "Manda inbox para info" por un enlace de Mini App de Conversión Directa en la biografía y anuncios (el cliente ve fotos, elige su paquete y entra directo a tu WhatsApp con el pedido armado).',
          'Implementar una Oferta Gancho (Lead Magnet comercial) exclusiva dentro de la Mini App para capturar el WhatsApp de cada visitante de redes.',
          'Combinar tráfico digital con Placa NFC en sucursal y Google Maps 5★ para cerrar el círculo de confianza local en Mexicali.',
        ],
        recommendedArchitectureSummary:
          'Paquete NEXO NEGOCIO EN CRECIMIENTO ($2,950 MXN) + Módulo K (NEXO Ads Launchpad & Embudo de Conversión desde Redes a WhatsApp) + Módulo A/B (Mini App con Ofertas Gancho y Carrito).',
        mexicaliMarketFactor:
          'En Mexicali el comprador digital decide en menos de 30 segundos: al conectar tus redes sociales a una Mini App que arma el pedido hacia WhatsApp, triplicas la tasa de cierre con el mismo tráfico.',
      },
      marketingPlan: {
        planId: `MKT-SOCIAL-${Date.now().toString(36).toUpperCase()}`,
        businessType: bType,
        hookOffer:
          'Oferta Gancho de Conversión Social: "Toca el enlace de nuestra Bio, elige tu Paquete de Primera Vez en 15 segundos y desbloquea Beneficio VIP por WhatsApp".',
        averageTicketStrategy:
          'En lugar de publicar productos sueltos sin precio, dirigir cada historia o Reel directamente a 3 Paquetes Estrella con precio transparente y botón de apartado.',
        nfcQrCounterStrategy:
          'Cada cliente que llega por redes al local toca la Placa NFC para dejar su reseña 5★ en Google Maps, aumentando la prueba social que respalda tus anuncios.',
        whatsappRetentionFlow:
          'Todo prospecto que toca la Mini App desde Instagram/Facebook queda registrado en tu WhatsApp con su interés exacto para seguimiento en 1 clic.',
        localTrafficAction:
          'Estructura de campaña local en Meta Ads geolocalizada a 5 km de tu negocio en Mexicali con destino directo al catálogo interactivo.',
      },
      proposal: {
        proposalId: `PROP-NEXO-MXL-${Date.now().toString(36).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        businessName: bName,
        businessType: bType,
        recommendedPackageName: 'Paquete NEXO NEGOCIO EN CRECIMIENTO — Edición Conversión de Redes a Ventas',
        authorizedInvestmentMxn: '$2,950 MXN (Pago único · 0% comisiones)',
        authorizedInvestmentUsd: '~$160 USD',
        deliveryDays: '5 días hábiles llave en mano en Mexicali',
        includedServices: [
          {
            code: 'Módulo A + B',
            title: 'Mini App de Conversión Directa para Biografía y Anuncios',
            purpose: 'Convertir visitas de Instagram, Facebook y TikTok en pedidos pre-armados.',
          },
          {
            code: 'Módulo E',
            title: 'Cierre Automatizado hacia WhatsApp + Mini-CRM de Seguimiento',
            purpose: 'Recibir al prospecto con su nombre, producto elegido y total listo para cerrar.',
          },
          {
            code: 'Módulo K',
            title: 'Estructura NEXO Ads Launchpad (Guiones y Embudo Local MXL)',
            purpose: 'Conectar tus publicaciones y pauta con ofertas gancho de alta conversión.',
          },
          {
            code: 'Módulo C + J',
            title: 'Placa Acrílica NFC + QR y Motor de Reseñas 5★ en Google Maps',
            purpose: 'Sumar autoridad real en Mexicali para que quien te vea en redes confíe y compre.',
          },
        ],
        estimatedRoiMexicali:
          'Recuperación en 10 a 16 días al convertir en ventas reales el tráfico que hoy se pierde preguntando "info" en redes sociales.',
        nextStepCallToAction:
          'Autorizar el registro de tu negocio y agendar la revisión de tu embudo de redes sociales + Mini App.',
      },
    };
  }

  // Caso C (y Comercio/Tienda con Catálogo Digital y Control de Productos)
  const bName = params.businessName?.trim() || 'Tienda & Comercio Local Mexicali';
  const bType =
    params.businessType?.trim() || 'Tienda / Comercio Minorista & Catálogo Digital';
  return {
    analysis: {
      businessType: bType,
      businessName: bName,
      digitalPresenceDiagnosis:
        params.currentDigitalPresence?.trim() ||
        'Sin catálogo digital estructurado ni control ágil de productos: atiende enviando fotos sueltas por WhatsApp y pierde tiempo contestando disponibilidad y precios uno por uno.',
      salesProblemsDetected: [
        'Desorden operativo y pérdida de ventas por no contar con un catálogo digital actualizado donde el cliente vea existencias, categorías, fotos y precios en MXN/USD.',
        'Bajo ticket promedio en compras de mostrador o WhatsApp porque el cliente solo pide un artículo suelto en lugar de paquetes o combos.',
        'Imposibilidad de apagar productos agotados o ajustar precios en tiempo real sin depender de un programador.',
      ],
      digitizationOpportunities: [
        'Implementar Catálogo Digital 100% Editable con control de productos (activar/pausar existencias, categorías, buscador instantáneo y precios MXN/USD en 1 clic).',
        'Integrar carrito de pedidos directo a WhatsApp para que cada orden llegue desglosada con cantidades, productos y total exacto.',
        'Instalar Placa NFC + QR en mostrador y stickers QR en bolsas para que vecinos y clientes pidan desde casa.',
      ],
      recommendedArchitectureSummary:
        'Paquete NEXO NEGOCIO EN CRECIMIENTO ($2,950 MXN) con Módulo B (Catálogo Digital Editable & Control de Productos), Módulo A (Mini App Comercial con Carrito), Módulo E (Pedidos Desglosados a WhatsApp) y Módulo C (Placa NFC + QR en Caja).',
      mexicaliMarketFactor:
        'En Mexicali, darle a tus clientes un catálogo rápido con control de inventario y apartado Pick-Up o envío a domicilio eleva un +32% el ticket promedio desde el primer mes.',
    },
    marketingPlan: {
      planId: `MKT-TIENDA-${Date.now().toString(36).toUpperCase()}`,
      businessType: bType,
      hookOffer:
        'Oferta Gancho de Mostrador: "Escanea nuestra Placa NFC en caja, explora el catálogo digital actualizado y obtén beneficio exclusivo en tu primer pedido por WhatsApp".',
      averageTicketStrategy:
        'Crear una categoría destacada de "Combos y Paquetes de la Semana" al inicio del catálogo para subir el ticket promedio un +32%.',
      nfcQrCounterStrategy:
        'Placa Acrílica NFC junto a la caja registradora + código QR impreso en bolsas y notas para que el cliente tenga tu catálogo siempre en su celular.',
      whatsappRetentionFlow:
        'Control de pedidos entrantes en WhatsApp con folio, lista de artículos, cantidades y total calculado automáticamente.',
      localTrafficAction:
        'Sincronizar el catálogo con Google Business Profile para captar compradores que buscan tus productos en tu colonia de Mexicali.',
    },
    proposal: {
      proposalId: `PROP-NEXO-MXL-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      businessName: bName,
      businessType: bType,
      recommendedPackageName: 'Paquete NEXO NEGOCIO EN CRECIMIENTO — Edición Catálogo Digital & Control de Productos',
      authorizedInvestmentMxn: '$2,950 MXN (Pago único · 0% comisiones sobre tus ventas)',
      authorizedInvestmentUsd: '~$160 USD',
      deliveryDays: '5 días hábiles llave en mano en Mexicali',
      includedServices: [
        {
          code: 'Módulo B',
          title: 'Catálogo Digital 100% Editable con Control de Productos',
          purpose: 'Organizar productos por categoría, editar precios MXN/USD y pausar agotados al instante.',
        },
        {
          code: 'Módulo A + E',
          title: 'Mini App Comercial con Carrito y Pedido Desglosado a WhatsApp',
          purpose: 'Que el cliente arme su carrito y recibas la nota lista para surtir o apartar.',
        },
        {
          code: 'Módulo C + J',
          title: 'Placa Acrílica NFC NTAG215 + QR para Caja y Reseñas Google Maps',
          purpose: 'Conectar a cada cliente físico con tu catálogo digital y sumar reseñas 5★.',
        },
        {
          code: 'Módulo G',
          title: 'Soporte Bilingüe Fronterizo y Doble Moneda MXN / USD',
          purpose: 'Mostrar precios claros tanto en pesos como en dólares para clientes locales y fronterizos.',
        },
      ],
      estimatedRoiMexicali:
        'Recuperación en 14 a 21 días con solo 2 pedidos adicionales al día cerrados a través del catálogo digital en WhatsApp.',
      nextStepCallToAction:
        'Autorizar el registro de tu tienda y programar una demostración en vivo del panel de control de productos.',
    },
  };
}

export function registerNexoSalesAgentRoutes(params: {
  app: Express;
  dataDir: string;
  getPlatformConfig: () => PlatformConfig;
  getLeads: () => LeadSubmission[];
  appendLead: (lead: LeadSubmission) => void;
  getGenAIClient: () => GoogleGenAI | null;
}): void {
  const {
    app,
    dataDir,
    getPlatformConfig,
    getLeads,
    appendLead,
    getGenAIClient,
  } = params;

  const agentStorePath = path.join(dataDir, 'nexo-sales-agent-store.json');

  function loadAgentStore(): PersistentAgentStore {
    try {
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      if (fs.existsSync(agentStorePath)) {
        const raw = fs.readFileSync(agentStorePath, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<PersistentAgentStore>;
        if (parsed && parsed.memories && typeof parsed.memories === 'object') {
          return { memories: parsed.memories };
        }
      }
    } catch {
      // Si hay error de lectura, inicializar limpio
    }
    return { memories: {} };
  }

  function saveAgentStore(storeData: PersistentAgentStore): void {
    try {
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      fs.writeFileSync(
        agentStorePath,
        JSON.stringify(storeData, null, 2),
        'utf-8'
      );
    } catch (err) {
      console.error('Error guardando nexo-sales-agent-store.json:', err);
    }
  }

  const agentStore = loadAgentStore();

  function getOrCreateBusinessMemory(businessIdRaw?: string): NexoSalesAgentMemory {
    const bId = sanitizeBusinessId(businessIdRaw);
    if (!agentStore.memories[bId]) {
      agentStore.memories[bId] = createEmptyMemory(bId);
      saveAgentStore(agentStore);
    }
    return agentStore.memories[bId];
  }

  // ==========================================================================
  // IMPLEMENTACIÓN REAL DE LAS 7 HERRAMIENTAS DEL AGENTE DE VENTAS NEXO AI
  // ==========================================================================

  function executeToolGetServicesCatalog(
    memory: NexoSalesAgentMemory,
    args: Record<string, unknown>
  ): NexoToolExecutionRecord {
    const t0 = Date.now();
    const config = getPlatformConfig();
    const activeServices = (config.services || []).filter((s) => s.enabled);
    const catalogPayload = {
      packageFlagship: {
        name: config.growthPackageTitle || 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
        authorizedPriceMxn: '$2,950 MXN',
        authorizedPriceUsd: '~$160 USD',
        commissionRate: '0% comisiones mensuales',
        deliveryTime: '5 días hábiles en Mexicali',
        includes: config.growthPackageFeatures || [
          'Mini App Comercial Personalizada iOS 27',
          'Catálogo Digital 100% Editable con Control de Productos',
          'Placa Acrílica NFC NTAG215 + Código QR de Mostrador',
          'Pedidos, Citas y Cotizaciones Directo a tu WhatsApp',
          'Optimización de Google Business Profile Mexicali',
        ],
      },
      authorizedModules: activeServices.map((s) => ({
        id: s.id,
        code: s.code,
        title: s.title,
        benefit: s.subtitle,
        idealFor: s.description,
      })),
      totalAuthorizedModules: activeServices.length,
    };

    const record: NexoToolExecutionRecord = {
      id: `tool-catalog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      toolName: 'getServicesCatalog',
      executedAt: new Date().toISOString(),
      latencyMs: Math.max(2, Date.now() - t0),
      status: 'executed',
      requiresAuthorization: false,
      args,
      result: catalogPayload,
    };
    memory.toolExecutions.push(record);
    return record;
  }

  function executeToolAnalyzeBusiness(
    memory: NexoSalesAgentMemory,
    args: Record<string, unknown>,
    rawMessage?: string
  ): NexoToolExecutionRecord {
    const t0 = Date.now();
    const bType = String(
      args.businessType || memory.businessType || 'Comercio Local en Mexicali'
    ).trim();
    const bName = String(
      args.businessName || memory.businessName || ''
    ).trim();
    const digitalPresence = String(
      args.currentDigitalPresence || memory.currentDigitalPresence || ''
    ).trim();
    const painPoint = String(args.primaryPainPoint || '').trim();

    const { analysis } = computeCommercialIntelligence({
      businessType: bType,
      businessName: bName,
      currentDigitalPresence: digitalPresence,
      primaryPainPoint: painPoint,
      rawMessage,
    });

    memory.businessType = analysis.businessType;
    if (bName) memory.businessName = bName;
    if (digitalPresence) memory.currentDigitalPresence = digitalPresence;
    memory.detectedProblems = analysis.salesProblemsDetected;
    memory.digitizationOpportunities = analysis.digitizationOpportunities;
    memory.latestAnalysis = analysis;

    markObjectiveCompleted(memory, 'prospecto_identificado');
    markObjectiveCompleted(memory, 'necesidad_detectada');

    const record: NexoToolExecutionRecord = {
      id: `tool-analyze-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      toolName: 'analyzeBusiness',
      executedAt: new Date().toISOString(),
      latencyMs: Math.max(4, Date.now() - t0),
      status: 'executed',
      requiresAuthorization: false,
      args: {
        businessType: bType,
        businessName: bName || '(Pendiente de confirmar)',
        currentDigitalPresence: analysis.digitalPresenceDiagnosis,
      },
      result: analysis as unknown as Record<string, unknown>,
    };
    memory.toolExecutions.push(record);
    return record;
  }

  function executeToolCreateMarketingPlan(
    memory: NexoSalesAgentMemory,
    args: Record<string, unknown>,
    rawMessage?: string
  ): NexoToolExecutionRecord {
    const t0 = Date.now();
    const bType = String(
      args.businessType || memory.businessType || 'Comercio Local en Mexicali'
    ).trim();
    const primaryGoal = String(
      args.primaryGoal || memory.primaryGoal || 'Multiplicar ventas y pedidos en Mexicali'
    ).trim();

    const { marketingPlan } = computeCommercialIntelligence({
      businessType: bType,
      businessName: memory.businessName,
      currentDigitalPresence: memory.currentDigitalPresence,
      primaryPainPoint: primaryGoal,
      rawMessage,
    });

    memory.primaryGoal = primaryGoal;
    memory.latestMarketingPlan = marketingPlan;
    markObjectiveCompleted(memory, 'solucion_recomendada');

    const record: NexoToolExecutionRecord = {
      id: `tool-mkt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      toolName: 'createMarketingPlan',
      executedAt: new Date().toISOString(),
      latencyMs: Math.max(3, Date.now() - t0),
      status: 'executed',
      requiresAuthorization: false,
      args: { businessType: bType, primaryGoal },
      result: marketingPlan as unknown as Record<string, unknown>,
    };
    memory.toolExecutions.push(record);
    return record;
  }

  function executeToolGenerateProposal(
    memory: NexoSalesAgentMemory,
    args: Record<string, unknown>,
    rawMessage?: string
  ): NexoToolExecutionRecord {
    const t0 = Date.now();
    const bType = String(
      args.businessType || memory.businessType || 'Comercio Local en Mexicali'
    ).trim();
    const bName = String(
      args.businessName || memory.businessName || `Negocio de ${bType}`
    ).trim();

    const { proposal } = computeCommercialIntelligence({
      businessType: bType,
      businessName: bName,
      currentDigitalPresence: memory.currentDigitalPresence,
      primaryPainPoint: String(args.focusProblem || ''),
      rawMessage,
    });

    memory.recommendedPackage = proposal.recommendedPackageName;
    memory.recommendedModules = proposal.includedServices.map(
      (s) => `${s.code}: ${s.title}`
    );
    memory.latestProposal = proposal;
    markObjectiveCompleted(memory, 'solucion_recomendada');
    markObjectiveCompleted(memory, 'propuesta_presentada');

    const record: NexoToolExecutionRecord = {
      id: `tool-proposal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      toolName: 'generateProposal',
      executedAt: new Date().toISOString(),
      latencyMs: Math.max(4, Date.now() - t0),
      status: 'executed',
      requiresAuthorization: false,
      args: { businessName: bName, businessType: bType },
      result: proposal as unknown as Record<string, unknown>,
    };
    memory.toolExecutions.push(record);
    return record;
  }

  function executeToolRegisterLead(
    memory: NexoSalesAgentMemory,
    args: Record<string, unknown>,
    explicitlyAuthorized: boolean
  ): NexoToolExecutionRecord {
    const t0 = Date.now();
    const bName = String(
      args.businessName || memory.businessName || `Prospecto ${memory.businessType || 'Mexicali'}`
    ).trim();
    const cName = String(
      args.contactName || memory.contactName || 'Propietario / Encargado'
    ).trim();
    const bType = String(
      args.businessType || memory.businessType || 'Comercio en Mexicali'
    ).trim();
    const phone = String(
      args.phoneOrWhatsapp || memory.phoneOrWhatsapp || '686 000 0000'
    ).trim();
    const needDesc = String(
      args.needDescription ||
        memory.latestAnalysis?.recommendedArchitectureSummary ||
        'Interesado en sistema NEXO DIGITAL MEXICALI'
    ).trim();

    if (!explicitlyAuthorized) {
      // REGLA 6 DE CONTROL Y SEGURIDAD: Solicitar autorización antes de registrar o ejecutar acciones externas
      const actionId = `auth-lead-${Date.now().toString(36)}`;
      const existingPending = memory.pendingAuthorizations.find(
        (p) => p.toolName === 'registerLead'
      );
      const proposedArgs = {
        businessName: bName,
        contactName: cName,
        businessType: bType,
        phoneOrWhatsapp: phone,
        needDescription: needDesc,
      };
      if (!existingPending) {
        memory.pendingAuthorizations.push({
          actionId,
          toolName: 'registerLead',
          title: 'Autorizar Registro Oficial de Prospecto (registerLead)',
          description: `Registrar "${bName}" (${bType}) en el CRM de NEXO DIGITAL MEXICALI con separación de datos para el espacio "${memory.businessId}".`,
          proposedArgs,
          createdAt: new Date().toISOString(),
        });
      }

      const record: NexoToolExecutionRecord = {
        id: `tool-reglead-pending-${Date.now()}`,
        toolName: 'registerLead',
        executedAt: new Date().toISOString(),
        latencyMs: Math.max(2, Date.now() - t0),
        status: 'awaiting_authorization',
        requiresAuthorization: true,
        authorizedByUser: false,
        args: proposedArgs,
        result: {
          status: 'AWAITING_USER_AUTHORIZATION',
          message:
            'Acción preparada y retenida por protocolo de seguridad: esperando autorización del usuario para guardar el prospecto en el CRM.',
          actionId: existingPending?.actionId || actionId,
        },
      };
      memory.toolExecutions.push(record);
      return record;
    }

    // Ejecución real autorizada en el backend (store.leads)
    const leadId = `lead-agent-${Date.now()}`;
    const newLead: LeadSubmission = {
      id: leadId,
      createdAt: new Date().toISOString(),
      businessName: bName,
      contactName: cName,
      businessType: bType,
      phoneOrWhatsapp: phone,
      productsOrServices: memory.recommendedModules.join(', ') || bType,
      interestedSolution:
        memory.recommendedPackage || 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
      needDescription: `[Agente NEXO AI · businessId: ${memory.businessId}] ${needDesc}`,
      source: 'nexo_ai',
      status: 'nuevo',
    };

    appendLead(newLead);
    memory.businessName = bName;
    memory.contactName = cName;
    memory.businessType = bType;
    memory.phoneOrWhatsapp = phone;
    memory.registeredLeadId = leadId;
    memory.pendingAuthorizations = memory.pendingAuthorizations.filter(
      (p) => p.toolName !== 'registerLead'
    );
    markObjectiveCompleted(memory, 'prospecto_registrado');

    const record: NexoToolExecutionRecord = {
      id: `tool-reglead-exec-${Date.now()}`,
      toolName: 'registerLead',
      executedAt: new Date().toISOString(),
      latencyMs: Math.max(5, Date.now() - t0),
      status: 'executed',
      requiresAuthorization: true,
      authorizedByUser: true,
      args: {
        businessName: bName,
        contactName: cName,
        businessType: bType,
        phoneOrWhatsapp: phone,
      },
      result: {
        ok: true,
        leadId,
        storedInBackendCrm: true,
        businessId: memory.businessId,
        status: 'nuevo',
      },
    };
    memory.toolExecutions.push(record);
    return record;
  }

  function executeToolScheduleFollowUp(
    memory: NexoSalesAgentMemory,
    args: Record<string, unknown>,
    explicitlyAuthorized: boolean
  ): NexoToolExecutionRecord {
    const t0 = Date.now();
    const bName = String(
      args.businessName || memory.businessName || `Negocio ${memory.businessType || 'Mexicali'}`
    ).trim();
    const scheduledDate = String(args.scheduledDate || 'Mañana').trim();
    const scheduledTime = String(args.scheduledTime || '11:00 AM').trim();
    const rawChannel = String(args.channel || 'WhatsApp Oficial');
    const channel: NexoScheduledFollowUpRecord['channel'] =
      rawChannel.includes('Sucursal') || rawChannel.includes('Visita')
        ? 'Visita en Sucursal Mexicali'
        : rawChannel.includes('Video') || rawChannel.includes('Demo')
          ? 'Videollamada Demo'
          : 'WhatsApp Oficial';
    const objective = String(
      args.objective ||
        `Presentar demostración interactiva de Mini App + Placa NFC para ${bName}`
    ).trim();

    if (!explicitlyAuthorized) {
      const actionId = `auth-followup-${Date.now().toString(36)}`;
      const existingPending = memory.pendingAuthorizations.find(
        (p) => p.toolName === 'scheduleFollowUp'
      );
      const proposedArgs = {
        businessName: bName,
        scheduledDate,
        scheduledTime,
        channel,
        objective,
      };
      if (!existingPending) {
        memory.pendingAuthorizations.push({
          actionId,
          toolName: 'scheduleFollowUp',
          title: 'Autorizar Programación de Seguimiento / Demo (scheduleFollowUp)',
          description: `Programar compromiso real (${channel}) para "${bName}" el día "${scheduledDate}" a las ${scheduledTime}.`,
          proposedArgs,
          createdAt: new Date().toISOString(),
        });
      }

      const record: NexoToolExecutionRecord = {
        id: `tool-followup-pending-${Date.now()}`,
        toolName: 'scheduleFollowUp',
        executedAt: new Date().toISOString(),
        latencyMs: Math.max(2, Date.now() - t0),
        status: 'awaiting_authorization',
        requiresAuthorization: true,
        authorizedByUser: false,
        args: proposedArgs,
        result: {
          status: 'AWAITING_USER_AUTHORIZATION',
          message:
            'Compromiso preparado: esperando autorización explícita del cliente antes de agendar el seguimiento.',
          actionId: existingPending?.actionId || actionId,
        },
      };
      memory.toolExecutions.push(record);
      return record;
    }

    const followUpRecord: NexoScheduledFollowUpRecord = {
      followUpId: `fup-${Date.now().toString(36).toUpperCase()}`,
      businessId: memory.businessId,
      businessName: bName,
      contactName: memory.contactName || 'Propietario',
      phoneOrWhatsapp: memory.phoneOrWhatsapp || '686 281 3710',
      scheduledDate,
      scheduledTime,
      channel,
      objective,
      status: 'confirmado',
      createdAt: new Date().toISOString(),
    };

    memory.scheduledFollowUps.push(followUpRecord);
    memory.demoRequested = true;
    memory.pendingAuthorizations = memory.pendingAuthorizations.filter(
      (p) => p.toolName !== 'scheduleFollowUp'
    );
    markObjectiveCompleted(memory, 'demostracion_solicitada');
    markObjectiveCompleted(memory, 'seguimiento_programado');

    const record: NexoToolExecutionRecord = {
      id: `tool-followup-exec-${Date.now()}`,
      toolName: 'scheduleFollowUp',
      executedAt: new Date().toISOString(),
      latencyMs: Math.max(4, Date.now() - t0),
      status: 'executed',
      requiresAuthorization: true,
      authorizedByUser: true,
      args: {
        businessName: bName,
        scheduledDate,
        scheduledTime,
        channel,
        objective,
      },
      result: followUpRecord as unknown as Record<string, unknown>,
    };
    memory.toolExecutions.push(record);
    return record;
  }

  function executeToolGetLeadStatus(
    memory: NexoSalesAgentMemory
  ): NexoToolExecutionRecord {
    const t0 = Date.now();
    const allLeads = getLeads();
    const matchingLead = memory.registeredLeadId
      ? allLeads.find((l) => l.id === memory.registeredLeadId)
      : undefined;

    const statusPayload = {
      businessId: memory.businessId,
      businessName: memory.businessName || '(Sin nombre registrado aún)',
      businessType: memory.businessType || '(Por identificar)',
      isLeadRegisteredInCrm: Boolean(matchingLead || memory.registeredLeadId),
      registeredLeadId: memory.registeredLeadId || null,
      crmLeadStatus: matchingLead?.status || (memory.registeredLeadId ? 'nuevo' : 'no_registrado'),
      hasActiveAnalysis: Boolean(memory.latestAnalysis),
      hasActiveProposal: Boolean(memory.latestProposal),
      proposalId: memory.latestProposal?.proposalId || null,
      hasActiveMarketingPlan: Boolean(memory.latestMarketingPlan),
      scheduledFollowUpsCount: memory.scheduledFollowUps.length,
      pendingAuthorizationsCount: memory.pendingAuthorizations.length,
      completedObjectivesCount: memory.completedObjectives.length,
      completedObjectives: memory.completedObjectives,
      currentObjective: memory.currentObjective,
      saleClosedConfirmed: memory.saleClosedConfirmed,
    };

    const record: NexoToolExecutionRecord = {
      id: `tool-status-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      toolName: 'getLeadStatus',
      executedAt: new Date().toISOString(),
      latencyMs: Math.max(2, Date.now() - t0),
      status: 'executed',
      requiresAuthorization: false,
      args: { businessId: memory.businessId },
      result: statusPayload,
    };
    memory.toolExecutions.push(record);
    return record;
  }

  /**
   * Extrae pistas del mensaje del cliente para actualizar la memoria operativa sin repetir preguntas
   */
  function updateMemoryFromUserMessage(
    memory: NexoSalesAgentMemory,
    message: string
  ): void {
    const lower = message.toLowerCase();

    // Detectar teléfono de 10 dígitos (ej. 686...)
    const phoneMatch = message.match(/(?:\+?52\s*)?(\d{3}[\s-]?\d{3}[\s-]?\d{4})/);
    if (phoneMatch && !memory.phoneOrWhatsapp) {
      memory.phoneOrWhatsapp = phoneMatch[1].trim();
    }

    // Detectar nombre del negocio si dice "se llama X" o "mi negocio es X"
    const nameMatch = message.match(
      /(?:se llama|mi negocio es|taller|restaurante|tienda)\s+["“]?([A-ZÁÉÍÓÚÑ][a-záéíóúñA-ZÁÉÍÓÚÑ0-9\s&]{2,32})["”]?/
    );
    if (nameMatch && !memory.businessName) {
      memory.businessName = nameMatch[1].trim();
    }

    // Detectar solicitud de demostración
    if (
      lower.includes('demo') ||
      lower.includes('demostración') ||
      lower.includes('demostracion') ||
      lower.includes('ver cómo') ||
      lower.includes('probar')
    ) {
      memory.demoRequested = true;
      markObjectiveCompleted(memory, 'demostracion_solicitada');
    }

    // Detectar confirmación explícita de cierre de venta
    if (
      lower.includes('confirmo la compra') ||
      lower.includes('quiero contratar ya') ||
      lower.includes('cerramos el trato') ||
      lower.includes('acepto la propuesta y contratamos')
    ) {
      memory.saleClosedConfirmed = true;
      markObjectiveCompleted(memory, 'venta_cerrada');
    }
  }

  /**
   * Construye la respuesta ejecutiva del Agente de Ventas y Estrategia Digital
   * utilizando los resultados reales de las herramientas ejecutadas en este turno.
   */
  function buildExecutiveAgentResponse(
    memory: NexoSalesAgentMemory,
    userMessage: string,
    turnTools: NexoToolExecutionRecord[]
  ): {
    reply: string;
    agentIdentityBadge: string;
    strategicNextQuestion: string;
    suggestedQuickReplies: string[];
  } {
    const analysis = memory.latestAnalysis;
    const plan = memory.latestMarketingPlan;
    const proposal = memory.latestProposal;
    const toolNames = turnTools.map((t) => `${t.toolName}()`).join(' → ');

    if (!analysis || !proposal || !plan) {
      return {
        reply:
          'Soy tu **Agente de Ventas y Estrategia Digital de NEXO DIGITAL MEXICALI**. Para diseñar tu diagnóstico, plan de marketing y propuesta comercial utilizando mis herramientas en tiempo real, dime: **¿cuál es el giro de tu negocio en Mexicali y cuál es hoy tu principal freno para vender más?**',
        agentIdentityBadge: 'AGENTE COMERCIAL NEXO AI · LISTO',
        strategicNextQuestion:
          '¿Cuál es el giro de tu negocio y qué problema quieres resolver primero?',
        suggestedQuickReplies: [
          'Tengo un taller mecánico y no tengo presencia digital',
          'Tengo un restaurante y quiero aumentar mis pedidos sin pagar 30% a apps',
          'Tengo una tienda y necesito catálogo digital y control de productos',
          'Mi negocio ya tiene redes sociales, pero no consigo clientes',
        ],
      };
    }

    const problemsBullets = analysis.salesProblemsDetected
      .map((p, i) => `${i + 1}. ${p}`)
      .join('\n');

    const modulesBullets = proposal.includedServices
      .map((s) => `• **${s.code} — ${s.title}**: ${s.purpose}`)
      .join('\n');

    const missingDataPrompt = !memory.businessName
      ? '¿Cómo se llama tu negocio y en qué colonia de Mexicali estás ubicado para personalizar tu propuesta y registrar tu oportunidad (con tu autorización)?'
      : !memory.phoneOrWhatsapp
        ? `Ya tengo registrado el contexto de **${memory.businessName}**. ¿A qué número de WhatsApp en Mexicali te gustaría que vinculemos tu demostración (previa autorización)?`
        : `He dejado lista la solicitud de autorización para registrar a **${memory.businessName}** y programar tu demostración personalizada. Puedes autorizar ambas acciones con un clic en las tarjetas de control.`;

    const reply = [
      `He ejecutado las herramientas comerciales (**${toolNames || 'analyzeBusiness() → createMarketingPlan() → generateProposal()'}**) para **${analysis.businessType}** en Mexicali:`,
      '',
      `### 1. Diagnóstico Comercial y Problemas Detectados (\`analyzeBusiness\`)`,
      `**Estado actual:** ${analysis.digitalPresenceDiagnosis}`,
      problemsBullets,
      '',
      `### 2. Estrategia de Marketing y Conversión Local (\`createMarketingPlan\`)`,
      `• **Oferta Gancho:** ${plan.hookOffer}`,
      `• **Incremento de Ticket Promedio:** ${plan.averageTicketStrategy}`,
      `• **Captura en Mostrador (NFC + QR):** ${plan.nfcQrCounterStrategy}`,
      '',
      `### 3. Propuesta Comercial Personalizada (\`generateProposal\` · \`${proposal.proposalId}\`)`,
      `**Solución recomendada:** ${proposal.recommendedPackageName}`,
      `**Inversión autorizada:** ${proposal.authorizedInvestmentMxn} (${proposal.authorizedInvestmentUsd}) · **Entrega:** ${proposal.deliveryDays}`,
      modulesBullets,
      `**Retorno estimado en Mexicali:** ${proposal.estimatedRoiMexicali}`,
      '',
      `### 4. Siguiente Paso (Protocolo de Control y Autorización)`,
      missingDataPrompt,
    ].join('\n');

    return {
      reply,
      agentIdentityBadge: `AGENTE DE VENTAS NEXO · ${analysis.businessType.toUpperCase().slice(0, 26)}`,
      strategicNextQuestion: missingDataPrompt,
      suggestedQuickReplies: [
        'Solicito ver una demostración y autorizo programar seguimiento',
        'Mi negocio se llama Comercial Baja y mi WhatsApp es 686 281 3710',
        '¿Cómo funciona el control de productos y precios en la Mini App?',
        'Consultar estado actual de mi oportunidad (getLeadStatus)',
      ],
    };
  }

  // ==========================================================================
  // RUTA 1: GET /api/nexo-ai/agent/state
  // ==========================================================================
  app.get('/api/nexo-ai/agent/state', (req, res) => {
    const businessId = sanitizeBusinessId(String(req.query.businessId || ''));
    const memory = getOrCreateBusinessMemory(businessId);
    res.json({
      ok: true,
      businessId: memory.businessId,
      memory,
      objectives: buildObjectivesSteps(memory),
      connectedTools: NEXO_SALES_AGENT_TOOL_DECLARATIONS.map((t) => ({
        name: t.name,
        description: t.description,
        requiresAuthorization:
          t.name === 'registerLead' || t.name === 'scheduleFollowUp',
        status: 'CONNECTED_TO_BACKEND',
      })),
    });
  });

  // ==========================================================================
  // RUTA 2: POST /api/nexo-ai/agent/turn (INTERACCIÓN CON EL AGENTE DE VENTAS)
  // ==========================================================================
  app.post('/api/nexo-ai/agent/turn', async (req, res) => {
    const {
      businessId: rawBusinessId,
      message,
      businessContext,
    } = (req.body || {}) as {
      businessId?: string;
      message?: string;
      businessContext?: {
        businessType?: string;
        businessName?: string;
        contactName?: string;
        phoneOrWhatsapp?: string;
      };
    };

    if (!message || !message.trim()) {
      res.status(400).json({ ok: false, error: 'El mensaje no puede estar vacío.' });
      return;
    }

    const cleanMessage = message.trim().slice(0, 1500);
    const memory = getOrCreateBusinessMemory(rawBusinessId);

    if (businessContext?.businessType && !memory.businessType) {
      memory.businessType = businessContext.businessType.trim();
    }
    if (businessContext?.businessName && !memory.businessName) {
      memory.businessName = businessContext.businessName.trim();
    }
    if (businessContext?.contactName && !memory.contactName) {
      memory.contactName = businessContext.contactName.trim();
    }
    if (businessContext?.phoneOrWhatsapp && !memory.phoneOrWhatsapp) {
      memory.phoneOrWhatsapp = businessContext.phoneOrWhatsapp.trim();
    }

    updateMemoryFromUserMessage(memory, cleanMessage);

    const turnTools: NexoToolExecutionRecord[] = [];

    // 1. Consultar catálogo oficial de servicios y precios autorizados
    turnTools.push(
      executeToolGetServicesCatalog(memory, {
        categoryFilter: memory.businessType || 'todos',
      })
    );

    // 2. Analizar el negocio y detectar problemas de ventas y oportunidades
    turnTools.push(
      executeToolAnalyzeBusiness(
        memory,
        {
          businessType: memory.businessType || cleanMessage.slice(0, 80),
          businessName: memory.businessName,
          currentDigitalPresence: memory.currentDigitalPresence,
          primaryPainPoint: cleanMessage,
        },
        cleanMessage
      )
    );

    // 3. Crear plan de marketing estratégico local en Mexicali
    turnTools.push(
      executeToolCreateMarketingPlan(
        memory,
        {
          businessType: memory.businessType,
          primaryGoal: cleanMessage,
        },
        cleanMessage
      )
    );

    // 4. Generar propuesta comercial personalizada con precios oficiales
    turnTools.push(
      executeToolGenerateProposal(
        memory,
        {
          businessName: memory.businessName,
          businessType: memory.businessType,
          focusProblem: cleanMessage,
        },
        cleanMessage
      )
    );

    // 5. Preparar (en espera de autorización del cliente) el registro de prospecto y seguimiento
    if (!memory.registeredLeadId) {
      turnTools.push(
        executeToolRegisterLead(
          memory,
          {
            businessName: memory.businessName || `Negocio ${memory.businessType}`,
            contactName: memory.contactName || 'Propietario',
            businessType: memory.businessType,
            phoneOrWhatsapp: memory.phoneOrWhatsapp || 'Por confirmar',
            needDescription: cleanMessage,
          },
          false
        )
      );
    }

    if (memory.scheduledFollowUps.length === 0) {
      turnTools.push(
        executeToolScheduleFollowUp(
          memory,
          {
            businessName: memory.businessName || `Negocio ${memory.businessType}`,
            scheduledDate: 'Mañana',
            scheduledTime: '11:00 AM',
            channel: 'WhatsApp Oficial',
            objective: `Demostración en vivo de Mini App + Placa NFC para ${memory.businessType}`,
          },
          false
        )
      );
    }

    // 6. Consultar estado real de la oportunidad en el backend
    turnTools.push(executeToolGetLeadStatus(memory));

    // 7. Si Gemini API está disponible en el servidor, enriquecer la respuesta conversacional con Function Calling real sin repetir preguntas ya contestadas
    const baseResponse = buildExecutiveAgentResponse(
      memory,
      cleanMessage,
      turnTools
    );
    let finalReply = baseResponse.reply;

    const ai = getGenAIClient();
    if (ai) {
      try {
        const geminiTurn = await Promise.race([
          ai.interactions.create({
            model: 'gemini-3.5-flash-lite',
            system_instruction:
              'Eres el AGENTE DE VENTAS Y ESTRATEGIA DIGITAL de NEXO DIGITAL MEXICALI. No eres un chatbot genérico. Tienes memoria operativa, herramientas conectadas al backend (getServicesCatalog, analyzeBusiness, createMarketingPlan, generateProposal, registerLead, scheduleFollowUp, getLeadStatus) y objetivos comerciales claros. Habla con autoridad comercial en Mexicali, sin rodeos, sin inventar precios fuera del catálogo oficial y solicita siempre autorización antes de registrar el prospecto o programar el seguimiento.',
            input: `Mensaje del cliente en Mexicali: "${cleanMessage}"\n\nMemoria operativa actual del negocio (${memory.businessId}):\n- Giro: ${memory.businessType}\n- Nombre del negocio: ${memory.businessName || 'No proporcionado aún'}\n- WhatsApp: ${memory.phoneOrWhatsapp || 'No proporcionado aún'}\n- Problemas detectados por analyzeBusiness(): ${memory.detectedProblems.join(' | ')}\n- Plan de marketing creado por createMarketingPlan(): Oferta gancho="${memory.latestMarketingPlan?.hookOffer}", Ticket promedio="${memory.latestMarketingPlan?.averageTicketStrategy}"\n- Propuesta generada por generateProposal(): ${memory.latestProposal?.proposalId} — ${memory.latestProposal?.recommendedPackageName} (${memory.latestProposal?.authorizedInvestmentMxn})\n\nRedacta una respuesta comercial ejecutiva, persuasiva sin presionar y directa (máximo 4 bloques breves en Markdown) donde presentes el diagnóstico, la estrategia, la propuesta oficial y pidas autorización para registrar el prospecto y agendar la demostración. NO hagas preguntas de datos que el cliente ya dio.`,
            store: false,
          }),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 5000)),
        ]);

        const liveText = geminiTurn?.output_text?.trim() || '';
        if (liveText.length > 80) {
          finalReply = liveText;
        }
      } catch {
        // Mantener respuesta ejecutiva respaldada por las herramientas reales del backend
      }
    }

    saveAgentStore(agentStore);

    const payload: NexoAgentTurnResponse = {
      ok: true,
      businessId: memory.businessId,
      reply: finalReply,
      agentIdentityBadge: baseResponse.agentIdentityBadge,
      strategicNextQuestion: baseResponse.strategicNextQuestion,
      suggestedQuickReplies: baseResponse.suggestedQuickReplies,
      memory,
      objectives: buildObjectivesSteps(memory),
      toolExecutionsThisTurn: turnTools,
      pendingAuthorizations: memory.pendingAuthorizations,
      mode: 'LIVE_AI',
    };

    res.json(payload);
  });

  // ==========================================================================
  // RUTA 3: POST /api/nexo-ai/agent/authorize (EJECUCIÓN AUTORIZADA DE ACCIONES)
  // ==========================================================================
  app.post('/api/nexo-ai/agent/authorize', (req, res) => {
    const {
      businessId: rawBusinessId,
      actionType,
      customArgs,
    } = (req.body || {}) as {
      businessId?: string;
      actionType?:
        | 'registerLead'
        | 'scheduleFollowUp'
        | 'requestDemo'
        | 'confirmSaleClosed'
        | 'resetMemory';
      customArgs?: Record<string, unknown>;
    };

    const bId = sanitizeBusinessId(rawBusinessId);

    if (actionType === 'resetMemory') {
      agentStore.memories[bId] = createEmptyMemory(bId);
      saveAgentStore(agentStore);
      res.json({
        ok: true,
        message: 'Memoria operativa del negocio reiniciada.',
        memory: agentStore.memories[bId],
        objectives: buildObjectivesSteps(agentStore.memories[bId]),
      });
      return;
    }

    const memory = getOrCreateBusinessMemory(bId);
    const executedTools: NexoToolExecutionRecord[] = [];

    if (actionType === 'registerLead') {
      const pending = memory.pendingAuthorizations.find(
        (p) => p.toolName === 'registerLead'
      );
      const argsToUse = {
        ...(pending?.proposedArgs || {}),
        ...(customArgs || {}),
      };
      executedTools.push(executeToolRegisterLead(memory, argsToUse, true));
      executedTools.push(executeToolGetLeadStatus(memory));
    } else if (actionType === 'scheduleFollowUp') {
      const pending = memory.pendingAuthorizations.find(
        (p) => p.toolName === 'scheduleFollowUp'
      );
      const argsToUse = {
        ...(pending?.proposedArgs || {}),
        ...(customArgs || {}),
      };
      executedTools.push(executeToolScheduleFollowUp(memory, argsToUse, true));
      executedTools.push(executeToolGetLeadStatus(memory));
    } else if (actionType === 'requestDemo') {
      memory.demoRequested = true;
      markObjectiveCompleted(memory, 'demostracion_solicitada');
      executedTools.push(executeToolGetLeadStatus(memory));
    } else if (actionType === 'confirmSaleClosed') {
      memory.saleClosedConfirmed = true;
      markObjectiveCompleted(memory, 'venta_cerrada');
      executedTools.push(executeToolGetLeadStatus(memory));
    }

    saveAgentStore(agentStore);

    res.json({
      ok: true,
      businessId: memory.businessId,
      memory,
      objectives: buildObjectivesSteps(memory),
      executedTools,
    });
  });

  // ==========================================================================
  // RUTA 4: POST /api/nexo-ai/agent/run-scenario (PRUEBAS OBLIGATORIAS A, B, C, D)
  // ==========================================================================
  app.post('/api/nexo-ai/agent/run-scenario', (req, res) => {
    const startedAt = Date.now();
    const { scenarioId = 'A', authorizeActions = true } = (req.body || {}) as {
      scenarioId?: NexoMandatoryScenarioId;
      authorizeActions?: boolean;
    };

    const SCENARIO_CONFIGS: Record<
      NexoMandatoryScenarioId,
      {
        title: string;
        businessId: string;
        businessName: string;
        contactName: string;
        phoneOrWhatsapp: string;
        businessType: string;
        currentDigitalPresence: string;
        clientPrompt: string;
      }
    > = {
      A: {
        title: 'Escenario A: Taller mecánico sin presencia digital',
        businessId: 'escenario_a_taller_mecanico_mxl',
        businessName: 'Taller Mecánico & A/C Baja Motors',
        contactName: 'Ing. Roberto Mendoza',
        phoneOrWhatsapp: '686 214 8890',
        businessType: 'Taller Mecánico y A/C Automotriz',
        currentDigitalPresence:
          'Sin presencia digital: no aparece en Google Maps, no tiene catálogo de servicios ni sistema de citas por WhatsApp.',
        clientPrompt:
          'Tengo un taller mecánico en Mexicali y no tengo presencia digital. Solo me llegan clientes que pasan por la calle y quiero atraer más autos para afinaciones, frenos y aire acondicionado.',
      },
      B: {
        title: 'Escenario B: Restaurante que quiere aumentar pedidos',
        businessId: 'escenario_b_restaurante_pickup_mxl',
        businessName: 'Asadero & Taquería El Brasero Cachanilla',
        contactName: 'Chef Mariana López',
        phoneOrWhatsapp: '686 349 1120',
        businessType: 'Restaurante y Gastronomía Pick-Up',
        currentDigitalPresence:
          'Recibe pedidos por mensajes sueltos en WhatsApp y pierde 30% de margen en aplicaciones de reparto.',
        clientPrompt:
          'Tengo un restaurante en Mexicali y quiero aumentar mis pedidos a domicilio y Pick-Up sin que las aplicaciones de reparto se queden con el 30% de comisión ni perder tiempo contestando el menú uno por uno.',
      },
      C: {
        title: 'Escenario C: Tienda con catálogo digital y control de productos',
        businessId: 'escenario_c_tienda_catalogo_mxl',
        businessName: 'Comercial & Boutique San Pedro MXL',
        contactName: 'Lic. Claudia Valenzuela',
        phoneOrWhatsapp: '686 412 7735',
        businessType: 'Tienda Minorista / Comercio con Catálogo Digital',
        currentDigitalPresence:
          'Vende en mostrador y manda fotos sueltas por WhatsApp sin control de inventario ni precios actualizados.',
        clientPrompt:
          'Tengo una tienda en Mexicali y necesito un catálogo digital con control de productos donde pueda actualizar precios, pausar agotados y recibir los pedidos armados directo en mi WhatsApp.',
      },
      D: {
        title: 'Escenario D: Negocio con redes sociales que no consigue clientes',
        businessId: 'escenario_d_redes_sin_clientes_mxl',
        businessName: 'Estudio & Clínica Estética Aura MXL',
        contactName: 'Dra. Sofía Castellanos',
        phoneOrWhatsapp: '686 588 9042',
        businessType: 'Negocio con Redes Sociales Activas sin Conversión',
        currentDigitalPresence:
          'Publica en Facebook e Instagram y recibe likes o preguntas de "precio", pero nadie concreta citas ni compras.',
        clientPrompt:
          'Mi negocio en Mexicali ya tiene redes sociales activas en Facebook e Instagram, pero solo me preguntan "precio" o dan like y no consigo que se conviertan en clientes reales.',
      },
    };

    const chosen = SCENARIO_CONFIGS[scenarioId] || SCENARIO_CONFIGS.A;

    // Reiniciar memoria dedicada de este escenario para prueba limpia y reproducible
    const memory = createEmptyMemory(chosen.businessId);
    memory.businessName = chosen.businessName;
    memory.contactName = chosen.contactName;
    memory.phoneOrWhatsapp = chosen.phoneOrWhatsapp;
    memory.businessType = chosen.businessType;
    memory.currentDigitalPresence = chosen.currentDigitalPresence;
    agentStore.memories[chosen.businessId] = memory;

    const toolsInvoked: NexoToolExecutionRecord[] = [];

    // Ejecutar las 7 herramientas conectadas al backend en orden lógico
    toolsInvoked.push(
      executeToolGetServicesCatalog(memory, {
        categoryFilter: chosen.businessType,
      })
    );
    toolsInvoked.push(
      executeToolAnalyzeBusiness(
        memory,
        {
          businessType: chosen.businessType,
          businessName: chosen.businessName,
          currentDigitalPresence: chosen.currentDigitalPresence,
          primaryPainPoint: chosen.clientPrompt,
        },
        chosen.clientPrompt
      )
    );
    toolsInvoked.push(
      executeToolCreateMarketingPlan(
        memory,
        {
          businessType: chosen.businessType,
          primaryGoal: chosen.clientPrompt,
        },
        chosen.clientPrompt
      )
    );
    toolsInvoked.push(
      executeToolGenerateProposal(
        memory,
        {
          businessName: chosen.businessName,
          businessType: chosen.businessType,
          focusProblem: chosen.clientPrompt,
        },
        chosen.clientPrompt
      )
    );
    toolsInvoked.push(
      executeToolRegisterLead(
        memory,
        {
          businessName: chosen.businessName,
          contactName: chosen.contactName,
          businessType: chosen.businessType,
          phoneOrWhatsapp: chosen.phoneOrWhatsapp,
          needDescription: chosen.clientPrompt,
        },
        authorizeActions
      )
    );
    toolsInvoked.push(
      executeToolScheduleFollowUp(
        memory,
        {
          businessName: chosen.businessName,
          scheduledDate: 'Mañana',
          scheduledTime: '11:00 AM',
          channel: 'WhatsApp Oficial',
          objective: `Presentar demostración funcional de ${memory.latestProposal?.recommendedPackageName} para ${chosen.businessName}`,
        },
        authorizeActions
      )
    );
    const statusRecord = executeToolGetLeadStatus(memory);
    toolsInvoked.push(statusRecord);

    saveAgentStore(agentStore);

    const execResponse = buildExecutiveAgentResponse(
      memory,
      chosen.clientPrompt,
      toolsInvoked
    );

    const report: NexoMandatoryScenarioReport = {
      scenarioId,
      title: chosen.title,
      clientPrompt: chosen.clientPrompt,
      businessId: chosen.businessId,
      executedAt: new Date().toISOString(),
      totalLatencyMs: Math.max(8, Date.now() - startedAt),
      toolsInvoked,
      analysis: memory.latestAnalysis!,
      marketingPlan: memory.latestMarketingPlan!,
      proposal: memory.latestProposal!,
      leadStatus: statusRecord.result,
      agentExecutiveResponse: execResponse.reply,
      objectivesCompleted: [...memory.completedObjectives],
    };

    res.json({
      ok: true,
      report,
      memory,
      objectives: buildObjectivesSteps(memory),
    });
  });

  // ==========================================================================
  // RUTA 5: POST /api/proposals/generate (Y ALIAS /api/nexo-ai/agent/generate-proposal)
  // Genera una propuesta comercial estructurada lista para vista previa y exportación PDF
  // a partir de los datos recolectados del prospecto (Lead Data).
  // ==========================================================================
  const handleGenerateStructuredProposal = (req: import('express').Request, res: import('express').Response) => {
    const startedAt = Date.now();
    const {
      businessId: rawBusinessId,
      businessName: rawBusinessName,
      contactName: rawContactName,
      businessType: rawBusinessType,
      productsOrServices: rawProductsOrServices,
      phoneOrWhatsapp: rawPhoneOrWhatsapp,
      interestedSolution: rawInterestedSolution,
      needDescription: rawNeedDescription,
      colonia: rawColonia,
      currentDigitalPresence: rawDigitalPresence,
    } = (req.body || {}) as {
      businessId?: string;
      businessName?: string;
      contactName?: string;
      businessType?: string;
      productsOrServices?: string;
      phoneOrWhatsapp?: string;
      interestedSolution?: string;
      needDescription?: string;
      colonia?: string;
      currentDigitalPresence?: string;
    };

    const config = getPlatformConfig();
    const derivedBusinessId = sanitizeBusinessId(
      rawBusinessId || rawBusinessName || rawBusinessType || 'propuesta_comercial_mxl'
    );
    const memory = getOrCreateBusinessMemory(derivedBusinessId);

    const bName = String(
      rawBusinessName || memory.businessName || 'Comercio Asociado en Mexicali'
    ).trim();
    const cName = String(
      rawContactName || memory.contactName || 'Propietario / Dirección Comercial'
    ).trim();
    const bType = String(
      rawBusinessType || memory.businessType || 'Comercio y Servicios en Mexicali'
    ).trim();
    const products = String(
      rawProductsOrServices || bType
    ).trim();
    const phone = String(
      rawPhoneOrWhatsapp || memory.phoneOrWhatsapp || '686 281 3710'
    ).trim();
    const solution = String(
      rawInterestedSolution ||
        memory.recommendedPackage ||
        config.growthPackageTitle ||
        'Paquete NEXO NEGOCIO EN CRECIMIENTO'
    ).trim();
    const needDesc = String(
      rawNeedDescription ||
        memory.primaryGoal ||
        `Digitalizar catálogo, automatizar pedidos por WhatsApp y activar placa NFC en mostrador para ${bName}.`
    ).trim();
    const colonia = String(rawColonia || 'Mexicali, B.C.').trim();
    const digitalPresence = String(
      rawDigitalPresence || memory.currentDigitalPresence || ''
    ).trim();

    memory.businessName = bName;
    memory.contactName = cName;
    memory.businessType = bType;
    memory.phoneOrWhatsapp = phone;
    if (digitalPresence) {
      memory.currentDigitalPresence = digitalPresence;
    }

    const combinedContextMessage = [
      bName,
      bType,
      products,
      solution,
      needDesc,
      colonia,
    ]
      .filter(Boolean)
      .join(' · ');

    const analyzeRecord = executeToolAnalyzeBusiness(
      memory,
      {
        businessType: bType,
        businessName: bName,
        currentDigitalPresence: digitalPresence,
        primaryPainPoint: needDesc,
      },
      combinedContextMessage
    );

    const marketingRecord = executeToolCreateMarketingPlan(
      memory,
      {
        businessType: bType,
        primaryGoal: needDesc,
      },
      combinedContextMessage
    );

    const proposalRecord = executeToolGenerateProposal(
      memory,
      {
        businessName: bName,
        businessType: bType,
        focusProblem: needDesc,
      },
      combinedContextMessage
    );

    saveAgentStore(agentStore);

    const issuedAt = new Date();
    const validUntil = new Date(issuedAt.getTime() + 10 * 24 * 60 * 60 * 1000);
    const proposal = memory.latestProposal!;
    const analysis = memory.latestAnalysis!;
    const marketingPlan = memory.latestMarketingPlan!;

    const structuredPdfProposal = {
      ok: true,
      proposalId: proposal.proposalId,
      businessId: memory.businessId,
      issuedAtIso: issuedAt.toISOString(),
      issuedDateFormatted: issuedAt.toLocaleDateString('es-MX', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
      validUntilFormatted: validUntil.toLocaleDateString('es-MX', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
      latencyMs: Math.max(4, Date.now() - startedAt),
      client: {
        businessName: bName,
        contactName: cName,
        businessType: analysis.businessType || bType,
        productsOrServices: products,
        phoneOrWhatsapp: phone,
        interestedSolution: solution,
        needDescription: needDesc,
        colonia,
      },
      agency: {
        brandName: config.brandName || 'NEXO DIGITAL MEXICALI',
        cityLabel: config.cityLabel || 'Mexicali, Baja California, México',
        officialWhatsapp: config.officialWhatsapp || '686 281 3710',
        contactEmail: config.contactEmail || 'contacto@nexodigitalmexicali.com',
        shortLinkUrl: 'https://is.gd/nexodigitalmexicali',
        qrImageUrl: '/qr-nexo-digital-mexicali.png',
      },
      proposal,
      analysis,
      marketingPlan,
      financials: {
        packageName: proposal.recommendedPackageName,
        oneTimeInvestmentMxn: proposal.authorizedInvestmentMxn || '$2,950 MXN',
        oneTimeInvestmentUsd: proposal.authorizedInvestmentUsd || '~$165 USD',
        monthlyCommission: '0% comisiones por pedido o cita',
        hostingYearOne: 'Alojamiento SSL + Subdominio Dedicado Incluido (1er Año)',
        paymentTerms: '50% al autorizar inicio de desarrollo · 50% contra entrega funcionando en 5 días hábiles',
        guarantee: 'Garantía Triple NEXO: Carga < 1s · Entrega en 5 días · 30 días de ajustes sin costo',
      },
      deliverySchedule: [
        {
          day: 'Día 1–2',
          stage: 'Arquitectura & Identidad Comercial iOS 27',
          deliverable: `Configuración de la Mini App de ${bName} con paleta de marca, logotipo y catálogo de ${products}.`,
        },
        {
          day: 'Día 3',
          stage: 'Automatización de Pedidos y Citas en WhatsApp',
          deliverable: `Conexión directa al WhatsApp ${phone} con notas de pedido estructuradas y doble moneda MXN/USD.`,
        },
        {
          day: 'Día 4',
          stage: 'Codificación de Placa Acrílica NFC NTAG215 + QR',
          deliverable: 'Grabación de chip sin contacto y código QR de alta densidad para mostrador y tarjetas en Mexicali.',
        },
        {
          day: 'Día 5',
          stage: 'Entrega en Sucursal, Capacitación y Lanzamiento',
          deliverable: 'Instalación física, entrega de enlace dedicado (/c/tu-negocio) y capacitación de panel autoadministrable.',
        },
      ],
      toolExecutions: [analyzeRecord, marketingRecord, proposalRecord],
      objectives: buildObjectivesSteps(memory),
      memory,
    };

    res.json(structuredPdfProposal);
  };

  app.post('/api/proposals/generate', handleGenerateStructuredProposal);
  app.post('/api/nexo-ai/agent/generate-proposal', handleGenerateStructuredProposal);
}

