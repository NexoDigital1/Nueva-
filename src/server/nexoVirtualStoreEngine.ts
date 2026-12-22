import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Express, Request, Response } from 'express';
import { buildDefaultVirtualStores, DEFAULT_VIRTUAL_STORE_ID } from '../data/defaultVirtualStores.ts';
import type {
  CreateVirtualStoreOrderPayload,
  VirtualStoreBuyerInfo,
  VirtualStoreDiskState,
  VirtualStoreOrder,
  VirtualStoreOrderItem,
  VirtualStorePublicState,
} from '../types/virtualStore.ts';

const STORE_ID_PATTERN = /^[a-z0-9][a-z0-9-]{1,48}$/;
const ORDER_CODE_PATTERN = /^VS-\d{4}-\d{3,8}$/;
const MAX_LINE_QTY = 25;

function getStoresBaseDir(): string {
  return path.resolve(process.cwd(), 'data', 'nexo-virtual-stores');
}

function sanitizeStoreId(raw: string): string | null {
  const normalized = String(raw || '')
    .trim()
    .toLowerCase();
  if (!STORE_ID_PATTERN.test(normalized)) {
    return null;
  }
  return normalized;
}

function resolveStoreFilePath(storeId: string): string | null {
  const safeId = sanitizeStoreId(storeId);
  if (!safeId) return null;
  const baseDir = getStoresBaseDir();
  const targetPath = path.resolve(baseDir, `${safeId}.json`);
  if (!targetPath.startsWith(baseDir + path.sep)) {
    return null;
  }
  return targetPath;
}

function ensureBaseDir(): void {
  const baseDir = getStoresBaseDir();
  if (!fs.existsSync(baseDir)) {
    fs.mkdirSync(baseDir, { recursive: true });
  }
}

function writeJsonAtomic(filePath: string, payload: VirtualStoreDiskState): void {
  ensureBaseDir();
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function ensureSeedStoreExists(storeId: string): void {
  const defaults = buildDefaultVirtualStores();
  const seed = defaults[storeId];
  if (!seed) return;
  const filePath = resolveStoreFilePath(storeId);
  if (!filePath) return;
  if (!fs.existsSync(filePath)) {
    writeJsonAtomic(filePath, seed);
  }
}

function loadStoreState(storeId: string): VirtualStoreDiskState | null {
  const safeId = sanitizeStoreId(storeId);
  if (!safeId) return null;
  ensureSeedStoreExists(safeId);
  const filePath = resolveStoreFilePath(safeId);
  if (!filePath || !fs.existsSync(filePath)) return null;
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw) as VirtualStoreDiskState;
    if (!parsed || !parsed.config || parsed.config.storeId !== safeId) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function saveStoreState(storeId: string, state: VirtualStoreDiskState): void {
  const filePath = resolveStoreFilePath(storeId);
  if (!filePath) {
    throw new Error('Identificador de tienda inválido.');
  }
  state.updatedAt = new Date().toISOString();
  writeJsonAtomic(filePath, state);
}

function toPublicState(state: VirtualStoreDiskState): VirtualStorePublicState {
  return {
    config: state.config,
    categories: state.categories,
    products: state.products,
    deliveryMethods: state.deliveryMethods,
    updatedAt: state.updatedAt,
  };
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function formatMoney(amount: number, currency: 'MXN' | 'USD'): string {
  try {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)} ${currency}`;
  }
}

function cleanText(raw: unknown, maxLen: number): string {
  return String(raw ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizePhoneDigits(raw: string): string {
  return raw.replace(/[^\d+]/g, '').trim();
}

function isValidEmail(email: string): boolean {
  if (!email) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function buildOrderSummaryText(order: Omit<VirtualStoreOrder, 'dispatchUrl' | 'summaryText'>, brandName: string): string {
  const lines: string[] = [
    `Nuevo pedido de demostración — ${brandName}`,
    `Folio: ${order.orderCode}`,
    '',
    'Artículos:',
    ...order.items.map(
      (item) =>
        `• ${item.quantity}x ${item.name}${item.variantSummary ? ` (${item.variantSummary})` : ''} — ${formatMoney(item.lineTotal, order.currency)}`
    ),
    '',
    `Subtotal: ${formatMoney(order.subtotal, order.currency)}`,
    `Entrega (${order.deliveryMethod.label}): ${
      order.deliveryFee === 0 ? 'Sin costo' : formatMoney(order.deliveryFee, order.currency)
    }`,
    `Total: ${formatMoney(order.total, order.currency)}`,
    '',
    `Comprador: ${order.buyer.fullName}`,
    `Teléfono: ${order.buyer.phone}`,
  ];

  if (order.buyer.email) {
    lines.push(`Correo: ${order.buyer.email}`);
  }

  if (order.deliveryMethod.requiresAddress) {
    const addressParts = [
      order.buyer.address,
      order.buyer.neighborhood,
      order.buyer.city,
      order.buyer.postalCode ? `C.P. ${order.buyer.postalCode}` : '',
    ].filter(Boolean);
    if (addressParts.length) {
      lines.push(`Dirección: ${addressParts.join(', ')}`);
    }
    if (order.buyer.reference) {
      lines.push(`Referencias: ${order.buyer.reference}`);
    }
  } else if (order.deliveryMethod.pickupLocation) {
    lines.push(`Punto de recolección: ${order.deliveryMethod.pickupLocation}`);
  }

  if (order.buyer.notes) {
    lines.push(`Notas: ${order.buyer.notes}`);
  }

  lines.push('', 'Nota: Pedido registrado en modo demostración (sin cobro bancario real).');
  return lines.join('\n');
}

function buildDispatchUrl(
  channel: 'whatsapp' | 'email',
  whatsappNumber: string,
  email: string,
  subject: string,
  summaryText: string
): string {
  if (channel === 'email' && email) {
    return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summaryText)}`;
  }
  const cleanWa = whatsappNumber.replace(/\D/g, '') || '526860000000';
  return `https://wa.me/${cleanWa}?text=${encodeURIComponent(summaryText)}`;
}

