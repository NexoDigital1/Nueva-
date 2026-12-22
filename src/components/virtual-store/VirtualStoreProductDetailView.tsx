import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import type {
  VirtualStoreCurrency,
  VirtualStoreProduct,
} from '../../types/virtualStore.ts';
import { VirtualStoreImage } from './VirtualStoreImage.tsx';

interface VirtualStoreProductDetailViewProps {
  product: VirtualStoreProduct;
  categoryName: string;
  currency: VirtualStoreCurrency;
  relatedProducts: VirtualStoreProduct[];
  onClose: () => void;
  onAddToCart: (
    product: VirtualStoreProduct,
    selectedVariantOptionIds: Record<string, string>,
    quantity: number
  ) => void;
  onOpenCart: () => void;
  onSelectRelated: (product: VirtualStoreProduct) => void;
}

function formatPrice(amount: number, currency: VirtualStoreCurrency): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export const VirtualStoreProductDetailView: React.FC<VirtualStoreProductDetailViewProps> = ({
  product,
  categoryName,
  currency,
  relatedProducts,
  onClose,
  onAddToCart,
  onOpenCart,
  onSelectRelated,
}) => {
  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const group of product.variantGroups) {
      if (group.options[0]) initial[group.id] = group.options[0].id;
    }
    return initial;
  });

  useEffect(() => {
    setImageIndex(0);
    setQuantity(1);
    setJustAdded(false);
    const initial: Record<string, string> = {};
    for (const group of product.variantGroups) {
      if (group.options[0]) initial[group.id] = group.options[0].id;
    }
    setSelectedOptions(initial);
  }, [product]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const effectiveUnitPrice = useMemo(() => {
    let price = product.price;
    for (const group of product.variantGroups) {
      const chosen = group.options.find((opt) => opt.id === selectedOptions[group.id]);
      if (chosen) price += chosen.priceDelta;
    }
    return Math.round((price + Number.EPSILON) * 100) / 100;
  }, [product, selectedOptions]);

  const outOfStock = product.stock <= 0;
  const maxQty = Math.max(1, Math.min(25, product.stock));

  const handleAdd = () => {
    if (outOfStock) return;
    onAddToCart(product, selectedOptions, quantity);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2000);
  };

  const hasMultipleImages = product.images.length > 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden bg-white sm:max-h-[90vh] sm:rounded-md"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar inside sheet */}
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#DCE0DC] px-4 sm:px-6">
          <p className="truncate text-[11px] font-medium tracking-[0.12em] text-[#5A626A] uppercase">
            {categoryName} · {product.sku}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ficha de producto"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#14171A] transition-colors hover:bg-[#ECEEEB]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Gallery Column */}
            <div className="bg-[#F5F6F4] p-4 sm:p-6 lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#E2E5E2] bg-[#ECEEEB]">
                <VirtualStoreImage
                  src={product.images[imageIndex]}
                  alt={`${product.name} — vista ${imageIndex + 1}`}
                  className="h-full w-full object-cover"
                  loading="eager"
                  fallbackLabel={product.name}
                />
                {hasMultipleImages && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length)
                      }
                      aria-label="Imagen anterior"
                      className="absolute top-1/2 left-2.5 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#14171A] shadow-sm hover:bg-white"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageIndex((prev) => (prev + 1) % product.images.length)}
                      aria-label="Siguiente imagen"
                      className="absolute top-1/2 right-2.5 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#14171A] shadow-sm hover:bg-white"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>

              {hasMultipleImages && (
                <div className="mt-3 flex items-center gap-2.5">
                  {product.images.map((img, idx) => (
                    <button
                      key={`${product.id}-thumb-${idx}`}
                      type="button"
                      onClick={() => setImageIndex(idx)}
                      className={`h-16 w-20 cursor-pointer overflow-hidden border transition-colors ${
                        idx === imageIndex
                          ? 'border-[#1C4532]'
                          : 'border-[#DCE0DC] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <VirtualStoreImage
                        src={img}
                        alt={`Miniatura ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Purchase Module Column */}
            <div className="flex flex-col gap-6 p-5 sm:p-8 lg:col-span-6">
              <div>
                <h2
                  className="text-2xl font-semibold tracking-[-0.02em] text-[#14171A] sm:text-[26px]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {product.name}
                </h2>
                <div className="mt-2.5 flex flex-wrap items-baseline gap-3">
                  <span className="text-xl font-semibold text-[#14171A] tabular-nums">
                    {formatPrice(effectiveUnitPrice, currency)}
                  </span>
                  {product.compareAtPrice && product.compareAtPrice > effectiveUnitPrice && (
                    <span className="text-sm text-[#7A828A] line-through tabular-nums">
                      {formatPrice(product.compareAtPrice, currency)}
                    </span>
                  )}
                  <span
                    className={`text-xs font-medium ${
                      outOfStock ? 'text-[#9F1239]' : 'text-[#1C4532]'
                    }`}
                  >
                    {outOfStock
                      ? 'Agotado temporalmente'
                      : `${product.stock} disponibles${product.leadTime ? ` · ${product.leadTime}` : ''}`}
                  </span>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#4F575F]">{product.description}</p>

              {/* Variants */}
              {product.variantGroups.length > 0 && (
                <div className="space-y-4 border-t border-[#ECEEEB] pt-5">
                  {product.variantGroups.map((group) => {
                    const selectedOpt = group.options.find((o) => o.id === selectedOptions[group.id]);
                    return (
                      <div key={group.id}>
                        <div className="mb-2 flex items-baseline justify-between gap-2 text-xs">
                          <span className="font-semibold tracking-wide text-[#14171A] uppercase">
                            {group.name}
                          </span>
                          <span className="text-[#5A626A]">{selectedOpt?.label}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {group.options.map((opt) => {
                            const active = selectedOptions[group.id] === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  setSelectedOptions((prev) => ({ ...prev, [group.id]: opt.id }))
                                }
                                className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                                  active
                                    ? 'border-[#1C4532] bg-[#E8F0EC] text-[#14171A]'
                                    : 'border-[#DCE0DC] bg-white text-[#4F575F] hover:border-[#8D9690]'
                                }`}
                              >
                                {opt.swatchHex && (
                                  <span
                                    className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                                    style={{ backgroundColor: opt.swatchHex }}
                                  />
                                )}
                                <span className="whitespace-nowrap">{opt.label}</span>
                                {opt.priceDelta > 0 && (
                                  <span className="text-[11px] text-[#5A626A] tabular-nums">
                                    +{formatPrice(opt.priceDelta, currency)}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Desktop Quantity & Add to Cart */}
              <div className="hidden items-center gap-3 border-t border-[#ECEEEB] pt-5 sm:flex">
                <div className="inline-flex h-11 items-center rounded-md border border-[#CFD5CF]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || outOfStock}
                    aria-label="Disminuir cantidad"
                    className="inline-flex h-full w-10 cursor-pointer items-center justify-center text-[#14171A] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-semibold tabular-nums text-[#14171A]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    disabled={quantity >= maxQty || outOfStock}
                    aria-label="Aumentar cantidad"
                    className="inline-flex h-full w-10 cursor-pointer items-center justify-center text-[#14171A] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={outOfStock}
                  data-testid="vs-pdp-add"
                  className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#1C4532] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#143324] disabled:cursor-not-allowed disabled:bg-[#B8BEB9]"
                >
                  {justAdded ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Agregado a tu bolsa</span>
                    </>
                  ) : outOfStock ? (
                    <span>Agotado</span>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      <span className="tabular-nums">
                        Agregar · {formatPrice(effectiveUnitPrice * quantity, currency)}
                      </span>
                    </>
                  )}
                </button>
              </div>

              {justAdded && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCart();
                  }}
                  className="hidden cursor-pointer text-left text-xs font-semibold text-[#1C4532] underline underline-offset-4 sm:block"
                >
                  Ver bolsa y finalizar compra
                </button>
              )}

              {/* Specs */}
              {product.details.length > 0 && (
                <div className="border-t border-[#ECEEEB] pt-5">
                  <h3 className="text-[11px] font-semibold tracking-[0.14em] text-[#5A626A] uppercase">
                    Detalles y especificaciones
                  </h3>
                  <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[#4F575F]">
                    {product.details.map((line, i) => (
                      <li key={i} className="flex gap-2.5">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#1C4532]" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="border-t border-[#DCE0DC] bg-[#F5F6F4] px-4 py-6 sm:px-8">
              <h3 className="text-[11px] font-semibold tracking-[0.14em] text-[#5A626A] uppercase">
                También podría interesarte
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {relatedProducts.slice(0, 3).map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectRelated(rel)}
                    className="group cursor-pointer text-left"
                  >
                    <div className="aspect-[4/3] overflow-hidden border border-[#DCE0DC] bg-[#ECEEEB]">
                      <VirtualStoreImage
                        src={rel.images[0]}
                        alt={rel.name}
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    </div>
                    <p className="mt-2 truncate text-xs font-semibold text-[#14171A]">{rel.name}</p>
                    <p className="text-xs text-[#5A626A] tabular-nums">
                      {formatPrice(rel.price, currency)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Mobile Buy Bar */}
        <div className="flex shrink-0 items-center gap-2.5 border-t border-[#DCE0DC] bg-white px-4 py-3 sm:hidden">
          <div className="inline-flex h-10 items-center rounded-md border border-[#CFD5CF]">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1 || outOfStock}
              aria-label="Disminuir cantidad"
              className="inline-flex h-full w-9 items-center justify-center text-[#14171A] disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-7 text-center text-sm font-semibold tabular-nums text-[#14171A]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              disabled={quantity >= maxQty || outOfStock}
              aria-label="Aumentar cantidad"
              className="inline-flex h-full w-9 items-center justify-center text-[#14171A] disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={outOfStock}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md bg-[#1C4532] px-4 text-xs font-semibold text-white disabled:bg-[#B8BEB9]"
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" />
                <span>Agregado</span>
              </>
            ) : outOfStock ? (
              <span>Agotado</span>
            ) : (
              <span className="tabular-nums">
                Agregar · {formatPrice(effectiveUnitPrice * quantity, currency)}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
