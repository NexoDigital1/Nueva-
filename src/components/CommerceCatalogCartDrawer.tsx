import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type {
  CommerceCartItem,
  CommerceCatalogSettings,
  CommerceProduct,
} from '../types/commerceCatalog.ts';

interface CommerceCatalogCartDrawerProps {
  isOpen: boolean;
  items: CommerceCartItem[];
  products: CommerceProduct[];
  settings: CommerceCatalogSettings;
  onClose: () => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
  onUpdateVariant?: (
    cartKey: string,
    groupName: string,
    optionLabel: string,
    newUnitPrice: number
  ) => void;
  onQuickAddProduct?: (product: CommerceProduct) => void;
}

function formatMoney(amount: number, currency = 'MXN'): string {
  try {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: currency === 'USD' ? 'USD' : 'MXN',
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `$${amount.toLocaleString('es-MX')} ${currency}`;
  }
}

function cleanWaDigits(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (digits.length === 10) return `52${digits}`;
  return digits || '526862813710';
}

export const CommerceCatalogCartDrawer: React.FC<
  CommerceCatalogCartDrawerProps
> = ({
  isOpen,
  items,
  products,
  settings,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onUpdateVariant,
  onQuickAddProduct,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [customerName, setCustomerName] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'envio' | 'recoger'>('envio');
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);

  const enrichedItems = useMemo(() => {
    return items
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return { ...item, product };
      })
      .filter((x): x is CommerceCartItem & { product: CommerceProduct } => Boolean(x));
  }, [items, products]);

  const subtotal = useMemo(
    () => enrichedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [enrichedItems]
  );

  const upsellProducts = useMemo(() => {
    if (!onQuickAddProduct || enrichedItems.length === 0) return [];
    const inCartIds = new Set(enrichedItems.map((i) => i.productId));
    return products
      .filter(
        (p) =>
          p.isVisible &&
          p.availabilityStatus !== 'out_of_stock' &&
          !inCartIds.has(p.id)
      )
      .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured))
      .slice(0, 2);
  }, [onQuickAddProduct, enrichedItems, products]);

  const formattedOrderText = useMemo(() => {
    if (enrichedItems.length === 0) return '';
    const lines = enrichedItems.map((entry) => {
      const variants = Object.entries(entry.selectedVariants)
        .map(([k, v]) => `${k}: ${v}`)
        .join(', ');
      return `• ${entry.quantity}x ${entry.product.name}${variants ? ` (${variants})` : ''} — ${formatMoney(entry.unitPrice * entry.quantity, entry.product.currency)}`;
    });

    return [
      `Hola ${settings.storeName}, me gustaría confirmar este pedido / cotización:`,
      '',
      ...lines,
      '',
      `Total estimado: ${formatMoney(subtotal, settings.currency)}`,
      `Entrega: ${deliveryMethod === 'envio' ? 'Envío a domicilio' : 'Recoger en tienda'}`,
      customerName.trim() ? `Nombre: ${customerName.trim()}` : '',
      notes.trim() ? `Notas: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }, [enrichedItems, subtotal, deliveryMethod, customerName, notes, settings]);

  const whatsappUrl = `https://wa.me/${cleanWaDigits(settings.whatsappNumber)}?text=${encodeURIComponent(formattedOrderText)}`;

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(formattedOrderText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignorar si el navegador bloquea el portapapeles
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Carrito de compras y solicitud de pedido"
          className="fixed inset-0 z-[75] flex justify-end"
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#060B16]/65 backdrop-blur-xs"
          />

          <motion.aside
            initial={prefersReducedMotion ? { opacity: 1 } : { x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className="relative z-10 w-full max-w-md h-full bg-white text-slate-900 shadow-2xl border-l border-slate-200 flex flex-col"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5" style={{ color: settings.accentColorHex }} />
                <div>
                  <h3 className="font-display text-base font-bold text-slate-950">
                    Tu selección
                  </h3>
                  <p className="text-xs text-slate-500">
                    {enrichedItems.reduce((a, b) => a + b.quantity, 0)} artículo(s)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar carrito"
                className="h-9 w-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {enrichedItems.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <div className="h-14 w-14 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <div className="text-sm font-bold text-slate-900">
                    Tu carrito está vacío
                  </div>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Explora los productos, elige talla, color o presentación y agrégalos aquí para enviar tu pedido o cotización por WhatsApp.
                  </p>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {enrichedItems.map((entry) => (
                      <div
                        key={entry.cartKey}
                        className="flex gap-3 p-3 rounded-2xl border border-slate-200 bg-slate-50/50"
                      >
                        <img
                          src={
                            entry.product.images[0] ||
                            '/src/assets/images/catalog_sneaker_main_1797755604906.jpg'
                          }
                          alt={entry.product.name}
                          className="h-18 w-18 rounded-xl object-cover bg-[#F4F5F7] shrink-0 border border-slate-200"
                        />
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-xs font-bold text-slate-900 leading-snug line-clamp-2">
                              {entry.product.name}
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(entry.cartKey)}
                              aria-label={`Quitar ${entry.product.name}`}
                              className="text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          {entry.product.variantGroups.length > 0 && onUpdateVariant ? (
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                              {entry.product.variantGroups.map((group) => {
                                const currentVal =
                                  entry.selectedVariants[group.name] ||
                                  group.options[0]?.label ||
                                  '';
                                return (
                                  <label
                                    key={group.id}
                                    className="inline-flex items-center gap-1 text-[10px] text-slate-600 bg-white border border-slate-200 rounded-md px-1.5 py-0.5"
                                  >
                                    <span className="font-semibold text-slate-500">
                                      {group.name}:
                                    </span>
                                    <select
                                      aria-label={`Cambiar ${group.name} de ${entry.product.name}`}
                                      value={currentVal}
                                      onChange={(e) => {
                                        const nextLabel = e.target.value;
                                        const nextSelected = {
                                          ...entry.selectedVariants,
                                          [group.name]: nextLabel,
                                        };
                                        const nextDelta =
                                          entry.product.variantGroups.reduce(
                                            (sum, vg) => {
                                              const chosen = vg.options.find(
                                                (o) =>
                                                  o.label ===
                                                  nextSelected[vg.name]
                                              );
                                              return (
                                                sum + (chosen?.priceDelta || 0)
                                              );
                                            },
                                            0
                                          );
                                        onUpdateVariant(
                                          entry.cartKey,
                                          group.name,
                                          nextLabel,
                                          Math.max(
                                            0,
                                            entry.product.price + nextDelta
                                          )
                                        );
                                      }}
                                      className="bg-transparent text-[11px] font-bold text-slate-900 focus:outline-none cursor-pointer"
                                    >
                                      {group.options.map((opt) => (
                                        <option
                                          key={opt.id}
                                          value={opt.label}
                                          disabled={opt.inStock === false}
                                        >
                                          {opt.label}
                                          {opt.inStock === false
                                            ? ' (Agotado)'
                                            : ''}
                                        </option>
                                      ))}
                                    </select>
                                  </label>
                                );
                              })}
                            </div>
                          ) : Object.keys(entry.selectedVariants).length > 0 ? (
                            <div className="text-[11px] text-slate-500 truncate">
                              {Object.entries(entry.selectedVariants)
                                .map(([k, v]) => `${k}: ${v}`)
                                .join(' · ')}
                            </div>
                          ) : null}

                          <div className="flex items-center justify-between pt-1">
                            <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white h-7">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(entry.cartKey, -1)}
                                aria-label="Restar una pieza"
                                className="px-2 h-full hover:bg-slate-100 text-slate-700 cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="px-2 text-xs font-bold tabular-nums">
                                {entry.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(entry.cartKey, 1)}
                                aria-label="Sumar una pieza"
                                className="px-2 h-full hover:bg-slate-100 text-slate-700 cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <span className="text-xs font-bold tabular-nums text-slate-950">
                              {formatMoney(
                                entry.unitPrice * entry.quantity,
                                entry.product.currency
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Sugerencias rápidas para subir ticket promedio */}
                  {upsellProducts.length > 0 && onQuickAddProduct && (
                    <div className="pt-3 border-t border-slate-200 space-y-2">
                      <div className="text-xs font-bold text-slate-900">
                        También te puede interesar
                      </div>
                      <div className="space-y-2">
                        {upsellProducts.map((sug) => (
                          <div
                            key={sug.id}
                            className="flex items-center gap-2.5 p-2 rounded-xl border border-slate-200 bg-white"
                          >
                            <img
                              src={sug.images[0]}
                              alt={sug.name}
                              className="h-11 w-11 rounded-lg object-cover bg-[#F4F5F7] shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] font-bold text-slate-900 truncate">
                                {sug.name}
                              </p>
                              <p className="text-[11px] font-mono font-semibold text-slate-600">
                                {formatMoney(sug.price, sug.currency)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onQuickAddProduct(sug)}
                              style={{ backgroundColor: settings.accentColorHex }}
                              className="h-8 px-2.5 rounded-lg text-white text-[11px] font-bold shrink-0 cursor-pointer hover:opacity-95"
                            >
                              + Agregar
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Datos opcionales para enviar pedido/cotización */}
                  <div className="pt-3 border-t border-slate-200 space-y-3">
                    <div className="text-xs font-bold text-slate-900">
                      Datos de entrega / cotización (opcional)
                    </div>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Tu nombre"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: 'envio', label: 'Envío a domicilio' },
                          { id: 'recoger', label: 'Recoger en tienda' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDeliveryMethod(opt.id)}
                          className={`py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                            deliveryMethod === opt.id
                              ? 'bg-slate-950 border-slate-950 text-white'
                              : 'bg-white border-slate-300 text-slate-700 hover:border-slate-500'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Comentarios, horario o dudas adicionales..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900 resize-none"
                    />
                  </div>
                </>
              )}
            </div>

            {enrichedItems.length > 0 && (
              <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] border-t border-slate-200 bg-slate-50 space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold text-slate-600">
                    Total estimado
                  </span>
                  <span className="font-display text-2xl font-bold tabular-nums text-slate-950">
                    {formatMoney(subtotal, settings.currency)}
                  </span>
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="h-4.5 w-4.5" />
                  <span>Enviar pedido por WhatsApp</span>
                </a>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopySummary()}
                    className="h-9 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-semibold text-slate-700 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? 'Copiado' : 'Copiar resumen'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="h-9 rounded-xl bg-white hover:bg-rose-50 border border-slate-300 hover:border-rose-300 text-xs font-semibold text-slate-600 hover:text-rose-700 cursor-pointer"
                  >
                    Vaciar carrito
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
