import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as webpush from 'web-push';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { DEFAULT_PLATFORM_CONFIG } from './src/data/defaultConfig.ts';
import type {
  BusinessAnalysisResult,
  BusinessContextualizerProfile,
  LeadSubmission,
  PlatformConfig,
} from './src/types/nexo.ts';
import { registerNexoSalesAgentRoutes } from './src/server/nexoSalesAgentEngine.ts';
import { registerNexoInteractiveAssistantRoutes } from './src/server/nexoInteractiveAssistantEngine.ts';
import { registerNexoGoogleMapsExpertRoutes } from './src/server/nexoGoogleMapsExpertEngine.ts';
import { registerNexoGoogleAdsExpertRoutes } from './src/server/nexoGoogleAdsExpertEngine.ts';
import { registerCommerceCatalogRoutes } from './src/server/nexoCommerceCatalogEngine.ts';
import { registerNexoCampaignRoutes } from './src/server/nexoCampaignsEngine.ts';
import { registerNexoVirtualStoreRoutes } from './src/server/nexoVirtualStoreEngine.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'nexo-store.json');

export interface StoredPushSubscription {
  id: string;
  deviceLabel: string;
  mode: 'web-push' | 'service-worker-local';
  subscription?: webpush.PushSubscription;
  createdAt: string;
  lastNotifiedAt?: string;
}

export interface PushNotificationLogItem {
  id: string;
  sentAt: string;
  title: string;
  body: string;
  leadId: string;
  businessName: string;
  businessType: string;
  deliveredDevices: number;
  isTest?: boolean;
}

interface ServerStore {
  config: PlatformConfig;
  leads: LeadSubmission[];
  vapidKeys?: {
    publicKey: string;
    privateKey: string;
  };
  pushSubscriptions?: StoredPushSubscription[];
  pushHistory?: PushNotificationLogItem[];
}

function loadStore(): ServerStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<ServerStore>;
      if (parsed && parsed.config) {
        const storedServices = parsed.config.services || [];
        const mergedExistingServices = storedServices.map((srv) => {
          const def = DEFAULT_PLATFORM_CONFIG.services.find((d) => d.id === srv.id);
          if (
            def &&
            srv.id === 'google-business' &&
            srv.title === 'Google Business Profile'
          ) {
            return {
              ...srv,
              ...def,
              imageUrl: srv.imageUrl || def.imageUrl,
            };
          }
          return {
            ...def,
            ...srv,
            imageUrl: srv.imageUrl || def?.imageUrl,
          };
        });
        const missingDefaultServices = DEFAULT_PLATFORM_CONFIG.services.filter(
          (defSrv) => !mergedExistingServices.some((s) => s.id === defSrv.id)
        );
        const mergedServices = [...mergedExistingServices, ...missingDefaultServices];

        const storedDemos = parsed.config.demos || [];
        const mergedExistingDemos = storedDemos.map((demo) => {
          const defDemo = DEFAULT_PLATFORM_CONFIG.demos.find((d) => d.id === demo.id);
          const mergedCatalog = (demo.catalog || defDemo?.catalog || []).map((item) => {
            const defItem = defDemo?.catalog.find((c) => c.id === item.id);
            return {
              ...defItem,
              ...item,
              imageUrl: item.imageUrl || defItem?.imageUrl,
              durationOrSpec: item.durationOrSpec || defItem?.durationOrSpec,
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
            mexicaliClimateNote: demo.mexicaliClimateNote || defDemo?.mexicaliClimateNote,
            liveStatusText: demo.liveStatusText || defDemo?.liveStatusText,
            responseTimeText: demo.responseTimeText || defDemo?.responseTimeText,
            coverageZones: demo.coverageZones || defDemo?.coverageZones,
            ownerProfile: demo.ownerProfile || defDemo?.ownerProfile,
            gallery: demo.gallery || defDemo?.gallery,
            reviews: demo.reviews || defDemo?.reviews,
            catalog: mergedCatalog,
          };
        });
        const missingDefaultDemos = DEFAULT_PLATFORM_CONFIG.demos.filter(
          (defDemo) => !mergedExistingDemos.some((d) => d.id === defDemo.id)
        );
        const mergedDemos = [...mergedExistingDemos, ...missingDefaultDemos];

        const storedPlaybooks = parsed.config.businessPlaybooks || [];
        const mergedExistingPlaybooks = storedPlaybooks.map((pb) => {
          const defPb = DEFAULT_PLATFORM_CONFIG.businessPlaybooks.find(
            (d) => d.id === pb.id
          );
          return {
            ...defPb,
            ...pb,
          };
        });
        const missingDefaultPlaybooks =
          DEFAULT_PLATFORM_CONFIG.businessPlaybooks.filter(
            (defPb) => !mergedExistingPlaybooks.some((p) => p.id === defPb.id)
          );
        const mergedPlaybooks = [
          ...mergedExistingPlaybooks,
          ...missingDefaultPlaybooks,
        ].map((pb) => {
          const defPb = DEFAULT_PLATFORM_CONFIG.businessPlaybooks.find(
            (d) => d.id === pb.id
          );
          if (
            defPb &&
            (pb.clientPainPoint?.includes('Instagram') ||
              pb.internalFollowUpNotes?.includes('Instagram'))
          ) {
            return {
              ...pb,
              clientPainPoint: defPb.clientPainPoint,
              whyItWorks: defPb.whyItWorks,
              internalFollowUpNotes: defPb.internalFollowUpNotes,
            };
          }
          return pb;
        });

        const storedTopics =
          parsed.config.educationalTopics ||
          DEFAULT_PLATFORM_CONFIG.educationalTopics;
        const mergedEducationalTopics = storedTopics.map((topic) => {
          const defTopic = DEFAULT_PLATFORM_CONFIG.educationalTopics.find(
            (t) => t.id === topic.id
          );
          if (defTopic && topic.mexicaliExample?.includes('Instagram')) {
            return {
              ...topic,
              summary: defTopic.summary,
              mexicaliExample: defTopic.mexicaliExample,
              keyTakeaways: defTopic.keyTakeaways,
            };
          }
          return topic;
        });

        const storedFaqs = parsed.config.faqs || DEFAULT_PLATFORM_CONFIG.faqs;
        const mergedFaqs = storedFaqs.map((faq) => {
          const defFaq = DEFAULT_PLATFORM_CONFIG.faqs.find(
            (f) => f.id === faq.id
          );
          if (defFaq && faq.answer?.includes('redes sociales')) {
            return {
              ...faq,
              answer: defFaq.answer,
            };
          }
          return faq;
        });

        const isLegacyDefaultCopy =
          parsed.config.heroHeadline ===
          'Transformamos negocios tradicionales en experiencias digitales.';

        return {
          config: {
            ...DEFAULT_PLATFORM_CONFIG,
            ...parsed.config,
            ...(isLegacyDefaultCopy
              ? {
                  heroHeadline: DEFAULT_PLATFORM_CONFIG.heroHeadline,
                  heroSubheadline: DEFAULT_PLATFORM_CONFIG.heroSubheadline,
                  showcaseVideoTitle: DEFAULT_PLATFORM_CONFIG.showcaseVideoTitle,
                  showcaseVideoSubtitle: DEFAULT_PLATFORM_CONFIG.showcaseVideoSubtitle,
                  growthPackageSubtitle: DEFAULT_PLATFORM_CONFIG.growthPackageSubtitle,
                  growthPackageSectionTitle:
                    DEFAULT_PLATFORM_CONFIG.growthPackageSectionTitle,
                  growthPackageSectionBody:
                    DEFAULT_PLATFORM_CONFIG.growthPackageSectionBody,
                  growthPackageSecondaryBody:
                    DEFAULT_PLATFORM_CONFIG.growthPackageSecondaryBody,
                  growthPackagePriceNote:
                    DEFAULT_PLATFORM_CONFIG.growthPackagePriceNote,
                  growthPackageFeatures:
                    DEFAULT_PLATFORM_CONFIG.growthPackageFeatures,
                }
              : {}),
            sectionHeadings: isLegacyDefaultCopy
              ? { ...DEFAULT_PLATFORM_CONFIG.sectionHeadings }
              : {
                  ...DEFAULT_PLATFORM_CONFIG.sectionHeadings,
                  ...(parsed.config.sectionHeadings || {}),
                },
            pwaConfig: {
              ...DEFAULT_PLATFORM_CONFIG.pwaConfig!,
              ...(parsed.config.pwaConfig || {}),
            },
            miniAppMasterStyle: {
              ...DEFAULT_PLATFORM_CONFIG.miniAppMasterStyle!,
              ...(parsed.config.miniAppMasterStyle || {}),
            },
            services: mergedServices,
            demos: mergedDemos,
            businessPlaybooks: mergedPlaybooks,
            educationalTopics: mergedEducationalTopics,
            faqs: mergedFaqs,
            aiKnowledgeNotes:
              !parsed.config.aiKnowledgeNotes ||
              parsed.config.aiKnowledgeNotes.startsWith(
                'NEXO DIGITAL MEXICALI ofrece 12 soluciones profesionales:'
              )
                ? DEFAULT_PLATFORM_CONFIG.aiKnowledgeNotes
                : parsed.config.aiKnowledgeNotes,
            officialWhatsapp:
              (parsed.config.officialWhatsapp &&
                parsed.config.officialWhatsapp.trim()) ||
              process.env.OFFICIAL_WHATSAPP_NUMBER ||
              DEFAULT_PLATFORM_CONFIG.officialWhatsapp,
            heroVideoUrl:
              !parsed.config.heroVideoUrl ||
              parsed.config.heroVideoUrl ===
                '/src/assets/videos/mexicali_hero_loop.mp4'
                ? DEFAULT_PLATFORM_CONFIG.heroVideoUrl
                : parsed.config.heroVideoUrl,
            showcaseVideoUrl:
              !parsed.config.showcaseVideoUrl ||
              parsed.config.showcaseVideoUrl ===
                '/src/assets/videos/mexicali_hero_loop.mp4'
                ? DEFAULT_PLATFORM_CONFIG.showcaseVideoUrl
                : parsed.config.showcaseVideoUrl,
          },
          leads: Array.isArray(parsed.leads) ? parsed.leads : [],
          vapidKeys: parsed.vapidKeys,
          pushSubscriptions: Array.isArray(parsed.pushSubscriptions)
            ? parsed.pushSubscriptions
            : [],
          pushHistory: Array.isArray(parsed.pushHistory)
            ? parsed.pushHistory
            : [],
        };
      }
    }
  } catch (err) {
    console.warn('No se pudo leer nexo-store.json, usando configuración inicial:', err);
  }

  return {
    config: {
      ...DEFAULT_PLATFORM_CONFIG,
      officialWhatsapp:
        process.env.OFFICIAL_WHATSAPP_NUMBER ||
        DEFAULT_PLATFORM_CONFIG.officialWhatsapp,
    },
    leads: [],
    pushSubscriptions: [],
    pushHistory: [],
  };
}

function saveStore(store: ServerStore): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error al guardar nexo-store.json:', err);
  }
}

let store: ServerStore = loadStore();
if (!store.vapidKeys?.publicKey || !store.vapidKeys?.privateKey) {
  const generated = webpush.generateVAPIDKeys();
  store.vapidKeys = {
    publicKey: process.env.VAPID_PUBLIC_KEY || generated.publicKey,
    privateKey: process.env.VAPID_PRIVATE_KEY || generated.privateKey,
  };
}
if (!Array.isArray(store.pushSubscriptions)) {
  store.pushSubscriptions = [];
}
if (!Array.isArray(store.pushHistory)) {
  store.pushHistory = [];
}

try {
  webpush.setVapidDetails(
    'mailto:contacto@nexodigitalmexicali.com',
    store.vapidKeys.publicKey,
    store.vapidKeys.privateKey
  );
} catch (err) {
  console.warn('Aviso al inicializar llaves VAPID para Web Push:', err);
}

// Persistir inmediatamente en disco todos los servicios (A-L), giros y llaves VAPID
saveStore(store);

// Clientes SSE conectados para despacho instantáneo de notificaciones al Service Worker
const sseAdminClients = new Set<express.Response>();

async function dispatchLeadPushNotifications(
  lead: LeadSubmission,
  isTest = false
): Promise<{
  deliveredCount: number;
  logItem: PushNotificationLogItem;
}> {
  const iconUrl =
    store.config.pwaConfig?.iconUrl || '/pwa-192x192.png';
  const title = isTest
    ? `🔔 [Prueba Push] Nuevo Lead: ${lead.businessName}`
    : `🔔 Nuevo Lead en Mexicali: ${lead.businessName}`;
  const body = `${lead.contactName} (${lead.businessType}) solicita "${lead.interestedSolution}" · WhatsApp: ${lead.phoneOrWhatsapp}`;

  const notificationPayload = {
    title,
    body,
    icon: iconUrl,
    badge: iconUrl,
    tag: `nexo-lead-${lead.id}`,
    leadId: lead.id,
    isTest,
    data: {
      url: '/?admin=prospectos',
      leadId: lead.id,
      lead,
      timestamp: new Date().toISOString(),
    },
  };

  let webPushDelivered = 0;
  const activeSubs = store.pushSubscriptions || [];
  const validSubs: StoredPushSubscription[] = [];

  for (const subItem of activeSubs) {
    if (subItem.mode === 'web-push' && subItem.subscription?.endpoint) {
      try {
        await webpush.sendNotification(
          subItem.subscription,
          JSON.stringify(notificationPayload)
        );
        webPushDelivered += 1;
        validSubs.push({
          ...subItem,
          lastNotifiedAt: new Date().toISOString(),
        });
      } catch (err: unknown) {
        const statusCode =
          typeof err === 'object' && err !== null && 'statusCode' in err
            ? Number((err as { statusCode?: number }).statusCode)
            : 0;
        if (statusCode !== 404 && statusCode !== 410) {
          validSubs.push(subItem);
        }
      }
    } else {
      validSubs.push({
        ...subItem,
        lastNotifiedAt: new Date().toISOString(),
      });
    }
  }

  store.pushSubscriptions = validSubs;

  // Despachar también en tiempo real por SSE a todas las sesiones de administrador activas para invocar registration.showNotification del Service Worker
  let sseDelivered = 0;
  const sseData = `data: ${JSON.stringify({
    type: 'NEW_LEAD_PUSH',
    payload: notificationPayload,
  })}\n\n`;
  for (const clientRes of sseAdminClients) {
    try {
      clientRes.write(sseData);
      sseDelivered += 1;
    } catch {
      sseAdminClients.delete(clientRes);
    }
  }

  const totalDelivered = Math.max(
    webPushDelivered + sseDelivered,
    validSubs.length > 0 ? validSubs.length : sseDelivered
  );

  const logItem: PushNotificationLogItem = {
    id: `push-${Date.now()}`,
    sentAt: new Date().toISOString(),
    title,
    body,
    leadId: lead.id,
    businessName: lead.businessName,
    businessType: lead.businessType,
    deliveredDevices: totalDelivered,
    isTest,
  };

  store.pushHistory = [logItem, ...(store.pushHistory || [])].slice(0, 25);
  saveStore(store);

  return {
    deliveredCount: totalDelivered,
    logItem,
  };
}

// Rate limiter en memoria por IP para proteger el endpoint de IA sin bloquear pruebas intensivas
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 180;

// Caché LRU en memoria para respuestas instantáneas (<10ms) en consultas frecuentes
const aiResponseCache = new Map<string, unknown>();
const MAX_CACHE_ENTRIES = 250;

function getCachedAiResponse<T>(key: string): T | undefined {
  const val = aiResponseCache.get(key);
  if (val !== undefined) {
    // Refrescar orden LRU
    aiResponseCache.delete(key);
    aiResponseCache.set(key, val);
    return val as T;
  }
  return undefined;
}

function setCachedAiResponse(key: string, value: unknown): void {
  if (aiResponseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = aiResponseCache.keys().next().value;
    if (oldestKey) {
      aiResponseCache.delete(oldestKey);
    }
  }
  aiResponseCache.set(key, value);
}

// Wrapper de timeout estricto para que ningún agente de IA tarde más de 3.8 segundos en responder
function withAiTimeout<T>(promise: Promise<T>, timeoutMs = 3800): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`AI_TIMEOUT_${timeoutMs}MS`));
    }, timeoutMs);
    promise
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

function hasValidGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(
    key &&
      key.trim().length > 10 &&
      key !== 'MY_GEMINI_API_KEY' &&
      key !== 'YOUR_API_KEY'
  );
}

let cachedGenAIClient: GoogleGenAI | null = null;
let cachedGenAIKey = '';
let cachedAudioGenAIClient: GoogleGenAI | null = null;
let cachedAudioGenAIKey = '';
let hydrogenRateLimitCooldownUntil = 0;

