import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Layers,
  Maximize2,
  MessageCircle,
  Minus,
  Package,
  Plus,
  Ruler,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type {
  CommerceCatalogSettings,
  CommerceCategory,
  CommerceProduct,
} from '../types/commerceCatalog.ts';

interface CommerceProductDetailModalProps {
  product: CommerceProduct | null;
  categories: CommerceCategory[];
  allProducts: CommerceProduct[];
  settings: CommerceCatalogSettings;
  onClose: () => void;
  onSelectProduct: (product: CommerceProduct) => void;
  onAddToCart: (
    product: CommerceProduct,
    selectedVariants: Record<string, string>,
    quantity: number,
    unitPrice: number
  ) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (productId: string) => void;
  onOpenAlert?: (product: CommerceProduct) => void;
  shareUrl?: string;
  hideDemoLabels?: boolean;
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

export const CommerceProductDetailModal: React.FC<
  CommerceProductDetailModalProps
> = ({
  product,
  categories,
  allProducts,
  settings,
  onClose,
  onSelectProduct,
  onAddToCart,
  isFavorite = false,
  onToggleFavorite,
  onOpenAlert,
  shareUrl,
  hideDemoLabels = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const touchStartXRef = useRef<number | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [shareCopied, setShareCopied] = useState(false);

  // Reiniciar selección al cambiar de producto
  useEffect(() => {
    if (!product) return;
    setActiveImageIdx(0);
    setSlideDirection(1);
    setIsZoomOpen(false);
    setQuantity(1);
    setAddedFeedback(false);
    setShareCopied(false);

    const defaults: Record<string, string> = {};
    for (const group of product.variantGroups) {
      const firstAvailable =
        group.options.find((o) => o.inStock !== false) || group.options[0];
      if (firstAvailable) {
        defaults[group.name] = firstAvailable.label;
      }
    }
    setSelectedVariants(defaults);
  }, [product?.id]);

  // Bloqueo de scroll del fondo y cierre por Escape
  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isZoomOpen) {
          setIsZoomOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, isZoomOpen, onClose]);

  const categoryName = useMemo(() => {
    if (!product) return '';
    return categories.find((c) => c.id === product.categoryId)?.name || 'Catálogo';
  }, [product, categories]);

  const variantPriceDelta = useMemo(() => {
    if (!product) return 0;
    return product.variantGroups.reduce((sum, group) => {
      const chosenLabel = selectedVariants[group.name];
      const opt = group.options.find((o) => o.label === chosenLabel);
      return sum + (opt?.priceDelta || 0);
    }, 0);
  }, [product, selectedVariants]);

  const unitPrice = product ? Math.max(0, product.price + variantPriceDelta) : 0;
  const lineTotal = unitPrice * quantity;
  const hasRealOffer = Boolean(
    product && product.compareAtPrice && product.compareAtPrice > product.price
  );
  const adjustedCompareAt =
    hasRealOffer && product?.compareAtPrice
      ? Math.max(0, product.compareAtPrice + variantPriceDelta)
      : undefined;
  const discountPct =
    adjustedCompareAt && adjustedCompareAt > unitPrice
      ? Math.round(((adjustedCompareAt - unitPrice) / adjustedCompareAt) * 100)
      : 0;