export function registerNexoVirtualStoreRoutes(app: Express): void {
  ensureSeedStoreExists(DEFAULT_VIRTUAL_STORE_ID);

  // Directorio público mínimo (sin datos privados ni pedidos)
  app.get('/api/virtual-stores', (_req: Request, res: Response) => {
    try {
      ensureBaseDir();
      const baseDir = getStoresBaseDir();
      const files = fs.readdirSync(baseDir).filter((f) => f.endsWith('.json'));
      const stores = files
        .map((file) => {
          const id = file.replace(/\.json$/i, '');
          const state = loadStoreState(id);
          if (!state) return null;
          return {
            storeId: state.config.storeId,
            brandName: state.config.brandName,
            tagline: state.config.tagline,
            cityLabel: state.config.cityLabel,
            currency: state.config.currency,
            productCount: state.products.length,
          };
        })
        .filter(Boolean);
      res.json({ stores });
    } catch {
      res.status(500).json({ error: 'No se pudo consultar el directorio de tiendas.' });
    }
  });

  // Estado público de una tienda aislada (sin pedidos privados)
  app.get('/api/virtual-stores/:storeId', (req: Request, res: Response) => {
    const safeId = sanitizeStoreId(req.params.storeId);
    if (!safeId) {
      res.status(400).json({ error: 'Identificador de tienda inválido.' });
      return;
    }

    const state = loadStoreState(safeId);
    if (!state) {
      res.status(404).json({ error: 'La tienda solicitada no existe.' });
      return;
    }

    res.json(toPublicState(state));
  });

  // Creación real de pedido con recálculo estricto de precios, stock y envío en servidor
  app.post('/api/virtual-stores/:storeId/orders', (req: Request, res: Response) => {
    const safeId = sanitizeStoreId(req.params.storeId);
    if (!safeId) {
      res.status(400).json({ error: 'Identificador de tienda inválido.' });
      return;
    }

    const state = loadStoreState(safeId);
    if (!state) {
      res.status(404).json({ error: 'La tienda solicitada no existe.' });
      return;
    }

    const body = (req.body || {}) as Partial<CreateVirtualStoreOrderPayload>;
    if (!Array.isArray(body.items) || body.items.length === 0) {
      res.status(400).json({ error: 'El carrito está vacío. Agrega al menos un producto.' });
      return;
    }

    if (body.items.length > 40) {
      res.status(400).json({ error: 'El pedido excede el límite de artículos permitidos.' });
      return;
    }

    const deliveryMethod = state.deliveryMethods.find((m) => m.id === body.deliveryMethodId);
    if (!deliveryMethod) {
      res.status(400).json({ error: 'Selecciona un método de entrega válido.' });
      return;
    }

    const rawBuyer = (body.buyer || {}) as Partial<VirtualStoreBuyerInfo>;
    const buyer: VirtualStoreBuyerInfo = {
      fullName: cleanText(rawBuyer.fullName, 120),
      phone: sanitizePhoneDigits(cleanText(rawBuyer.phone, 32)),
      email: cleanText(rawBuyer.email, 140),
      address: cleanText(rawBuyer.address, 220),
      neighborhood: cleanText(rawBuyer.neighborhood, 120),
      city: cleanText(rawBuyer.city, 100),
      postalCode: cleanText(rawBuyer.postalCode, 16),
      reference: cleanText(rawBuyer.reference, 220),
      notes: cleanText(rawBuyer.notes, 320),
    };

    if (buyer.fullName.length < 3) {
      res.status(400).json({ error: 'Ingresa tu nombre completo (mínimo 3 caracteres).' });
      return;
    }

    const digitCount = buyer.phone.replace(/\D/g, '').length;
    if (digitCount < 8 || digitCount > 15) {
      res.status(400).json({ error: 'Ingresa un teléfono de contacto válido (8 a 15 dígitos).' });
      return;
    }

    if (!isValidEmail(buyer.email)) {
      res.status(400).json({ error: 'El correo electrónico no tiene un formato válido.' });
      return;
    }

    if (deliveryMethod.requiresAddress) {
      if (!buyer.address || buyer.address.length < 6) {
        res.status(400).json({ error: 'Ingresa la calle y número para la entrega a domicilio.' });
        return;
      }
      if (!buyer.city || buyer.city.length < 2) {
        res.status(400).json({ error: 'Indica tu ciudad para la entrega.' });
        return;
      }
    }

    // Validación estricta y acumulación de stock requerido por producto
    const requestedQtyByProduct = new Map<string, number>();
    const verifiedItems: VirtualStoreOrderItem[] = [];

    for (const line of body.items) {
      if (!line || typeof line.productId !== 'string') {
        res.status(400).json({ error: 'Uno de los productos del carrito es inválido.' });
        return;
      }

      const product = state.products.find((p) => p.id === line.productId);
      if (!product) {
        res.status(400).json({ error: `El producto solicitado ya no está disponible en esta tienda.` });
        return;
      }

      const qty = Number(line.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > MAX_LINE_QTY) {
        res.status(400).json({ error: `Cantidad inválida para ${product.name}.` });
        return;
      }

      const prevQty = requestedQtyByProduct.get(product.id) || 0;
      const combinedQty = prevQty + qty;
      if (combinedQty > product.stock) {
        res.status(400).json({
          error: `Existencia insuficiente para "${product.name}". Disponibles: ${product.stock}.`,
        });
        return;
      }
      requestedQtyByProduct.set(product.id, combinedQty);

      // Resolver y validar variantes exclusivamente contra el catálogo del servidor
      const rawSelected = (line.selectedVariantOptionIds || {}) as Record<string, string>;
      const selectedVariants: Record<string, { optionId: string; label: string; priceDelta: number }> = {};
      let unitPrice = product.price;
      const summaryParts: string[] = [];

      for (const group of product.variantGroups) {
        const chosenId = typeof rawSelected[group.id] === 'string' ? rawSelected[group.id] : group.options[0]?.id;
        const option = group.options.find((opt) => opt.id === chosenId) || group.options[0];
        if (!option) {
          res.status(400).json({ error: `Opción inválida para "${group.name}" en ${product.name}.` });
          return;
        }
        selectedVariants[group.id] = {
          optionId: option.id,
          label: option.label,
          priceDelta: option.priceDelta,
        };
        unitPrice = roundMoney(unitPrice + option.priceDelta);
        summaryParts.push(`${group.name}: ${option.label}`);
      }

      const lineTotal = roundMoney(unitPrice * qty);
      verifiedItems.push({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        image: product.images[0] || '',
        quantity: qty,
        unitPrice,
        lineTotal,
        variantSummary: summaryParts.join(' · '),
        selectedVariants,
      });
    }

    const subtotal = roundMoney(verifiedItems.reduce((sum, item) => sum + item.lineTotal, 0));
    const freeShippingApplied = Boolean(
      deliveryMethod.fee > 0 && typeof deliveryMethod.freeAbove === 'number' && subtotal >= deliveryMethod.freeAbove
    );
    const deliveryFee = freeShippingApplied ? 0 : roundMoney(deliveryMethod.fee);
    const total = roundMoney(subtotal + deliveryFee);

    // Descontar existencias de forma real en el almacén aislado de la tienda
    for (const [productId, usedQty] of requestedQtyByProduct.entries()) {
      const target = state.products.find((p) => p.id === productId);
      if (target) {
        target.stock = Math.max(0, target.stock - usedQty);
      }
    }

    const year = new Date().getFullYear();
    const seq = state.nextOrderSeq || 1001;
    state.nextOrderSeq = seq + 1;
    const orderCode = `VS-${year}-${seq}`;
    const receiptToken = crypto.randomBytes(12).toString('hex');

    const baseOrder: Omit<VirtualStoreOrder, 'dispatchUrl' | 'summaryText'> = {
      orderCode,
      receiptToken,
      storeId: state.config.storeId,
      status: 'confirmado',
      currency: state.config.currency,
      items: verifiedItems,
      subtotal,
      deliveryFee,
      freeShippingApplied,
      total,
      deliveryMethod: {
        id: deliveryMethod.id,
        label: deliveryMethod.label,
        etaLabel: deliveryMethod.etaLabel,
        requiresAddress: deliveryMethod.requiresAddress,
        pickupLocation: deliveryMethod.pickupLocation,
      },
      buyer,
      dispatchChannel: state.config.contactChannel,
      demoOrder: true,
      createdAt: new Date().toISOString(),
    };

    const summaryText = buildOrderSummaryText(baseOrder, state.config.brandName);
    const dispatchUrl = buildDispatchUrl(
      state.config.contactChannel,
      state.config.whatsappNumber,
      state.config.email,
      `Pedido ${orderCode} — ${state.config.brandName}`,
      summaryText
    );

    const finalOrder: VirtualStoreOrder = {
      ...baseOrder,
      summaryText,
      dispatchUrl,
    };

    state.orders.unshift(finalOrder);
    if (state.orders.length > 250) {
      state.orders = state.orders.slice(0, 250);
    }

    try {
      saveStoreState(safeId, state);
    } catch {
      res.status(500).json({ error: 'No se pudo guardar el pedido en este momento.' });
      return;
    }

    res.status(201).json({
      order: finalOrder,
      updatedStock: Array.from(requestedQtyByProduct.keys()).map((id) => {
        const p = state.products.find((prod) => prod.id === id);
        return { productId: id, stock: p ? p.stock : 0 };
      }),
    });
  });

  // Consulta individual de comprobante protegida por token de recibo
  app.get('/api/virtual-stores/:storeId/orders/:orderCode', (req: Request, res: Response) => {
    const safeId = sanitizeStoreId(req.params.storeId);
    const orderCode = String(req.params.orderCode || '').trim().toUpperCase();
    const token = String(req.query.token || '').trim();

    if (!safeId || !ORDER_CODE_PATTERN.test(orderCode) || token.length < 16) {
      res.status(400).json({ error: 'Referencia de comprobante inválida.' });
      return;
    }

    const state = loadStoreState(safeId);
    if (!state) {
      res.status(404).json({ error: 'Tienda no encontrada.' });
      return;
    }

    const found = state.orders.find((o) => o.orderCode === orderCode);
    if (!found) {
      res.status(404).json({ error: 'Pedido no encontrado.' });
      return;
    }

    const a = Buffer.from(found.receiptToken, 'utf8');
    const b = Buffer.from(token, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.status(403).json({ error: 'No autorizado para consultar este comprobante.' });
      return;
    }

    res.json({ order: found });
  });
}