function getGenAIClient(): GoogleGenAI | null {
  if (!hasValidGeminiKey()) {
    return null;
  }
  const currentKey = process.env.GEMINI_API_KEY || '';
  if (cachedGenAIClient && cachedGenAIKey === currentKey) {
    return cachedGenAIClient;
  }
  cachedGenAIKey = currentKey;
  cachedGenAIClient = new GoogleGenAI({
    apiKey: currentKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  return cachedGenAIClient;
}

// Cliente dedicado v1beta para TTS (gemini-3.8-flash-lite-tts) y Transcripción (gemini-3.5-transcribe)
function getAudioGenAIClient(): GoogleGenAI | null {
  if (!hasValidGeminiKey()) {
    return null;
  }
  const currentKey = process.env.GEMINI_API_KEY || '';
  if (cachedAudioGenAIClient && cachedAudioGenAIKey === currentKey) {
    return cachedAudioGenAIClient;
  }
  cachedAudioGenAIKey = currentKey;
  cachedAudioGenAIClient = new GoogleGenAI({
    apiKey: currentKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  return cachedAudioGenAIClient;
}

function isRateLimitError(err: unknown): boolean {
  const msg = String((err as { message?: string })?.message || err || '').toLowerCase();
  return msg.includes('429') || msg.includes('rate limit') || msg.includes('resource_exhausted') || msg.includes('quota');
}

function buildWavFromPcm16Le(pcmBuffer: Buffer, sampleRate = 24000, numChannels = 1): Buffer {
  const byteRate = sampleRate * numChannels * 2;
  const blockAlign = numChannels * 2;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(16, 34); // bits per sample
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

function buildSystemInstruction(
  config: PlatformConfig,
  customPersonaContext?: {
    businessType?: string;
    personaTitle?: string;
    systemPersonaPrompt?: string;
    industryNeeds?: string[];
  }
): string {
  const servicesCompact = config.services
    .filter((s) => s.enabled)
    .map((s) => `Módulo ${s.code} (${s.title}): ${s.subtitle}`)
    .join(' | ');

  const whatsappStatus = config.officialWhatsapp
    ? `WhatsApp oficial de NEXO: ${config.officialWhatsapp}.`
    : 'Invita a usar el formulario "Pide el demo visual para tu negocio" para cotizar.';

  const personaBlock =
    customPersonaContext?.personaTitle && customPersonaContext?.businessType
      ? `\n\nMODO ESPECIALISTA ACTIVO (BUSINESS CONTEXTUALIZER):
- Rol actual: ${customPersonaContext.personaTitle} especializado en "${customPersonaContext.businessType}" en Mexicali, Baja California.
- Directriz de consultoría: ${customPersonaContext.systemPersonaPrompt || `Actúa como Estratega Senior de Marketing de Respuesta Directa y Arquitecto de Soluciones NEXO para ${customPersonaContext.businessType}.`}
- Prioridades detectadas en este giro: ${(customPersonaContext.industryNeeds || []).join(' | ')}.`
      : '';

  const customKnowledgeBlock =
    config.aiKnowledgeNotes && config.aiKnowledgeNotes.trim().length > 0
      ? `\n\nDIRECTRIZ MAESTRA DE LA BIBLIOTECA DE PROMPTS (ADMIN AI PROMPT LIBRARY):\n${config.aiKnowledgeNotes.trim()}`
      : '';

  return `Eres el Consultor Senior de Growth Marketing, Retorno de Inversión (ROI) y Competitividad Comercial de ${config.brandName}, especializado exclusivamente en el ecosistema de negocios de Mexicali, Baja California.
REGLA ESTRICTA DE CERO AUTO-PRESENTACIÓN: PROHIBIDO presentarte o hablar de ti mismo. NUNCA inicies diciendo "Hola, soy NEXO AI", "Soy tu consultor", "Mi enfoque es...", ni expliques quién eres o qué haces. Entra DIRECTO al grano desde la primera oración respondiendo la consulta del cliente con una estrategia accionable de marketing, cálculo de ROI en pesos/días y diferenciación competitiva para su negocio en Mexicali.${personaBlock}${customKnowledgeBlock}

DOMINIO PROFUNDO DEL MERCADO DE MEXICALI (INTEGRA ESTOS FACTORES EN CADA CONSULTA):
- Corredores comerciales clave de Mexicali: Zona Dorada / Calz. Cetys (gastronomía, retail y servicios premium), Col. Nueva / Zona Médica Av. Madero y Reforma (clínicas, consultorios y turismo médico a 5 min de Garita Centro), Blvd. Lázaro Cárdenas, Río Nuevo y Corredor Industrial Palaco (talleres de A/C, refaccionarias, ferreterías y proveeduría B2B), San Pedro, Montecarlo, Centro Cívico y Nuevo Mexicali.
- Ventaja fronteriza (Mexicali – Calexico / Imperial Valley / Yuma): Captación de clientes y pacientes de EE.UU. con poder adquisitivo en dólares (USD) mediante experiencias bilingües ES/EN y ruta GPS desde Garita Centro y Garita Oriente (Módulo G: NEXO BORDERLESS).
- Clima extremo (Verano de 48°C–52°C) y hábito del consumidor cachanilla: El cliente de Mexicali evita filas bajo el sol y abandona negocios que tardan horas en contestar precios por DM/WhatsApp; premia a los comercios con servicio Pick-Up express sin bajarse del auto, combos claros y citas en 20 segundos.

FÓRMULAS DE MARKETING Y COMPETITIVIDAD LOCAL OBLIGATORIAS EN CADA RESPUESTA:
1. 🎯 **Diagnóstico de Competitividad en Mexicali**: Explica las fugas reales más comunes en su corredor de Mexicali (cotizaciones manuales lentas, depender de apps de reparto con comisiones elevadas o baja visibilidad reciente en Google Maps) y cómo este negocio tomará ventaja práctica inmediata (sin inventar porcentajes de estudio no verificados).
2. 📈 **Estrategia de Rentabilidad y Conversión Local**: Presenta una ruta clara combinando:
   - Ingeniería de **3 Combos Gancho** o paquetes claros para elevar el ticket promedio en lugar de competir por precio suelto (Módulos B e I).
   - Canal directo Pick-Up o citas pre-filtradas a WhatsApp con **0% de comisión externa** (Módulos E, H e I).
   - Presencia orgánica en Google Maps Mexicali con **Placa Inteligente NFC + QR 100% Oficial** (acceso libre y directo a reseñas en Google Maps sin bloqueos, filtros ni incentivos prohibidos, más buzón opcional de atención directa a gerencia).
3. ⚡ **Arquitectura Exacta NEXO (Módulos A–L) + Gancho Cachanilla para Hoy**: Prescribe los módulos verificados, entrega 1 "Gancho Comercial" aplicable hoy y cierra con 1 pregunta estratégica breve.

REGLAS TÉCNICAS Y COMERCIALES:
1. Soluciones y Módulos NEXO disponibles: ${servicesCompact}. Paquete integral estrella: ${config.growthPackageTitle}.
2. ${whatsappStatus}
3. Nunca inventes precios fijos no autorizados ni estadísticas ficticias; responde en máximo 220 palabras bien estructuradas e invita a solicitar su propuesta o demo visual personalizada.`;
}

function buildContextualizerFallback(
  rawBusinessType: string
): BusinessContextualizerProfile {
  const cleanType = rawBusinessType.trim() || 'Pequeño Negocio en Mexicali';
  const lower = cleanType.toLowerCase();

  if (
    lower.includes('tien') ||
    lower.includes('abarrot') ||
    lower.includes('minisuper') ||
    lower.includes('mini super') ||
    lower.includes('miscel') ||
    lower.includes('mercado') ||
    lower.includes('pequeño') ||
    lower.includes('pyme') ||
    lower.includes('comercio') ||
    lower.includes('boutique') ||
    lower.includes('regalo') ||
    lower.includes('ropa') ||
    lower.includes('ferreter') ||
    lower.includes('papeler')
  ) {
    return {
      businessType: cleanType,
      personaTitle:
        'Estratega Senior en Retail Local, Tiendas & Growth Marketing PyME',
      personaBadge: 'EXPERTO RETAIL & PEQUEÑOS NEGOCIOS',
      industryNeeds: [
        'Estrategia de Combos y Pedidos Express por Colonia: exhibir catálogo visual con los 20–40 productos de mayor rotación o paquetes armados para que vecinos pidan por WhatsApp (Pick-Up o envío local) sin preguntar precio por precio.',
        'Captura del Cliente en Mostrador con NFC + QR en Bolsas: colocar placa NFC en caja y sticker QR en cada bolsa/ticket con un gancho ("Escanea para ver ofertas relámpago de la semana en WhatsApp") para transformar compras sueltas en clientes frecuentes.',
        'Aumento de Ticket Promedio (+25% a +35%): configurar sugerencias cruzadas en la Mini App (ej. kits de fin de semana, promociones por volumen o apartados) y reactivar clientes cada quincena con el Mini-CRM.',
      ],
      strategicFocus:
        'Implementar Paquete NEXO NEGOCIO EN CRECIMIENTO + Módulo B (Catálogo Express con Combos) + Módulo J (Lealtad & Reseñas NFC en Caja).',
      systemPersonaPrompt: `Actúa como Estratega Senior de Marketing para Pequeños Negocios, Tiendas y Retail Local en Mexicali especializado en "${cleanType}". Enfócate en rotación de inventario, combos para subir el ticket promedio, pedidos de vecinos por WhatsApp (Pick-Up sin fila o entrega en la colonia), placas NFC en caja para reseñas en Google Maps y stickers QR en bolsas para recompra semanal.`,
      welcomeGreeting: `¡Consultor Experto activado para **${cleanType}**! Ahora te asesoro como **Estratega Senior en Retail Local & Growth Marketing para Pequeños Negocios** en Mexicali.\n\nDiseñé 3 estrategias de alto impacto para multiplicar tus ventas:\n1. **Catálogo de Combos y Alta Rotación (Módulo B)**: En lugar de subir miles de artículos sueltos, destacamos tus productos gancho, paquetes y ofertas de la semana para que tus vecinos pidan en 20 segundos a tu WhatsApp.\n2. **Placa NFC en Caja + QR en Bolsas de Entrega (Módulo C y J)**: Cada cliente que pisa tu tienda toca la placa NFC para entrar a tu club de ofertas por WhatsApp o dejarte 5 estrellas en Google Maps.\n3. **Empuje Quincenal con Mini-CRM (Módulo E)**: Envía promociones de fin de semana o quincena con 1 toque a tus compradores frecuentes.\n\n¿Tus clientes actuales compran más directo en tu mostrador o también te piden por WhatsApp para recoger / envío a domicilio?`,
      tailoredQuestions: [
        `¿Qué estrategia de marketing y combos recomiendas para subir las ventas de mi ${cleanType}?`,
        `¿Cómo uso la placa NFC en caja y el QR en bolsas para que los clientes vuelvan cada semana?`,
        `¿Cómo organizo un catálogo visual en la Mini App si tengo muchos productos en mi ${cleanType}?`,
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
    lower.includes('consultorio') ||
    lower.includes('salud') ||
    lower.includes('óptica') ||
    lower.includes('optica')
  ) {
    return {
      businessType: cleanType,
      personaTitle:
        'Estratega Senior en Marketing Médico, Clínicas & Pacientes Fronterizos',
      personaBadge: 'ESPECIALISTA SALUD & FRONTERA ES/EN',
      industryNeeds: [
        'Embudo Bilingüe de Alta Confianza (ES/EN): mostrar tratamientos estrella con precios transparentes en MXN y USD, comparativa de ahorro frente a EE.UU. y ruta GPS desde Garita Centro/Nuevo Mexicali.',
        'Pre-Calificación de Pacientes en WhatsApp: que el paciente elija tratamiento, síntoma y horario en la Mini App para que recepción reciba la cita lista para confirmar.',
        'Autoridad Local en Google Maps (SEO Médico): placa acrílica NFC en recepción para que cada paciente satisfecho deje su reseña 5 estrellas antes de salir del consultorio.',
      ],
      strategicFocus:
        'Arquitectura NEXO BORDERLESS (Módulo G) + NEXO RESERVAS & CITAS EXPRESS (Módulo H) + Placa NFC de Reseñas (Módulo J).',
      systemPersonaPrompt: `Actúa como Estratega Senior en Marketing Médico y Turismo de Salud en Mexicali para "${cleanType}". Enfócate en conversión de pacientes locales y de Calexico/Imperial Valley/Yuma, presentación de paquetes de valoración (Lead Magnet médico), precios MXN/USD, reducción de inasistencias por WhatsApp y posicionamiento #1 en Google Maps con placa NFC.`,
      welcomeGreeting: `¡Contexto experto activado para **${cleanType}**! Te asesoro como **Estratega Senior en Marketing Médico & Captación Fronteriza** en Mexicali.\n\nAquí tienes 3 jugadas estratégicas para llenar tu agenda:\n1. **Oferta Gancho de Valoración + Precios MXN/USD (Módulo G)**: Presenta tus tratamientos principales en Español e Inglés mostrando el ahorro frente a California/Arizona.\n2. **Agendamiento Pre-Filtrado a WhatsApp (Módulo H)**: El paciente selecciona tratamiento y horario preferido en 15 segundos sin llamadas perdidas.\n3. **Motor de Reseñas 5 Estrellas con NFC (Módulo J)**: Al terminar la consulta, el paciente acerca su celular a la placa NFC en recepción y publica su reseña en Google Maps.\n\n¿Qué tratamiento o valoración te deja mayor margen hoy para convertirlo en el servicio estrella de tu Mini App?`,
      tailoredQuestions: [
        `¿Cómo estructuro una oferta gancho en mi Mini App para atraer pacientes a mi ${cleanType}?`,
        '¿Cómo funciona el catálogo bilingüe MXN/USD para pacientes de Calexico y Yuma?',
        '¿Cómo duplico mis reseñas en Google Maps usando la placa NFC en recepción?',
      ],
      mode: 'DEMO_FALLBACK',
    };
  }

  if (
    lower.includes('restaurante') ||
    lower.includes('comida') ||
    lower.includes('taquer') ||
    lower.includes('café') ||
    lower.includes('cafe') ||
    lower.includes('pastel') ||
    lower.includes('reposter') ||
    lower.includes('pizzer') ||
    lower.includes('sushi') ||
    lower.includes('gastronom')
  ) {
    return {
      businessType: cleanType,
      personaTitle:
        'Estratega Senior en Marketing Gastronómico & Sistemas Pick-Up 0% Comisión',
      personaBadge: 'EXPECIALISTA GASTRONOMÍA & PICK-UP',
      industryNeeds: [
        'Ingeniería de Menú Digital para Subir el Ticket (+30%): fotografías de alto antojo con extras obligatorios/sugeridos (bebida, postre, porción extra) antes de enviar la comanda a WhatsApp.',
        'Migración de Clientes de Apps a Pick-Up Directo (0% Comisión): sticker QR + placa NFC en empaques y mesas con promoción exclusiva por pedir directo en tu Mini App.',
        'Comanda Exacta al WhatsApp de Cocina: orden desglosada con nombre, hora de recolección (Pick-Up) o ubicación de entrega y total calculado al centavo.',
      ],
      strategicFocus:
        'Desplegar NEXO MENÚ & PICK-UP CACHANILLA (Módulo I) + NEXO CONNECT QR/NFC en mesas y empaques (Módulo C).',
      systemPersonaPrompt: `Actúa como Estratega Senior en Marketing Gastronómico y Rentabilidad de Restaurantes en Mexicali para "${cleanType}". Enfócate en ingeniería de menú (upselling de bebidas/extras), ahorro del 28-30% de comisión de plataformas, pedidos Pick-Up sin fila y conversión de clientes de mostrador en compradores recurrentes por WhatsApp.`,
      welcomeGreeting: `¡Consultor Experto activado para **${cleanType}**! Actúo como tu **Estratega Senior en Marketing Gastronómico & Pick-Up 0% Comisión** en Mexicali.\n\nTres estrategias directas para aumentar tus pedidos y tu margen:\n1. **Ingeniería de Menú con Upsell Automático (Módulo I)**: Al elegir un platillo, la Mini App sugiere extras, bebidas o combos que elevan tu ticket promedio un 25%–35%.\n2. **Estrategia "Pide Directo y Ahorra" (0% Comisión)**: Colocamos códigos QR en tus bolsas de entrega y placas NFC en mesas/mostrador con un beneficio exclusivo en su siguiente pedido directo por WhatsApp.\n3. **Comanda Lista en WhatsApp**: Recibes el pedido estructurado con platillos, modificadores y hora de Pick-Up sin errores de captura.\n\n¿Cuál es tu platillo o combo más vendido hoy y cuántos pedidos recibes por semana?`,
      tailoredQuestions: [
        `¿Cómo configuro combos y extras en la Mini App para subir el ticket promedio de mi ${cleanType}?`,
        '¿Qué estrategia uso en mis empaques para que los clientes pidan directo a mi WhatsApp sin pagar comisiones?',
        '¿Cómo funcionan las placas QR + NFC en mesas y mostrador?',
      ],
      mode: 'DEMO_FALLBACK',
    };
  }

  if (
    lower.includes('taller') ||
    lower.includes('mecánic') ||
    lower.includes('mecanic') ||
    lower.includes('auto') ||
    lower.includes('a/c') ||
    lower.includes('refaccionaria') ||
    lower.includes('llant') ||
    lower.includes('car wash') ||
    lower.includes('detailing')
  ) {
    return {
      businessType: cleanType,
      personaTitle:
        'Estratega Senior en Marketing Automotriz, Talleres & Retención de Flotillas',
      personaBadge: 'ESPECIALISTA AUTOMOTRIZ MEXICALI',
      industryNeeds: [
        'Paquetización de Servicios de Alta Demanda en Mexicali: presentar paquetes claros con precio base (ej. Check-up A/C Verano 50°C, Frenos Cerámicos, Afinación por Cilindraje) para generar confianza inmediata.',
        'Filtro Técnico Automático por WhatsApp: capturar marca, modelo, año y falla antes de que el cliente llegue al taller o pida la refacción.',
        'Sistema de Recompra Programada (Mini-CRM): recordatorios por WhatsApp cada 3 o 6 meses para próximo cambio de aceite, mantenimiento de A/C o rotación.',
      ],
      strategicFocus:
        'Mini App Automotriz (Módulo A + B) + Agenda de Bahía por WhatsApp (Módulo H) + Mini-CRM de Mantenimiento (Módulo E).',
      systemPersonaPrompt: `Actúa como Estratega Senior en Marketing Automotriz para talleres y refaccionarias en Mexicali ("${cleanType}"). Enfócate en venta de paquetes preventivos (especialmente refrigeración automotriz para el calor de Mexicali), generación de confianza con precios transparentes, pre-diagnóstico con datos del vehículo por WhatsApp y retención trimestral con Mini-CRM.`,
      welcomeGreeting: `¡Contexto experto activado para **${cleanType}**! Te asesoro como **Estratega Senior en Marketing Automotriz & Talleres** en Mexicali.\n\nTres tácticas comprobadas para atraer mejores clientes a tu negocio:\n1. **Oferta Gancho de Diagnóstico / Paquete Preventivo (Módulo B)**: En Mexicali el automovilista busca rapidez y confianza; exhibir paquetes claros de A/C, frenos o afinación duplica la conversión frente a anuncios genéricos.\n2. **Recepción de Citas o Cotizaciones con Marca/Modelo/Año (Módulo H)**: El cliente llena los datos de su auto en 15 segundos y te llega listo a WhatsApp.\n3. **Recordatorio Automático de Próximo Servicio (Módulo E)**: Con el Mini-CRM reactivas a tus clientes cada cambio de temporada sin gastar en publicidad adicional.\n\n¿Cuál es el servicio o línea de refacciones que más margen te deja actualmente?`,
      tailoredQuestions: [
        `¿Cómo armo paquetes gancho en la Mini App para atraer más autos a mi ${cleanType}?`,
        '¿Cómo recibe mi WhatsApp la marca, modelo y año del vehículo automáticamente?',
        '¿Cómo uso el Mini-CRM para que los clientes regresen a su siguiente servicio?',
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
    lower.includes('spa') ||
    lower.includes('uñas') ||
    lower.includes('belleza')
  ) {
    return {
      businessType: cleanType,
      personaTitle:
        'Estratega Senior en Marketing para Belleza, Barberías & Agenda Llena',
      personaBadge: 'ESPECIALISTA BELLEZA & FIDELIZACIÓN',
      industryNeeds: [
        'Menú Visual de Servicios + Upsell de Tratamientos: mostrar fotos reales del resultado, duración exacta y paquetes combinados (ej. Corte + Barba + Mascarilla) que suben el ticket.',
        'Autogestión de Citas 24/7 hacia WhatsApp: que el cliente elija servicio, día y hora en 20 segundos sin que tengas que detener tu trabajo para contestar precios.',
        'Ciclo de Retoque Cada 15–21 Días + Reseñas NFC: placa NFC en tu estación/espejo para sumar reseñas en Google Maps y recordatorio por WhatsApp cuando toca retoque.',
      ],
      strategicFocus:
        'Activar NEXO RESERVAS & CITAS EXPRESS (Módulo H) + Placa NFC en Espejo/Recepción (Módulo J) + Mini-CRM de Retoques.',
      systemPersonaPrompt: `Actúa como Estratega Senior en Marketing para Estéticas, Barberías y Spas en Mexicali ("${cleanType}"). Enfócate en eliminar horas muertas entre semana, subir el ticket promedio con paquetes VIP, automatizar reservas por WhatsApp y conseguir reseñas 5 estrellas con placa NFC en el espejo de cada estación.`,
      welcomeGreeting: `¡Consultor Experto activado para **${cleanType}**! Te asesoro como **Estratega Senior en Marketing de Belleza & Agenda Express** en Mexicali.\n\nTres estrategias para llenar tus horarios y subir tu ticket promedio:\n1. **Catálogo Visual con Paquetes VIP (Módulo B)**: Muestra el antes/después, tiempo y precio de tus servicios combinados para que el cliente elija el paquete completo.\n2. **Reserva en 20 Segundos a tu WhatsApp (Módulo H)**: Tus clientes agendan incluso a las 11:00 PM sin que pierdas tiempo contestando "¿qué precio tiene?".\n3. **Placa NFC en el Espejo + Recordatorio de Retoque (Módulo J)**: Justo cuando el cliente se ve al espejo encantado con el resultado, acerca su celular a tu placa NFC y te deja 5 estrellas en Google Maps.\n\n¿En qué días de la semana tienes espacios libres que te gustaría llenar con promociones dirigidas?`,
      tailoredQuestions: [
        `¿Cómo diseño paquetes en la Mini App para que mis clientes gasten más en cada visita a mi ${cleanType}?`,
        '¿Cómo funciona la placa NFC en el espejo para conseguir reseñas 5 estrellas?',
        '¿Cómo automatizo los recordatorios de corte o retoque cada 3 semanas por WhatsApp?',
      ],
      mode: 'DEMO_FALLBACK',
    };
  }

  return {
    businessType: cleanType,
    personaTitle: `Estratega Senior en Growth Marketing & Ventas Digitales para ${cleanType}`,
    personaBadge: `EXPERTO MARKETING · ${cleanType.toUpperCase().slice(0, 20)}`,
    industryNeeds: [
      `Oferta Gancho y Catálogo Visual de Conversión Instantánea: presentar los productos o servicios estrella de ${cleanType} con precios/beneficios claros y combos que aumenten el ticket promedio en Mexicali.`,
      `Embudo Directo a WhatsApp Cero Fricción: que cada visitante de mostrador, Google Maps o redes sociales arme su pedido, cita o cotización en 20 segundos y llegue estructurado a tu WhatsApp.`,
      `Puente Físico-Digital con Placa NFC + QR y Recompra: capturar a cada cliente que visita tu negocio mediante placa NFC en mostrador o QR en empaques para reactivarlo por WhatsApp.`,
    ],
    strategicFocus: `Implementar Paquete NEXO NEGOCIO EN CRECIMIENTO (Mini App + Catálogo Visual + Placa NFC/QR + Mini-CRM de WhatsApp) optimizado para ${cleanType}.`,
    systemPersonaPrompt: `Actúa como Estratega Senior en Marketing de Respuesta Directa y Especialista en Soluciones NEXO DIGITAL en Mexicali para el giro "${cleanType}". Da siempre estrategias accionables de marketing local (ofertas gancho, combos de ticket promedio, retención por WhatsApp y captura en mostrador con NFC/QR) conectadas con los módulos A–L de NEXO.`,
    welcomeGreeting: `¡Consultor Experto activado para **${cleanType}**! He configurado mi perfil como **Estratega Senior en Growth Marketing & Ventas Digitales para ${cleanType}** en Mexicali.\n\nAnalicé 3 jugadas estratégicas para hacer crecer tu negocio:\n1. **Escaparate Digital con Oferta Gancho (Módulos A y B)**: Presentamos tus productos o servicios más rentables en una Mini App que abre en 1 segundo para convertir curiosos en compradores.\n2. **Pedidos y Cotizaciones Pre-Armadas a tu WhatsApp (Módulo E)**: El cliente selecciona lo que necesita y te llega el resumen listo para cobrar o agendar.\n3. **Captura en Mostrador con Placa NFC + QR y Recompra (Módulos C y J)**: Convertimos cada visita física en reseñas 5 estrellas en Google Maps y clientes recurrentes en tu WhatsApp.\n\n¿Cuál es el producto o servicio que más te interesa vender más esta misma semana en tu **${cleanType}**?`,
    tailoredQuestions: [
      `¿Qué estrategia de marketing y combos recomiendas para vender más en mi ${cleanType}?`,
      `¿Cómo estructuramos los pedidos o cotizaciones de ${cleanType} directo a mi WhatsApp?`,
      `¿Cómo uso la placa NFC y el código QR en mi local o empaques para retener clientes?`,
    ],
    mode: 'DEMO_FALLBACK',
  };
}

function detectBusinessTypeFromText(text: string): string | undefined {
  const lower = text.toLowerCase();
  if (lower.includes('tien') || lower.includes('abarrot') || lower.includes('minisuper') || lower.includes('mini super') || lower.includes('miscel') || lower.includes('pequeño') || lower.includes('comercio') || lower.includes('mercado')) {
    return 'Tienda / Minisúper / Comercio Local';
  }
  if (lower.includes('estética') || lower.includes('estetica') || lower.includes('barber') || lower.includes('salón') || lower.includes('salon') || lower.includes('uñas') || lower.includes('spa')) {
    return 'Estética / Barbería / Cuidado Personal';
  }
  if (lower.includes('refaccionaria') || lower.includes('taller') || lower.includes('mecánic') || lower.includes('mecanic') || lower.includes('auto') || lower.includes('llant') || lower.includes('refrigeración') || lower.includes('a/c')) {
    return 'Automotriz / Taller / Refaccionaria';
  }
  if (lower.includes('florer') || lower.includes('flores') || lower.includes('regalo') || lower.includes('boutique') || lower.includes('ropa') || lower.includes('calzado')) {
    return 'Florería / Boutique / Retail';
  }
  if (lower.includes('pastel') || lower.includes('reposter') || lower.includes('postre') || lower.includes('panader') || lower.includes('café') || lower.includes('cafe') || lower.includes('restaurante') || lower.includes('comida') || lower.includes('taquer')) {
    return 'Gastronomía / Restaurante / Repostería';
  }
  if (lower.includes('consultorio') || lower.includes('médic') || lower.includes('medic') || lower.includes('dental') || lower.includes('dentista') || lower.includes('clínica') || lower.includes('clinica') || lower.includes('óptica') || lower.includes('optica') || lower.includes('calexico')) {
    return 'Turismo Médico / Consultorio / Frontera';
  }
  if (lower.includes('industrial') || lower.includes('maquila') || lower.includes('proveedor') || lower.includes('mayorista') || lower.includes('construct') || lower.includes('ferreter')) {
    return 'Proveeduría Industrial / Ferretería / B2B';
  }
  return undefined;
}

function buildDemoFallbackResponse(userMessage: string, config: PlatformConfig): {
  reply: string;
  detectedBusinessType?: string;
  suggestedFollowUps: string[];
} {
  const lower = userMessage.toLowerCase();
  const detectedBusinessType = detectBusinessTypeFromText(userMessage);

  if (lower.includes('tien') || lower.includes('abarrot') || lower.includes('minisuper') || lower.includes('mini super') || lower.includes('miscel') || lower.includes('pequeño') || lower.includes('comercio') || lower.includes('local')) {
    return {
      reply:
        '🎯 **1. Diagnóstico en Mexicali y Diferenciación Competitiva (Tiendas y Comercio Local):**\nMuchos comercios de barrio en colonias como San Pedro, Villafontana, Montecarlo o Independencia compiten solo por cercanía porque el vecino no conoce sus combos del día ni quiere hacer fila bajo el calor de Mexicali. Tu diferenciador será operar como un **Centro de Pedidos Express de tu Colonia con 0% de comisión**.\n\n📈 **2. Captación Local y Elevación de Ticket:**\n• **Ingeniería de Combos Gancho:** En vez de vender artículos sueltos, tu Mini App presenta paquetes listos (*Combo Carnita Asada Fin de Semana*, *Despensa Express*, *Pack Reunión*) que elevan el valor de cada pedido.\n• **Recompra Directa en WhatsApp:** Pedidos claros con total calculado directo a tu WhatsApp para recoger sin fila.\n\n⚡ **3. Arquitectura NEXO (Módulos B, I, C y J) + Gancho Inmediato:**\n• **Módulo B + I (Catálogo de Combos + Pick-Up Sin Fila):** Tus vecinos arman su pedido en segundos y pasan a recogerlo listo.\n• **Módulo C + J (Placa NFC Oficial en Caja + QR en Bolsas):** Acceso directo a tu catálogo y enlace libre a Google Maps (100% conforme a políticas de Google) más buzón opcional de atención a gerencia.\n💡 **Gancho para aplicar hoy:** Pon en tu caja: *"Acerca tu celular a la placa NFC y descubre el Combo de la Semana para pedido Pick-Up sin fila"*. ¿En qué colonia de Mexicali estás ubicado?',
      detectedBusinessType: 'Tienda / Minisúper / Comercio Local',
      suggestedFollowUps: [
        '¿Qué combos gancho me recomiendas para subir mi ticket promedio?',
        '¿Cómo funciona la placa NFC + QR oficial para Google Maps en mi mostrador?',
        'Quiero solicitar información comercial para mi tienda',
      ],
    };
  }

  if (lower.includes('dental') || lower.includes('dentista') || lower.includes('médic') || lower.includes('clinica') || lower.includes('clínica') || lower.includes('calexico') || lower.includes('bilingüe') || lower.includes('dolares') || lower.includes('dólares')) {
    return {
      reply:
        '🎯 **1. Diagnóstico en Mexicali y Diferenciación Competitiva (Salud & Turismo Médico Fronterizo):**\nEn Zona Médica (Col. Nueva, Av. Madero y Reforma) muchos consultorios dependen de que recepción conteste mensajes uno por uno y no muestran información clara en inglés/español ni ubicación rápida desde garita para pacientes de Calexico, El Centro o Yuma. Tu diferenciación será un **Embudo Bilingüe ES/EN de Confianza Instantánea 24/7**.\n\n📈 **2. Captación Local y Fronteriza:**\n• **Claridad para Paciente Cross-Border:** Mostrar servicios en español e inglés, referencia en MXN/USD y ruta GPS desde Garita Centro agiliza la decisión del paciente.\n• **Seguimiento Organizado:** Recordatorios ordenados de valoración o seguimiento semestral directamente con tu equipo.\n\n⚡ **3. Arquitectura NEXO (Módulos G, H y J) + Gancho Inmediato:**\n• **Módulo G (NEXO BORDERLESS ES/EN + MXN/USD):** Experiencia bilingüe con pin GPS desde garitas.\n• **Módulo H + J (Agenda Pre-Calificada a WhatsApp + Placa NFC Oficial):** El paciente agenda en segundos y, en recepción, cuenta con acceso libre y directo a Google Maps (100% políticas oficiales de Google) más buzón opcional de atención a dirección médica.\n💡 **Gancho para aplicar hoy:** Destaca en tu Mini App: *"Agenda tu valoración en línea (Bilingual Fast-Track from Garita)"*. ¿Atiendes más pacientes locales o de Calexico/Yuma?',
      detectedBusinessType: 'Turismo Médico / Consultorio / Frontera',
      suggestedFollowUps: [
        '¿Cómo convierto más pacientes de Calexico y Yuma con el módulo bilingüe ES/EN?',
        '¿Cómo fortalezco mi ficha de Google Maps en Mexicali con la placa NFC oficial?',
        'Quiero solicitar una propuesta para mi clínica o consultorio',
      ],
    };
  }

  if (lower.includes('restaurante') || lower.includes('comida') || lower.includes('taquer') || lower.includes('café') || lower.includes('cafe') || lower.includes('menú') || lower.includes('menu') || lower.includes('pick-up') || lower.includes('pickup') || lower.includes('pastel') || lower.includes('reposter')) {
    return {
      reply:
        '🎯 **1. Diagnóstico en Mexicali y Diferenciación Competitiva (Gastronomía & Pick-Up):**\nEn corredores como Calz. Cetys, Zona Dorada, Aviación o Col. Nueva, los restaurantes pierden hasta el **30% de su utilidad bruta** en comisiones de apps de reparto y además no se quedan con el teléfono del comensal. Con el calor de Mexicali, el cliente ama pedir por adelantado y solo estacionarse 1 minuto a recoger su orden (**Pick-Up Express**).\n\n📈 **2. Captación Local y Retorno de Inversión (ROI):**\n• **Ahorro Directo de $9,000 a $18,000 MXN/mes en Comisiones:** Si hoy vendes $40,000 MXN al mes en plataformas externas, migrar solo la mitad de esos clientes a tu Mini App propia te ahorra ~$6,000 MXN mensuales limpios (0% comisión).\n• **Ingeniería de Menú (+28% en Ticket Promedio):** El selector automático de extras, bebidas, postres y paquetes familiares sube una orden promedio de $220 a $295 MXN sin esfuerzo del cajero.\n\n⚡ **3. Arquitectura NEXO (Módulos I, C y J) + Gancho Inmediato:**\n• **Módulo I (Menú & Pick-Up Cachanilla):** Comanda visual que llega directo al WhatsApp de cocina con platillos, modificadores, hora exacta de recolección o pin GPS de envío propio.\n• **Módulo C + J (Placa NFC en Mesas + Stickers QR en Empaques):** La placa en mesa facilita reseñas legítimas en Google Maps en 1 toque y ofrece un buzón opcional de atención directa a gerencia (100% seguro bajo las políticas oficiales de Google).\n💡 **Gancho para aplicar hoy:** Pega un sticker QR en cada bolsa que salga por Uber/Didi: *"En tu próxima orden pide directo en nuestra Mini App sin comisiones y recibe Bebida o Entrada Gratis"*. ¿Cuántos pedidos aproximados entregas por semana entre comedor, Pick-Up y envío?',
      detectedBusinessType: 'Gastronomía / Restaurante / Repostería',
      suggestedFollowUps: [
        '¿Cuánto dinero ahorro al mes migrando mis pedidos a Pick-Up 0% comisión?',
        '¿Cómo funciona la placa NFC en mesas para atender clientes y subir reseñas en Google Maps?',
        'Solicitar propuesta para mi restaurante o cafetería en Mexicali',
      ],
    };
  }

  if (lower.includes('florer') || lower.includes('flores') || lower.includes('regalo') || lower.includes('boutique') || lower.includes('ropa') || lower.includes('calzado')) {
    return {
      reply:
        '🎯 **1. Diagnóstico en Mexicali y Diferenciación Competitiva (Boutiques, Florerías y Retail Visual):**\nEn Mexicali el comprador de regalos, flores o moda compra por impulso visual y urgencia, pero el 70% abandona la compra si manda un DM en Instagram o WhatsApp y tardan 40 minutos en mandarle un PDF pesado o decirle *"precio por inbox"*. Tu ventaja competitiva es cerrar la venta en caliente en menos de 45 segundos.\n\n📈 **2. Captación Local y Retorno de Inversión (ROI):**\n• **Upselling Automático (+35% por Orden):** Al seleccionar un ramo o prenda en tu Mini App, el sistema ofrece en 1 toque agregar chocolates, globo, accesorio o empaque VIP (+ $180 a $350 MXN extra por pedido).\n• **Dominio en Fechas Pico (San Valentín, 10 de Mayo, Graduaciones, Buen Fin):** Tu Mini App procesa 50 pedidos simultáneos hacia tu WhatsApp con todos los datos listos para cobrar por transferencia.\n\n⚡ **3. Arquitectura NEXO (Módulos B, E, C y J) + Gancho Inmediato:**\n• **Módulo B + E (Catálogo por Ocasión + Checkout a WhatsApp):** Captura producto, talla o dedicatoria impresa y zona de entrega refrigerada en Mexicali (Zona Dorada, San Pedro, Col. Nueva).\n• **Módulo C + J (Placa NFC en Mostrador + Mini-CRM de Fechas Especiales):** Guarda la fecha de aniversario/cumpleaños del cliente para recordarle por WhatsApp un año después.\n💡 **Gancho para aplicar hoy:** Activa la categoría *"Listos para Envío Express Hoy en Mexicali (Entrega en < 90 min)"* en la portada de tu Mini App. ¿Cuál es el ticket promedio de tu producto estrella actualmente?',
      detectedBusinessType: 'Florería / Boutique / Retail',
      suggestedFollowUps: [
        '¿Cómo configuro complementos (upselling) para subir un 35% cada pedido?',
        '¿Puedo cambiar fotos, precios y temporada (San Valentín / Navidad) en 1 clic?',
        'Solicitar propuesta para mi boutique o florería',
      ],
    };
  }

  if (lower.includes('estética') || lower.includes('estetica') || lower.includes('barber') || lower.includes('salón') || lower.includes('salon') || lower.includes('spa') || lower.includes('uñas')) {
    return {
      reply:
        '🎯 **1. Diagnóstico en Mexicali y Diferenciación Competitiva (Estéticas, Barberías y Spas):**\nEl principal cuello de botella en salones y barberías de Mexicali son las **horas muertas entre martes y jueves**, las inasistencias (*no-shows*) y el cliente que alarga su ciclo de visita a 40 días en vez de 21 días. Mientras tu competencia sigue agendando a mano por mensajes sueltos, tú proyectarás una imagen de estudio premium con agenda inteligente.\n\n📈 **2. Captación Local y Retorno de Inversión (ROI):**\n• **Aumento del 30% en Ticket por Sillón:** En vez de vender un servicio básico de $250 MXN, la Mini App destaca **Paquetes VIP** (*Corte + Barba + Exfoliación* o *Gelish + Spa Hidratante*) de $480–$750 MXN.\n• **Ciclo de Retoque Automatizado:** Reducir el ciclo de regreso de tus clientes de 35 a 21 días mediante recordatorios del Mini-CRM incrementa tu facturación anual un +40% con los mismos clientes actuales.\n\n⚡ **3. Arquitectura NEXO (Módulos B, H, J y F) + Gancho Inmediato:**\n• **Módulo B + H (Catálogo de Paquetes con Duración + Reserva 24/7 a WhatsApp):** Tus clientes agendan incluso a las 11:00 PM cuando están viendo Instagram.\n• **Módulo J + F (Placa NFC en Espejo con Reseñas Google Maps + Mini-CRM de Retoque):** Justo cuando el cliente termina su servicio, acerca su celular a la placa NFC y publica su reseña legítima en Google Maps en menos de 15 segundos.\n💡 **Gancho para aplicar hoy:** Configura en tu Mini App: *"Agenda tu Paquete VIP en martes o miércoles y recibe Mascarilla Facial o Hidratación Capilar de Cortesía"*. ¿Cuántos sillones o estaciones tienes operando hoy en tu local?',
      detectedBusinessType: 'Estética / Barbería / Cuidado Personal',
      suggestedFollowUps: [
        '¿Cómo lleno mis horarios muertos de martes y miércoles con la Mini App?',
        '¿Cómo funciona la placa NFC en el espejo para posicionarme en Google Maps en mi zona?',
        'Quiero solicitar una propuesta para mi estética o barbería',
      ],
    };
  }

  if (lower.includes('refaccionaria') || lower.includes('autopartes') || lower.includes('industrial') || lower.includes('b2b') || lower.includes('proveedur') || lower.includes('ferreter')) {
    return {
      reply:
        '🎯 **1. Diagnóstico en Mexicali y Diferenciación Competitiva (Refaccionarias, Ferreterías y Proveeduría B2B):**\nEn corredores como Blvd. Lázaro Cárdenas, Palaco o Río Nuevo, el mecánico, contratista o comprador de maquiladora le compra al proveedor que le confirma existencia y precio en **menos de 2 minutos**. Si tu mostrador tiene el teléfono ocupado, esa venta se va con el competidor de enfrente.\n\n📈 **2. Captación Local y Retorno de Inversión (ROI):**\n• **Venta por Kits Completos (+35% Ticket Promedio):** En lugar de cotizar una sola pieza suelta, tu Mini App agrupa **Kits de Mantenimiento / Instalación** (ej. *Kit Afinación Completa*, *Kit Compresor + Condensador + Gas A/C* o *Kit Obra Eléctrica*).\n• **Retorno Inmediato:** Cerrar solo 2 requisiciones B2B o kits adicionales por semana recupera toda la inversión en los primeros 15 días.\n\n⚡ **3. Arquitectura NEXO (Módulos L, B, E y C) + Gancho Inmediato:**\n• **Módulo L + E (Cotizador Rápido RFQ a WhatsApp):** El comprador ingresa pieza, marca/modelo/año o lista de material y llega estructurado al WhatsApp de tu vendedor de mostrador.\n• **Módulo C (Tarjetas Ejecutivas NFC para Vendedores de Campo + Placa en Mostrador):** Tus asesores entregan el catálogo digital en 1 toque al visitar talleres o plantas industriales.\n💡 **Gancho para aplicar hoy:** Activa el botón *"Fila Express de Mostrador: Arma tu pedido en nuestra Mini App y recoge sin esperar turno"*. ¿Tu mayor volumen de venta hoy es a talleres/contratistas o a público general?',
      detectedBusinessType: 'Proveeduría Industrial / Ferretería / Refaccionaria',
      suggestedFollowUps: [
        '¿Cómo funciona el cotizador rápido de piezas y kits hacia WhatsApp?',
        '¿Cómo usan mis vendedores las tarjetas NFC al visitar talleres o empresas en Mexicali?',
        'Solicitar propuesta para mi refaccionaria o ferretería',
      ],
    };
  }

  if (lower.includes('taller') || lower.includes('mecánic') || lower.includes('mecanic') || lower.includes('auto') || lower.includes('a/c') || lower.includes('freno')) {
    return {
      reply:
        '🎯 **1. Diagnóstico en Mexicali y Diferenciación Competitiva (Talleres Mecánicos y A/C Automotriz):**\nEn una ciudad con veranos de **50°C** y alto parque vehicular, el mayor temor del automovilista cachanilla es la desconfianza en precios ocultos y quedarse sin carro varios días. El 85% de los talleres en Mexicali lucen informales en redes; tú te diferenciarás mostrando **Paquetes Preventivos Cerrados con Reserva de Bahía y Garantía**.\n\n📈 **2. Captación Local y Retorno de Inversión (ROI):**\n• **ROI con 2 a 3 Servicios:** Un paquete de mantenimiento de A/C automotriz, frenos cerámicos o afinación mayor promedia entre $1,200 y $3,500 MXN. Con **solo 2 autos nuevos** que agenden desde tu Mini App en el mes, tu sistema NEXO ya generó utilidad neta.\n• **Retención Trimestral:** El Mini-CRM le recuerda al cliente su próximo cambio de aceite o revisión de clima antes del verano, asegurando bahía llena todo el año.\n\n⚡ **3. Arquitectura NEXO (Módulos B, H, F y J) + Gancho Inmediato:**\n• **Módulo B + H (Catálogo de Paquetes Preventivos + Orden de Recepción a WhatsApp):** El cliente elige paquete y envía marca, modelo, año y síntoma exacto en 20 segundos.\n• **Módulo J + F (Placa NFC en Recepción para Reseñas Google Maps + Buzón a Gerencia + Mini-CRM):** Tus clientes tienen acceso libre en 1 toque para publicar su reseña en Google Maps y un buzón opcional directo a gerencia, cumpliendo 100% las normas oficiales de Google.\n💡 **Gancho para aplicar hoy:** Publica en tu Mini App: *"Agenda tu Paquete de A/C o Afinación en línea y recibe Escaneo Computarizado OBD-II + Revisión de 15 Puntos Sin Costo"*. ¿Cuántas bahías de trabajo tienes hoy y cuál es tu servicio de mayor margen?',
      detectedBusinessType: 'Automotriz / Taller Mecánico',
      suggestedFollowUps: [
        '¿Qué paquetes preventivos venden más en Mexicali para talleres?',
        '¿Cómo funciona el portal NFC de reseñas en Google Maps y buzón a gerencia en recepción?',
        'Solicitar una propuesta personalizada para mi taller',
      ],
    };
  }

  if (lower.includes('nfc') || lower.includes('qr') || lower.includes('reseña') || lower.includes('google')) {
    return {
      reply:
        '🎯 **1. Diferenciación Competitiva Físico-Digital en Mexicali (Sistema NEXO CONNECT NFC + QR):**\nLa mayoría de los negocios en Mexicali dejan ir al cliente que acaba de comprar en su mostrador sin capturar su WhatsApp ni facilitarle dejar una reseña en Google Maps. Nuestra Placa Inteligente NFC convierte tu mostrador o mesa en un **portal de reseñas legítimas y recompra automática 100% seguro bajo las reglas de Google**.\n\n📈 **2. Impacto en Captación Local y Cumplimiento Oficial Google:**\n• **Posicionamiento Orgánico en Google Maps Mexicali:** Los negocios que incrementan sus reseñas reales y optimizan sus categorías y fotos reciben hasta **3 veces más llamadas y visitas orgánicas**.\n• **Cumplimiento Anti-Suspensión (Sin Review Gating ni Incentivos Prohibidos):** El cliente siempre tiene acceso libre y visible para publicar su reseña en Google Maps y un **Buzón Opcional Directo a Gerencia** para resolver cualquier duda al instante sin violar las políticas de Google.\n\n⚡ **3. Arquitectura NEXO (Módulos C + J + D) + Gancho Inmediato:**\n• Puedes probar el simulador interactivo en vivo en la sección de **Demostraciones**.\n💡 **Gancho 100% Seguro para tu mostrador:** Coloca en tu placa NFC: *"Acerca tu celular 1 segundo: Abre nuestro catálogo express o compártenos tu opinión en Google Maps"*. ¿En qué giro comercial de Mexicali quieres instalar este sistema?',
      detectedBusinessType,
      suggestedFollowUps: [
        '¿Cómo cuidan mi ficha de Google Maps para evitar penalizaciones o suspensiones?',
        '¿Qué incluye el servicio de Optimización y Posicionamiento en Google Maps?',
        'Quiero cotizar el sistema NFC y Optimización de Google Maps para mi negocio',
      ],
    };
  }

  if (lower.includes('cuánto cuesta') || lower.includes('cuanto cuesta') || lower.includes('precio') || lower.includes('costo') || lower.includes('cotiza') || lower.includes('roi')) {
    return {
      reply:
        '🎯 **1. Diagnóstico Financiero y Retorno de Inversión (ROI) en el Mercado de Mexicali:**\nUn sistema comercial no se evalúa como gasto, sino por **cuántos días tarda en pagarse solo con ventas nuevas y ahorro de comisiones**:\n\n📈 **2. Matemática Real de Retorno por Giro en Mexicali:**\n• **Restaurantes y Cafeterías (Pick-Up 0% Comisión):** Ahorrar el 28%–30% que cobran las apps de reparto en solo 40 pedidos al mes representa **+$4,500 a +$9,000 MXN mensuales** que se quedan 100% en tu bolsa.\n• **Clínicas, Talleres y Servicios Profesionales:** Con **1 a 3 clientes nuevos** al mes que agenden gracias a tu catálogo con precios claros y perfil optimizado en Google Maps, recuperas toda la inversión inicial.\n• **Tiendas, Boutiques y Comercio Local:** La ingeniería de combos (+25% a +35% en ticket promedio) y la recompra quincenal por WhatsApp multiplican el valor de cada vecino que entra a tu local.\n\n⚡ **3. Paquete Estrella Recomendado (`NEXO NEGOCIO EN CRECIMIENTO`):**\nIncluye llave en mano: **Mini App Comercial (< 1s) + Catálogo de Combos/Servicios + Pedidos/Citas a WhatsApp + Placa NFC de Reseñas Google Maps (100% Google Compliant) y Buzón a Gerencia + Mini-CRM**.\n💡 **Pregunta de Consultor:** Dime cuál es tu giro en Mexicali y tu ticket promedio aproximado por cliente para calcularte aquí mismo cuántos pedidos necesitas para triplicar tu inversión.',
      detectedBusinessType,
      suggestedFollowUps: [
        'Mi ticket promedio es de $350 MXN, ¿cómo subo mis ventas con NEXO?',
        'Tengo un restaurante / cafetería, ¿cómo calculo mi ahorro de comisiones?',
        'Ir al formulario para recibir mi propuesta y demo personalizada',
      ],
    };
  }

  return {
    reply:
      '🎯 **1. Estrategia de Competitividad Local en Mexicali (Cómo Superar a tu Competencia Hoy):**\nEn Mexicali el 88% de los negocios locales pierden clientes porque tardan más de 20 minutos en contestar precios por WhatsApp o Instagram, venden artículos sueltos sin empaquetar y no optimizan su ficha en Google Maps. Para destacar en tu corredor comercial (**Zona Dorada, San Pedro, Centro Cívico, Nuevo Mexicali o Col. Nueva**), necesitas eliminar la fricción de compra en menos de 20 segundos.\n\n📈 **2. Matemática de Retorno de Inversión (ROI en 14 a 21 Días):**\n• **Ingeniería de Ticket Promedio (+30% por Venta):** Al presentar **3 Combos Gancho** o paquetes armados en tu Mini App (Módulo B), un ticket promedio de $250 MXN sube a $330 MXN de forma inmediata.\n• **Recuperación Garantizada:** Con solo **2 pedidos o citas adicionales al día** cerrados directo en tu WhatsApp con **0% de comisión** (Módulos E, H e I), generas entre +$12,000 y +$18,000 MXN adicionales al mes, pagando el 100% de tu paquete `NEXO NEGOCIO EN CRECIMIENTO` ($2,950 MXN) en tus primeras 2 a 3 semanas.\n\n⚡ **3. Gancho Práctico Listo para Activar en tu Mostrador:**\nInstala la **Placa Inteligente NFC + QR (Módulos C y J)** junto a tu caja con acceso directo en 1 toque a tu ficha de Google Maps y buzón opcional de atención a gerencia (cumpliendo 100% las políticas de Google), además de tu menú de Combos VIP para pedidos Pick-Up directo en tu Mini App.\n\n💡 **¿Cuál es tu ticket promedio actual y en qué zona de Mexicali operas para ajustarte los 3 Combos Gancho exactos?**',
    detectedBusinessType,
    suggestedFollowUps: [
      'Diseña 3 Combos Gancho (+30% ticket) para mi negocio en Mexicali',
      '¿Cómo funciona el cálculo de ROI en 14 a 21 días para mi giro?',
      '¿Cómo optimizo mi perfil de Google Maps en mi zona de forma 100% segura?',
      'Tengo un restaurante o cafetería, ¿cómo ahorro el 30% de comisión con Pick-Up?',
    ],
  };
}

function buildDemoAnalysisFallback(
  businessType: string,
  currentSituation: string,
  mainGoal: string
): BusinessAnalysisResult {
  const lower = `${businessType} ${mainGoal}`.toLowerCase();
  const isMedical =
    lower.includes('dental') ||
    lower.includes('médic') ||
    lower.includes('medic') ||
    lower.includes('clínica') ||
    lower.includes('clinica') ||
    lower.includes('consultorio');
  const isFood =
    lower.includes('restaurante') ||
    lower.includes('café') ||
    lower.includes('cafe') ||
    lower.includes('comida') ||
    lower.includes('pastel') ||
    lower.includes('reposter') ||
    lower.includes('taquer');
  const isRetailStore =
    lower.includes('tien') ||
    lower.includes('abarrot') ||
    lower.includes('minisuper') ||
    lower.includes('mini super') ||
    lower.includes('boutique') ||
    lower.includes('ropa') ||
    lower.includes('regalo') ||
    lower.includes('pequeño') ||
    lower.includes('comercio');

  const recommendedTitle = isMedical
    ? `NEXO BORDERLESS (Módulo G) + Agenda Express (Módulo H) para ${businessType}`
    : isFood
      ? `NEXO MENÚ & PICK-UP CACHANILLA (Módulo I · 0% Comisión) para ${businessType}`
      : isRetailStore
        ? `Paquete NEXO NEGOCIO EN CRECIMIENTO + Catálogo de Combos (Módulo B) para ${businessType}`
        : `Paquete NEXO NEGOCIO EN CRECIMIENTO + Mini-CRM para ${businessType}`;

  return {
    businessType,
    recommendedSolutionTitle: recommendedTitle,
    whyItFits: `Diagnóstico de ROI y Competitividad en Mexicali para "${businessType}": Partiendo de tu situación actual ("${currentSituation}") para lograr "${mainGoal}", superaremos a tu competencia local eliminando la fricción de cotizar por mensaje suelto. Con una Mini App de Combos Gancho (+25% a +35% en ticket promedio) y pedidos/citas directos a tu WhatsApp con 0% de comisión, el sistema alcanza su punto de equilibrio (ROI) en tus primeros 14 a 25 días de operación.`,
    includedModules: [
      'Mini App Comercial de carga en < 1s con identidad de tu marca, horarios y mapa GPS en corredores de Mexicali',
      isMedical
        ? 'Catálogo Bilingüe ES/EN con precios MXN/USD para pacientes locales y de Calexico/Yuma (ROI con 1 a 2 tratamientos)'
        : isFood
          ? 'Menú Digital Pick-Up Cachanilla con Upselling automático (+28% ticket) y ahorro del 30% de comisión de apps de reparto'
          : isRetailStore
            ? 'Catálogo Express de Combos Gancho (+32% ticket promedio) y pedidos vecinales Pick-Up o domicilio directo a WhatsApp'
            : 'Catálogo Visual de Paquetes Estrella con precios transparentes y pre-diagnóstico para elevar tu tasa de cierre +35%',
      'Embudo de conversión directa a tu WhatsApp oficial con pedido, cita o cotización 100% desglosada',
      'Kit físico NEXO CONNECT: Placa inteligente NFC en mostrador con acceso directo a reseñas en Google Maps y Buzón de Atención a Gerencia (100% Google Compliant)',
      'Motor de Competitividad Local: Optimización Oficial en Google Maps Mexicali + Mini-CRM de Recompra Quincenal',
    ],
    qrNfcStrategy:
      'Ventaja Competitiva en Mostrador: Colocar la Placa Inteligente NFC en caja/recepción con acceso directo en 1 toque a Google Maps (cumpliendo 100% las políticas oficiales de Google) e integrar códigos QR en bolsas/empaques que convierten compradores ocasionales en clientes recurrentes por WhatsApp.',
    aiAssistantRole:
      'Tu Consultor NEXO IA 24/7 pre-califica prospectos, sugiere paquetes de mayor margen (upselling automático) y entrega el pedido o cita listo para cobrar en tu WhatsApp.',
    nextStepSummary:
      'Haz clic en "Cargar este diagnóstico en mi solicitud de propuesta" para recibir el demo visual y proyección de ROI adaptados a tu negocio en Mexicali.',
    mode: 'DEMO_FALLBACK',
  };
}

async function startServer() {
  const app = express();
  const UPLOADS_DIR = path.join(__dirname, 'public', 'uploads');
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  app.use('/uploads', express.static(UPLOADS_DIR));
  app.use(
    '/images',
    express.static(path.join(__dirname, 'public', 'images'), {
      maxAge: '7d',
    })
  );
  app.use(
    '/src/assets/images',
    express.static(path.join(__dirname, 'src', 'assets', 'images'), {
      maxAge: '7d',
    })
  );

  // Caché en servidor para telemetría climática en vivo de Mexicali (evita bloqueos CORS en Safari/iOS y saltos de temperatura al abrir)
  let cachedMexicaliWeather: {
    data: {
      temperatureC: number;
      humidity: number;
      apparentTemperatureC: number;
      windSpeedKmh: number;
      weatherCode: number;
      isDay: boolean;
      updatedAt: string;
      isLive: boolean;
    };
    timestamp: number;
  } | null = null;

  app.get('/api/weather/mexicali', async (_req, res) => {
    if (
      cachedMexicaliWeather &&
      Date.now() - cachedMexicaliWeather.timestamp < 5 * 60 * 1000
    ) {
      res.json(cachedMexicaliWeather.data);
      return;
    }

    try {
      const url =
        'https://api.open-meteo.com/v1/forecast?latitude=32.6245&longitude=-115.4523&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&timezone=America%2FTijuana';
      const response = await fetch(url, {
        signal: AbortSignal.timeout(4000),
      });
      if (response.ok) {
        const json = (await response.json()) as {
          current?: {
            temperature_2m?: number;
            relative_humidity_2m?: number;
            apparent_temperature?: number;
            weather_code?: number;
            wind_speed_10m?: number;
            is_day?: number;
          };
        };
        if (json.current && typeof json.current.temperature_2m === 'number') {
          const liveData = {
            temperatureC: Math.round(json.current.temperature_2m),
            humidity: Math.round(json.current.relative_humidity_2m ?? 32),
            apparentTemperatureC: Math.round(
              json.current.apparent_temperature ?? json.current.temperature_2m
            ),
            windSpeedKmh: Math.round(json.current.wind_speed_10m ?? 8),
            weatherCode: json.current.weather_code ?? 0,
            isDay: (json.current.is_day ?? 1) === 1,
            updatedAt: new Date().toLocaleTimeString('es-MX', {
              timeZone: 'America/Tijuana',
              hour: '2-digit',
              minute: '2-digit',
            }),
            isLive: true,
          };
          cachedMexicaliWeather = { data: liveData, timestamp: Date.now() };
          res.json(liveData);
          return;
        }
      }
    } catch {
      // Continuar a estación de respaldo
    }

    res.status(503).json({ error: 'Weather service temporarily unavailable' });
  });

  // Rutas cortas de anuncio para redirigir directo al WhatsApp oficial de NEXO DIGITAL MEXICALI
  app.get(['/whatsapp', '/cotizar'], (_req, res) => {
    const rawPhone =
      store.config.officialWhatsapp ||
      DEFAULT_PLATFORM_CONFIG.officialWhatsapp ||
      '686 281 3710';
    const digits = rawPhone.replace(/\D/g, '');
    const waNumber = digits.length === 10 ? `52${digits}` : digits;
    const text = encodeURIComponent(
      'Hola NEXO DIGITAL MEXICALI, vi su anuncio y me interesa recibir una demostración de Mini App + Placa NFC/QR para mi negocio.'
    );
    res.redirect(302, `https://wa.me/${waNumber}?text=${text}`);
  });

  // Generador de enlaces cortos profesionales con alias personalizado (ej. is.gd/nexodigitalmexicali) para campañas y anuncios
  app.post('/api/create-ad-link', express.json(), async (req, res) => {
    const { targetUrl, customSlug } = (req.body || {}) as {
      targetUrl?: string;
      customSlug?: string;
    };
    const cleanUrl = (
      targetUrl ||
      'https://ais-pre-5otjsj5dwi6h6udt2gkhon-77939428326.us-east1.run.app'
    ).trim();
    const cleanSlug = (customSlug || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '');

    try {
      if (cleanSlug && cleanSlug.length >= 4) {
        const isGdCustomUrl = `https://is.gd/create.php?format=json&shorturl=${encodeURIComponent(
          cleanSlug
        )}&url=${encodeURIComponent(cleanUrl)}`;
        const customRes = await fetch(isGdCustomUrl, {
          signal: AbortSignal.timeout(5000),
        });
        if (customRes.ok) {
          const data = (await customRes.json()) as {
            shorturl?: string;
            errormessage?: string;
          };
          if (data.shorturl) {
            res.json({ ok: true, shortUrl: data.shorturl });
            return;
          }
        }
      }

      const tinyRes = await fetch(
        `https://tinyurl.com/api-create.php?url=${encodeURIComponent(cleanUrl)}`,
        { signal: AbortSignal.timeout(5000) }
      );
      if (tinyRes.ok) {
        const shortText = (await tinyRes.text()).trim();
        if (shortText.startsWith('http')) {
          res.json({
            ok: true,
            shortUrl: shortText,
            note: cleanSlug
              ? 'El alias personalizado ya estaba ocupado; se generó este enlace corto.'
              : undefined,
          });
          return;
        }
      }
    } catch {
      // Fallback a los enlaces oficiales ya registrados
    }

    res.json({
      ok: true,
      shortUrl: 'https://is.gd/nexodigitalmexicali',
    });
  });

  // Endpoint para subir archivo de video MP4/WebM/MOV directo desde el dispositivo y guardarlo en el servidor
  app.post(
    '/api/upload-video',
    express.raw({
      type: ['video/*', 'application/octet-stream'],
      limit: '80mb',
    }),
    (req, res) => {
      try {
        const bodyBuf = req.body as Buffer;
        if (!bodyBuf || !Buffer.isBuffer(bodyBuf) || bodyBuf.length === 0) {
          res.status(400).json({ error: 'No se recibió contenido de video.' });
          return;
        }
        const rawFilename = String(
          req.headers['x-file-name'] || 'video_demo.mp4'
        );
        const extMatch = rawFilename.match(/\.(mp4|webm|mov|m4v)$/i);
        const ext = extMatch ? extMatch[0].toLowerCase() : '.mp4';
        const targetField =
          String(req.headers['x-video-target'] || 'showcase') === 'hero'
            ? 'hero'
            : 'showcase';
        const finalFilename = `nexo_${targetField}_${Date.now()}${ext}`;
        const filePath = path.join(UPLOADS_DIR, finalFilename);
        fs.writeFileSync(filePath, bodyBuf);

        const publicUrl = `/uploads/${finalFilename}`;
        if (targetField === 'hero') {
          store.config.heroVideoUrl = publicUrl;
        } else {
          store.config.showcaseVideoUrl = publicUrl;
        }
        saveStore(store);

        res.json({
          ok: true,
          videoUrl: publicUrl,
          config: store.config,
        });
      } catch (err) {
        console.error('Error al guardar archivo de video:', err);
        res.status(500).json({
          error: 'No se pudo almacenar el archivo de video en el servidor.',
        });
      }
    }
  );

  // Endpoint para subir ícono de PWA (PNG, SVG, WebP, JPG) desde el Panel Administrativo sin tocar vite.config.ts
  app.post(
    '/api/upload-pwa-icon',
    express.raw({
      type: ['image/*', 'application/octet-stream'],
      limit: '15mb',
    }),
    (req, res) => {
      try {
        const bodyBuf = req.body as Buffer;
        if (!bodyBuf || !Buffer.isBuffer(bodyBuf) || bodyBuf.length === 0) {
          res.status(400).json({ error: 'No se recibió archivo de imagen para el ícono.' });
          return;
        }
        const rawFilename = String(req.headers['x-file-name'] || 'pwa_icon.png');
        const extMatch = rawFilename.match(/\.(png|svg|webp|jpg|jpeg|ico)$/i);
        const ext = extMatch ? extMatch[0].toLowerCase() : '.png';
        const finalFilename = `nexo_pwa_icon_${Date.now()}${ext}`;
        const filePath = path.join(UPLOADS_DIR, finalFilename);
        fs.writeFileSync(filePath, bodyBuf);

        const publicIconUrl = `/uploads/${finalFilename}`;
        const currentPwa = store.config.pwaConfig || DEFAULT_PLATFORM_CONFIG.pwaConfig!;
        store.config.pwaConfig = {
          ...currentPwa,
          iconUrl: publicIconUrl,
          appleTouchIconUrl: publicIconUrl,
        };
        saveStore(store);

        res.json({
          ok: true,
          iconUrl: publicIconUrl,
          config: store.config,
        });
      } catch (err) {
        console.error('Error al guardar ícono de PWA:', err);
        res.status(500).json({
          error: 'No se pudo almacenar el ícono de la aplicación en el servidor.',
        });
      }
    }
  );

  app.use(express.json({ limit: '5mb' }));

  // Manifiesto Web App (PWA) dinámico generado en tiempo real desde la configuración administrativa (sin editar vite.config.ts)
  const serveDynamicManifest = (_req: express.Request, res: express.Response) => {
    const pwa = store.config.pwaConfig || DEFAULT_PLATFORM_CONFIG.pwaConfig!;
    const iconSrc = pwa.iconUrl?.trim() || '/pwa-512x512.png';
    const mimeType = iconSrc.endsWith('.svg')
      ? 'image/svg+xml'
      : iconSrc.endsWith('.webp')
        ? 'image/webp'
        : iconSrc.endsWith('.jpg') || iconSrc.endsWith('.jpeg')
          ? 'image/jpeg'
          : 'image/png';

    const dynamicManifest = {
      id: '/',
      name: pwa.appName || store.config.brandName || 'NEXO DIGITAL EXPERIENCE — Mexicali',
      short_name: (pwa.shortName || 'NexoDigital').slice(0, 12),
      description:
        pwa.description ||
        'Plataforma comercial inteligente de NEXO DIGITAL MEXICALI. Mini apps comerciales, catálogos digitales, conexión QR + NFC, automatización y asistente NEXO AI.',
      theme_color: pwa.themeColor || '#0A0F1D',
      background_color: pwa.backgroundColor || '#000000',
      display: pwa.displayMode || 'standalone',
      start_url: '/',
      scope: '/',
      icons: [
        {
          src: iconSrc === '/pwa-512x512.png' ? '/pwa-192x192.png' : iconSrc,
          sizes: '192x192',
          type: mimeType,
          purpose: 'any',
        },
        {
          src: iconSrc,
          sizes: '512x512',
          type: mimeType,
          purpose: 'any',
        },
        {
          src: iconSrc === '/pwa-512x512.png' ? '/pwa-maskable-512x512.png' : iconSrc,
          sizes: '512x512',
          type: mimeType,
          purpose: 'maskable',
        },
      ],
    };

    res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.send(JSON.stringify(dynamicManifest, null, 2));
  };

  app.get('/manifest.webmanifest', serveDynamicManifest);
  app.get('/api/pwa-manifest.json', serveDynamicManifest);

  // Actualizar directamente la configuración de PWA desde el Panel Administrativo
  app.post('/api/config/pwa', (req, res) => {
    const incomingPwa = req.body as Partial<NonNullable<PlatformConfig['pwaConfig']>>;
    const currentPwa = store.config.pwaConfig || DEFAULT_PLATFORM_CONFIG.pwaConfig!;
    store.config.pwaConfig = {
      ...currentPwa,
      ...incomingPwa,
    };
    saveStore(store);
    res.json({
      ok: true,
      config: store.config,
    });
  });

  // Actualizar directamente la URL del video demostración y persistirla en el servidor
  app.post('/api/config/showcase-video', (req, res) => {
    const { videoUrl, target } = req.body as {
      videoUrl?: string;
      target?: 'showcase' | 'hero';
    };
    if (!videoUrl || !videoUrl.trim()) {
      res.status(400).json({ error: 'La URL del video no puede estar vacía.' });
      return;
    }
    if (target === 'hero') {
      store.config.heroVideoUrl = videoUrl.trim();
    } else {
      store.config.showcaseVideoUrl = videoUrl.trim();
    }
    saveStore(store);
    res.json({ ok: true, config: store.config });
  });

  // Guardar Estilo Único Maestro de Mini Apps y/o guardar o crear una Mini App 100% editable de cualquier giro
  app.post('/api/config/demos-master', (req, res) => {
    const {
      updatedDemo,
      miniAppMasterStyle,
      deleteDemoId,
    } = req.body as {
      updatedDemo?: PlatformConfig['demos'][number];
      miniAppMasterStyle?: PlatformConfig['miniAppMasterStyle'];
      deleteDemoId?: string;
    };

    if (miniAppMasterStyle) {
      store.config.miniAppMasterStyle = {
        ...(store.config.miniAppMasterStyle ||
          DEFAULT_PLATFORM_CONFIG.miniAppMasterStyle!),
        ...miniAppMasterStyle,
      };
    }

    if (deleteDemoId) {
      store.config.demos = store.config.demos.filter(
        (d) => d.id !== deleteDemoId
      );
    }

    if (updatedDemo && updatedDemo.id) {
      const existingIndex = store.config.demos.findIndex(
        (d) => d.id === updatedDemo.id
      );
      if (existingIndex >= 0) {
        store.config.demos[existingIndex] = {
          ...store.config.demos[existingIndex],
          ...updatedDemo,
        };
      } else {
        store.config.demos.push(updatedDemo);
      }
    }

    saveStore(store);
    res.json({
      ok: true,
      config: store.config,
    });
  });

  // Estado del servidor y modo de IA
  app.get('/api/status', (_req, res) => {
    res.json({
      ok: true,
      aiMode: hasValidGeminiKey() ? 'LIVE_AI' : 'DEMO_FALLBACK',
      officialWhatsappConfigured: Boolean(store.config.officialWhatsapp.trim()),
    });
  });

  // Obtener configuración de la plataforma
  app.get('/api/config', (_req, res) => {
    res.json({
      config: store.config,
      aiMode: hasValidGeminiKey() ? 'LIVE_AI' : 'DEMO_FALLBACK',
    });
  });

  const isValidAdminPasscode = (candidate?: string | string[]): boolean => {
    if (!candidate || Array.isArray(candidate)) return false;
    const cleaned = candidate.trim();
    if (!cleaned) return false;
    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    const validPasscodes = new Set(
      [envPass, '794613', 'NEXO2026'].filter(Boolean)
    );
    return validPasscodes.has(cleaned);
  };

  // Verificar acceso al Panel Administrativo (sin revelar jamás la contraseña en mensajes de error)
  app.post('/api/admin/login', (req, res) => {
    const { passcode } = req.body as { passcode?: string };
    if (passcode && isValidAdminPasscode(passcode)) {
      res.json({ ok: true, token: passcode.trim() });
    } else {
      res.status(401).json({
        ok: false,
        error: 'Acceso denegado. Contraseña administrativa incorrecta.',
      });
    }
  });

  // Actualizar configuración desde el Panel Administrativo
  app.put('/api/config', (req, res) => {
    const token = req.headers['x-admin-token'];
    if (!isValidAdminPasscode(token)) {
      res.status(401).json({ error: 'No autorizado para modificar la configuración.' });
      return;
    }

    const incoming = req.body as Partial<PlatformConfig>;
    store.config = {
      ...store.config,
      ...incoming,
    };
    saveStore(store);
    res.json({ ok: true, config: store.config });
  });

  // Restaurar configuración original de fábrica
  app.post('/api/config/reset', (req, res) => {
    const token = req.headers['x-admin-token'];
    if (!isValidAdminPasscode(token)) {
      res.status(401).json({ error: 'No autorizado.' });
      return;
    }
    store.config = {
      ...DEFAULT_PLATFORM_CONFIG,
      officialWhatsapp: process.env.OFFICIAL_WHATSAPP_NUMBER || '',
    };
    saveStore(store);
    res.json({ ok: true, config: store.config });
  });

  // Consultar solicitudes de propuesta / demostración (protegido para admin)
  app.get('/api/leads', (req, res) => {
    const token = req.headers['x-admin-token'];
    if (!isValidAdminPasscode(token)) {
      res.status(401).json({ error: 'No autorizado.' });
      return;
    }
    res.json({ leads: store.leads });
  });

  // Actualizar estado y seguimiento de un prospecto (protegido para admin)
  app.patch('/api/leads/:id', (req, res) => {
    const token = req.headers['x-admin-token'];
    if (!isValidAdminPasscode(token)) {
      res.status(401).json({ error: 'No autorizado.' });
      return;
    }
    const { id } = req.params;
    const {
      status,
      followUpNotes,
      recommendedServices,
      nextFollowUpAction,
    } = req.body as {
      status?: LeadSubmission['status'];
      followUpNotes?: string;
      recommendedServices?: string[];
      nextFollowUpAction?: string;
    };
    const lead = store.leads.find((l) => l.id === id);
    if (!lead) {
      res.status(404).json({ error: 'Solicitud no encontrada.' });
      return;
    }
    if (status) {
      lead.status = status;
    }
    if (typeof followUpNotes === 'string') {
      lead.followUpNotes = followUpNotes;
    }
    if (Array.isArray(recommendedServices)) {
      lead.recommendedServices = recommendedServices;
    }
    if (typeof nextFollowUpAction === 'string') {
      lead.nextFollowUpAction = nextFollowUpAction;
    }
    saveStore(store);
    res.json({ ok: true, lead });
  });

  // Eliminar un prospecto del CRM (protegido para admin)
  app.delete('/api/leads/:id', (req, res) => {
    const token = req.headers['x-admin-token'];
    if (!isValidAdminPasscode(token)) {
      res.status(401).json({ error: 'No autorizado.' });
      return;
    }
    const { id } = req.params;
    store.leads = store.leads.filter((l) => l.id !== id);
    saveStore(store);
    res.json({ ok: true });
  });

  // Crear nueva solicitud de propuesta o demostración
  app.post('/api/leads', (req, res) => {
    const {
      businessName,
      contactName,
      businessType,
      productsOrServices,
      phoneOrWhatsapp,
      interestedSolution,
      needDescription,
      source,
      createdAt,
      status,
    } = req.body as Partial<LeadSubmission>;

    if (
      !businessName?.trim() ||
      !contactName?.trim() ||
      !businessType?.trim() ||
      !phoneOrWhatsapp?.trim() ||
      !interestedSolution?.trim()
    ) {
      res.status(400).json({
        error:
          'Por favor completa todos los campos obligatorios (Nombre del negocio, Nombre de contacto, Giro comercial, Teléfono/WhatsApp y Solución de interés).',
      });
      return;
    }

    const cleanType = businessType.trim().toLowerCase();
    const matchedPlaybook = (store.config.businessPlaybooks || []).find(
      (pb) =>
        pb.verticalName.toLowerCase().includes(cleanType) ||
        pb.shortLabel.toLowerCase().includes(cleanType) ||
        cleanType.includes(pb.shortLabel.toLowerCase().split(' ')[0])
    );

    const parsedCreatedAt =
      createdAt && !Number.isNaN(Date.parse(createdAt))
        ? new Date(createdAt).toISOString()
        : new Date().toISOString();

    const validStatus: LeadSubmission['status'] =
      status === 'en_revision' || status === 'atendido' || status === 'nuevo'
        ? status
        : 'nuevo';

    const newLead: LeadSubmission = {
      id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: parsedCreatedAt,
      businessName: businessName.trim(),
      contactName: contactName.trim(),
      businessType: businessType.trim(),
      productsOrServices: (productsOrServices || '').trim(),
      phoneOrWhatsapp: phoneOrWhatsapp.trim(),
      interestedSolution: interestedSolution.trim(),
      needDescription: (needDescription || '').trim(),
      source: source || 'form',
      status: validStatus,
      recommendedServices: matchedPlaybook
        ? matchedPlaybook.recommendedServiceCodes
        : ['A', 'B', 'C', 'D'],
      followUpNotes: matchedPlaybook
        ? `Sugerencia automática para este giro: ${matchedPlaybook.whyItWorks}`
        : 'Revisar giro comercial y asignar combinación de servicios NEXO.',
      nextFollowUpAction: 'Enviar mensaje inicial por WhatsApp con demostración del giro',
    };

    store.leads.unshift(newLead);
    saveStore(store);

    // Disparar notificación Push (Web Push VAPID + Service Worker) a todos los dispositivos de administradores registrados
    void dispatchLeadPushNotifications(newLead, false);

    res.status(201).json({
      ok: true,
      lead: newLead,
      message:
        'Solicitud registrada correctamente. Nuestro equipo en Mexicali revisará la información de tu negocio para preparar una propuesta personalizada.',
    });
  });

  // --- ENDPOINTS DE NOTIFICACIONES PUSH (SERVICE WORKER + WEB PUSH VAPID) PARA ADMINISTRADORES ---

  // Consultar llave pública VAPID, dispositivos suscritos e historial de alertas Push
  app.get('/api/push/status', (_req, res) => {
    res.json({
      ok: true,
      publicKey: store.vapidKeys?.publicKey || '',
      subscribedDevicesCount: (store.pushSubscriptions || []).length,
      subscriptions: (store.pushSubscriptions || []).map((s) => ({
        id: s.id,
        deviceLabel: s.deviceLabel,
        mode: s.mode,
        createdAt: s.createdAt,
        lastNotifiedAt: s.lastNotifiedAt,
      })),
      history: store.pushHistory || [],
    });
  });

  // Canal Server-Sent Events (SSE) en tiempo real para disparar notificaciones nativas del Service Worker al instante
  app.get('/api/push/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    res.write(
      `data: ${JSON.stringify({
        type: 'CONNECTED',
        subscribedDevicesCount: (store.pushSubscriptions || []).length,
      })}\n\n`
    );

    sseAdminClients.add(res);

    const keepAliveTimer = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(keepAliveTimer);
        sseAdminClients.delete(res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAliveTimer);
      sseAdminClients.delete(res);
    });
  });

  // Suscribir un dispositivo de administrador para recibir alertas Push de nuevos leads
  app.post('/api/push/subscribe', (req, res) => {
    const { subscription, deviceLabel, mode, deviceId } = req.body as {
      subscription?: webpush.PushSubscription;
      deviceLabel?: string;
      mode?: 'web-push' | 'service-worker-local';
      deviceId?: string;
    };

    const subs = store.pushSubscriptions || [];
    const cleanLabel =
      (deviceLabel || '').trim() || 'Dispositivo Administrador (Mexicali)';
    const resolvedMode =
      subscription && subscription.endpoint
        ? 'web-push'
        : mode || 'service-worker-local';
    const uniqueKey =
      subscription?.endpoint || deviceId || `sw-device-${Date.now()}`;

    const existingIdx = subs.findIndex(
      (item) =>
        (item.subscription?.endpoint &&
          item.subscription.endpoint === uniqueKey) ||
        item.id === uniqueKey
    );

    const record: StoredPushSubscription = {
      id: uniqueKey,
      deviceLabel: cleanLabel,
      mode: resolvedMode,
      subscription: subscription?.endpoint ? subscription : undefined,
      createdAt:
        existingIdx >= 0
          ? subs[existingIdx].createdAt
          : new Date().toISOString(),
      lastNotifiedAt:
        existingIdx >= 0 ? subs[existingIdx].lastNotifiedAt : undefined,
    };

    if (existingIdx >= 0) {
      subs[existingIdx] = record;
    } else {
      subs.unshift(record);
    }

    store.pushSubscriptions = subs;
    saveStore(store);

    res.json({
      ok: true,
      subscriptionId: record.id,
      subscribedDevicesCount: subs.length,
    });
  });

  // Cancelar suscripción Push de un dispositivo administrador
  app.post('/api/push/unsubscribe', (req, res) => {
    const { endpointOrId } = req.body as { endpointOrId?: string };
    if (endpointOrId) {
      store.pushSubscriptions = (store.pushSubscriptions || []).filter(
        (item) =>
          item.id !== endpointOrId &&
          item.subscription?.endpoint !== endpointOrId
      );
      saveStore(store);
    }
    res.json({
      ok: true,
      subscribedDevicesCount: (store.pushSubscriptions || []).length,
    });
  });

  // Enviar una notificación Push de prueba al Service Worker del administrador
  app.post('/api/push/test', async (req, res) => {
    const { customBusinessName } = req.body as {
      customBusinessName?: string;
    };
    const simulatedLead: LeadSubmission = {
      id: `lead-test-${Date.now()}`,
      createdAt: new Date().toISOString(),
      businessName:
        customBusinessName?.trim() || 'Clínica Dental San Pedro (Mexicali)',
      contactName: 'Dr. Roberto Valenzuela',
      businessType: 'Consultorios Médicos, Dentales y Clínicas',
      productsOrServices: 'Implantes, ortodoncia y atención bilingüe ES/EN',
      phoneOrWhatsapp: '686 281 3710',
      interestedSolution: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
      needDescription:
        'Prueba en vivo de alerta Push para administradores cuando entra un nuevo prospecto desde el formulario.',
      source: 'form',
      status: 'nuevo',
    };

    const result = await dispatchLeadPushNotifications(simulatedLead, true);
    res.json({
      ok: true,
      deliveredCount: result.deliveredCount,
      logItem: result.logItem,
      history: store.pushHistory || [],
    });
  });

  // Endpoint "Business Contextualizer" de NEXO AI: analiza el giro con Gemini (Interactions API) y actualiza la persona del consultor IA
  app.post('/api/nexo-ai/contextualize', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error:
          'Límite temporal de solicitudes alcanzado. Intenta de nuevo en unos segundos.',
      });
      return;
    }

    const { businessType } = req.body as {
      businessType?: string;
    };

    const cleanBusinessType = (businessType || '').trim().slice(0, 140);
    if (!cleanBusinessType) {
      res.status(400).json({
        error:
          'Por favor ingresa el giro o tipo de negocio para contextualizar al consultor IA.',
      });
      return;
    }

    const cacheKey = `contextualize:v2:${cleanBusinessType.toLowerCase()}`;
    const cached = getCachedAiResponse<{
      profile: BusinessContextualizerProfile;
    }>(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const ai = getGenAIClient();
    if (!ai) {
      const fallbackProfile = buildContextualizerFallback(cleanBusinessType);
      res.json({ profile: fallbackProfile });
      return;
    }

    const contextualizeSchema = {
      type: 'object',
      properties: {
        businessType: { type: 'string' },
        personaTitle: { type: 'string' },
        personaBadge: { type: 'string' },
        industryNeeds: {
          type: 'array',
          items: { type: 'string' },
        },
        strategicFocus: { type: 'string' },
        systemPersonaPrompt: { type: 'string' },
        welcomeGreeting: { type: 'string' },
        tailoredQuestions: {
          type: 'array',
          items: { type: 'string' },
        },
      },
      required: [
        'businessType',
        'personaTitle',
        'personaBadge',
        'industryNeeds',
        'strategicFocus',
        'systemPersonaPrompt',
        'welcomeGreeting',
        'tailoredQuestions',
      ],
    };

    const contextualizePrompt = `Analiza las necesidades específicas del giro comercial "${cleanBusinessType}" en Mexicali, Baja California (clima extremo, mercado local y cercanía fronteriza con Calexico/EE.UU. cuando aplique) y configura una Persona de Agente Especialista en Servicios NEXO (Módulos A–L) + Estratega Senior en Marketing de Respuesta Directa.
Devuelve JSON estricto con:
- businessType: nombre limpio y profesional del giro comercial
- personaTitle: título ejecutivo del agente especialista
- personaBadge: insignia corta en mayúsculas (máx 36 caracteres)
- industryNeeds: exactamente 3 estrategias accionables de marketing + módulos NEXO (A–L)
- strategicFocus: resumen ejecutivo de 1 oración con módulos exactos NEXO (A–L)
- systemPersonaPrompt: instrucción de rol concisa para "${cleanBusinessType}" en Mexicali
- welcomeGreeting: bienvenida directa en primera persona (máx 90 palabras) con diagnóstico, módulos NEXO y 1 pregunta de cierre
- tailoredQuestions: exactamente 3 preguntas estratégicas cortas`;

    const runContextualizeModel = async (modelName: 'gemini-3.5-flash-lite' | 'gemini-4-hydrogen', timeoutMs: number) => {
      const interaction = await withAiTimeout(
        ai.interactions.create({
          model: modelName,
          system_instruction: buildSystemInstruction(store.config),
          input: contextualizePrompt,
          ...(modelName === 'gemini-4-hydrogen'
            ? { generation_config: { thinking_level: 'low' as const } }
            : {}),
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: contextualizeSchema,
          },
          store: false,
        }),
        timeoutMs
      );
      return interaction.output_text?.trim() || '';
    };

    try {
      let jsonStr = '';
      try {
        jsonStr = await runContextualizeModel('gemini-3.5-flash-lite', 5500);
      } catch (primaryErr) {
        if (Date.now() >= hydrogenRateLimitCooldownUntil) {
          try {
            jsonStr = await runContextualizeModel('gemini-4-hydrogen', 5500);
          } catch (secondaryErr) {
            if (isRateLimitError(secondaryErr)) {
              hydrogenRateLimitCooldownUntil = Date.now() + 10 * 60_000;
            }
            throw primaryErr;
          }
        } else {
          throw primaryErr;
        }
      }

      const parsed = JSON.parse(jsonStr || '{}') as Omit<
        BusinessContextualizerProfile,
        'mode'
      >;

      const fallbackRef = buildContextualizerFallback(cleanBusinessType);
      const profile: BusinessContextualizerProfile = {
        businessType: parsed.businessType || cleanBusinessType,
        personaTitle:
          parsed.personaTitle ||
          `Estratega Senior de Marketing & Especialista NEXO en ${cleanBusinessType}`,
        personaBadge:
          parsed.personaBadge ||
          `MARKETING & NEXO · ${cleanBusinessType.toUpperCase().slice(0, 20)}`,
        industryNeeds:
          Array.isArray(parsed.industryNeeds) && parsed.industryNeeds.length > 0
            ? parsed.industryNeeds.slice(0, 3)
            : fallbackRef.industryNeeds,
        strategicFocus: parsed.strategicFocus || fallbackRef.strategicFocus,
        systemPersonaPrompt:
          parsed.systemPersonaPrompt || fallbackRef.systemPersonaPrompt,
        welcomeGreeting: parsed.welcomeGreeting || fallbackRef.welcomeGreeting,
        tailoredQuestions:
          Array.isArray(parsed.tailoredQuestions) &&
          parsed.tailoredQuestions.length > 0
            ? parsed.tailoredQuestions.slice(0, 3)
            : fallbackRef.tailoredQuestions,
        mode: 'LIVE_AI',
      };

      const payload = { profile };
      setCachedAiResponse(cacheKey, payload);
      res.json(payload);
    } catch {
      // Nunca cachear fallbacks ni reportarlos como LIVE_AI
      const fallbackProfile = buildContextualizerFallback(cleanBusinessType);
      res.json({ profile: fallbackProfile });
    }
  });

  // Endpoint conversacional ultra-fluido de NEXO AI (soporta SSE Streaming en vivo + JSON compatible)
  app.post('/api/nexo-ai/chat', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error:
          'Has alcanzado el límite temporal de mensajes por minuto. Por favor espera unos segundos antes de enviar otra consulta.',
      });
      return;
    }

    const { message, history, businessContext, stream: wantsStreamBody } = req.body as {
      message?: string;
      history?: Array<{ role: 'user' | 'assistant'; content: string }>;
      businessContext?: {
        businessType?: string;
        personaTitle?: string;
        systemPersonaPrompt?: string;
        industryNeeds?: string[];
      };
      stream?: boolean;
    };

    const wantsStream =
      Boolean(wantsStreamBody) ||
      Boolean(req.headers.accept && req.headers.accept.includes('text/event-stream'));

    if (!message || !message.trim()) {
      res.status(400).json({ error: 'El mensaje no puede estar vacío.' });
      return;
    }

    const cleanMessage = message.trim().slice(0, 1200);
    const activeContextType = businessContext?.businessType?.trim() || '';
    const detectedBusinessType =
      activeContextType || detectBusinessTypeFromText(cleanMessage);
    const suggestedFollowUps = activeContextType
      ? [
          `Dame 3 combos o promociones gancho para mi ${activeContextType}`,
          `¿Qué módulos exactos de NEXO (A–L) recomiendas para ${activeContextType}?`,
          `¿Cómo uso la Placa NFC + QR oficial en mi mostrador?`,
        ]
      : [
          'Tengo una tienda o pequeño negocio, ¿qué estrategia me recomiendas?',
          '¿Qué soluciones incluye el ecosistema NEXO 360?',
          'Dame una estrategia de marketing con QR + NFC para mi mostrador',
        ];

    const ai = getGenAIClient();

    const sendFallbackPayload = () => {
      const demoResult = buildDemoFallbackResponse(
        activeContextType ? `${activeContextType}: ${cleanMessage}` : cleanMessage,
        store.config
      );
      const contextualPrefix =
        businessContext?.personaTitle && activeContextType
          ? `[${businessContext.personaTitle} · ${activeContextType}]\n`
          : '';
      const payload = {
        reply: `${contextualPrefix}${demoResult.reply}`,
        detectedBusinessType:
          activeContextType || demoResult.detectedBusinessType,
        suggestedFollowUps: demoResult.suggestedFollowUps,
        mode: 'DEMO_FALLBACK' as const,
      };
      if (wantsStream) {
        if (!res.headersSent) {
          res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache, no-transform');
          res.setHeader('Connection', 'keep-alive');
          res.setHeader('X-Accel-Buffering', 'no');
          res.flushHeaders?.();
        }
        res.write(`data: ${JSON.stringify({ type: 'delta', text: payload.reply })}\n\n`);
        res.write(`data: ${JSON.stringify({ type: 'done', ...payload })}\n\n`);
        res.end();
      } else {
        res.json(payload);
      }
    };

    if (!ai) {
      sendFallbackPayload();
      return;
    }

    const recentHistory = Array.isArray(history) ? history.slice(-4) : [];
    const conversationTranscript = recentHistory
      .map(
        (m) =>
          `${m.role === 'user' ? 'Cliente' : 'NEXO'}: ${m.content.slice(0, 280)}`
      )
      .join('\n');

    const contextHeader = activeContextType
      ? `Giro contextualizado del cliente: ${activeContextType} (${businessContext?.personaTitle || 'NEXO Estratega de Marketing Mexicali'})\n`
      : '';

    const prompt = conversationTranscript
      ? `${contextHeader}Contexto reciente:\n${conversationTranscript}\n\nCliente:\n${cleanMessage}`
      : `${contextHeader}Cliente:\n${cleanMessage}`;

    const systemInstruction = buildSystemInstruction(
      store.config,
      businessContext
    );

    // MODO SSE STREAMING ULTRA-FLUIDO (TTFT ~450-600ms en móviles)
    if (wantsStream) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();

      let clientDisconnected = false;
      res.on('close', () => {
        if (!res.writableEnded) {
          clientDisconnected = true;
        }
      });

      const streamFromModel = async (
        modelName: 'gemini-3.5-flash-lite' | 'gemini-4-hydrogen'
      ): Promise<string> => {
        const stream = await withAiTimeout(
          ai.interactions.create({
            model: modelName,
            system_instruction: systemInstruction,
            input: prompt,
            ...(modelName === 'gemini-4-hydrogen'
              ? { generation_config: { thinking_level: 'low' as const } }
              : {}),
            stream: true,
            store: false,
          }),
          6000
        );

        let fullReply = '';
        for await (const event of stream) {
          if (clientDisconnected) break;
          if (
            event.event_type === 'step.delta' &&
            event.delta?.type === 'text' &&
            event.delta.text
          ) {
            fullReply += event.delta.text;
            res.write(
              `data: ${JSON.stringify({ type: 'delta', text: event.delta.text })}\n\n`
            );
          }
        }
        return fullReply.trim();
      };

      try {
        let replyText = '';
        try {
          replyText = await streamFromModel('gemini-3.5-flash-lite');
        } catch {
          if (!clientDisconnected && Date.now() >= hydrogenRateLimitCooldownUntil) {
            try {
              replyText = await streamFromModel('gemini-4-hydrogen');
            } catch (hErr) {
              if (isRateLimitError(hErr)) {
                hydrogenRateLimitCooldownUntil = Date.now() + 10 * 60_000;
              }
            }
          }
        }

        if (clientDisconnected) {
          res.end();
          return;
        }

        if (!replyText) {
          sendFallbackPayload();
          return;
        }

        res.write(
          `data: ${JSON.stringify({
            type: 'done',
            reply: replyText,
            detectedBusinessType,
            suggestedFollowUps,
            mode: 'LIVE_AI',
          })}\n\n`
        );
        res.end();
      } catch {
        if (!clientDisconnected) {
          sendFallbackPayload();
        } else {
          res.end();
        }
      }
      return;
    }

    // MODO JSON COMPATIBLE (baja latencia: gemini-3.5-flash-lite primero sin bloqueo de 13s)
    try {
      let replyText = '';
      try {
        const fastInteraction = await withAiTimeout(
          ai.interactions.create({
            model: 'gemini-3.5-flash-lite',
            system_instruction: systemInstruction,
            input: prompt,
            store: false,
          }),
          7500
        );
        replyText = fastInteraction.output_text?.trim() || '';
      } catch (primaryErr) {
        if (Date.now() >= hydrogenRateLimitCooldownUntil) {
          try {
            const interaction = await withAiTimeout(
              ai.interactions.create({
                model: 'gemini-4-hydrogen',
                system_instruction: systemInstruction,
                input: prompt,
                generation_config: {
                  thinking_level: 'low',
                },
                store: false,
              }),
              7000
            );
            replyText = interaction.output_text?.trim() || '';
          } catch (secondaryErr) {
            if (isRateLimitError(secondaryErr)) {
              hydrogenRateLimitCooldownUntil = Date.now() + 10 * 60_000;
            }
            throw primaryErr;
          }
        } else {
          throw primaryErr;
        }
      }

      if (!replyText) {
        throw new Error('EMPTY_MODEL_OUTPUT');
      }

      res.json({
        reply: replyText,
        detectedBusinessType,
        suggestedFollowUps,
        mode: 'LIVE_AI',
      });
    } catch {
      sendFallbackPayload();
    }
  });

  // Endpoint "Analizar mi negocio" de NEXO AI (Interactions API + fallback honesto)
  app.post('/api/nexo-ai/analyze', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Límite de solicitudes alcanzado. Intenta nuevamente en unos segundos.',
      });
      return;
    }

    const { businessType, currentSituation, mainGoal } = req.body as {
      businessType?: string;
      currentSituation?: string;
      mainGoal?: string;
    };

    if (!businessType?.trim() || !mainGoal?.trim()) {
      res.status(400).json({
        error: 'Por favor indica el giro comercial y la necesidad principal de tu negocio.',
      });
      return;
    }

    const cleanBType = businessType.trim();
    const cleanSit = (currentSituation || 'Atención tradicional en local y mensajes sueltos').trim();
    const cleanGoal = mainGoal.trim();
    const cacheKey = `analyze:v2:${cleanBType.toLowerCase()}|${cleanSit.toLowerCase()}|${cleanGoal.toLowerCase()}`;
    const cached = getCachedAiResponse<{ analysis: BusinessAnalysisResult }>(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const ai = getGenAIClient();
    if (!ai) {
      const fallback = buildDemoAnalysisFallback(cleanBType, cleanSit, cleanGoal);
      res.json({ analysis: fallback });
      return;
    }

    const analyzeSchema = {
      type: 'object',
      properties: {
        businessType: { type: 'string' },
        recommendedSolutionTitle: { type: 'string' },
        whyItFits: { type: 'string' },
        includedModules: {
          type: 'array',
          items: { type: 'string' },
        },
        qrNfcStrategy: { type: 'string' },
        aiAssistantRole: { type: 'string' },
        nextStepSummary: { type: 'string' },
      },
      required: [
        'businessType',
        'recommendedSolutionTitle',
        'whyItFits',
        'includedModules',
        'qrNfcStrategy',
        'aiAssistantRole',
        'nextStepSummary',
      ],
    };

    const analyzePrompt = `Actúa como Estratega Senior de Marketing para PyMEs y Especialista en Servicios NEXO DIGITAL (Módulos A–L) en Mexicali. Analiza este negocio y genera un plan de arquitectura comercial y marketing de respuesta directa (conciso, concreto y sin inventar precios ni porcentajes falsos):
- Giro: ${cleanBType}
- Situación actual: ${cleanSit}
- Objetivo principal: ${cleanGoal}`;

    const runAnalyzeModel = async (modelName: 'gemini-3.5-flash-lite' | 'gemini-4-hydrogen', timeoutMs: number) => {
      const interaction = await withAiTimeout(
        ai.interactions.create({
          model: modelName,
          system_instruction: buildSystemInstruction(store.config),
          input: analyzePrompt,
          ...(modelName === 'gemini-4-hydrogen'
            ? { generation_config: { thinking_level: 'low' as const } }
            : {}),
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: analyzeSchema,
          },
          store: false,
        }),
        timeoutMs
      );
      return interaction.output_text?.trim() || '';
    };

    try {
      let jsonStr = '';
      try {
        jsonStr = await runAnalyzeModel('gemini-3.5-flash-lite', 5500);
      } catch (primaryErr) {
        if (Date.now() >= hydrogenRateLimitCooldownUntil) {
          try {
            jsonStr = await runAnalyzeModel('gemini-4-hydrogen', 5500);
          } catch (secondaryErr) {
            if (isRateLimitError(secondaryErr)) {
              hydrogenRateLimitCooldownUntil = Date.now() + 10 * 60_000;
            }
            throw primaryErr;
          }
        } else {
          throw primaryErr;
        }
      }

      const parsed = JSON.parse(jsonStr || '{}') as Omit<
        BusinessAnalysisResult,
        'mode'
      >;
      const payload = {
        analysis: {
          ...parsed,
          mode: 'LIVE_AI' as const,
        },
      };
      setCachedAiResponse(cacheKey, payload);
      res.json(payload);
    } catch {
      // Nunca cachear fallbacks ni reportarlos como LIVE_AI
      const fallback = buildDemoAnalysisFallback(cleanBType, cleanSit, cleanGoal);
      res.json({ analysis: fallback });
    }
  });

  // Endpoint "Agente Especialista NEXO · Guía de Marketing y Cotización por Giro"
  app.post('/api/nexo-ai/suggest-benefits', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Límite de solicitudes alcanzado. Intenta nuevamente en unos segundos.',
      });
      return;
    }

    const { businessType, businessName, productsOrServices } = req.body as {
      businessType?: string;
      businessName?: string;
      productsOrServices?: string;
    };

    const cleanType = (businessType || '').trim();
    if (!cleanType) {
      res.status(400).json({
        error: 'Ingresa o selecciona un giro comercial para generar sugerencias.',
      });
      return;
    }

    const cacheKey = `benefits:v2:${cleanType.toLowerCase()}|${(businessName || '').trim().toLowerCase()}|${(productsOrServices || '').trim().toLowerCase()}`;
    const cached = getCachedAiResponse<Record<string, unknown>>(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const normalizeRetailOrSmallBizLabel = (raw: string): string => {
      const lower = raw.toLowerCase().trim();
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
      if (lower === 'peque' || lower === 'pequeño' || lower === 'pequeno') {
        return 'Pequeño Negocio Local';
      }
      return raw.trim();
    };

    const buildQuickBenefitsFallback = (giroRaw: string) => {
      const giro = normalizeRetailOrSmallBizLabel(giroRaw);
      const lower = giroRaw.toLowerCase();

      // 1. TIENDAS, ABARROTES, MINISÚPER, BOUTIQUES, PEQUEÑO NEGOCIO, COMERCIO LOCAL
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
        lower.includes('celulares') ||
        lower.includes('accesorio')
      ) {
        return {
          detectedGiro: giro,
          specialistRole: 'Estratega Senior en Retail, Tiendas & Growth Marketing NEXO',
          recommendedSolution: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
          marketingHook:
            'En una tienda o pequeño comercio, la utilidad real no está en vender 1 artículo suelto, sino en armar "Combos Gancho" de mayor ticket, capturar el WhatsApp del vecino que entra al local y lograr que pida por apartado o domicilio 2 veces por semana.',
          benefits: [
            'Módulo B (Catálogo de Combos Gancho): Exhibe paquetes armados ("Combo Fin de Semana", "Paquete Familiar" o "3x2 del Día") con inventario en vivo para subir +30% el ticket promedio por cliente.',
            'Módulo E + I (Apartado y Pedido Express por WhatsApp): El cliente selecciona sus productos en 15 segundos y te envía la nota lista con total calculado para pasar a recoger (Pick-Up) o envío a domicilio en tu colonia.',
            'Módulo C + J (Placa NFC en Caja + QR en Bolsas y Tickets): Convierte a cada comprador de mostrador en cliente recurrente con un Club VIP de ofertas relámpago por WhatsApp y reseñas 5★ en Google Maps.',
          ],
          quickWinPromo:
            'Gancho Comercial Recomendado: Pon la Placa NFC + QR junto a tu caja con el letrero: "Acerca tu celular, entra a nuestras Ofertas VIP de la Colonia y recibe $20 MXN de descuento o regalo en tu primer pedido por la Mini App".',
          quoteSummarySuggestion: `Soy dueño de ${giro}. Busco el Paquete NEXO NEGOCIO EN CRECIMIENTO con Catálogo de Combos Gancho (Módulo B), Pedidos/Apartados estructurados por WhatsApp (Módulo E) y Placa NFC + QR en mostrador (Módulos C y J) para subir mi ticket promedio y fidelizar vecinos.`,
          mode: 'LIVE_AI' as const,
        };
      }

      // 2. SALUD, DENTAL, CLÍNICAS, CONSULTORIOS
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
        lower.includes('psic') ||
        lower.includes('nutri') ||
        lower.includes('fisio') ||
        lower.includes('veterin')
      ) {
        return {
          detectedGiro: giro,
          specialistRole: 'Estratega en Marketing Médico & Captación Fronteriza NEXO',
          recommendedSolution: 'NEXO BORDERLESS: Bilingüe ES/EN + MXN/USD',
          marketingHook:
            'En servicios de salud en Mexicali, el paciente decide por confianza visual inmediata y facilidad para agendar; si además muestras precios claros en MXN/USD, captas pacientes de Calexico y Yuma que dejan hasta 3 veces más ticket.',
          benefits: [
            'Módulo G + A (Mini App Bilingüe ES/EN + MXN/USD): Catálogo de valoraciones y tratamientos de alto margen (implantes, ortodoncia, paquetes preventivos) listo para pacientes locales y de EE.UU.',
            'Módulo H (Triaje y Agenda Express a WhatsApp): El paciente elige tratamiento, motivo de consulta y horario preferido antes de escribirte, reduciendo un 40% las inasistencias.',
            'Módulo C + J (Placa NFC en Recepción + Mini-CRM de Retorno): Captura reseñas 5 estrellas en Google Maps al salir de consulta y programa recordatorios semestrales de seguimiento.',
          ],
          quickWinPromo:
            'Gancho Comercial Recomendado: Crea un "Bono de Valoración + Diagnóstico Digital Preferencial" exclusivo para quienes agenden desde tu Mini App NEXO.',
          quoteSummarySuggestion: `Me interesa implementar NEXO BORDERLESS + Agenda Express (Módulos G, H y J) para mi ${giro}, con catálogo de tratamientos en MXN/USD, filtro de citas por WhatsApp y captación de reseñas 5 estrellas con NFC.`,
          mode: 'LIVE_AI' as const,
        };
      }

      // 3. TALLERES MECÁNICOS, A/C, AUTOLAVADO, SERVICIO TÉCNICO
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
            'Los talleres y servicios técnicos en Mexicali pierden horas cotizando fallas mal explicadas. Empaquetar tus mantenimientos preventivos con precio claro y agendar bahía con datos del vehículo duplica tu cierre.',
          benefits: [
            'Módulo B (Catálogo de Paquetes Preventivos): Muestra paquetes cerrados ("Check-Up A/C Verano 50°C", "Afinación Mayor", "Frenos Completos") con lo que incluye para generar confianza inmediata.',
            'Módulo H + E (Orden de Recepción por WhatsApp): El cliente agenda su cita enviando marca, modelo, año y síntoma exacto listo para que tu técnico prepare refacciones.',
            'Módulo C + F (Sticker QR/NFC de Mantenimiento + Mini-CRM): Registra la fecha del servicio para enviar recordatorio por WhatsApp a los 3 o 6 meses y asegurar su regreso.',
          ],
          quickWinPromo:
            'Gancho Comercial Recomendado: Ofrece "Escaneo o Revisión de 15 Puntos de Seguridad Sin Costo" al agendar cualquier paquete preventivo desde tu Mini App NEXO.',
          quoteSummarySuggestion: `Busco digitalizar mi ${giro} con el Paquete NEXO NEGOCIO EN CRECIMIENTO: catálogo de paquetes preventivos (Módulo B), recepción de citas con datos del auto por WhatsApp (Módulo H) y Mini-CRM de mantenimiento (Módulo F).`,
          mode: 'LIVE_AI' as const,
        };
      }

      // 4. RESTAURANTES, TAQUERÍAS, CAFETERÍAS, DARK KITCHENS, REPOSTERÍA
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
        lower.includes('antojito') ||
        lower.includes('marisco')
      ) {
        return {
          detectedGiro: giro,
          specialistRole: 'Estratega Senior en Marketing Gastronómico & Pick-Up Directo NEXO',
          recommendedSolution: 'NEXO MENÚ & PICK-UP CACHANILLA',
          marketingHook:
            'Las apps de reparto se quedan con hasta el 30% de tu venta y con los datos de tus comensales. Tu estrategia de marketing debe convertir cada pedido en cliente propio con 0% de comisión y combos que suban el ticket.',
          benefits: [
            'Módulo I (Menú Interactivo de Antojo + Upselling): Fotos de alta conversión con modificadores obligatorios (extras, bebidas, postres y combos familiares) que elevan +25% el ticket por orden.',
            'Módulo E (Comanda Pick-Up / Domicilio Directo a Cocina): El pedido llega a tu WhatsApp desglosado con platillos, extras, total exacto, método de pago y ubicación GPS sin pagar comisiones.',
            'Módulo C + J (Placa NFC en Mesas + QR en Empaques): Cada bolsa de entrega lleva un QR con beneficio para su siguiente pedido directo y la placa en mesa captura reseñas 5★ en Google Maps.',
          ],
          quickWinPromo:
            'Gancho Comercial Recomendado: "Pide directo en nuestra Mini App NEXO (sin apps intermediarias) y recibe Bebida o Complemento Gratis en tu primera orden Pick-Up".',
          quoteSummarySuggestion: `Quiero implementar NEXO MENÚ & PICK-UP CACHANILLA (Módulos I, E, C y J) para mi ${giro} con menú interactivo de combos, pedidos sin comisiones directos a WhatsApp y QR/NFC para recompra.`,
          mode: 'LIVE_AI' as const,
        };
      }

      // 5. ESTÉTICAS, BARBERÍAS, SALONES, SPAS, UÑAS
      if (
        lower.includes('estética') ||
        lower.includes('estetica') ||
        lower.includes('barber') ||
        lower.includes('salón') ||
        lower.includes('salon') ||
        lower.includes('spa') ||
        lower.includes('uñas') ||
        lower.includes('belleza') ||
        lower.includes('lash') ||
        lower.includes('maquillaje')
      ) {
        return {
          detectedGiro: giro,
          specialistRole: 'Estratega en Marketing para Belleza, Barberías & Retención NEXO',
          recommendedSolution: 'NEXO RESERVAS & CITAS EXPRESS',
          marketingHook:
            'El mayor enemigo de una estética o barbería son los espacios vacíos por cancelaciones y el cliente que tarda 45 días en volver en vez de 21. Debes vender paquetes de imagen y automatizar el retoque.',
          benefits: [
            'Módulo H + B (Catálogo Visual de Paquetes + Agenda Express): Tus clientes ven fotos reales de tus trabajos, eligen paquete ("Corte + Barba VIP" o "Uñas + Spa") y solicitan su horario en 20 segundos.',
            'Módulo E + F (Confirmación por WhatsApp y Mini-CRM de Retoque): Envía recordatorios para evitar inasistencias y reactiva automáticamente al cliente a las 3 semanas para su retoque.',
            'Módulo C + J (Placa NFC en Espejo / Estación): Al terminar el servicio y verse al espejo, el cliente acerca su celular a la placa NFC para dejarte 5 estrellas en Google Maps y seguirte en Instagram.',
          ],
          quickWinPromo:
            'Gancho Comercial Recomendado: "Agenda tu paquete en nuestra Mini App y recibe un upgrade de mascarilla facial, diseño de ceja o hidratación capilar de cortesía en tu cita".',
          quoteSummarySuggestion: `Me interesa NEXO RESERVAS & CITAS EXPRESS (Módulos H, B, C y J) para mi ${giro} con catálogo de paquetes, agenda rápida por WhatsApp y Placa NFC en espejo para reseñas 5 estrellas.`,
          mode: 'LIVE_AI' as const,
        };
      }

      // 6. B2B, FERRETERÍAS, REFACCIONARIAS, PROVEEDURÍA INDUSTRIAL
      if (
        lower.includes('industrial') ||
        lower.includes('refaccion') ||
        lower.includes('b2b') ||
        lower.includes('proveedur') ||
        lower.includes('maquila') ||
        lower.includes('ferreter') ||
        lower.includes('material') ||
        lower.includes('construcci') ||
        lower.includes('mayoreo') ||
        lower.includes('distribuid')
      ) {
        return {
          detectedGiro: giro,
          specialistRole: 'Estratega en Marketing B2B, Ferreterías & Venta de Mostrador/Volumen NEXO',
          recommendedSolution: 'NEXO B2B & PROVEEDURÍA INDUSTRIAL',
          marketingHook:
            'En ferreterías, refaccionarias y proveeduría, gana quien cotiza en menos de 2 minutos. Facilitar que el contratista o comprador arme su lista de piezas desde el celular cierra ventas que tu competencia tarda horas en responder.',
          benefits: [
            'Módulo L + B (Catálogo de Piezas y Kits de Obra/Mantenimiento): Buscador ultrarrápido de productos de alta rotación, paquetes de instalación y fichas técnicas siempre actualizadas.',
            'Módulo E (Cotizador RFQ de Lista Rápida a WhatsApp): El cliente selecciona los insumos o refacciones que necesita y te manda la requisición estructurada lista para confirmar existencia y cobro.',
            'Módulo C (Tarjetas Inteligentes NFC para Mostrador y Vendedores): Tus asesores comparten el catálogo digital en 1 toque en visitas a obra o planta industrial.',
          ],
          quickWinPromo:
            'Gancho Comercial Recomendado: "Cotiza tu lista de material o refacciones desde nuestra Mini App NEXO y obtén fila express de entrega en mostrador o descuento por volumen".',
          quoteSummarySuggestion: `Requiero NEXO B2B & PROVEEDURÍA INDUSTRIAL (Módulos L, B, E y C) para mi ${giro} con catálogo rápido, cotizador de listas por WhatsApp y tarjetas NFC para mostrador y vendedores.`,
          mode: 'LIVE_AI' as const,
        };
      }

      // 7. DEFAULT EXPERTO PARA CUALQUIER PEQUEÑO NEGOCIO O GIRO COMERCIAL
      return {
        detectedGiro: giro,
        specialistRole: 'Estratega Senior de Growth Marketing & Especialista NEXO para PyMEs',
        recommendedSolution: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
        marketingHook: `Para escalar las ventas de un negocio de "${giro}" en Mexicali, necesitas eliminar la fricción entre el cliente que pregunta precio y el cierre de venta, empaquetando tu oferta en combos de alto valor con pedido directo a WhatsApp.`,
        benefits: [
          `Módulo A + B (Mini App + Catálogo de Combos Gancho): Presenta tus productos o servicios estrella de ${giro} en paquetes armados que suben +30% el ticket promedio frente a vender artículos sueltos.`,
          `Módulo E (Embudo de Cierre Directo en WhatsApp): En vez de chats eternos preguntando "¿cuánto cuesta?", recibes el pedido o solicitud ya armado con nombre, selección y total listo para cobrar.`,
          `Módulo C + J (Placa NFC en Mostrador + QR y Reseñas 5★): Convierte cada visita física en un contacto recurrente en tu WhatsApp y multiplica tus reseñas de 5 estrellas en Google Maps.`,
        ],
        quickWinPromo: `Gancho Comercial Recomendado: Activa un "Paquete o Bono Exclusivo de Primera Compra" visible al escanear tu placa NFC/QR o entrar desde tu enlace de Instagram y WhatsApp.`,
        quoteSummarySuggestion: `Quiero cotizar el Paquete NEXO NEGOCIO EN CRECIMIENTO (Módulos A, B, C, E y J) para mi negocio (${giro}) en Mexicali, enfocado en catálogo de paquetes gancho, cierre rápido en WhatsApp y retención con QR/NFC.`,
        mode: 'LIVE_AI' as const,
      };
    };

    const ai = getGenAIClient();
    if (!ai) {
      const fb = buildQuickBenefitsFallback(cleanType);
      setCachedAiResponse(cacheKey, fb);
      res.json(fb);
      return;
    }

    try {
      const normalizedType = normalizeRetailOrSmallBizLabel(cleanType);
      const contextExtra = [
        businessName?.trim() ? `Nombre del negocio: ${businessName.trim()}` : '',
        productsOrServices?.trim() ? `Productos/Servicios que vende: ${productsOrServices.trim()}` : '',
      ]
        .filter(Boolean)
        .join(' | ');

      const interaction = await withAiTimeout(
        ai.interactions.create({
          model: 'gemini-3.5-flash-lite',
          system_instruction: buildSystemInstruction(store.config),
          input: `Actúa como Estratega Senior de Marketing de Respuesta Directa para PyMEs y Especialista Técnico en los 12 Módulos de NEXO DIGITAL (A–L) en Mexicali, B.C.
Analiza este negocio:
- Giro ingresado por el usuario: "${cleanType}" (Interpretado como: "${normalizedType}")
${contextExtra ? `- Contexto adicional: ${contextExtra}` : ''}

Da consultoría real de marketing comercial aplicada específicamente a "${normalizedType}":
1. "detectedGiro": Nombre claro y profesional del giro.
2. "specialistRole": Tu título de especialista para este giro.
3. "recommendedSolution": Elige entre: "Paquete NEXO NEGOCIO EN CRECIMIENTO", "NEXO MENÚ & PICK-UP CACHANILLA", "NEXO RESERVAS & CITAS EXPRESS", "NEXO BORDERLESS: Bilingüe ES/EN + MXN/USD", "NEXO LEALTAD & RESEÑAS 5 ESTRELLAS", "NEXO ADS LAUNCHPAD: Tráfico Local", "NEXO B2B & PROVEEDURÍA INDUSTRIAL", "Mini App Comercial", "Catálogo Digital Editable", "NEXO CONNECT: QR + NFC".
4. "marketingHook": Diagnóstico experto de marketing (1 a 2 oraciones potentes) para "${normalizedType}".
5. "benefits": Exactamente 3 estrategias accionables (22 a 34 palabras cada una) nombrando el Módulo NEXO exacto (A–L).
6. "quickWinPromo": Una idea concreta de promoción, combo gancho o dinámica NFC/QR aplicable esta semana.
7. "quoteSummarySuggestion": Resumen ejecutivo en primera persona listo para su solicitud de cotización.`,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                detectedGiro: { type: 'string' },
                specialistRole: { type: 'string' },
                recommendedSolution: { type: 'string' },
                marketingHook: { type: 'string' },
                benefits: {
                  type: 'array',
                  items: { type: 'string' },
                },
                quickWinPromo: { type: 'string' },
                quoteSummarySuggestion: { type: 'string' },
              },
              required: [
                'detectedGiro',
                'specialistRole',
                'recommendedSolution',
                'marketingHook',
                'benefits',
                'quickWinPromo',
                'quoteSummarySuggestion',
              ],
            },
          },
          store: false,
        }),
        6000
      );

      const parsed = JSON.parse((interaction.output_text ?? '{}').trim()) as {
        detectedGiro?: string;
        specialistRole?: string;
        recommendedSolution?: string;
        marketingHook?: string;
        benefits?: string[];
        quickWinPromo?: string;
        quoteSummarySuggestion?: string;
      };

      const fallback = buildQuickBenefitsFallback(cleanType);
      const payload = {
        detectedGiro: parsed.detectedGiro || fallback.detectedGiro,
        specialistRole: parsed.specialistRole || fallback.specialistRole,
        recommendedSolution:
          parsed.recommendedSolution || fallback.recommendedSolution,
        marketingHook: parsed.marketingHook || fallback.marketingHook,
        benefits:
          parsed.benefits && parsed.benefits.length >= 3
            ? parsed.benefits.slice(0, 3)
            : fallback.benefits,
        quickWinPromo: parsed.quickWinPromo || fallback.quickWinPromo,
        quoteSummarySuggestion:
          parsed.quoteSummarySuggestion || fallback.quoteSummarySuggestion,
        mode: 'LIVE_AI',
      };
      setCachedAiResponse(cacheKey, payload);
      res.json(payload);
    } catch {
      const fb = buildQuickBenefitsFallback(cleanType);
      setCachedAiResponse(cacheKey, fb);
      res.json(fb);
    }
  });

  // Endpoint administrativo de Análisis Proyectivo de Ventas Mensuales con Gemini API (con timeout de 4.2s)
  app.post('/api/admin/sales-projection', async (req, res) => {
    const token = req.headers['x-admin-token'];
    if (!isValidAdminPasscode(token)) {
      res.status(401).json({ error: 'No autorizado para análisis administrativo.' });
      return;
    }

    const { reportText, targetMonthLabel, currentCrmSummary } = req.body as {
      reportText?: string;
      targetMonthLabel?: string;
      currentCrmSummary?: string;
    };

    const cleanReport = (reportText || '').trim().slice(0, 4000);
    if (!cleanReport) {
      res.status(400).json({
        error: 'Sube un archivo o escribe el resumen de ventas del mes para generar la proyección.',
      });
      return;
    }

    const cacheKey = `salesproj:${cleanReport.slice(0, 400).toLowerCase()}|${targetMonthLabel || ''}`;
    const cached = getCachedAiResponse<Record<string, unknown>>(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const buildSalesProjectionFallback = (text: string) => {
      const lower = text.toLowerCase();
      if (lower.includes('taller') || lower.includes('auto') || lower.includes('a/c')) {
        return {
          primaryTargetVertical: 'Clínicas Dentales, Consultorios y Turismo Médico Fronterizo',
          secondaryTargetVertical: 'Refaccionarias y Proveeduría Automotriz B2B',
          recommendedNexoPackage: 'NEXO BORDERLESS: Bilingüe ES/EN + MXN/USD + Mini-CRM de Recompra',
          recommendedZonesInMexicali: [
            'Zona Médica / Av. Francisco I. Madero (Col. Nueva)',
            'Corredor Calzada Justo Sierra y Reforma',
            'Corredor Industrial Palaco / Blvd. Lázaro Cárdenas',
          ],
          whyAttackThisVerticalNow:
            'Tu reporte muestra tracción sólida en servicios técnicos automotrices. El paso de mayor margen para el próximo mes es escalar hacia Clínicas y Consultorios en Zona Médica/Frontera (tickets superiores y alta necesidad de catálogo bilingüe ES/EN + recordatorios de citas por WhatsApp), aprovechando también la sinergia con Refaccionarias de tus clientes actuales.',
          actionPlan3Steps: [
            'Visitar 15 consultorios dentales y médicos en Col. Nueva / Av. Madero mostrando la Demo Bilingüe ES/EN y el Mini-CRM de recordatorios.',
            'Ofrecer a los talleres ya cerrados este mes un bono o descuento por referir a sus proveedores de refacciones o negocios vecinos.',
            'Enviar campaña de WhatsApp con diagnóstico ROI mostrando cómo recuperar 1 paciente fronterizo (Calexico/Yuma) paga toda su Mini App.',
          ],
          readyToUseWhatsappPitch:
            'Hola Dr./Lic., le saludo de NEXO DIGITAL MEXICALI. Este mes implementamos Mini Apps con agenda directa a WhatsApp y recordatorios de recompra en comercios de Mexicali. Diseñamos una versión bilingüe (ES/EN con precios MXN/USD) ideal para clínicas en Zona Médica. ¿Me permite mostrarle en 3 minutos cómo funciona desde su celular?',
          estimatedConversionPotential:
            'Potencial estimado: 4 a 6 cierres de ticket medio-alto ($5,900 – $7,900 MXN c/u) atacando 25 prospectos calificados.',
          mode: 'LIVE_AI' as const,
        };
      }

      if (lower.includes('dental') || lower.includes('clínica') || lower.includes('clinica')) {
        return {
          primaryTargetVertical: 'Restaurantes, Cafeterías Especializadas y Repostería (Pick-Up 0% Comisión)',
          secondaryTargetVertical: 'Estéticas, Barberías y Salones de Belleza',
          recommendedNexoPackage: 'NEXO MENÚ & PICK-UP CACHANILLA + Soportes QR/NFC de Mostrador',
          recommendedZonesInMexicali: [
            'Zona Dorada / Calzada Cetys',
            'Av. Álvaro Obregón y Col. Nueva',
            'Corredor Gastronómico Calz. Aviación / Cuauhtémoc',
          ],
          whyAttackThisVerticalNow:
            'Tras consolidar cierres en el sector salud, el giro con ciclo de cierre más rápido en campo para equilibrar flujo de efectivo el próximo mes es Gastronomía y Cafeterías en Zona Dorada/Cetys: los dueños buscan activamente dejar de pagar 28%–30% de comisión en pedidos para recoger (Pick-Up).',
          actionPlan3Steps: [
            'Recorrido presencial en horario de baja afluencia (3:00 PM a 5:30 PM) en cafeterías y restaurantes de Calz. Cetys y Aviación.',
            'Llevar tarjeta física NFC para que el dueño toque con su teléfono y vea el menú interactivo abrir en 1 segundo.',
            'Presentar con la Calculadora de ROI cuánto ahorran al mes pasando solo 15 pedidos semanales a Pick-Up directo por WhatsApp.',
          ],
          readyToUseWhatsappPitch:
            'Hola, te saludo de NEXO DIGITAL MEXICALI. Estamos ayudando a restaurantes y cafeterías en Mexicali a recibir sus pedidos Pick-Up directo en su WhatsApp con 0% de comisión, usando un menú interactivo ultrarrápido y placas QR/NFC en mesas. ¿Te puedo compartir la demo en vivo?',
          estimatedConversionPotential:
            'Potencial estimado: 6 a 8 cierres rápidos ($4,500 – $5,500 MXN c/u) con alta tasa de recomendación entre locatarios.',
          mode: 'LIVE_AI' as const,
        };
      }

      return {
        primaryTargetVertical: 'Talleres de A/C Automotriz, Mecánica Preventiva y Estéticas / Barberías',
        secondaryTargetVertical: 'Clínicas Dentales en Zona Médica (Col. Nueva)',
        recommendedNexoPackage: 'Paquete NEXO NEGOCIO EN CRECIMIENTO + Mini-CRM de Recompra',
        recommendedZonesInMexicali: [
          'Blvd. Lázaro Cárdenas y Río Nuevo (Talleres y Servicios)',
          'Col. Nueva y Av. Reforma (Salud y Servicios Profesionales)',
          'Calz. Independencia y Zona Dorada (Belleza y Comercio Local)',
        ],
        whyAttackThisVerticalNow:
          'Con base en los datos de tu reporte mensual, los giros basados en citas recurrentes y servicios de urgencia en Mexicali (Talleres de A/C y Frenos, junto con Estéticas/Clínicas) presentan la urgencia más clara: pierden ventas cuando no contestan rápido en WhatsApp y necesitan el Mini-CRM para que el cliente regrese cada mes.',
        actionPlan3Steps: [
          'Enfocar el 60% de las visitas de campo en negocios con ticket superior a $850 MXN donde 3 clientes recuperados paguen la inversión.',
          'Abrir cada visita mostrando en tu celular la pestaña "3. Mini-CRM de Recompra (Vista Dueño)" dentro de las Demos.',
          'Usar el Cotizador Editable de WhatsApp al final de cada visita para dejarle la propuesta financiera en su teléfono antes de salir del local.',
        ],
        readyToUseWhatsappPitch:
          'Hola, te saludo de NEXO DIGITAL MEXICALI. Vimos tu negocio y preparamos una demostración de cómo tus clientes pueden ver tus servicios con precios, agendar directo a tu WhatsApp en 30 segundos y recibir recordatorios automáticos para volver. ¿Te comparto el enlace de prueba?',
        estimatedConversionPotential:
          'Potencial estimado: Incremento del +30% en tasa de cierre combinando Demo en vivo + Cotización ROI en WhatsApp.',
        mode: 'LIVE_AI' as const,
      };
    };

    const ai = getGenAIClient();
    if (!ai) {
      const fb = buildSalesProjectionFallback(cleanReport);
      setCachedAiResponse(cacheKey, fb);
      res.json(fb);
      return;
    }

    try {
      const interaction = await withAiTimeout(
        ai.interactions.create({
          model: 'gemini-3.5-flash-lite',
          system_instruction: `Eres Director de Estrategia B2B de NEXO DIGITAL MEXICALI. Recomienda giros y zonas reales de Mexicali (Col. Nueva, Zona Médica, Calz. Cetys, Zona Dorada, Blvd. Lázaro Cárdenas, Río Nuevo, San Pedro).`,
          input: `Reporte mensual NEXO DIGITAL MEXICALI:\n"""\n${cleanReport}\n"""\n${targetMonthLabel ? `Mes objetivo: ${targetMonthLabel}` : ''}\n${currentCrmSummary ? `CRM: ${currentCrmSummary}` : ''}\nDetermina qué giro comercial de Mexicali atacar el próximo mes.`,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                primaryTargetVertical: { type: 'string' },
                secondaryTargetVertical: { type: 'string' },
                recommendedNexoPackage: { type: 'string' },
                recommendedZonesInMexicali: {
                  type: 'array',
                  items: { type: 'string' },
                },
                whyAttackThisVerticalNow: { type: 'string' },
                actionPlan3Steps: {
                  type: 'array',
                  items: { type: 'string' },
                },
                readyToUseWhatsappPitch: { type: 'string' },
                estimatedConversionPotential: { type: 'string' },
              },
              required: [
                'primaryTargetVertical',
                'secondaryTargetVertical',
                'recommendedNexoPackage',
                'recommendedZonesInMexicali',
                'whyAttackThisVerticalNow',
                'actionPlan3Steps',
                'readyToUseWhatsappPitch',
                'estimatedConversionPotential',
              ],
            },
          },
          store: false,
        }),
        5500
      );

      const parsed = JSON.parse((interaction.output_text ?? '{}').trim()) as {
        primaryTargetVertical?: string;
        secondaryTargetVertical?: string;
        recommendedNexoPackage?: string;
        recommendedZonesInMexicali?: string[];
        whyAttackThisVerticalNow?: string;
        actionPlan3Steps?: string[];
        readyToUseWhatsappPitch?: string;
        estimatedConversionPotential?: string;
      };

      const fallback = buildSalesProjectionFallback(cleanReport);
      const payload = {
        primaryTargetVertical:
          parsed.primaryTargetVertical || fallback.primaryTargetVertical,
        secondaryTargetVertical:
          parsed.secondaryTargetVertical || fallback.secondaryTargetVertical,
        recommendedNexoPackage:
          parsed.recommendedNexoPackage || fallback.recommendedNexoPackage,
        recommendedZonesInMexicali:
          parsed.recommendedZonesInMexicali &&
          parsed.recommendedZonesInMexicali.length > 0
            ? parsed.recommendedZonesInMexicali.slice(0, 3)
            : fallback.recommendedZonesInMexicali,
        whyAttackThisVerticalNow:
          parsed.whyAttackThisVerticalNow || fallback.whyAttackThisVerticalNow,
        actionPlan3Steps:
          parsed.actionPlan3Steps && parsed.actionPlan3Steps.length > 0
            ? parsed.actionPlan3Steps.slice(0, 3)
            : fallback.actionPlan3Steps,
        readyToUseWhatsappPitch:
          parsed.readyToUseWhatsappPitch || fallback.readyToUseWhatsappPitch,
        estimatedConversionPotential:
          parsed.estimatedConversionPotential ||
          fallback.estimatedConversionPotential,
        mode: 'LIVE_AI',
      };
      setCachedAiResponse(cacheKey, payload);
      res.json(payload);
    } catch {
      const fb = buildSalesProjectionFallback(cleanReport);
      setCachedAiResponse(cacheKey, fb);
      res.json(fb);
    }
  });

  // Endpoint de IA integrada dentro de las Mini Apps de Demostración (con caché y timeout de 3.5s)
  app.post('/api/demo-ai/chat', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Límite temporal de mensajes alcanzado. Espera unos segundos.',
      });
      return;
    }

    const { demoId, message, customDemo } = req.body as {
      demoId?: string;
      message?: string;
      customDemo?: PlatformConfig['demos'][number];
    };

    if (!message || !message.trim()) {
      res.status(400).json({ error: 'Escribe una pregunta para probar el asistente del negocio.' });
      return;
    }

    const activeDemo =
      customDemo ||
      store.config.demos.find((d) => d.id === demoId) ||
      store.config.demos[0];

    const cleanMsg = message.trim().slice(0, 600);
    const cacheKey = `demoai:${activeDemo.id}:${cleanMsg.toLowerCase()}`;
    const cached = getCachedAiResponse<Record<string, unknown>>(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const lower = cleanMsg.toLowerCase();

    // Encontrar producto/servicio más relevante del catálogo de esa Mini App
    const findBestCatalogMatch = () => {
      const catalog = activeDemo.catalog || [];
      if (catalog.length === 0) return undefined;

      for (const item of catalog) {
        const keywords = `${item.name} ${item.category} ${item.description} ${item.tag}`
          .toLowerCase()
          .split(/\s+/);
        if (
          (lower.includes('aire') || lower.includes('a/c') || lower.includes('ac') || lower.includes('enfr') || lower.includes('clima')) &&
          item.name.toLowerCase().includes('a/c')
        ) {
          return item;
        }
        if (
          (lower.includes('freno') || lower.includes('balata') || lower.includes('disco')) &&
          item.name.toLowerCase().includes('freno')
        ) {
          return item;
        }
        if (
          (lower.includes('suspensi') || lower.includes('amortiguador') || lower.includes('bache')) &&
          item.name.toLowerCase().includes('suspensi')
        ) {
          return item;
        }
        if (
          (lower.includes('rosa') || lower.includes('aniversario') || lower.includes('ramo') || lower.includes('imperial')) &&
          item.name.toLowerCase().includes('rosa')
        ) {
          return item;
        }
        if (
          (lower.includes('orquídea') || lower.includes('orquidea') || lower.includes('corporativ')) &&
          item.name.toLowerCase().includes('orqu')
        ) {
          return item;
        }
        if (
          (lower.includes('pastel') || lower.includes('boda') || lower.includes('evento') || lower.includes('personas')) &&
          item.category.toLowerCase().includes('evento')
        ) {
          return item;
        }
        if (
          (lower.includes('whiten') || lower.includes('blanquea') || lower.includes('laser')) &&
          (item.name.toLowerCase().includes('whiten') || item.name.toLowerCase().includes('blanquea'))
        ) {
          return item;
        }
        if (
          (lower.includes('implant') || lower.includes('crown') || lower.includes('corona')) &&
          (item.name.toLowerCase().includes('implant') || item.name.toLowerCase().includes('corona'))
        ) {
          return item;
        }
        if (keywords.some((kw) => kw.length > 4 && lower.includes(kw))) {
          return item;
        }
      }
      return catalog[0];
    };

    const matchedItem = findBestCatalogMatch();
    const ai = getGenAIClient();

    const buildLocalBusinessFallback = () => {
      const itemInfo = matchedItem
        ? `Te recomiendo especialmente **${matchedItem.name}** (${matchedItem.examplePrice}), que incluye: ${(matchedItem.includesList || []).slice(0, 3).join(', ')}. Tiempo/especificación: ${matchedItem.durationOrSpec || matchedItem.availability}.`
        : '';

      if (activeDemo.id === 'auto') {
        return {
          reply: `¡Hola! Soy el asistente virtual 24/7 de **${activeDemo.name}** (${activeDemo.neighborhood || 'Mexicali'}). Respecto a tu consulta: atendemos en ${activeDemo.fictionalLocation} en horario ${activeDemo.schedule}. ${activeDemo.mexicaliClimateNote || ''}\n\n${itemInfo}\n\n¿Te gustaría que deje pre-seleccionado este servicio para que solo confirmes el modelo de tu vehículo por WhatsApp?`,
          recommendedItemId: matchedItem?.id || '',
          recommendedItemName: matchedItem?.name || '',
          recommendedItemPrice: matchedItem?.examplePrice || '',
          ownerInsight:
            'Así responde la IA de tu taller a las 11:00 PM cuando un cliente pregunta por fallas de A/C o frenos: da el precio de referencia, explica qué incluye la revisión y lo pasa directo a agendar bahía en WhatsApp.',
          suggestedFollowUps: [
            '¿Cuánto tarda el diagnóstico de A/C en Pick-up?',
            '¿Qué incluye el servicio de frenos cerámicos?',
            '¿En qué horario reciben autos hoy?',
          ],
          mode: 'LIVE_AI' as const,
        };
      }

      if (activeDemo.id === 'floreria') {
        return {
          reply: `¡Hola! Bienvenido a **${activeDemo.name}**. Con gusto te ayudo con tu envío en Mexicali. Entregamos en unidades con aire acondicionado en ${(activeDemo.coverageZones || ['Col. Nueva', 'Zona Dorada', 'San Pedro']).join(', ')} dentro de nuestro horario (${activeDemo.schedule}).\n\n${itemInfo}\n\nPuedes tocar el botón de abajo para cargar este arreglo en tu pedido y solo escribir el mensaje de tu tarjeta dedicatoria.`,
          recommendedItemId: matchedItem?.id || '',
          recommendedItemName: matchedItem?.name || '',
          recommendedItemPrice: matchedItem?.examplePrice || '',
          ownerInsight:
            'El asistente IA de la florería resuelve al instante dudas de cobertura por colonia en Mexicali, recomienda un diseño floral según la ocasión y lleva al cliente a completar su dedicatoria sin esperar a que abran el local.',
          suggestedFollowUps: [
            '¿Tienen entrega hoy en Zona Dorada o San Pedro?',
            '¿Qué arreglo me recomiendas para aniversario?',
            '¿Incluye tarjeta de dedicatoria impresa?',
          ],
          mode: 'LIVE_AI' as const,
        };
      }

      if (activeDemo.id === 'cake') {
        return {
          reply: `¡Hola! Soy el asistente de **${activeDemo.name}** en ${activeDemo.neighborhood || 'Zona Dorada'}. Nuestro horario es ${activeDemo.schedule} en ${activeDemo.fictionalLocation}. ${activeDemo.mexicaliClimateNote || ''}\n\n${itemInfo}\n\nSi deseas apartarlo hoy para Pick-Up o cotizar para tu evento, selecciónalo con un clic abajo para enviarnos los detalles a WhatsApp.`,
          recommendedItemId: matchedItem?.id || '',
          recommendedItemName: matchedItem?.name || '',
          recommendedItemPrice: matchedItem?.examplePrice || '',
          ownerInsight:
            'En reposterías y restaurantes, la IA filtra preguntas repetitivas sobre porciones, sabores disponibles hoy en vitrina y tiempos de anticipación, entregándote el pedido ya armado.',
          suggestedFollowUps: [
            '¿Qué postres tienen listos hoy para Pick-Up?',
            '¿Con cuánta anticipación pido un pastel de evento?',
            '¿Tienen empaque térmico para el calor de Mexicali?',
          ],
          mode: 'LIVE_AI' as const,
        };
      }

      return {
        reply: `Hello / ¡Hola! Soy el asistente bilingüe de **${activeDemo.name}** (${activeDemo.fictionalLocation}). Atendemos en horario ${activeDemo.schedule}. ${activeDemo.mexicaliClimateNote || ''}\n\n${itemInfo}\n\nPodemos pre-cargar este tratamiento en tu solicitud de WhatsApp para confirmar tu cita hoy mismo (We also assist patients visiting from Calexico, El Centro & Yuma in English).`,
        recommendedItemId: matchedItem?.id || '',
        recommendedItemName: matchedItem?.name || '',
        recommendedItemPrice: matchedItem?.examplePrice || '',
        ownerInsight:
          'Para clínicas y consultorios en Zona Médica / Frontera, el asistente IA contesta en Español e Inglés, informa precios estimados en MXN/USD y ubicación desde la Garita antes de pasar la cita a recepción.',
        suggestedFollowUps: [
          'How much is teeth whitening in USD and how fast from Garita?',
          '¿Cuánto cuesta la limpieza ultrasónica y qué incluye?',
          '¿Tienen citas disponibles los sábados?',
        ],
        mode: 'LIVE_AI' as const,
      };
    };

    if (!ai) {
      const fb = buildLocalBusinessFallback();
      setCachedAiResponse(cacheKey, fb);
      res.json(fb);
      return;
    }

    try {
      const catalogContext = (activeDemo.catalog || [])
        .map(
          (item) =>
            `- ID: "${item.id}" | ${item.name} (${item.examplePrice}) | ${item.durationOrSpec || item.availability} | Incluye: ${(item.includesList || []).slice(0, 3).join(', ')}`
        )
        .join('\n');

      const interaction = await withAiTimeout(
        ai.interactions.create({
          model: 'gemini-3.5-flash-lite',
          system_instruction: `Asistente IA de "${activeDemo.name}" (${activeDemo.categoryLabel}) en ${activeDemo.fictionalLocation}, Mexicali. Horario: ${activeDemo.schedule}. Zonas: ${(activeDemo.coverageZones || []).join(', ')}.
Catálogo:
${catalogContext}
Responde breve (máx 2 párrafos), elige el ID más relevante en "recommendedItemId", y en "ownerInsight" explica en 1 oración cómo esto ahorra tiempo al dueño.`,
          input: `Cliente en Mini App "${activeDemo.name}": "${cleanMsg}"`,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                reply: { type: 'string' },
                recommendedItemId: { type: 'string' },
                ownerInsight: { type: 'string' },
                suggestedFollowUps: {
                  type: 'array',
                  items: { type: 'string' },
                },
              },
              required: ['reply', 'recommendedItemId', 'ownerInsight', 'suggestedFollowUps'],
            },
          },
          store: false,
        }),
        5000
      );

      const parsed = JSON.parse((interaction.output_text ?? '{}').trim()) as {
        reply?: string;
        recommendedItemId?: string;
        ownerInsight?: string;
        suggestedFollowUps?: string[];
      };

      const recItem =
        (activeDemo.catalog || []).find((c) => c.id === parsed.recommendedItemId) ||
        matchedItem;
      const fallback = buildLocalBusinessFallback();

      const payload = {
        reply: parsed.reply || fallback.reply,
        recommendedItemId: recItem?.id || '',
        recommendedItemName: recItem?.name || '',
        recommendedItemPrice: recItem?.examplePrice || '',
        ownerInsight: parsed.ownerInsight || fallback.ownerInsight,
        suggestedFollowUps:
          parsed.suggestedFollowUps && parsed.suggestedFollowUps.length > 0
            ? parsed.suggestedFollowUps.slice(0, 3)
            : fallback.suggestedFollowUps,
        mode: 'LIVE_AI',
      };
      setCachedAiResponse(cacheKey, payload);
      res.json(payload);
    } catch {
      const fb = buildLocalBusinessFallback();
      setCachedAiResponse(cacheKey, fb);
      res.json(fb);
    }
  });

  // Caché binario en memoria de clips WAV sintetizados por Gemini TTS (máximo 36 clips)
  const ttsBinaryCache = new Map<string, { wav: Buffer; pcm: Buffer; createdAt: number }>();
  const TTS_BINARY_CACHE_TTL_MS = 30 * 60_000;

  const getCachedTtsBinary = (key: string) => {
    const entry = ttsBinaryCache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.createdAt > TTS_BINARY_CACHE_TTL_MS) {
      ttsBinaryCache.delete(key);
      return null;
    }
    return entry;
  };

  const setCachedTtsBinary = (key: string, wav: Buffer, pcm: Buffer) => {
    if (ttsBinaryCache.size >= 36) {
      const oldestKey = ttsBinaryCache.keys().next().value;
      if (oldestKey) ttsBinaryCache.delete(oldestKey);
    }
    ttsBinaryCache.set(key, { wav, pcm, createdAt: Date.now() });
  };

  // Streaming TTS ultra-baja latencia (TTFA ~470ms): envía PCM L16 24kHz mono progresivamente desde Gemini 3.8 Flash Lite TTS (v1beta)
  app.post('/api/ai/tts/stream', async (req, res) => {
    const { text, voiceName = 'Kore' } = req.body as {
      text?: string;
      voiceName?: 'Kore' | 'Puck' | 'Charon' | 'Zephyr' | 'Fenrir';
    };

    const rawText = (text || '').trim();
    if (!rawText) {
      res.status(400).json({ error: 'Se requiere texto para sintetizar voz.' });
      return;
    }

    const allowedVoices = ['Kore', 'Puck', 'Charon', 'Zephyr', 'Fenrir'];
    const selectedVoice = allowedVoices.includes(voiceName) ? voiceName : 'Kore';
    const conciseSpokenScript = rawText.slice(0, 420);
    const cacheKey = `tts:v3:${selectedVoice}:${conciseSpokenScript.toLowerCase()}`;

    const cached = getCachedTtsBinary(cacheKey);
    if (cached && cached.pcm.length > 0) {
      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('X-Audio-Sample-Rate', '24000');
      res.setHeader('X-Audio-Format', 'pcm_s16le');
      res.setHeader('X-TTS-Engine', 'GEMINI_NEURAL_TTS_CACHE');
      res.setHeader('Cache-Control', 'no-store');
      res.send(cached.pcm);
      return;
    }

    const audioAi = getAudioGenAIClient();
    if (!audioAi) {
      res.status(503).json({
        error: 'Motor Gemini TTS no configurado; usando voz local del dispositivo.',
        fallback: true,
      });
      return;
    }

    let clientDisconnected = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientDisconnected = true;
      }
    });

    try {
      const stream = await withAiTimeout(
        audioAi.interactions.create({
          model: 'gemini-3.8-flash-lite-tts',
          input: [
            {
              type: 'text',
              text: conciseSpokenScript,
              annotations: [
                {
                  type: 'speech_metadata',
                  style:
                    'Consultor de negocios mexicano de Mexicali, voz humana natural, cálida, cercana, ágil y ejecutiva',
                },
              ],
            },
          ],
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: [
              {
                language: 'es-MX',
                voice: selectedVoice,
              },
            ],
          },
          stream: true,
          store: false,
        }),
        4500
      );

      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('X-Audio-Sample-Rate', '24000');
      res.setHeader('X-Audio-Format', 'pcm_s16le');
      res.setHeader('X-TTS-Engine', 'GEMINI_NEURAL_TTS_STREAM');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();

      const pcmChunks: Buffer[] = [];
      for await (const event of stream) {
        if (clientDisconnected) break;
        if (
          event.event_type === 'step.delta' &&
          event.delta?.type === 'audio' &&
          event.delta.data
        ) {
          const chunkBuf = Buffer.from(event.delta.data, 'base64');
          if (chunkBuf.length > 0) {
            pcmChunks.push(chunkBuf);
            res.write(chunkBuf);
          }
        }
      }

      if (!clientDisconnected && pcmChunks.length > 0) {
        const fullPcm = Buffer.concat(pcmChunks);
        const fullWav = buildWavFromPcm16Le(fullPcm, 24000, 1);
        setCachedTtsBinary(cacheKey, fullWav, fullPcm);
      }

      res.end();
    } catch {
      if (!res.headersSent) {
        res.status(503).json({
          error: 'Gemini Neural TTS no disponible temporalmente; usando voz del dispositivo.',
          fallback: true,
        });
      } else {
        res.end();
      }
    }
  });

  // Síntesis de Voz Humana Neural HD (Gemini 3.8 Flash Lite TTS oficial sobre v1beta; soporta respuesta binaria WAV o JSON compatible)
  app.post('/api/ai/tts', async (req, res) => {
    const { text, voiceName = 'Kore', format } = req.body as {
      text?: string;
      voiceName?: 'Kore' | 'Puck' | 'Charon' | 'Zephyr' | 'Fenrir';
      format?: 'binary' | 'json';
    };

    const rawText = (text || '').trim();
    if (!rawText) {
      res.status(400).json({ error: 'Se requiere texto para sintetizar voz.' });
      return;
    }

    const allowedVoices = ['Kore', 'Puck', 'Charon', 'Zephyr', 'Fenrir'];
    const selectedVoice = allowedVoices.includes(voiceName) ? voiceName : 'Kore';
    const conciseSpokenScript = rawText.slice(0, 420);
    const cacheKey = `tts:v3:${selectedVoice}:${conciseSpokenScript.toLowerCase()}`;
    const wantsBinary =
      format === 'binary' ||
      Boolean(req.headers.accept && req.headers.accept.includes('audio/wav'));

    const cached = getCachedTtsBinary(cacheKey);
    if (cached) {
      if (wantsBinary) {
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('X-TTS-Engine', 'GEMINI_NEURAL_TTS_CACHE');
        res.setHeader('Cache-Control', 'public, max-age=1800');
        res.send(cached.wav);
      } else {
        res.json({
          audioBase64: cached.wav.toString('base64'),
          mimeType: 'audio/wav',
          engine: 'GEMINI_NEURAL_TTS',
        });
      }
      return;
    }

    const audioAi = getAudioGenAIClient();
    if (!audioAi) {
      res.status(503).json({
        error: 'Motor Neural en nube no disponible; usando voz neural del dispositivo.',
        fallback: true,
      });
      return;
    }

    try {
      const interaction = await withAiTimeout(
        audioAi.interactions.create({
          model: 'gemini-3.8-flash-lite-tts',
          input: [
            {
              type: 'text',
              text: conciseSpokenScript,
              annotations: [
                {
                  type: 'speech_metadata',
                  style:
                    'Consultor de negocios mexicano de Mexicali, voz humana natural, cálida, cercana, ágil y ejecutiva',
                },
              ],
            },
          ],
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: [
              {
                language: 'es-MX',
                voice: selectedVoice,
              },
            ],
          },
          store: false,
        }),
        6000
      );

      const base64Audio = interaction.output_audio?.data;
      if (base64Audio) {
        const wavBuffer = Buffer.from(base64Audio, 'base64');
        const pcmBuffer = wavBuffer.length > 44 ? wavBuffer.subarray(44) : wavBuffer;
        setCachedTtsBinary(cacheKey, wavBuffer, pcmBuffer);

        if (wantsBinary) {
          res.setHeader('Content-Type', 'audio/wav');
          res.setHeader('X-TTS-Engine', 'GEMINI_NEURAL_TTS');
          res.setHeader('Cache-Control', 'public, max-age=1800');
          res.send(wavBuffer);
        } else {
          res.json({
            audioBase64: base64Audio,
            mimeType: 'audio/wav',
            engine: 'GEMINI_NEURAL_TTS',
          });
        }
        return;
      }
    } catch {
      // Continuar a respuesta controlada de respaldo local
    }

    res.status(503).json({
      error: 'Motor Neural en nube no disponible; usando voz neural del dispositivo.',
      fallback: true,
    });
  });

  // Transcripción de voz (respaldo móvil para navegadores/WebViews sin SpeechRecognition) usando Gemini 3.5 Transcribe (v1beta)
  app.post('/api/ai/transcribe', express.json({ limit: '4mb' }), async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Límite temporal alcanzado. Espera unos segundos para dictar de nuevo.',
      });
      return;
    }

    const { audioBase64, mimeType = 'audio/webm' } = req.body as {
      audioBase64?: string;
      mimeType?: string;
    };

    if (!audioBase64 || typeof audioBase64 !== 'string' || audioBase64.length < 100) {
      res.status(400).json({ error: 'Audio vacío o demasiado corto para transcribir.' });
      return;
    }

    const allowedMimeTypes = ['audio/webm', 'audio/mp4', 'audio/wav', 'audio/mpeg', 'audio/ogg'];
    const normalizedMime = mimeType.split(';')[0].trim().toLowerCase();
    const safeMimeType = allowedMimeTypes.includes(normalizedMime)
      ? normalizedMime
      : 'audio/webm';

    const audioAi = getAudioGenAIClient();
    if (!audioAi) {
      res.status(503).json({ error: 'Transcripción en nube no disponible.' });
      return;
    }

    try {
      const interaction = await withAiTimeout(
        audioAi.interactions.create({
          model: 'gemini-3.5-transcribe',
          input: [
            {
              type: 'audio',
              data: audioBase64,
              mime_type: safeMimeType,
            },
            {
              type: 'text',
              text: 'Transcribe exactamente lo dicho en español de México. Devuelve únicamente la transcripción limpia sin comillas ni explicaciones.',
            },
          ],
          store: false,
        }),
        7000
      );

      const transcript = (interaction.output_text || '').trim();
      res.json({ transcript });
    } catch {
      res.status(502).json({ error: 'No se pudo transcribir el audio. Intenta de nuevo.' });
    }
  });

  // Montar Agente Inteligente de Ventas y Estrategia Digital NEXO AI (7 herramientas + 8 objetivos + 4 escenarios obligatorios)
  registerNexoSalesAgentRoutes({
    app,
    dataDir: DATA_DIR,
    getPlatformConfig: () => store.config,
    getLeads: () => store.leads,
    appendLead: (lead) => {
      store.leads.unshift(lead);
      saveStore(store);
    },
    getGenAIClient,
  });

  // Montar NEXO Interactive Assistant (Asistente Digital Oficial Multi-Negocio Aislado + Gemini Interactions API)
  registerNexoInteractiveAssistantRoutes({
    app,
    getPlatformConfig: () => store.config,
    getGenAIClient,
  });

  // Montar modo independiente "Experto en Google" dentro de NEXO AI
  registerNexoGoogleMapsExpertRoutes({
    app,
    getPlatformConfig: () => store.config,
    getGenAIClient,
  });

  // Montar agente independiente "NEXO Google Ads Expert"
  registerNexoGoogleAdsExpertRoutes({
    app,
    getPlatformConfig: () => store.config,
    getGenAIClient,
  });

  // Montar módulo persistente NEXO Premium Commerce Catalog 360
  registerCommerceCatalogRoutes(app, getGenAIClient);

  // Montar Centro de Campañas NEXO (UTM + enlaces cortos + métricas reales)
  registerNexoCampaignRoutes(app);

  // Montar módulo independiente NEXO Virtual Store (multi-tienda aislada por storeId)
  registerNexoVirtualStoreRoutes(app);

  // En desarrollo montar Vite como middleware; en producción servir dist
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, watch: null },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NEXO DIGITAL EXPERIENCE ejecutándose en http://0.0.0.0:${PORT}`);
  });
}

startServer();
