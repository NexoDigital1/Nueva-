import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Heart,
  MessageCircle,
  ShoppingBag,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type {
  CommerceCatalogSettings,
  CommerceCategory,
  CommerceProduct,
} from '../types/commerceCatalog.ts';

interface CommerceReelsViewerModalProps {
  isOpen: boolean;
  products: CommerceProduct[];
  categories: CommerceCategory[];
  settings: CommerceCatalogSettings;
  favoriteIds: string[];
  onClose: () => void;
  onToggleFavorite: (productId: string) => void;
  onOpenDetail: (product: CommerceProduct) => void;
  onQuickAdd: (
    product: CommerceProduct,
    selectedVariants: Record<string, string>,
    unitPrice: number
  ) => void;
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

export const CommerceReelsViewerModal: React.FC<CommerceReelsViewerModalProps> = ({
  isOpen,
  products,
  categories,
  settings,
  favoriteIds,
  onClose,
  onToggleFavorite,
  onOpenDetail,
  onQuickAdd,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectionsByProduct, setSelectionsByProduct] = useState<
    Record<string, Record<string, string>>
  >({});
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const visibleProducts = useMemo(
    () => products.filter((p) => p.isVisible),
    [products]
  );

  // Initialize default selections per product
  useEffect(() => {
    if (!isOpen) return;
    setSelectionsByProduct((prev) => {
      const next = { ...prev };
      for (const p of visibleProducts) {
        if (!next[p.id]) {
          const defaults: Record<string, string> = {};
          for (const g of p.variantGroups) {
            const firstAvailable = g.options.find((o) => o.inStock !== false) || g.options[0];
            if (firstAvailable) defaults[g.name] = firstAvailable.label;
          }
          next[p.id] = defaults;
        }
      }
      return next;
    });
    setActiveIndex(0);
  }, [isOpen, visibleProducts]);

  // Body scroll lock & keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown' || e.key === 'j') {
        scrollToSlide(Math.min(activeIndex + 1, visibleProducts.length - 1));
      }
      if (e.key === 'ArrowUp' || e.key === 'k') {
        scrollToSlide(Math.max(activeIndex - 1, 0));
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, activeIndex, visibleProducts.length, onClose]);

  const scrollToSlide = (idx: number) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTo({
      top: idx * container.clientHeight,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container || container.clientHeight === 0) return;
    const nextIdx = Math.round(container.scrollTop / container.clientHeight);
    if (nextIdx !== activeIndex && nextIdx >= 0 && nextIdx < visibleProducts.length) {
      setActiveIndex(nextIdx);
    }
  };

  const getUnitPrice = (product: CommerceProduct): number => {
    const chosen = selectionsByProduct[product.id] || {};
    let delta = 0;
    for (const group of product.variantGroups) {
      const opt = group.options.find((o) => o.label === chosen[group.name]);
      if (opt?.priceDelta) delta += opt.priceDelta;
    }
    return Math.max(0, product.price + delta);
  };

  const cleanPhone = settings.whatsappNumber.replace(/\D/g, '');
  const fullPhone = cleanPhone.length === 10 ? `52${cleanPhone}` : cleanPhone;

  return (
    <AnimatePresence>
      {isOpen && visibleProducts.length > 0 && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Vista deslizable tipo historia del catálogo"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[72] bg-[#05080F] text-white flex flex-col"
        >
          {/* Barra superior fija */}
          <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-between gap-3 px-4 pt-[max(0.85rem,env(safe-area-inset-top))] pb-3 bg-gradient-to-b from-black/80 via-black/40 to-transparent pointer-events-none">
            <div className="pointer-events-auto flex items-center gap-2.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: settings.accentColorHex }}
              />
              <div>
                <p className="text-xs font-bold tracking-wide text-white leading-tight">
                  {settings.storeName}
                </p>
                <p className="text-[11px] text-white/75 font-mono tabular-nums">
                  {activeIndex + 1} / {visibleProducts.length} · Desliza hacia arriba
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar modo historia"
              className="pointer-events-auto h-10 w-10 rounded-full bg-black/55 hover:bg-black/80 border border-white/25 text-white flex items-center justify-center cursor-pointer backdrop-blur-sm"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Contenedor vertical con scroll snap real */}
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="h-[100dvh] w-full overflow-y-auto snap-y snap-mandatory scroll-smooth"
            style={{ scrollbarWidth: 'none' }}
          >
            {visibleProducts.map((product, index) => {
              const categoryName =
                categories.find((c) => c.id === product.categoryId)?.name || 'Catálogo';
              const isFavorite = favoriteIds.includes(product.id);
              const selectedVars = selectionsByProduct[product.id] || {};
              const unitPrice = getUnitPrice(product);
              const hasOffer = Boolean(
                product.compareAtPrice && product.compareAtPrice > product.price
              );
              const discountPct =
                hasOffer && product.compareAtPrice
                  ? Math.round(
                      ((product.compareAtPrice - product.price) /
                        product.compareAtPrice) *
                        100
                    )
                  : 0;
              const variantSummary = Object.entries(selectedVars)
                .map(([k, v]) => `${k}: ${v}`)
                .join(' · ');
              const waHref = `https://wa.me/${fullPhone}?text=${encodeURIComponent(
                `Hola ${settings.storeName}, me interesa *${product.name}*${
                  variantSummary ? ` (${variantSummary})` : ''
                } en ${formatMoney(unitPrice, product.currency)}. Lo vi en modo Reels.`
              )}`;

              return (
                <div
                  key={product.id}
                  className="relative h-[100dvh] w-full snap-start snap-always overflow-hidden flex items-end justify-center bg-[#070B14]"
                >
                  {/* Fotografía centrada a pantalla completa con fondo difuminado */}
                  <img
                    src={product.images[0]}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-35"
                  />
                  <div className="absolute inset-0 flex items-center justify-center sm:px-8">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full sm:w-auto sm:h-[92%] sm:max-w-3xl object-cover sm:rounded-3xl"
                    />
                  </div>

                  {/* Gradiente oscuro para legibilidad total */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/38 to-black/25 pointer-events-none" />

                  {/* Controles laterales derechos */}
                  <div className="absolute right-3.5 sm:right-6 bottom-[190px] sm:bottom-28 z-20 flex flex-col items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(product.id)}
                      aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                      className={`h-11 w-11 rounded-full border backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer ${
                        isFavorite
                          ? 'bg-rose-600 border-rose-400 text-white'
                          : 'bg-black/55 border-white/25 text-white hover:bg-black/80'
                      }`}
                    >
                      <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenDetail(product);
                      }}
                      aria-label="Abrir ficha completa"
                      className="h-11 w-11 rounded-full bg-black/55 hover:bg-black/80 border border-white/25 text-white backdrop-blur-md flex items-center justify-center cursor-pointer"
                    >
                      <Eye className="h-5 w-5" />
                    </button>

                    <div className="hidden sm:flex flex-col gap-2 pt-2">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => scrollToSlide(Math.max(index - 1, 0))}
                        aria-label="Producto anterior"
                        className="h-10 w-10 rounded-full bg-black/55 hover:bg-black/80 disabled:opacity-30 border border-white/20 text-white flex items-center justify-center cursor-pointer"
                      >
                        <ChevronUp className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === visibleProducts.length - 1}
                        onClick={() =>
                          scrollToSlide(Math.min(index + 1, visibleProducts.length - 1))
                        }
                        aria-label="Siguiente producto"
                        className="h-10 w-10 rounded-full bg-black/55 hover:bg-black/80 disabled:opacity-30 border border-white/20 text-white flex items-center justify-center cursor-pointer"
                      >
                        <ChevronDown className="h-5 w-5" />
                      </button>
                    </div>
                  </div>

                  {/* Tarjeta inferior editorial con variantes rápidas y compra en 2 toques */}
                  <div className="relative z-10 w-full max-w-2xl mx-auto px-4 pr-16 sm:pr-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                      <span className="px-2.5 py-0.5 rounded-md bg-white/15 backdrop-blur-sm text-white">
                        {categoryName}
                      </span>
                      {discountPct > 0 && (
                        <span className="px-2.5 py-0.5 rounded-md bg-rose-600 text-white font-bold">
                          -{discountPct}% hoy
                        </span>
                      )}
                      <span
                        className={
                          product.availabilityStatus === 'out_of_stock'
                            ? 'text-rose-300'
                            : product.availabilityStatus === 'low_stock'
                              ? 'text-amber-300'
                              : 'text-emerald-300'
                        }
                      >
                        {product.availabilityStatus === 'out_of_stock'
                          ? 'Agotado'
                          : product.availabilityStatus === 'low_stock'
                            ? `Últimas ${product.stock}`
                            : 'Disponible'}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight drop-shadow-sm">
                        {product.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-white/85 line-clamp-2 max-w-xl">
                        {product.shortDescription}
                      </p>
                    </div>

                    <div className="flex items-baseline gap-2.5">
                      <span className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                        {formatMoney(unitPrice, product.currency)}
                      </span>
                      {hasOffer && product.compareAtPrice && (
                        <span className="text-sm text-white/60 line-through tabular-nums">
                          {formatMoney(product.compareAtPrice, product.currency)}
                        </span>
                      )}
                    </div>

                    {/* Variantes rápidas del primer grupo */}
                    {product.variantGroups.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {product.variantGroups[0].options.slice(0, 5).map((opt) => {
                          const isSelected =
                            selectedVars[product.variantGroups[0].name] === opt.label;
                          const out = opt.inStock === false;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              disabled={out}
                              onClick={() =>
                                setSelectionsByProduct((prev) => ({
                                  ...prev,
                                  [product.id]: {
                                    ...(prev[product.id] || {}),
                                    [product.variantGroups[0].name]: opt.label,
                                  },
                                }))
                              }
                              style={
                                isSelected
                                  ? {
                                      backgroundColor: settings.accentColorHex,
                                      borderColor: settings.accentColorHex,
                                    }
                                  : undefined
                              }
                              className={`h-8 px-3 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                                isSelected
                                  ? 'text-white'
                                  : out
                                    ? 'bg-black/40 border-white/15 text-white/35 line-through cursor-not-allowed'
                                    : 'bg-black/50 border-white/30 text-white hover:bg-black/75'
                              }`}
                            >
                              {opt.swatchHex && (
                                <span
                                  className="h-2.5 w-2.5 rounded-full border border-white/40"
                                  style={{ backgroundColor: opt.swatchHex }}
                                />
                              )}
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Botones de acción rápida */}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={product.availabilityStatus === 'out_of_stock'}
                        onClick={() => {
                          onQuickAdd(product, selectedVars, unitPrice);
                          setJustAddedId(product.id);
                          window.setTimeout(() => setJustAddedId(null), 1600);
                        }}
                        style={{ backgroundColor: settings.accentColorHex }}
                        className="flex-1 h-11 rounded-xl text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        <ShoppingBag className="h-4 w-4" />
                        <span>
                          {justAddedId === product.id
                            ? 'Agregado al carrito'
                            : 'Agregar'}
                        </span>
                      </button>

                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 shrink-0"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
