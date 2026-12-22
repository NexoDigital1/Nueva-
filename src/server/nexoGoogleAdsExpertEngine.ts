import fs from 'node:fs';
import path from 'node:path';
import type { Express, Request, Response } from 'express';
import type { GoogleGenAI } from '@google/genai';
import type { PlatformConfig } from '../types/nexo.ts';
import type {
  GoogleAdsAuditResult,
  GoogleAdsBriefInput,
  GoogleAdsCurrency,
  GoogleAdsLanguage,
  GoogleAdsObjective,
  GoogleAdsPlanResult,
  GoogleAdsSavedPlan,
} from '../types/googleAdsExpert.ts';

interface RegisterNexoGoogleAdsExpertDeps {
  app: Express;
  getPlatformConfig: () => PlatformConfig;
  getGenAIClient: () => GoogleGenAI | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const HISTORY_FILE = path.join(DATA_DIR, 'nexo-google-ads-history.json');

const googleAdsRateLimitMap = new Map<
  string,
  { count: number; resetAt: number }
>();

const OBJECTIVE_LABELS: Record<GoogleAdsObjective, string> = {
  calls: 'Llamadas telefónicas directas',
  whatsapp: 'Mensajes a WhatsApp',
  quotes: 'Solicitudes de cotización / formulario',
  store_visits: 'Visitas al local físico',
  catalog_sales: 'Ventas y pedidos en catálogo digital',
};

const LANGUAGE_LABELS: Record<GoogleAdsLanguage, string> = {
  es: 'Español',
  en: 'Inglés',
  bilingual: 'Bilingüe (campañas separadas ES y EN)',
};

const ADS_EXPERT_SYSTEM_INSTRUCTION = `Eres NEXO Google Ads Expert, un arquitecto certificado en Google Ads especializado en negocios locales de Mexicali, Baja California y zona fronteriza (Calexico / Valle Imperial).

Reglas estrictas de calidad y veracidad:
1. Entrega planes técnicos accionables y concretos para el giro exacto del negocio. Nada de consejos vagos ni relleno.
2. NUNCA inventes métricas históricas reales (no inventes CTR real, CPC real, conversiones reales ni ingresos garantizados). Presenta únicamente estructura, palabras clave, anuncios y buenas prácticas.
3. En anuncios responsivos de búsqueda (RSA):
   - Genera exactamente 10 títulos ÚNICOS y persuasivos. CADA título DEBE tener ESTRICTAMENTE 30 caracteres o menos (contando espacios y puntuación). Si dudas, hazlo de 22 a 28 caracteres.
   - Genera exactamente 4 descripciones ÚNICAS orientadas a conversión local. CADA descripción DEBE tener ESTRICTAMENTE 90 caracteres o menos (contando espacios y puntuación). Si dudas, hazla de 72 a 86 caracteres.
4. En palabras clave:
   - Usa intención comercial alta (compra, cotización, urgente, cerca de mí, servicio, precio, cita, entrega).
   - Separa claramente Concordancia de Frase ("...") y Concordancia Exacta ([...]).
   - Incluye palabras clave negativas locales y genéricas (gratis, curso, empleo, vacante, pdf, tutorial, barato, diy, descargar, wikipedia, etc., más exclusiones específicas del giro).
5. Advierte sobre cómo evitar fugas de presupuesto (no usar red de Display ni socios de búsqueda al inicio, evitar concordancia amplia sin datos de conversión, configurar orientación geográfica "Presencia" y no "Presencia o interés").
6. En "clientSummaryWhatsapp", redacta un mensaje claro, comercial y amigable en español, listo para copiar y enviar por WhatsApp al dueño del negocio sin exceso de tecnicismos.
7. Si el idioma es bilingüe, recuerda crear campañas o grupos separados por idioma (español vs inglés) y provee activos útiles para ambos públicos.`;

const ADS_PLAN_JSON_SCHEMA = {
  type: 'object',
  properties: {
    campaignStructure: {
      type: 'object',
      properties: {
        campaignName: { type: 'string' },
        campaignType: { type: 'string' },
        network: { type: 'string' },
        biddingStrategy: { type: 'string' },
        budgetRecommendation: { type: 'string' },
        warnings: { type: 'array', items: { type: 'string' } },
      },
      required: [
        'campaignName',
        'campaignType',
        'network',
        'biddingStrategy',
        'budgetRecommendation',
        'warnings',
      ],
    },
    adGroups: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          groupName: { type: 'string' },
          intentSummary: { type: 'string' },
          phraseKeywords: { type: 'array', items: { type: 'string' } },
          exactKeywords: { type: 'array', items: { type: 'string' } },
        },
        required: [
          'groupName',
          'intentSummary',
          'phraseKeywords',
          'exactKeywords',
        ],
      },
    },
    negativeKeywords: {
      type: 'object',
      properties: {
        local: { type: 'array', items: { type: 'string' } },
        generic: { type: 'array', items: { type: 'string' } },
      },
      required: ['local', 'generic'],
    },
    rsaAds: {
      type: 'object',
      properties: {
        headlines: {
          type: 'array',
          items: { type: 'string' },
          description: 'Hasta 10 títulos únicos de MÁXIMO 30 caracteres cada uno.',
        },
        descriptions: {
          type: 'array',
          items: { type: 'string' },
          description:
            'Hasta 4 descripciones únicas de MÁXIMO 90 caracteres cada una.',
        },
      },
      required: ['headlines', 'descriptions'],
    },
    extensions: {
      type: 'object',
      properties: {
        sitelinks: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              description: { type: 'string' },
            },
            required: ['title', 'description'],
          },
        },
        callouts: { type: 'array', items: { type: 'string' } },
        structuredSnippets: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              header: { type: 'string' },
              values: { type: 'array', items: { type: 'string' } },
            },
            required: ['header', 'values'],
          },
        },
        callNote: { type: 'string' },
        whatsappNote: { type: 'string' },
      },
      required: [
        'sitelinks',
        'callouts',
        'structuredSnippets',
        'callNote',
        'whatsappNote',
      ],
    },
    landingRecommendation: {
      type: 'object',
      properties: {
        recommendedUrl: { type: 'string' },
        headlineSuggestion: { type: 'string' },
        requiredElements: { type: 'array', items: { type: 'string' } },
        conversionTips: { type: 'array', items: { type: 'string' } },
      },
      required: [
        'recommendedUrl',
        'headlineSuggestion',
        'requiredElements',
        'conversionTips',
      ],
    },
    weeklyChecklist: { type: 'array', items: { type: 'string' } },
    commonMistakes: { type: 'array', items: { type: 'string' } },
    clientSummaryWhatsapp: { type: 'string' },
    disclaimer: { type: 'string' },
  },
  required: [
    'campaignStructure',
    'adGroups',
    'negativeKeywords',
    'rsaAds',
    'extensions',
    'landingRecommendation',
    'weeklyChecklist',
    'commonMistakes',
    'clientSummaryWhatsapp',
    'disclaimer',
  ],
};

