import fs from 'node:fs';
import path from 'node:path';
import type { GoogleGenAI } from '@google/genai';
import type { Express, Request, Response } from 'express';
import { createDefaultCommerceCatalogState } from '../data/defaultCommerceCatalog.ts';
import type {
  CommerceAiDraftResult,
  CommerceCatalogSettings,
  CommerceCatalogState,
  CommerceCategory,
  CommerceProduct,
} from '../types/commerceCatalog.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'nexo-commerce-catalog.json');
const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function loadCatalogState(): CommerceCatalogState {
  ensureDirs();
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<CommerceCatalogState>;
      if (
        Array.isArray(parsed.categories) &&
        Array.isArray(parsed.products) &&
        parsed.settings
      ) {
        return {
          version: Number(parsed.version) || 1,
          categories: parsed.categories,
          products: parsed.products,
          settings: parsed.settings,
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
      }
    }
  } catch {
    // Restaurar valores iniciales si el archivo estuviera dañado
  }
  const seeded = createDefaultCommerceCatalogState(
    process.env.OFFICIAL_WHATSAPP_NUMBER || '686 281 3710'
  );
  saveCatalogState(seeded);
  return seeded;
}

function saveCatalogState(state: CommerceCatalogState): void {
  ensureDirs();
  const next: CommerceCatalogState = {
    ...state,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(STORE_FILE, JSON.stringify(next, null, 2), 'utf-8');
}

function isSafeImageSrc(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  if (trimmed.startsWith('data:image/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeProduct(raw: Partial<CommerceProduct>, fallbackId?: string): CommerceProduct {
  const price = Math.max(0, Number(raw.price) || 0);
  const compareRaw = raw.compareAtPrice !== undefined ? Number(raw.compareAtPrice) : undefined;
  const compareAtPrice =
    compareRaw !== undefined && !Number.isNaN(compareRaw) && compareRaw > price
      ? compareRaw
      : undefined;
  const stock = Math.max(0, Math.floor(Number(raw.stock) || 0));

  const validAvailability =
    raw.availabilityStatus === 'in_stock' ||
    raw.availabilityStatus === 'low_stock' ||
    raw.availabilityStatus === 'out_of_stock' ||
    raw.availabilityStatus === 'on_request'
      ? raw.availabilityStatus
      : stock === 0
        ? 'out_of_stock'
        : stock <= 5
          ? 'low_stock'
          : 'in_stock';

  const cleanImages = Array.isArray(raw.images)
    ? raw.images.filter((img) => typeof img === 'string' && isSafeImageSrc(img))
    : [];

  return {
    id: (raw.id || fallbackId || `prod-${Date.now()}`).trim(),
    sku: (raw.sku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`).trim(),
    name: (raw.name || 'Nuevo producto').trim(),
    shortDescription: (raw.shortDescription || '').trim(),
    descriptionSections: Array.isArray(raw.descriptionSections)
      ? raw.descriptionSections
          .filter((s) => s && (s.title?.trim() || s.body?.trim()))
          .map((s) => ({
            title: (s.title || 'Descripción').trim(),
            body: (s.body || '').trim(),
          }))
      : [],
    categoryId: (raw.categoryId || 'cat-calzado').trim(),
    businessType: (raw.businessType || 'Comercio local').trim(),
    price,
    compareAtPrice,
    currency: (raw.currency || 'MXN').trim(),
    images: cleanImages,
    highlights: Array.isArray(raw.highlights)
      ? raw.highlights.map((h) => String(h).trim()).filter(Boolean)
      : [],
    specs: Array.isArray(raw.specs)
      ? raw.specs
          .filter((sp) => sp && sp.label?.trim() && sp.value?.trim())
          .map((sp) => ({ label: sp.label.trim(), value: sp.value.trim() }))
      : [],
    materialsOrComposition: (raw.materialsOrComposition || '').trim(),
    dimensionsOrWeight: (raw.dimensionsOrWeight || '').trim(),
    careOrUsage: raw.careOrUsage ? raw.careOrUsage.trim() : undefined,
    warrantyOrGuarantee: raw.warrantyOrGuarantee
      ? raw.warrantyOrGuarantee.trim()
      : undefined,
    deliveryNote: raw.deliveryNote ? raw.deliveryNote.trim() : undefined,
    variantGroups: Array.isArray(raw.variantGroups)
      ? raw.variantGroups
          .filter((g) => g && g.name?.trim())
          .map((g, gIdx) => ({
            id: g.id?.trim() || `vg-${Date.now()}-${gIdx}`,
            name: g.name.trim(),
            options: Array.isArray(g.options)
              ? g.options
                  .filter((o) => o && o.label?.trim())
                  .map((o, oIdx) => ({
                    id: o.id?.trim() || `opt-${Date.now()}-${gIdx}-${oIdx}`,
                    label: o.label.trim(),
                    swatchHex: o.swatchHex?.trim() || undefined,
                    priceDelta:
                      o.priceDelta !== undefined && !Number.isNaN(Number(o.priceDelta))
                        ? Number(o.priceDelta)
                        : 0,
                    inStock: o.inStock !== false,
                  }))
              : [],
          }))
      : [],
    stock,
    availabilityStatus: validAvailability,
    isFeatured: Boolean(raw.isFeatured),
    isOffer: Boolean(compareAtPrice && compareAtPrice > price) || Boolean(raw.isOffer),
    isVisible: raw.isVisible !== false,
    isDemoExample: Boolean(raw.isDemoExample),
    relatedProductIds: Array.isArray(raw.relatedProductIds)
      ? raw.relatedProductIds.map((r) => String(r).trim()).filter(Boolean)
      : [],
    tags: Array.isArray(raw.tags)
      ? raw.tags.map((t) => String(t).trim()).filter(Boolean)
      : [],
    updatedAt: new Date().toISOString(),
  };
}

export function registerCommerceCatalogRoutes(
  app: Express,
  getGenAIClient?: () => GoogleGenAI | null
): void {
  let state = loadCatalogState();

  app.get('/api/commerce-catalog', (_req: Request, res: Response) => {
    res.json({ ok: true, state });
  });

  app.put('/api/commerce-catalog', (req: Request, res: Response) => {
    const incoming = req.body as Partial<CommerceCatalogState>;
    if (!incoming || typeof incoming !== 'object') {
      res.status(400).json({ ok: false, error: 'Datos de catálogo inválidos.' });
      return;
    }

    const nextCategories: CommerceCategory[] = Array.isArray(incoming.categories)
      ? incoming.categories
          .filter((c) => c && c.id && c.name?.trim())
          .map((c, idx) => ({
            id: c.id.trim(),
            name: c.name.trim(),
            description: (c.description || '').trim(),
            sortOrder: Number.isFinite(Number(c.sortOrder)) ? Number(c.sortOrder) : idx + 1,
            isVisible: c.isVisible !== false,
          }))
      : state.categories;

    const nextProducts: CommerceProduct[] = Array.isArray(incoming.products)
      ? incoming.products.map((p) => sanitizeProduct(p))
      : state.products;

    const nextSettings: CommerceCatalogSettings = incoming.settings
      ? {
          ...state.settings,
          ...incoming.settings,
        }
      : state.settings;

    state = {
      version: state.version + 1,
      categories: nextCategories,
      products: nextProducts,
      settings: nextSettings,
      updatedAt: new Date().toISOString(),
    };
    saveCatalogState(state);
    res.json({ ok: true, state });
  });

  app.post('/api/commerce-catalog/upload-image', (req: Request, res: Response) => {
    const { dataUrl } = (req.body || {}) as { dataUrl?: string };
    if (!dataUrl || typeof dataUrl !== 'string') {
      res.status(400).json({ ok: false, error: 'Imagen no recibida.' });
      return;
    }
    const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      res.status(400).json({
        ok: false,
        error: 'Formato de imagen no válido. Usa PNG, JPG o WEBP.',
      });
      return;
    }

    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 6 * 1024 * 1024) {
      res.status(413).json({
        ok: false,
        error: 'La imagen supera el límite de 6 MB.',
      });
      return;
    }

    ensureDirs();
    const filename = `catalog-${Date.now()}-${Math.floor(Math.random() * 1000)}.${ext}`;
    const fullPath = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(fullPath, buffer);
    res.json({ ok: true, imageUrl: `/uploads/${filename}` });
  });

  app.post('/api/commerce-catalog/reset', (_req: Request, res: Response) => {
    state = createDefaultCommerceCatalogState(
      process.env.OFFICIAL_WHATSAPP_NUMBER || state.settings.whatsappNumber || '686 281 3710'
    );
    saveCatalogState(state);
    res.json({ ok: true, state });
  });

  app.post('/api/commerce-catalog/ai-draft', async (req: Request, res: Response) => {
    const ai = getGenAIClient ? getGenAIClient() : null;
    if (!ai) {
      res.status(503).json({
        ok: false,
        error:
          'El asistente para generar fichas requiere configurar GEMINI_API_KEY en el servidor (Settings > Secrets).',
      });
      return;
    }

    const {
      imageDataUrl,
      promptText,
      categories,
      storeName,
      businessProfileLabel,
    } = (req.body || {}) as {
      imageDataUrl?: string;
      promptText?: string;
      categories?: Array<{ id: string; name: string }>;
      storeName?: string;
      businessProfileLabel?: string;
    };

    const cleanPrompt = typeof promptText === 'string' ? promptText.trim() : '';
    const hasImage = typeof imageDataUrl === 'string' && imageDataUrl.trim().length > 0;

    if (!cleanPrompt && !hasImage) {
      res.status(400).json({
        ok: false,
        error: 'Sube una fotografía del producto o escribe/dicta una breve descripción.',
      });
      return;
    }

    const inputBlocks: Array<
      | { type: 'image'; mime_type: string; data: string }
      | { type: 'text'; text: string }
    > = [];

    if (hasImage && imageDataUrl) {
      const imgMatch = imageDataUrl
        .trim()
        .match(/^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/);
      if (!imgMatch) {
        res.status(400).json({
          ok: false,
          error: 'Formato de fotografía inválido. Usa JPG, PNG o WEBP.',
        });
        return;
      }
      const normalizedMime = imgMatch[1] === 'jpg' ? 'jpeg' : imgMatch[1];
      inputBlocks.push({
        type: 'image',
        mime_type: `image/${normalizedMime}`,
        data: imgMatch[2],
      });
    }

    const safeCategories =
      Array.isArray(categories) && categories.length > 0
        ? categories.map((c) => `${c.id}: ${c.name}`).join(' | ')
        : state.categories.map((c) => `${c.id}: ${c.name}`).join(' | ');

    inputBlocks.push({
      type: 'text',
      text: [
        `Negocio: ${storeName || state.settings.storeName} (${businessProfileLabel || state.settings.businessProfileLabel}).`,
        `Categorías disponibles (usa exactamente uno de estos IDs): ${safeCategories}.`,
        cleanPrompt
          ? `Nota del dueño: "${cleanPrompt}"`
          : 'Analiza la fotografía adjunta y redacta una ficha comercial profesional.',
        'Responde únicamente en español natural comercial (MXN). No inventes certificaciones falsas; si un dato técnico o precio no está indicado, ofrece una sugerencia razonable marcada con claridad o cadena vacía.',
      ].join('\n'),
    });

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'Eres un redactor comercial experto en catálogos digitales de e-commerce en México. Conviertes una fotografía o nota de voz del dueño en una ficha de producto clara, atractiva, honesta y lista para publicar.',
        input: inputBlocks,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Nombre comercial breve y atractivo.' },
              shortDescription: {
                type: 'string',
                description: 'Descripción corta de 1 a 2 líneas para la tarjeta.',
              },
              descriptionTitle: {
                type: 'string',
                description: 'Subtítulo para la sección principal de la ficha.',
              },
              descriptionBody: {
                type: 'string',
                description: 'Descripción comercial detallada de 2 a 3 oraciones.',
              },
              categoryId: {
                type: 'string',
                description: 'Uno de los IDs de categoría disponibles.',
              },
              businessType: { type: 'string' },
              suggestedPrice: { type: 'number', description: 'Precio en MXN (solo número).' },
              suggestedCompareAtPrice: {
                type: 'number',
                description: 'Precio anterior opcional si hubo oferta; 0 si no aplica.',
              },
              highlights: {
                type: 'array',
                items: { type: 'string' },
                description: 'Entre 3 y 4 características clave concretas.',
              },
              specs: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    label: { type: 'string' },
                    value: { type: 'string' },
                  },
                  required: ['label', 'value'],
                },
                description: 'Entre 2 y 4 especificaciones útiles aplicables.',
              },
              materialsOrComposition: { type: 'string' },
              dimensionsOrWeight: { type: 'string' },
              tags: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: [
              'name',
              'shortDescription',
              'descriptionTitle',
              'descriptionBody',
              'categoryId',
              'suggestedPrice',
              'highlights',
              'specs',
              'materialsOrComposition',
              'dimensionsOrWeight',
              'tags',
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          ok: false,
          error: 'No se recibió respuesta del motor de redacción. Intenta de nuevo.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as CommerceAiDraftResult;
      res.json({ ok: true, draft: parsed });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Error al generar el borrador del producto.';
      const status =
        /429|RESOURCE_EXHAUSTED/i.test(message)
          ? 429
          : /403|401|API_KEY_INVALID|PERMISSION_DENIED/i.test(message)
            ? 403
            : 502;
      res.status(status).json({
        ok: false,
        error: message,
      });
    }
  });
}