  const selectedVariantsSummary = useMemo(() => {
    return Object.entries(selectedVariants)
      .filter(([, v]) => Boolean(v))
      .map(([k, v]) => `${k}: ${v}`)
      .join(' · ');
  }, [selectedVariants]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const visibleOthers = allProducts.filter(
      (p) => p.id !== product.id && p.isVisible
    );
    const explicit = product.relatedProductIds
      .map((id) => visibleOthers.find((p) => p.id === id))
      .filter((p): p is CommerceProduct => Boolean(p));

    if (explicit.length >= 3) return explicit.slice(0, 4);
    const sameCategory = visibleOthers.filter(
      (p) =>
        p.categoryId === product.categoryId &&
        !explicit.some((e) => e.id === p.id)
    );
    const rest = visibleOthers.filter(
      (p) =>
        !explicit.some((e) => e.id === p.id) &&
        !sameCategory.some((s) => s.id === p.id)
    );
    return [...explicit, ...sameCategory, ...rest].slice(0, 4);
  }, [product, allProducts]);

  const whatsappMessageUrl = useMemo(() => {
    if (!product) return '';
    const actionPrefix =
      settings.attentionMode === 'quote_request'
        ? 'Hola, me gustaría solicitar una cotización para:'
        : 'Hola, me interesa comprar / confirmar disponibilidad de:';
    const text = [
      actionPrefix,
      `• Producto: ${product.name} (${product.sku})`,
      selectedVariantsSummary ? `• Variantes: ${selectedVariantsSummary}` : '',
      `• Cantidad: ${quantity}`,
      `• Total estimado: ${formatMoney(lineTotal, product.currency)}`,
      '',
      `Visto en ${settings.storeName}.`,
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${cleanWaDigits(settings.whatsappNumber)}?text=${encodeURIComponent(text)}`;
  }, [product, selectedVariantsSummary, quantity, lineTotal, settings]);

  const handleAddAction = () => {
    if (!product || product.availabilityStatus === 'out_of_stock') return;
    onAddToCart(product, selectedVariants, quantity, unitPrice);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 2000);
  };

  const images =
    product && product.images.length > 0
      ? product.images.filter(Boolean)
      : ['/src/assets/images/catalog_sneaker_main_1797755604906.jpg'];
  const currentImg = images[Math.min(activeImageIdx, images.length - 1)];

  const handleStepImage = (nextIdx: number, direction: 1 | -1) => {
    setSlideDirection(direction);
    setActiveImageIdx(nextIdx);
  };

  const handleGalleryTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleGalleryTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (images.length <= 1 || touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = touchStartXRef.current - endX;
    touchStartXRef.current = null;
    if (Math.abs(delta) < 42) return;
    if (delta > 0) {
      handleStepImage((activeImageIdx + 1) % images.length, 1);
    } else {
      handleStepImage((activeImageIdx - 1 + images.length) % images.length, -1);
    }
  };

  const handleShareProduct = async () => {
    if (!product) return;
    const targetUrl =
      shareUrl ||
      (typeof window !== 'undefined' ? window.location.href : '');
    if (!targetUrl) return;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: `${product.name} — ${formatMoney(unitPrice, product.currency)}`,
          url: targetUrl,
        });
        return;
      } catch {
        // Usuario canceló o navegador prefirió portapapeles
      }
    }
    try {
      await navigator.clipboard.writeText(targetUrl);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 1800);
    } catch {
      // Ignorar si no permite portapapeles
    }
  };

  const availabilityLabel = !product
    ? ''
    : product.availabilityStatus === 'out_of_stock'
      ? 'Agotado temporalmente'
      : product.availabilityStatus === 'low_stock'
        ? `Últimas ${product.stock} piezas`
        : product.availabilityStatus === 'on_request'
          ? 'Disponible bajo pedido'
          : `Disponible (${product.stock} en existencia)`;

  const availabilityTone = !product
    ? ''
    : product.availabilityStatus === 'out_of_stock'
      ? 'text-rose-700 bg-rose-50 border-rose-200'
      : product.availabilityStatus === 'low_stock'
        ? 'text-amber-800 bg-amber-50 border-amber-200'
        : product.availabilityStatus === 'on_request'
          ? 'text-sky-800 bg-sky-50 border-sky-200'
          : 'text-emerald-800 bg-emerald-50 border-emerald-200';

  const availabilityDotColor = !product
    ? ''
    : product.availabilityStatus === 'out_of_stock'
      ? 'bg-rose-500'
      : product.availabilityStatus === 'low_stock'
        ? 'bg-amber-500'
        : product.availabilityStatus === 'on_request'
          ? 'bg-sky-500'
          : 'bg-emerald-500';

  const maxQty = !product
    ? 1
    : product.availabilityStatus === 'on_request'
      ? 25
      : Math.max(1, product.stock || 1);

  const isCartPrimary = settings.enableCart && settings.attentionMode === 'cart_whatsapp';
  const hasDescriptionSections = Boolean(
    product?.descriptionSections.some((s) => s.title.trim() || s.body.trim())
  );
  const hasHighlights = Boolean(product?.highlights.some((h) => h.trim()));
  const hasSpecs = Boolean(product?.specs.some((s) => s.label.trim() && s.value.trim()));
  const hasMaterials = Boolean(product?.materialsOrComposition.trim());
  const hasDimensions = Boolean(product?.dimensionsOrWeight.trim());
  const hasCare = Boolean(product?.careOrUsage?.trim());
  const hasEditorialContent =
    hasDescriptionSections || hasHighlights || hasSpecs || hasMaterials || hasDimensions || hasCare;

  return (
    <AnimatePresence>
      {product && (
        <div
          key="nexo-commerce-detail-root"
          role="dialog"
          aria-modal="true"
          aria-label={`Detalle del producto: ${product.name}`}
          className="nexo-commerce-detail-dialog fixed inset-0 z-[70] flex items-center justify-center p-0 sm:p-4 md:p-6"
        >
          {/* Fondo oscuro de enfoque */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#04070F]/80 backdrop-blur-sm"
          />

          {/* Ficha individual de producto (siempre con contraste nítido en modo claro y oscuro AMOLED) */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 22, scale: 0.975 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.98 }
            }
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-6xl h-[100dvh] sm:h-auto sm:max-h-[92vh] bg-white text-slate-900 sm:rounded-3xl shadow-[0_32px_90px_rgba(0,0,0,0.48)] border border-slate-200 flex flex-col overflow-hidden"
          >
          {/* CABECERA SUPERIOR FIJA */}
          <div className="shrink-0 px-4 sm:px-6 h-14 bg-white border-b border-slate-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0">
              <button
                type="button"
                onClick={onClose}
                className="font-bold text-slate-900 hover:text-[#0284C7] inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors min-h-[36px]"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Volver al catálogo</span>
              </button>
              <span className="hidden sm:inline text-slate-300">/</span>
              <span className="hidden sm:inline truncate font-medium text-slate-600">
                {categoryName}
              </span>
              <span className="hidden md:inline text-slate-300">/</span>
              <span className="hidden md:inline font-mono text-slate-500 shrink-0">
                {product.sku}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void handleShareProduct()}
                aria-label="Compartir enlace directo del producto"
                title="Copiar o compartir enlace de este producto"
                className="h-9 px-2.5 sm:px-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer"
              >
                {shareCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="hidden sm:inline text-emerald-700">Copiado</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Compartir</span>
                  </>
                )}
              </button>
              {onOpenAlert && (
                <button
                  type="button"
                  onClick={() => onOpenAlert(product)}
                  aria-label="Configurar alerta de precio o stock"
                  title="Avísame si baja de precio o vuelve a haber stock"
                  className="h-9 px-2.5 sm:px-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Bell className="h-4 w-4" />
                  <span className="hidden sm:inline">Alerta</span>
                </button>
              )}
              {onToggleFavorite && (
                <button
                  type="button"
                  onClick={() => onToggleFavorite(product.id)}
                  aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                  className={`h-9 w-9 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer ${
                    isFavorite
                      ? 'bg-rose-600 text-white hover:bg-rose-700'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ficha de producto"
                className="h-9 w-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>

          {/* CUERPO DESPLAZABLE */}
          <div className="flex-1 overflow-y-auto overscroll-contain">
            {/* BLOQUE 1: GALERÍA + INFORMACIÓN PRINCIPAL Y COMPRA */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 p-4 sm:p-8 border-b border-slate-200">
              {/* Galería fotográfica de alto contraste (sin elementos blancos vacíos) */}
              <div className="lg:col-span-6 space-y-3">
                <div
                  onTouchStart={handleGalleryTouchStart}
                  onTouchEnd={handleGalleryTouchEnd}
                  className="relative group aspect-square rounded-2xl bg-[#F3F4F6] border border-slate-200 overflow-hidden flex items-center justify-center touch-pan-y select-none"
                >
                  <AnimatePresence mode="popLayout" initial={false} custom={slideDirection}>
                    <motion.img
                      key={`${product.id}-img-${activeImageIdx}`}
                      src={currentImg}
                      alt={`${product.name} - fotografía ${activeImageIdx + 1}`}
                      onClick={() => setIsZoomOpen(true)}
                      custom={slideDirection}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: slideDirection * 28 }
                      }
                      animate={{ opacity: 1, x: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: slideDirection * -28 }
                      }
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="w-full h-full object-cover cursor-zoom-in transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                  </AnimatePresence>

                  {/* Etiquetas superiores discretas */}
                  {(discountPct > 0 || product.isFeatured) && (
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 pointer-events-none">
                      {discountPct > 0 && (
                        <span className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold tracking-wide shadow-sm">
                          -{discountPct}% DCTO
                        </span>
                      )}
                      {product.isFeatured && (
                        <span className="px-2.5 py-1 rounded-lg bg-[#090C12] text-white text-[11px] font-semibold shadow-sm">
                          Destacado
                        </span>
                      )}
                    </div>
                  )}

                  {/* Contador + puntos táctiles de galería */}
                  {images.length > 1 && (
                    <>
                      <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-[#090C12]/78 text-white text-[11px] font-mono font-semibold backdrop-blur-xs pointer-events-none">
                        {activeImageIdx + 1} / {images.length}
                      </div>
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
                        {images.map((_, dotIdx) => (
                          <button
                            key={`dot-${dotIdx}`}
                            type="button"
                            aria-label={`Ir a foto ${dotIdx + 1}`}
                            onClick={() =>
                              handleStepImage(dotIdx, dotIdx >= activeImageIdx ? 1 : -1)
                            }
                            className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                              dotIdx === activeImageIdx
                                ? 'w-5 bg-white shadow-sm'
                                : 'w-1.5 bg-white/55 hover:bg-white/85'
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}

                  {/* Botón Ampliar de alto contraste (oscuro translúcido + texto blanco siempre legible) */}
                  <button
                    type="button"
                    onClick={() => setIsZoomOpen(true)}
                    aria-label="Ampliar fotografía del producto"
                    className="absolute bottom-3 right-3 h-9 px-3 rounded-xl bg-[#090C12]/82 hover:bg-[#090C12] text-white border border-white/20 shadow-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer backdrop-blur-xs"
                  >
                    <Maximize2 className="h-3.5 w-3.5 text-white shrink-0" />
                    <span className="text-white">Ampliar</span>
                  </button>

                  {/* Controles de navegación entre fotos */}
                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          handleStepImage(
                            (activeImageIdx - 1 + images.length) % images.length,
                            -1
                          )
                        }
                        aria-label="Foto anterior"
                        className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-[#090C12]/72 hover:bg-[#090C12] border border-white/20 text-white flex items-center justify-center shadow-md cursor-pointer transition-all active:scale-92"
                      >
                        <ChevronLeft className="h-4.5 w-4.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleStepImage((activeImageIdx + 1) % images.length, 1)
                        }
                        aria-label="Foto siguiente"
                        className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-[#090C12]/72 hover:bg-[#090C12] border border-white/20 text-white flex items-center justify-center shadow-md cursor-pointer transition-all active:scale-92"
                      >
                        <ChevronRight className="h-4.5 w-4.5" />
                      </button>
                    </>
                  )}
                </div>

                {/* Tira de miniaturas */}
                {images.length > 1 && (
                  <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                    {images.map((img, idx) => {
                      const active = idx === activeImageIdx;
                      return (
                        <motion.button
                          key={`${product.id}-thumb-${idx}`}
                          type="button"
                          whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                          onClick={() =>
                            handleStepImage(idx, idx >= activeImageIdx ? 1 : -1)
                          }
                          aria-label={`Ver fotografía ${idx + 1}`}
                          style={
                            active
                              ? { borderColor: settings.accentColorHex }
                              : undefined
                          }
                          className={`relative h-16 w-16 sm:h-18 sm:w-18 rounded-xl overflow-hidden border-2 shrink-0 bg-[#F3F4F6] transition-all cursor-pointer ${
                            active
                              ? 'shadow-sm opacity-100'
                              : 'border-slate-200 opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={img}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </motion.button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Columna de jerarquía comercial, variantes y compra */}
              <div className="lg:col-span-6 flex flex-col gap-6">
                {/* 1. Categoría + Nombre + Resumen */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold uppercase tracking-wider text-slate-600">
                      {categoryName}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="font-medium text-slate-500">
                      {product.businessType}
                    </span>
                    {product.isDemoExample && !hideDemoLabels && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-600 font-medium text-[11px]">
                        Ejemplo editable
                      </span>
                    )}
                  </div>

                  <h2 className="font-display text-2xl sm:text-[32px] font-bold tracking-tight text-slate-950 leading-[1.15]">
                    {product.name}
                  </h2>

                  {product.shortDescription && (
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed pt-0.5">
                      {product.shortDescription}
                    </p>
                  )}
                </div>

                {/* 2. Bloque de Precio, Ahorro, Disponibilidad y SKU */}
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-display text-3xl sm:text-4xl font-extrabold text-slate-950 tabular-nums tracking-tight">
                      {formatMoney(unitPrice, product.currency)}
                    </span>
                    <span className="text-xs font-mono font-semibold text-slate-500 uppercase">
                      {product.currency}
                    </span>
                    {adjustedCompareAt && adjustedCompareAt > unitPrice && (
                      <span className="text-base text-slate-500 line-through tabular-nums">
                        {formatMoney(adjustedCompareAt, product.currency)}
                      </span>
                    )}
                  </div>

                  {discountPct > 0 && adjustedCompareAt && (
                    <div className="text-xs font-bold text-rose-600">
                      Ahorras{' '}
                      {formatMoney(adjustedCompareAt - unitPrice, product.currency)}{' '}
                      ({discountPct}% de descuento real)
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border text-xs font-semibold ${availabilityTone}`}
                    >
                      <span className={`h-2 w-2 rounded-full ${availabilityDotColor}`} />
                      <span>{availabilityLabel}</span>
                    </span>
                    <span className="text-xs font-mono text-slate-500">
                      SKU: <strong className="text-slate-800">{product.sku}</strong>
                    </span>
                  </div>
                </div>

                {/* 3. Selectores de Variantes (Color, Talla, Presentación, etc.) */}
                {product.variantGroups.length > 0 && (
                  <div className="space-y-4">
                    {product.variantGroups.map((group) => {
                      const selectedLabel = selectedVariants[group.name];
                      return (
                        <div key={group.id} className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-slate-900 uppercase tracking-wide">
                              {group.name}:{' '}
                              <span className="normal-case font-semibold text-slate-600 tracking-normal">
                                {selectedLabel || 'Selecciona una opción'}
                              </span>
                            </span>
                            <span className="text-[11px] text-slate-500">
                              {group.options.length} opción(es)
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {group.options.map((opt) => {
                              const isSelected = selectedLabel === opt.label;
                              const unavailable = opt.inStock === false;
                              return (
                                <motion.button
                                  key={opt.id}
                                  type="button"
                                  disabled={unavailable}
                                  aria-pressed={isSelected}
                                  whileTap={
                                    unavailable || prefersReducedMotion
                                      ? undefined
                                      : { scale: 0.95 }
                                  }
                                  transition={{ duration: 0.14 }}
                                  onClick={() =>
                                    setSelectedVariants((prev) => ({
                                      ...prev,
                                      [group.name]: opt.label,
                                    }))
                                  }
                                  style={
                                    isSelected && !unavailable
                                      ? {
                                          backgroundColor: settings.accentColorHex,
                                          borderColor: settings.accentColorHex,
                                          color: '#FFFFFF',
                                        }
                                      : undefined
                                  }
                                  className={`px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 transition-colors duration-200 min-h-[40px] ${
                                    unavailable
                                      ? 'border-slate-200 bg-slate-50 text-slate-400 line-through cursor-not-allowed'
                                      : isSelected
                                        ? 'shadow-sm cursor-pointer'
                                        : 'bg-white border-slate-300 text-slate-800 hover:border-slate-700 cursor-pointer'
                                  }`}
                                >
                                  {opt.swatchHex && (
                                    <span
                                      style={{ backgroundColor: opt.swatchHex }}
                                      className={`h-3.5 w-3.5 rounded-full shrink-0 border ${
                                        isSelected
                                          ? 'border-white/75'
                                          : 'border-black/20'
                                      }`}
                                    />
                                  )}
                                  <span>{opt.label}</span>
                                  {unavailable && (
                                    <span className="text-[10px] no-underline font-medium">
                                      (Agotado)
                                    </span>
                                  )}
                                  {!unavailable && opt.priceDelta ? (
                                    <span
                                      className={`text-[11px] font-mono ${
                                        isSelected ? 'text-white/90' : 'text-slate-500'
                                      }`}
                                    >
                                      {opt.priceDelta > 0 ? '+' : ''}
                                      {formatMoney(opt.priceDelta, product.currency)}
                                    </span>
                                  ) : null}
                                </motion.button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 4. Cantidad y Compra rápida en la vista principal */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-900">
                      Cantidad
                    </span>
                    <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white h-11 px-1.5">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Disminuir cantidad"
                        className="h-8 w-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <motion.span
                        key={`qty-${quantity}`}
                        initial={prefersReducedMotion ? false : { scale: 0.85, opacity: 0.6 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                        className="w-10 text-center text-sm font-bold tabular-nums text-slate-950"
                      >
                        {quantity}
                      </motion.span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                        aria-label="Aumentar cantidad"
                        className="h-8 w-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Acción secundaria directa a WhatsApp cuando el carrito es la acción primaria */}
                  {isCartPrimary && (
                    <a
                      href={whatsappMessageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full h-11 px-4 rounded-xl border border-emerald-600/40 bg-emerald-50 hover:bg-emerald-100/80 text-emerald-900 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageCircle className="h-4 w-4 text-emerald-700 shrink-0" />
                      <span>Solicitar compra o resolver dudas por WhatsApp</span>
                    </a>
                  )}
                </div>

                {/* 5. Entrega y garantía (solo información real del producto o tienda) */}
                {(product.deliveryNote || settings.shippingNote || product.warrantyOrGuarantee) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-200">
                    {(product.deliveryNote || settings.shippingNote) && (
                      <div className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
                        <Truck className="h-4 w-4 text-slate-800 shrink-0 mt-0.5" />
                        <span>{product.deliveryNote || settings.shippingNote}</span>
                      </div>
                    )}
                    {product.warrantyOrGuarantee && (
                      <div className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
                        <ShieldCheck className="h-4 w-4 text-slate-800 shrink-0 mt-0.5" />
                        <span>{product.warrantyOrGuarantee}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* BLOQUE 2: INFORMACIÓN ESTRUCTURADA DEL PRODUCTO (SOLO SECCIONES APLICABLES) */}
            {hasEditorialContent && (
              <div className="p-4 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 border-b border-slate-200">
                {/* Columna izquierda: Descripción completa y Características */}
                <div className="lg:col-span-7 space-y-7">
                  {hasDescriptionSections && (
                    <section className="space-y-4">
                      <h3 className="font-display text-lg font-bold text-slate-950 border-b border-slate-200 pb-2">
                        Descripción completa
                      </h3>
                      <div className="space-y-4">
                        {product.descriptionSections
                          .filter((s) => s.title.trim() || s.body.trim())
                          .map((sec, idx) => (
                            <div key={`${product.id}-desc-${idx}`} className="space-y-1.5">
                              {sec.title.trim() && (
                                <h4 className="text-sm font-bold text-slate-900">
                                  {sec.title}
                                </h4>
                              )}
                              {sec.body.trim() && (
                                <p className="text-sm text-slate-600 leading-relaxed">
                                  {sec.body}
                                </p>
                              )}
                            </div>
                          ))}
                      </div>
                    </section>
                  )}

                  {hasHighlights && (
                    <section className="space-y-3">
                      <h3 className="font-display text-lg font-bold text-slate-950 border-b border-slate-200 pb-2 flex items-center gap-2">
                        <Sparkles
                          className="h-4 w-4 shrink-0"
                          style={{ color: settings.accentColorHex }}
                        />
                        <span>Características principales</span>
                      </h3>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {product.highlights
                          .filter((h) => h.trim())
                          .map((item, idx) => (
                            <li
                              key={`${product.id}-hl-${idx}`}
                              className="flex items-start gap-2.5 rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs sm:text-sm text-slate-700 leading-snug"
                            >
                              <Check
                                className="h-4 w-4 shrink-0 mt-0.5"
                                style={{ color: settings.accentColorHex }}
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                      </ul>
                    </section>
                  )}
                </div>

                {/* Columna derecha: Especificaciones, Materiales, Dimensiones, Disponibilidad y Variantes */}
                <div className="lg:col-span-5 space-y-4">
                  {hasSpecs && (
                    <section className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
                      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 font-display text-sm font-bold text-slate-950">
                        Especificaciones
                      </div>
                      <dl className="divide-y divide-slate-200/80">
                        {product.specs
                          .filter((sp) => sp.label.trim() && sp.value.trim())
                          .map((spec, idx) => (
                            <div
                              key={`${product.id}-sp-${idx}`}
                              className="px-4 py-2.5 flex items-start justify-between gap-4 text-xs sm:text-sm"
                            >
                              <dt className="text-slate-500 font-medium">{spec.label}</dt>
                              <dd className="text-slate-900 font-semibold text-right">
                                {spec.value}
                              </dd>
                            </div>
                          ))}
                      </dl>
                    </section>
                  )}

                  {hasMaterials && (
                    <section className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                      <h4 className="text-xs font-bold uppercase tracking-wide text-slate-900 flex items-center gap-1.5">
                        <Layers className="h-3.5 w-3.5 text-slate-600" />
                        <span>Materiales y composición</span>
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {product.materialsOrComposition}
                      </p>
                    </section>
                  )}

                  {hasDimensions && (
                    <section className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                      <h4 className="text-xs font-bold uppercase tracking-wide text-slate-900 flex items-center gap-1.5">
                        <Ruler className="h-3.5 w-3.5 text-slate-600" />
                        <span>Dimensiones y peso</span>
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {product.dimensionsOrWeight}
                      </p>
                    </section>
                  )}

                  {hasCare && (
                    <section className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                      <h4 className="text-xs font-bold uppercase tracking-wide text-slate-900">
                        Cuidado y modo de uso
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {product.careOrUsage}
                      </p>
                    </section>
                  )}

                  {/* Resumen explícito de Disponibilidad y Variantes */}
                  <section className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5 text-xs">
                    <h4 className="font-bold uppercase tracking-wide text-slate-900 flex items-center gap-1.5">
                      <Package className="h-3.5 w-3.5 text-slate-600" />
                      <span>Disponibilidad y variantes</span>
                    </h4>
                    <div className="flex items-center justify-between gap-2 text-slate-600">
                      <span>Estado actual:</span>
                      <span className="font-bold text-slate-900">{availabilityLabel}</span>
                    </div>
                    {selectedVariantsSummary && (
                      <div className="flex items-start justify-between gap-2 text-slate-600">
                        <span className="shrink-0">Selección actual:</span>
                        <span className="font-semibold text-slate-900 text-right">
                          {selectedVariantsSummary}
                        </span>
                      </div>
                    )}
                  </section>
                </div>
              </div>
            )}

            {/* BLOQUE 3: PRODUCTOS RELACIONADOS */}
            {relatedProducts.length > 0 && (
              <div className="p-4 sm:p-8 bg-slate-50/70 space-y-4">
                <h3 className="font-display text-lg font-bold text-slate-950">
                  Productos relacionados
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                  {relatedProducts.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onSelectProduct(rel)}
                      className="group text-left rounded-2xl bg-white border border-slate-200 hover:border-slate-500 overflow-hidden transition-all cursor-pointer flex flex-col"
                    >
                      <div className="aspect-square bg-[#F3F4F6] overflow-hidden">
                        <img
                          src={rel.images[0] || currentImg}
                          alt={rel.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-3 space-y-1">
                        <div className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug">
                          {rel.name}
                        </div>
                        <div className="text-xs font-bold tabular-nums text-slate-700">
                          {formatMoney(rel.price, rel.currency)}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* BARRA INFERIOR PERSISTENTE DE COMPRA (SEGURA PARA ANDROID Y IPHONE) */}
          <div className="shrink-0 border-t border-slate-200 bg-white px-4 sm:px-6 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(0,0,0,0.08)]">
            <div className="flex items-center justify-between gap-3">
              {/* Resumen compacto de precio y selección */}
              <div className="min-w-0 flex items-center gap-3">
                <img
                  src={currentImg}
                  alt=""
                  className="hidden sm:block h-11 w-11 rounded-lg object-cover border border-slate-200 bg-[#F3F4F6] shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-lg sm:text-xl font-extrabold text-slate-950 tabular-nums leading-none">
                      {formatMoney(lineTotal, product.currency)}
                    </span>
                    <span className="text-[11px] text-slate-500 font-medium shrink-0">
                      ({quantity} {quantity === 1 ? 'pz' : 'pzs'})
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5 max-w-[170px] sm:max-w-xs">
                    {selectedVariantsSummary || product.name}
                  </div>
                </div>
              </div>

              {/* Botón principal de compra persistente */}
              <div className="flex items-center gap-2 shrink-0">
                {isCartPrimary ? (
                  <>
                    <a
                      href={whatsappMessageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Consultar o comprar por WhatsApp"
                      title="Comprar por WhatsApp"
                      className="h-11 w-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white inline-flex items-center justify-center transition-colors shrink-0"
                    >
                      <MessageCircle className="h-5 w-5" />
                    </a>
                    <motion.button
                      type="button"
                      disabled={product.availabilityStatus === 'out_of_stock'}
                      whileTap={
                        product.availabilityStatus === 'out_of_stock' || prefersReducedMotion
                          ? undefined
                          : { scale: 0.96 }
                      }
                      onClick={handleAddAction}
                      style={{
                        backgroundColor:
                          product.availabilityStatus === 'out_of_stock'
                            ? undefined
                            : addedFeedback
                              ? '#059669'
                              : settings.accentColorHex,
                      }}
                      className="h-11 px-4 sm:px-6 rounded-xl text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors duration-200 hover:opacity-95 disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap min-w-[162px]"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {addedFeedback ? (
                          <motion.span
                            key="added"
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
                            transition={{ duration: 0.16 }}
                            className="inline-flex items-center gap-2"
                          >
                            <Check className="h-4 w-4 shrink-0" />
                            <span>Agregado</span>
                          </motion.span>
                        ) : (
                          <motion.span
                            key="add"
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
                            transition={{ duration: 0.16 }}
                            className="inline-flex items-center gap-2"
                          >
                            <ShoppingBag className="h-4 w-4 shrink-0" />
                            <span>
                              {product.availabilityStatus === 'out_of_stock'
                                ? 'Agotado'
                                : 'Agregar al carrito'}
                            </span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </>
                ) : (
                  <a
                    href={whatsappMessageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 px-4 sm:px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" />
                    <span>
                      {settings.attentionMode === 'quote_request'
                        ? 'Solicitar cotización'
                        : 'Comprar por WhatsApp'}
                    </span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* VISOR DE ZOOM EN PANTALLA COMPLETA */}
        <AnimatePresence>
          {isZoomOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsZoomOpen(false)}
              className="fixed inset-0 z-[80] bg-black/94 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 cursor-zoom-out"
            >
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                aria-label="Cerrar vista ampliada"
                className="fixed top-4 right-4 h-11 w-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              <img
                src={currentImg}
                alt={product.name}
                onClick={(e) => e.stopPropagation()}
                className="max-w-full max-h-[88vh] rounded-2xl object-contain shadow-2xl cursor-default"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      )}
    </AnimatePresence>
  );
};