const ADS_AUDIT_JSON_SCHEMA = {
  type: 'object',
  properties: {
    executiveSummary: { type: 'string' },
    budgetLeaks: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          termOrIssue: { type: 'string' },
          reason: { type: 'string' },
          action: { type: 'string' },
        },
        required: ['termOrIssue', 'reason', 'action'],
      },
    },
    suggestedNegatives: { type: 'array', items: { type: 'string' } },
    keywordOpportunities: { type: 'array', items: { type: 'string' } },
    quickWins: { type: 'array', items: { type: 'string' } },
    clientSummaryWhatsapp: { type: 'string' },
    disclaimer: { type: 'string' },
  },
  required: [
    'executiveSummary',
    'budgetLeaks',
    'suggestedNegatives',
    'keywordOpportunities',
    'quickWins',
    'clientSummaryWhatsapp',
    'disclaimer',
  ],
};

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60_000;
  const maxRequests = 24;
  const current = googleAdsRateLimitMap.get(ip);
  if (!current || current.resetAt <= now) {
    googleAdsRateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= maxRequests) return false;
  current.count += 1;
  return true;
}

function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

/**
 * Recorta respetando estrictamente el límite de caracteres de Google Ads RSA
 * (30 para títulos, 90 para descripciones) intentando cortar en límite de palabra.
 */
