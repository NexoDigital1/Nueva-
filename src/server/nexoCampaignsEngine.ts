import fs from 'node:fs';
import path from 'node:path';
import type { Express, Request, Response } from 'express';
import { createDefaultNexoCampaignsState } from '../data/defaultNexoCampaigns.ts';
import type {
  NexoCampaign,
  NexoCampaignChannel,
  NexoCampaignStatus,
  NexoCampaignTargetSection,
  NexoCampaignsState,
} from '../types/campaigns.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'nexo-campaigns.json');

const ALLOWED_CHANNELS = new Set<NexoCampaignChannel>([
  'meta_ads',
  'tiktok_reels',
  'whatsapp',
  'qr_nfc',
  'google',
]);
const ALLOWED_STATUSES = new Set<NexoCampaignStatus>([
  'activa',
  'pausada',
  'borrador',
]);
const ALLOWED_TARGETS = new Set<NexoCampaignTargetSection>([
  'inicio',
  'catalogo-commerce-360',
  'demostraciones',
  'simulador-nfc',
  'paquete',
  'propuesta',
]);

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function sanitizeSlug(raw: string, fallback: string): string {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 64);
  return cleaned || fallback;
}

function saveState(state: NexoCampaignsState): NexoCampaignsState {
  ensureDir();
  const next: NexoCampaignsState = {
    ...state,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(STORE_FILE, JSON.stringify(next, null, 2), 'utf-8');
  return next;
}

function loadState(): NexoCampaignsState {
  ensureDir();
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<NexoCampaignsState>;
      if (Array.isArray(parsed.campaigns)) {
        return {
          version: Number(parsed.version) || 1,
          campaigns: parsed.campaigns,
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
      }
    }
  } catch {
    // Restaurar campañas por defecto si el archivo estuviera dañado
  }
  const seeded = createDefaultNexoCampaignsState(
    process.env.OFFICIAL_WHATSAPP_NUMBER || '686 281 3710'
  );
  return saveState(seeded);
}

function sanitizeCampaign(
  raw: Partial<NexoCampaign>,
  index: number
): NexoCampaign {
  const now = new Date().toISOString();
  const id = String(raw.id || `cmp-${Date.now()}-${index}`).slice(0, 80);
  const channel: NexoCampaignChannel =
    raw.channel && ALLOWED_CHANNELS.has(raw.channel) ? raw.channel : 'meta_ads';
  const status: NexoCampaignStatus =
    raw.status && ALLOWED_STATUSES.has(raw.status) ? raw.status : 'borrador';
  const targetSection: NexoCampaignTargetSection =
    raw.targetSection && ALLOWED_TARGETS.has(raw.targetSection)
      ? raw.targetSection
      : 'catalogo-commerce-360';

  const metrics = raw.metrics || { visits: 0, leads: 0, whatsappClicks: 0 };
  const safeShortUrl =
    typeof raw.shortUrl === 'string' &&
    /^https?:\/\//i.test(raw.shortUrl.trim())
      ? raw.shortUrl.trim().slice(0, 300)
      : undefined;

  return {
    id,
    name: String(raw.name || 'Nueva campaña NEXO').trim().slice(0, 120),
    channel,
    status,
    objective: String(raw.objective || '').trim().slice(0, 300),
    targetSection,
    storeSlug: raw.storeSlug
      ? sanitizeSlug(raw.storeSlug, 'nexo-store')
      : undefined,
    utmSource: sanitizeSlug(raw.utmSource || channel, channel),
    utmMedium: sanitizeSlug(raw.utmMedium || 'social', 'social'),
    utmCampaign: sanitizeSlug(raw.utmCampaign || id, id),
    audienceNote: String(raw.audienceNote || '').trim().slice(0, 400),
    dailyBudgetNote: String(raw.dailyBudgetNote || '').trim().slice(0, 200),
    headline: String(raw.headline || '').trim().slice(0, 180),
    primaryCopy: String(raw.primaryCopy || '').trim().slice(0, 1200),
    videoHookScript: String(raw.videoHookScript || '').trim().slice(0, 1200),
    ctaLabel: String(raw.ctaLabel || 'Ver Demo').trim().slice(0, 60),
    whatsappMessage: String(raw.whatsappMessage || '').trim().slice(0, 500),
    shortUrl: safeShortUrl,
    metrics: {
      visits: Math.max(0, Math.floor(Number(metrics.visits) || 0)),
      leads: Math.max(0, Math.floor(Number(metrics.leads) || 0)),
      whatsappClicks: Math.max(
        0,
        Math.floor(Number(metrics.whatsappClicks) || 0)
      ),
      lastActivityAt:
        typeof metrics.lastActivityAt === 'string'
          ? metrics.lastActivityAt
          : undefined,
    },
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : now,
    updatedAt: now,
  };
}

export function registerNexoCampaignRoutes(app: Express): void {
  // Obtener campañas y contadores reales
  app.get('/api/campaigns', (_req: Request, res: Response) => {
    const state = loadState();
    res.json({ ok: true, state });
  });

  // Guardar cambios de campañas (CRUD completo desde el panel)
  app.put('/api/campaigns', (req: Request, res: Response) => {
    const body = req.body as Partial<NexoCampaignsState>;
    if (!Array.isArray(body?.campaigns)) {
      res.status(400).json({
        ok: false,
        error: 'Formato inválido: se esperaba una lista de campañas.',
      });
      return;
    }

    const sanitized = body.campaigns
      .slice(0, 60)
      .map((item, idx) => sanitizeCampaign(item, idx));
    const current = loadState();
    const saved = saveState({
      version: current.version,
      campaigns: sanitized,
      updatedAt: new Date().toISOString(),
    });
    res.json({ ok: true, state: saved });
  });

  // Registrar evento real de campaña (visita, prospecto o clic a WhatsApp)
  app.post('/api/campaigns/track', (req: Request, res: Response) => {
    const body = (req.body || {}) as {
      utmCampaign?: string;
      event?: string;
    };
    const slug = sanitizeSlug(body.utmCampaign || '', '');
    const event = String(body.event || 'visit');

    if (!slug) {
      res.status(400).json({ ok: false, error: 'utmCampaign requerido.' });
      return;
    }
    if (!['visit', 'lead', 'whatsapp'].includes(event)) {
      res.status(400).json({ ok: false, error: 'Evento inválido.' });
      return;
    }

    const state = loadState();
    const match = state.campaigns.find(
      (c) => sanitizeSlug(c.utmCampaign, '') === slug
    );
    if (!match) {
      res.json({ ok: true, matched: false });
      return;
    }

    const now = new Date().toISOString();
    if (event === 'visit') match.metrics.visits += 1;
    if (event === 'lead') match.metrics.leads += 1;
    if (event === 'whatsapp') match.metrics.whatsappClicks += 1;
    match.metrics.lastActivityAt = now;
    match.updatedAt = now;

    saveState(state);
    res.json({ ok: true, matched: true, metrics: match.metrics });
  });

  // Restaurar las 5 campañas recomendadas por defecto
  app.post('/api/campaigns/reset', (_req: Request, res: Response) => {
    const seeded = createDefaultNexoCampaignsState(
      process.env.OFFICIAL_WHATSAPP_NUMBER || '686 281 3710'
    );
    const saved = saveState(seeded);
    res.json({ ok: true, state: saved });
  });
}