function clampRsaText(raw: string, maxLen: number): string {
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  const slice = cleaned.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(' ');
  const candidate = lastSpace >= Math.floor(maxLen * 0.55) ? slice.slice(0, lastSpace) : slice;
  return candidate.replace(/[,:;.\-–—]+$/, '').trim().slice(0, maxLen);
}

function normalizeKeywordMatch(raw: string, mode: 'phrase' | 'exact'): string {
  const bare = raw
    .replace(/^["'[\]]+|["'[\]]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!bare) return '';
  return mode === 'phrase' ? `"${bare}"` : `[${bare}]`;
}

function sanitizeStringArray(raw: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => sanitizeText(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizeBriefInput(raw: Partial<GoogleAdsBriefInput>): GoogleAdsBriefInput {
  const language: GoogleAdsLanguage =
    raw.language === 'en' || raw.language === 'bilingual' ? raw.language : 'es';
  const currency: GoogleAdsCurrency = raw.currency === 'USD' ? 'USD' : 'MXN';
  const objective: GoogleAdsObjective =
    raw.objective &&
    ['calls', 'whatsapp', 'quotes', 'store_visits', 'catalog_sales'].includes(raw.objective)
      ? raw.objective
      : 'whatsapp';

  const budget = Math.max(0, Math.min(1_000_000, Number(raw.monthlyBudget) || 0));

  return {
    profileId: sanitizeText(raw.profileId, 80) || undefined,
    businessName: sanitizeText(raw.businessName, 120),
    businessType: sanitizeText(raw.businessType, 120),
    primaryOffer: sanitizeText(raw.primaryOffer, 240),
    targetLocations: sanitizeText(raw.targetLocations, 240),
    language,
    objective,
    monthlyBudget: budget,
    currency,
    differentiator: sanitizeText(raw.differentiator, 260),
    destinationUrl: sanitizeText(raw.destinationUrl, 300),
    whatsappNumber: sanitizeText(raw.whatsappNumber, 40),
  };
}

function sanitizePlanResult(
  raw: Partial<GoogleAdsPlanResult>,
  input: GoogleAdsBriefInput
): GoogleAdsPlanResult {
  const rawHeadlines = sanitizeStringArray(raw.rsaAds?.headlines, 14, 120);
  const headlinesSeen = new Set<string>();
  const headlines: string[] = [];
  for (const h of rawHeadlines) {
    const clamped = clampRsaText(h, 30);
    const key = clamped.toLowerCase();
    if (clamped && !headlinesSeen.has(key)) {
      headlinesSeen.add(key);
      headlines.push(clamped);
    }
    if (headlines.length >= 10) break;
  }

  const rawDescriptions = sanitizeStringArray(raw.rsaAds?.descriptions, 8, 220);
  const descSeen = new Set<string>();
  const descriptions: string[] = [];
  for (const d of rawDescriptions) {
    const clamped = clampRsaText(d, 90);
    const key = clamped.toLowerCase();
    if (clamped && !descSeen.has(key)) {
      descSeen.add(key);
      descriptions.push(clamped);
    }
    if (descriptions.length >= 4) break;
  }

  const adGroups = Array.isArray(raw.adGroups)
    ? raw.adGroups
        .slice(0, 6)
        .map((g) => ({
          groupName: sanitizeText(g?.groupName, 90) || 'Grupo Principal',
          intentSummary: sanitizeText(g?.intentSummary, 220),
          phraseKeywords: sanitizeStringArray(g?.phraseKeywords, 12, 90)
            .map((k) => normalizeKeywordMatch(k, 'phrase'))
            .filter(Boolean),
          exactKeywords: sanitizeStringArray(g?.exactKeywords, 12, 90)
            .map((k) => normalizeKeywordMatch(k, 'exact'))
            .filter(Boolean),
        }))
        .filter((g) => g.phraseKeywords.length > 0 || g.exactKeywords.length > 0)
    : [];

  return {
    campaignStructure: {
      campaignName:
        sanitizeText(raw.campaignStructure?.campaignName, 120) ||
        `${input.businessName || input.businessType} · Búsqueda Local`,
      campaignType:
        sanitizeText(raw.campaignStructure?.campaignType, 120) || 'Búsqueda (Search)',
      network:
        sanitizeText(raw.campaignStructure?.network, 180) ||
        'Solo Red de Búsqueda de Google (sin socios ni Display al inicio)',
      biddingStrategy:
        sanitizeText(raw.campaignStructure?.biddingStrategy, 180) ||
        'Maximizar clics con límite de CPC manual',
      budgetRecommendation: sanitizeText(
        raw.campaignStructure?.budgetRecommendation,
        240
      ),
      warnings: sanitizeStringArray(raw.campaignStructure?.warnings, 8, 220),
    },
    adGroups,
    negativeKeywords: {
      local: sanitizeStringArray(raw.negativeKeywords?.local, 25, 80),
      generic: sanitizeStringArray(raw.negativeKeywords?.generic, 35, 80),
    },
    rsaAds: {
      headlines,
      descriptions,
    },
    extensions: {
      sitelinks: Array.isArray(raw.extensions?.sitelinks)
        ? raw.extensions.sitelinks
            .slice(0, 6)
            .map((s) => ({
              title: clampRsaText(sanitizeText(s?.title, 60), 25),
              description: clampRsaText(sanitizeText(s?.description, 100), 35),
            }))
            .filter((s) => s.title)
        : [],
      callouts: sanitizeStringArray(raw.extensions?.callouts, 8, 25),
      structuredSnippets: Array.isArray(raw.extensions?.structuredSnippets)
        ? raw.extensions.structuredSnippets
            .slice(0, 4)
            .map((sn) => ({
              header: sanitizeText(sn?.header, 50) || 'Servicios',
              values: sanitizeStringArray(sn?.values, 6, 30),
            }))
            .filter((sn) => sn.values.length > 0)
        : [],
      callNote: sanitizeText(raw.extensions?.callNote, 220),
      whatsappNote: sanitizeText(raw.extensions?.whatsappNote, 220),
    },
    landingRecommendation: {
      recommendedUrl:
        sanitizeText(raw.landingRecommendation?.recommendedUrl, 300) ||
        input.destinationUrl ||
        'Catálogo / Mini App NEXO',
      headlineSuggestion: sanitizeText(
        raw.landingRecommendation?.headlineSuggestion,
        140
      ),
      requiredElements: sanitizeStringArray(
        raw.landingRecommendation?.requiredElements,
        8,
        160
      ),
      conversionTips: sanitizeStringArray(
        raw.landingRecommendation?.conversionTips,
        8,
        180
      ),
    },
    weeklyChecklist: sanitizeStringArray(raw.weeklyChecklist, 10, 180),
    commonMistakes: sanitizeStringArray(raw.commonMistakes, 8, 180),
    clientSummaryWhatsapp: sanitizeText(raw.clientSummaryWhatsapp, 1800),
    disclaimer:
      sanitizeText(raw.disclaimer, 280) ||
      'Plan estratégico orientativo. No representa métricas reales ni resultados garantizados de Google Ads; valida siempre políticas y presupuestos dentro de tu cuenta oficial.',
  };
}

function sanitizeAuditResult(raw: Partial<GoogleAdsAuditResult>): GoogleAdsAuditResult {
  return {
    executiveSummary: sanitizeText(raw.executiveSummary, 800),
    budgetLeaks: Array.isArray(raw.budgetLeaks)
      ? raw.budgetLeaks
          .slice(0, 12)
          .map((item) => ({
            termOrIssue: sanitizeText(item?.termOrIssue, 120),
            reason: sanitizeText(item?.reason, 220),
            action: sanitizeText(item?.action, 200),
          }))
          .filter((item) => item.termOrIssue)
      : [],
    suggestedNegatives: sanitizeStringArray(raw.suggestedNegatives, 40, 80),
    keywordOpportunities: sanitizeStringArray(raw.keywordOpportunities, 20, 100),
    quickWins: sanitizeStringArray(raw.quickWins, 10, 200),
    clientSummaryWhatsapp: sanitizeText(raw.clientSummaryWhatsapp, 1600),
    disclaimer:
      sanitizeText(raw.disclaimer, 280) ||
      'Auditoría basada únicamente en el texto y términos que compartiste. Verifica siempre las métricas reales dentro de tu cuenta oficial de Google Ads.',
  };
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadHistory(): GoogleAdsSavedPlan[] {
  ensureDataDir();
  try {
    if (fs.existsSync(HISTORY_FILE)) {
      const raw = fs.readFileSync(HISTORY_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed.slice(0, 80) as GoogleAdsSavedPlan[];
      }
    }
  } catch {
    // Iniciar historial vacío si el archivo estuviera dañado
  }
  return [];
}

function saveHistory(items: GoogleAdsSavedPlan[]): void {
  ensureDataDir();
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(items.slice(0, 80), null, 2), 'utf-8');
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err || '');
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Se alcanzó temporalmente el límite de consultas de la IA. Espera unos segundos e intenta de nuevo.',
    };
  }
  if (msg.includes('API_KEY_INVALID') || msg.includes('403') || msg.includes('PERMISSION_DENIED')) {
    return {
      status: 503,
      message:
        'La clave de IA del servidor no está disponible o requiere revisión en la configuración de secretos.',
    };
  }
  return {
    status: 500,
    message: 'No se pudo generar la respuesta con IA en este momento. Intenta de nuevo.',
  };
}

export function registerNexoGoogleAdsExpertRoutes({
  app,
  getPlatformConfig,
  getGenAIClient,
}: RegisterNexoGoogleAdsExpertDeps): void {
  // Generar plan completo y estructurado de Google Ads
  app.post('/api/google-ads-expert/generate', async (req: Request, res: Response) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({
        ok: false,
        error: 'Demasiadas solicitudes en poco tiempo. Espera un minuto.',
      });
      return;
    }

    const input = sanitizeBriefInput((req.body || {}) as Partial<GoogleAdsBriefInput>);
    if (!input.businessType && !input.businessName) {
      res.status(400).json({
        ok: false,
        error: 'Indica al menos el giro o nombre del negocio para diseñar la campaña.',
      });
      return;
    }
    if (!input.primaryOffer) {
      res.status(400).json({
        ok: false,
        error: 'Indica el servicio o producto principal que deseas anunciar.',
      });
      return;
    }

    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        ok: false,
        error:
          'El servicio de IA no está configurado en el servidor. Verifica la clave en Settings > Secrets.',
      });
      return;
    }

    const platform = getPlatformConfig();
    const effectiveWhatsapp = input.whatsappNumber || platform.officialWhatsapp || '686 281 3710';
    const effectiveLocations = input.targetLocations || platform.cityLabel || 'Mexicali, B.C.';

    const prompt = `Diseña un plan técnico completo y accionable de Google Ads para el siguiente negocio local:

- Nombre comercial: ${input.businessName || 'Negocio local'}
- Giro / industria: ${input.businessType || 'Comercio / Servicio local'}
- Servicio o producto principal a anunciar: ${input.primaryOffer}
- Ciudad / zonas / radio objetivo: ${effectiveLocations}
- Idioma de la campaña: ${LANGUAGE_LABELS[input.language]}
- Objetivo principal: ${OBJECTIVE_LABELS[input.objective]}
- Presupuesto mensual estimado: ${input.monthlyBudget > 0 ? `$${input.monthlyBudget.toLocaleString('es-MX')} ${input.currency}` : 'Por definir (recomienda un rango inicial prudente)'}
- Oferta o diferenciador clave: ${input.differentiator || 'Atención rápida y cotización directa'}
- URL o destino previsto: ${input.destinationUrl || 'Mini App / Catálogo NEXO'}
- WhatsApp del negocio: ${effectiveWhatsapp}

IMPORTANTE:
- Títulos RSA: entrega 10 títulos ÚNICOS, cada uno de <= 30 caracteres exactos. Cuenta los caracteres antes de devolverlos.
- Descripciones RSA: entrega 4 descripciones ÚNICAS, cada una de <= 90 caracteres exactas.
- Separa palabras clave en phraseKeywords (entre comillas "...") y exactKeywords (entre corchetes [...]).
- Incluye negativas locales y genéricas específicas para este giro.
- Redacta clientSummaryWhatsapp claro, cercano y listo para enviar por WhatsApp sin jerga excesiva.`;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: ADS_EXPERT_SYSTEM_INSTRUCTION,
        input: prompt,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: ADS_PLAN_JSON_SCHEMA,
        },
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const rawText = (interaction.output_text || '').trim();
      if (!rawText) {
        res.status(502).json({
          ok: false,
          error: 'La IA devolvió una respuesta vacía. Intenta generar el plan de nuevo.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as Partial<GoogleAdsPlanResult>;
      const plan = sanitizePlanResult(parsed, input);

      res.json({
        ok: true,
        aiMode: 'LIVE_AI',
        input: { ...input, whatsappNumber: effectiveWhatsapp, targetLocations: effectiveLocations },
        plan,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({
        ok: false,
        error: mapped.message,
      });
    }
  });

  // Modo Auditoría Rápida: detectar fugas de presupuesto y nuevas negativas
  app.post('/api/google-ads-expert/audit', async (req: Request, res: Response) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({
        ok: false,
        error: 'Demasiadas solicitudes en poco tiempo. Espera un minuto.',
      });
      return;
    }

    const body = (req.body || {}) as {
      input?: Partial<GoogleAdsBriefInput>;
      auditText?: string;
    };
    const auditText = sanitizeText(body.auditText, 8000);
    if (auditText.length < 10) {
      res.status(400).json({
        ok: false,
        error:
          'Pega al menos una lista de términos de búsqueda, palabras clave o detalles de tu campaña para auditar.',
      });
      return;
    }

    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        ok: false,
        error:
          'El servicio de IA no está configurado en el servidor. Verifica la clave en Settings > Secrets.',
      });
      return;
    }

    const input = sanitizeBriefInput(body.input || {});
    const prompt = `Realiza una AUDITORÍA RÁPIDA de Google Ads enfocada en frenar fugas de presupuesto y aumentar intención comercial real.

Contexto del negocio:
- Nombre: ${input.businessName || 'Negocio local'}
- Giro: ${input.businessType || 'Comercio / Servicio local'}
- Oferta principal: ${input.primaryOffer || 'No especificada'}
- Zonas objetivo: ${input.targetLocations || 'Mexicali, B.C.'}
- Objetivo: ${OBJECTIVE_LABELS[input.objective]}

Campaña / Términos de búsqueda / Datos pegados por el usuario:
"""
${auditText}
"""

Identifica:
1. Fugas reales o probables de presupuesto (búsquedas informativas, empleo, gratis, zonas fuera de cobertura, concordancias demasiado amplias, anuncios débiles).
2. Nuevas palabras clave negativas exactas o de frase recomendadas.
3. Oportunidades de palabras clave con intención de compra.
4. Acciones rápidas (quickWins) priorizadas para esta semana.
5. Un resumen claro para WhatsApp (clientSummaryWhatsapp).`;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: ADS_EXPERT_SYSTEM_INSTRUCTION,
        input: prompt,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: ADS_AUDIT_JSON_SCHEMA,
        },
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const rawText = (interaction.output_text || '').trim();
      if (!rawText) {
        res.status(502).json({
          ok: false,
          error: 'La IA devolvió una respuesta vacía en la auditoría.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as Partial<GoogleAdsAuditResult>;
      const auditResult = sanitizeAuditResult(parsed);

      res.json({
        ok: true,
        aiMode: 'LIVE_AI',
        auditResult,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({
        ok: false,
        error: mapped.message,
      });
    }
  });

  // Historial persistente de planes y auditorías guardadas
  app.get('/api/google-ads-expert/history', (_req: Request, res: Response) => {
    const items = loadHistory();
    res.json({ ok: true, items });
  });

  app.post('/api/google-ads-expert/history', (req: Request, res: Response) => {
    const body = (req.body || {}) as Partial<GoogleAdsSavedPlan>;
    if (!body.input || (body.mode !== 'plan' && body.mode !== 'audit')) {
      res.status(400).json({ ok: false, error: 'Datos del plan incompletos.' });
      return;
    }

    const now = new Date().toISOString();
    const cleanInput = sanitizeBriefInput(body.input);
    const id = sanitizeText(body.id, 80) || `gads-${Date.now()}`;
    const saved: GoogleAdsSavedPlan = {
      id,
      title:
        sanitizeText(body.title, 120) ||
        `${cleanInput.businessName || cleanInput.businessType || 'Plan'} · ${
          body.mode === 'audit' ? 'Auditoría' : 'Google Ads'
        }`,
      mode: body.mode,
      input: cleanInput,
      plan: body.plan ? sanitizePlanResult(body.plan, cleanInput) : undefined,
      auditSourceText: body.auditSourceText
        ? sanitizeText(body.auditSourceText, 8000)
        : undefined,
      auditResult: body.auditResult
        ? sanitizeAuditResult(body.auditResult)
        : undefined,
      createdAt:
        typeof body.createdAt === 'string' && body.createdAt ? body.createdAt : now,
      updatedAt: now,
    };

    const existing = loadHistory();
    const idx = existing.findIndex((item) => item.id === saved.id);
    const next =
      idx >= 0
        ? existing.map((item) => (item.id === saved.id ? saved : item))
        : [saved, ...existing];
    saveHistory(next);
    res.json({ ok: true, item: saved, items: next });
  });

  app.delete('/api/google-ads-expert/history/:id', (req: Request, res: Response) => {
    const targetId = sanitizeText(req.params.id, 80);
    if (!targetId) {
      res.status(400).json({ ok: false, error: 'ID inválido.' });
      return;
    }
    const existing = loadHistory();
    const next = existing.filter((item) => item.id !== targetId);
    saveHistory(next);
    res.json({ ok: true, items: next });
  });

  // Vista previa interactiva rápida: solo RSA (<=30 / <=90) + palabras clave negativas + ejemplos de prueba
  app.post(
    '/api/google-ads-expert/preview-rsa-negatives',
    async (req: Request, res: Response) => {
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      if (!checkRateLimit(ip)) {
        res.status(429).json({
          ok: false,
          error: 'Demasiadas solicitudes en poco tiempo. Espera un minuto.',
        });
        return;
      }

      const body = (req.body || {}) as {
        businessName?: string;
        businessType?: string;
        primaryOffer?: string;
        targetLocations?: string;
        angle?: string;
        differentiator?: string;
        language?: GoogleAdsLanguage;
      };

      const businessName = sanitizeText(body.businessName, 100);
      const businessType = sanitizeText(body.businessType, 100);
      const primaryOffer = sanitizeText(body.primaryOffer, 200);
      const targetLocations = sanitizeText(body.targetLocations, 160) || 'Mexicali, B.C.';
      const angle = sanitizeText(body.angle, 80) || 'Urgencia y atención local';
      const differentiator = sanitizeText(body.differentiator, 180);
      const language: GoogleAdsLanguage =
        body.language === 'en' || body.language === 'bilingual'
          ? body.language
          : 'es';

      if (!primaryOffer && !businessType && !businessName) {
        res.status(400).json({
          ok: false,
          error: 'Escribe un servicio, producto o giro para generar la vista previa.',
        });
        return;
      }

      const ai = getGenAIClient();
      if (!ai) {
        res.status(503).json({
          ok: false,
          error:
            'El servicio de IA no está configurado en el servidor. Verifica la clave en Settings > Secrets.',
        });
        return;
      }

      const previewSchema = {
        type: 'object',
        properties: {
          headlines: {
            type: 'array',
            items: { type: 'string' },
            description: 'Exactamente 10 títulos únicos de MÁXIMO 30 caracteres.',
          },
          descriptions: {
            type: 'array',
            items: { type: 'string' },
            description: 'Exactamente 4 descripciones únicas de MÁXIMO 90 caracteres.',
          },
          negativeKeywords: {
            type: 'object',
            properties: {
              local: { type: 'array', items: { type: 'string' } },
              generic: { type: 'array', items: { type: 'string' } },
            },
            required: ['local', 'generic'],
          },
          blockedExamples: {
            type: 'array',
            items: { type: 'string' },
            description: '5 búsquedas reales desperdiciadas que esas negativas bloquean.',
          },
          positiveExamples: {
            type: 'array',
            items: { type: 'string' },
            description: '3 búsquedas con intención de compra que SÍ deben activar el anuncio.',
          },
        },
        required: [
          'headlines',
          'descriptions',
          'negativeKeywords',
          'blockedExamples',
          'positiveExamples',
        ],
      };

      const prompt = `Genera una vista previa rápida de Google Ads RSA + Palabras Clave Negativas para:
- Negocio: ${businessName || businessType || 'Negocio local'}
- Giro: ${businessType || 'Comercio local'}
- Oferta principal: ${primaryOffer || businessType}
- Zonas objetivo: ${targetLocations}
- Enfoque creativo: ${angle}
- Idioma: ${LANGUAGE_LABELS[language]}
- Diferenciador: ${differentiator || 'Atención rápida y cotización directa'}

Reglas estrictas:
- 10 títulos únicos, CADA uno de <= 30 caracteres (espacios incluidos).
- 4 descripciones únicas, CADA una de <= 90 caracteres (espacios incluidos).
- Negativas locales (ciudades/zonas fuera de cobertura) y genéricas (gratis, curso, empleo, pdf, tutorial, barato, diy, etc., adaptadas al giro).
- 5 búsquedas ejemplo que contengan al menos una negativa exacta de tu lista (para probar el simulador en vivo).
- 3 búsquedas con intención comercial real que NO contengan ninguna negativa.`;

      try {
        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          system_instruction: ADS_EXPERT_SYSTEM_INSTRUCTION,
          input: prompt,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: previewSchema,
          },
          generation_config: {
            thinking_level: 'minimal',
          },
          store: false,
        });

        const rawText = (interaction.output_text || '').trim();
        if (!rawText) {
          res.status(502).json({
            ok: false,
            error: 'La IA devolvió una respuesta vacía en la vista previa.',
          });
          return;
        }

        const parsed = JSON.parse(rawText) as {
          headlines?: string[];
          descriptions?: string[];
          negativeKeywords?: { local?: string[]; generic?: string[] };
          blockedExamples?: string[];
          positiveExamples?: string[];
        };

        const seenH = new Set<string>();
        const headlines: string[] = [];
        for (const h of sanitizeStringArray(parsed.headlines, 14, 120)) {
          const clamped = clampRsaText(h, 30);
          const key = clamped.toLowerCase();
          if (clamped && !seenH.has(key)) {
            seenH.add(key);
            headlines.push(clamped);
          }
          if (headlines.length >= 10) break;
        }

        const seenD = new Set<string>();
        const descriptions: string[] = [];
        for (const d of sanitizeStringArray(parsed.descriptions, 8, 220)) {
          const clamped = clampRsaText(d, 90);
          const key = clamped.toLowerCase();
          if (clamped && !seenD.has(key)) {
            seenD.add(key);
            descriptions.push(clamped);
          }
          if (descriptions.length >= 4) break;
        }

        res.json({
          ok: true,
          preview: {
            headlines,
            descriptions,
            negativeKeywords: {
              local: sanitizeStringArray(parsed.negativeKeywords?.local, 20, 60),
              generic: sanitizeStringArray(parsed.negativeKeywords?.generic, 25, 60),
            },
            blockedExamples: sanitizeStringArray(parsed.blockedExamples, 8, 90),
            positiveExamples: sanitizeStringArray(parsed.positiveExamples, 6, 90),
          },
        });
      } catch (err) {
        const mapped = mapGeminiError(err);
        res.status(mapped.status).json({
          ok: false,
          error: mapped.message,
        });
      }
    }
  );
}

