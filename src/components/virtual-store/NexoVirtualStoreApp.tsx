import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import type {
  VirtualStoreCartItem,
  VirtualStoreOrder,
  VirtualStoreProduct,
  VirtualStorePublicState,
} from '../../types/virtualStore.ts';
import { VirtualStoreHeader } from './VirtualStoreHeader.tsx';
import { VirtualStoreHero } from './VirtualStoreHero.tsx';
import { VirtualStoreProductCard } from './VirtualStoreProductCard.tsx';
import { VirtualStoreProductDetailView } from './VirtualStoreProductDetailView.tsx';
import { VirtualStoreCartDrawer } from './VirtualStoreCartDrawer.tsx';
import { VirtualStoreCheckoutFlow } from './VirtualStoreCheckoutFlow.tsx';

interface NexoVirtualStoreAppProps {
  storeId: string;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name';

function buildCartLineId(productId: string, selectedOptionIds: Record<string, string>): string {
  const parts = Object.keys(selectedOptionIds)
    .sort()
    .map((k) => `${k}:${selectedOptionIds[k]}`);
  return `${productId}__${parts.join('|')}`;
}

export const NexoVirtualStoreApp: React.FC<NexoVirtualStoreAppProps> = ({ storeId }) => {
  const cartStorageKey = `nexo_vs_cart_${storeId}`;

  const [storeState, setStoreState] = useState<VirtualStorePublicState | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>('');
  const [activeCategoryId, setActiveCategoryId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [selectedProduct, setSelectedProduct] = useState<VirtualStoreProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [toast, setToast] = useState<string>('');
  const [cartItems, setCartItems] = useState<VirtualStoreCartItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(cartStorageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? '' : curr));
    }, 2400);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(cartStorageKey, JSON.stringify(cartItems));
    } catch {
      // Ignorar si almacenamiento local está restringido
    }
  }, [cartItems, cartStorageKey]);

  const fetchStore = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch(`/api/virtual-stores/${encodeURIComponent(storeId)}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setLoadError(data?.error || 'No se pudo cargar la tienda virtual.');
        return;
      }
      const data = (await res.json()) as VirtualStorePublicState;
      setStoreState(data);
      document.title = `${data.config.brandName} — Tienda Virtual`;
    } catch {
      setLoadError('Error de red al cargar la tienda virtual.');
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    void fetchStore();
  }, [fetchStore]);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of storeState?.categories || []) {
      map.set(cat.id, cat.name);
    }
    return map;
  }, [storeState]);

  const freeShippingThreshold = useMemo(() => {
    const thresholds = (storeState?.deliveryMethods || [])
      .map((m) => m.freeAbove)
      .filter((v): v is number => typeof v === 'number' && v > 0);
    return thresholds.length > 0 ? Math.min(...thresholds) : undefined;
  }, [storeState]);

  const filteredProducts = useMemo(() => {
    if (!storeState) return [];
    const q = searchQuery.trim().toLowerCase();
    const list = storeState.products.filter((product) => {
      if (activeCategoryId !== 'all' && product.categoryId !== activeCategoryId) return false;
      if (!q) return true;
      const catName = (categoryMap.get(product.categoryId) || '').toLowerCase();
      return (
        product.name.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q) ||
        catName.includes(q)
      );
    });

    const sorted = [...list];
    if (sortBy === 'featured') {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name, 'es'));
    }
    return sorted;
  }, [storeState, activeCategoryId, searchQuery, sortBy, categoryMap]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleAddToCart = useCallback(
    (product: VirtualStoreProduct, selectedOptionIds: Record<string, string>, quantity: number) => {
      if (product.stock <= 0) {
        showToast('Este producto está agotado temporalmente.');
        return;
      }

      const normalizedIds: Record<string, string> = {};
      const selectedVariants: VirtualStoreCartItem['selectedVariants'] = {};
      let unitPrice = product.price;
      const summaryParts: string[] = [];

      for (const group of product.variantGroups) {
        const chosenId = selectedOptionIds[group.id] || group.options[0]?.id;
        const opt = group.options.find((o) => o.id === chosenId) || group.options[0];
        if (!opt) continue;
        normalizedIds[group.id] = opt.id;
        selectedVariants[group.id] = {
          optionId: opt.id,
          label: opt.label,
          priceDelta: opt.priceDelta,
        };
        unitPrice = Math.round((unitPrice + opt.priceDelta + Number.EPSILON) * 100) / 100;
        summaryParts.push(`${group.name}: ${opt.label}`);
      }

      const lineId = buildCartLineId(product.id, normalizedIds);
      setCartItems((prev) => {
        const existing = prev.find((item) => item.lineId === lineId);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + quantity);
          return prev.map((item) =>
            item.lineId === lineId ? { ...item, quantity: nextQty, maxStock: product.stock } : item
          );
        }
        return [
          ...prev,
          {
            lineId,
            productId: product.id,
            sku: product.sku,
            name: product.name,
            image: product.images[0] || '',
            unitPrice,
            quantity: Math.min(product.stock, quantity),
            selectedVariants,
            variantSummary: summaryParts.join(' · '),
            maxStock: product.stock,
          },
        ];
      });

      showToast(`Agregado: ${product.name}`);
    },
    [showToast]
  );

  const handleQuickAdd = useCallback(
    (product: VirtualStoreProduct) => {
      const defaultOptions: Record<string, string> = {};
      for (const g of product.variantGroups) {
        if (g.options[0]) defaultOptions[g.id] = g.options[0].id;
      }
      handleAddToCart(product, defaultOptions, 1);
      setCartOpen(true);
    },
    [handleAddToCart]
  );

  const handleUpdateQuantity = (lineId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.lineId !== lineId) return item;
          const next = Math.min(item.maxStock, item.quantity + delta);
          return next <= 0 ? null : { ...item, quantity: next };
        })
        .filter((x): x is VirtualStoreCartItem => Boolean(x))
    );
  };

  const handleRemoveItem = (lineId: string) => {
    setCartItems((prev) => prev.filter((item) => item.lineId !== lineId));
  };

  const handleOrderConfirmed = (
    _order: VirtualStoreOrder,
    updatedStock: Array<{ productId: string; stock: number }>
  ) => {
    setCartItems([]);
    if (updatedStock.length > 0) {
      setStoreState((prev) => {
        if (!prev) return prev;
        const stockMap = new Map(updatedStock.map((s) => [s.productId, s.stock]));
        return {
          ...prev,
          products: prev.products.map((p) =>
            stockMap.has(p.id) ? { ...p, stock: stockMap.get(p.id)! } : p
          ),
        };
      });
    }
  };

  const handleNavigateSection = (target: 'inicio' | 'coleccion' | 'filosofia') => {
    setCheckoutMode(false);
    window.setTimeout(() => {
      const el = document.getElementById(`vs-${target}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  const handleExitToNexo = () => {
    window.location.href = '/';
  };

  if (loading) {
    return (
      <div className="nexo-vs-root flex min-h-screen items-center justify-center bg-[#F5F6F4] px-4 text-[#14171A]">
        <div className="text-center">
          <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-[#1C4532] border-t-transparent" />
          <p className="mt-3 text-xs font-medium tracking-wide text-[#5A626A] uppercase">
            Cargando tienda virtual...
          </p>
        </div>
      </div>
    );
  }

  if (loadError || !storeState) {
    return (
      <div className="nexo-vs-root flex min-h-screen items-center justify-center bg-[#F5F6F4] px-4 text-[#14171A]">
        <div className="max-w-md border border-[#DCE0DC] bg-white p-8 text-center">
          <h1
            className="text-lg font-semibold text-[#14171A]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Tienda no disponible
          </h1>
          <p className="mt-2 text-sm text-[#5A626A]">
            {loadError || 'Verifica el enlace de la tienda e intenta nuevamente.'}
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => void fetchStore()}
              className="cursor-pointer rounded-md bg-[#1C4532] px-4 py-2 text-xs font-semibold text-white"
            >
              Reintentar
            </button>
            <button
              type="button"
              onClick={handleExitToNexo}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#CFD5CF] px-4 py-2 text-xs font-medium text-[#14171A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Volver a NEXO
            </button>
          </div>
        </div>
      </div>
    );
  }

  const relatedProducts = selectedProduct
    ? storeState.products.filter(
        (p) => p.id !== selectedProduct.id && p.categoryId === selectedProduct.categoryId
      )
    : [];

  return (
    <div className="nexo-vs-root min-h-screen bg-[#F5F6F4] text-[#14171A]">
      <VirtualStoreHeader
        brandName={storeState.config.brandName}
        announcement={storeState.config.announcement}
        cartCount={cartCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCart={() => setCartOpen(true)}
        onNavigateSection={handleNavigateSection}
        onExitToNexo={handleExitToNexo}
      />

      <main>
        {checkoutMode ? (
          <VirtualStoreCheckoutFlow
            storeId={storeState.config.storeId}
            config={storeState.config}
            items={cartItems}
            deliveryMethods={storeState.deliveryMethods}
            onBackToStore={() => setCheckoutMode(false)}
            onOrderConfirmed={handleOrderConfirmed}
          />
        ) : (
          <>
            <VirtualStoreHero
              config={storeState.config}
              productCount={storeState.products.length}
              categoryCount={storeState.categories.length}
              onExplore={() => handleNavigateSection('coleccion')}
              onReadStory={() => handleNavigateSection('filosofia')}
            />

            {/* Catalog Section */}
            <section
              id="vs-coleccion"
              className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
            >
              <div className="flex flex-col gap-5 border-b border-[#DCE0DC] pb-6 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-[#5A626A] uppercase">
                    Colección
                  </p>
                  <h2
                    className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#14171A] sm:text-3xl"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {activeCategoryId === 'all'
                      ? 'Todas las piezas'
                      : categoryMap.get(activeCategoryId) || 'Colección'}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Inline search on desktop/mobile */}
                  <div className="flex h-9 w-full items-center gap-2 rounded-md border border-[#CFD5CF] bg-white px-3 focus-within:border-[#1C4532] sm:w-60">
                    <Search className="h-3.5 w-3.5 shrink-0 text-[#5A626A]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar producto..."
                      className="w-full bg-transparent text-xs text-[#14171A] placeholder:text-[#7A828A] focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Limpiar búsqueda"
                        className="cursor-pointer text-[#5A626A] hover:text-[#14171A]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <select
                    aria-label="Ordenar productos"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="h-9 cursor-pointer rounded-md border border-[#CFD5CF] bg-white px-3 text-xs font-medium text-[#14171A] focus:border-[#1C4532] focus:outline-none"
                  >
                    <option value="featured">Destacados primero</option>
                    <option value="price-asc">Precio: menor a mayor</option>
                    <option value="price-desc">Precio: mayor a menor</option>
                    <option value="name">Orden alfabético</option>
                  </select>
                </div>
              </div>

              {/* Clean underline category tabs */}
              <div
                role="tablist"
                aria-label="Categorías"
                className="flex gap-6 overflow-x-auto border-b border-[#DCE0DC] text-sm"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCategoryId === 'all'}
                  onClick={() => setActiveCategoryId('all')}
                  className={`shrink-0 cursor-pointer whitespace-nowrap border-b-2 py-3.5 font-medium transition-colors ${
                    activeCategoryId === 'all'
                      ? 'border-[#1C4532] text-[#14171A]'
                      : 'border-transparent text-[#5A626A] hover:text-[#14171A]'
                  }`}
                >
                  Todo ({storeState.products.length})
                </button>
                {storeState.categories.map((cat) => {
                  const count = storeState.products.filter((p) => p.categoryId === cat.id).length;
                  const active = activeCategoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategoryId(cat.id)}
                      className={`shrink-0 cursor-pointer whitespace-nowrap border-b-2 py-3.5 font-medium transition-colors ${
                        active
                          ? 'border-[#1C4532] text-[#14171A]'
                          : 'border-transparent text-[#5A626A] hover:text-[#14171A]'
                      }`}
                    >
                      {cat.name} ({count})
                    </button>
                  );
                })}
              </div>

              {/* Product Grid */}
              {filteredProducts.length === 0 ? (
                <div className="border-b border-[#DCE0DC] py-16 text-center">
                  <p className="text-sm font-semibold text-[#14171A]">
                    No encontramos productos para tu búsqueda.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveCategoryId('all');
                    }}
                    className="mt-4 cursor-pointer text-xs font-semibold text-[#1C4532] underline underline-offset-4"
                  >
                    Mostrar toda la colección
                  </button>
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
                  {filteredProducts.map((product) => (
                    <VirtualStoreProductCard
                      key={product.id}
                      product={product}
                      categoryName={categoryMap.get(product.categoryId) || 'Colección'}
                      currency={storeState.config.currency}
                      onSelect={setSelectedProduct}
                      onQuickAdd={handleQuickAdd}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Story / Craftsmanship Section */}
            <section
              id="vs-filosofia"
              className="border-t border-[#DCE0DC] bg-white"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
                <div className="lg:col-span-5">
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-[#1C4532] uppercase">
                    {storeState.config.storyEyebrow}
                  </p>
                  <h2
                    className="mt-2 text-balance text-2xl font-semibold tracking-[-0.02em] text-[#14171A] sm:text-3xl"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {storeState.config.storyTitle}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-[#4F575F]">
                    {storeState.config.storyBody}
                  </p>
                </div>
                <div className="divide-y divide-[#ECEEEB] border-t border-b border-[#ECEEEB] lg:col-span-7">
                  {storeState.config.storyPoints.map((pt, i) => (
                    <div
                      key={i}
                      className="grid grid-cols-1 gap-1.5 py-5 sm:grid-cols-12 sm:gap-4"
                    >
                      <p className="text-sm font-semibold text-[#14171A] sm:col-span-4">
                        {pt.label}
                      </p>
                      <p className="text-sm leading-relaxed text-[#4F575F] sm:col-span-8">
                        {pt.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#DCE0DC] bg-[#14171A] text-[#DCE0DC]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            <div>
              <p
                className="text-sm font-bold tracking-[0.14em] text-white"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {storeState.config.brandName}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#A3ABB2]">
                {storeState.config.demoNotice}
              </p>
            </div>
            <div className="text-xs text-[#A3ABB2]">
              <p className="font-semibold tracking-wide text-white uppercase">Atención</p>
              <p className="mt-2">{storeState.config.cityLabel}</p>
              <p className="mt-1">{storeState.config.supportHours}</p>
              <p className="mt-1">{storeState.config.email}</p>
            </div>
            <div className="flex flex-col items-start gap-2 text-xs sm:items-end">
              <p className="font-semibold tracking-wide text-white uppercase">Ecosistema</p>
              <p className="text-[#A3ABB2]">Producto independiente · Tienda Virtual NEXO</p>
              <button
                type="button"
                onClick={handleExitToNexo}
                className="mt-1 cursor-pointer border-b border-white/60 pb-0.5 font-medium text-white hover:border-white"
              >
                Volver a NEXO DIGITAL
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Product Detail Sheet */}
      {selectedProduct && (
        <VirtualStoreProductDetailView
          product={selectedProduct}
          categoryName={categoryMap.get(selectedProduct.categoryId) || 'Colección'}
          currency={storeState.config.currency}
          relatedProducts={relatedProducts}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          onOpenCart={() => setCartOpen(true)}
          onSelectRelated={(p) => setSelectedProduct(p)}
        />
      )}

      {/* Cart Drawer */}
      <VirtualStoreCartDrawer
        open={cartOpen}
        items={cartItems}
        currency={storeState.config.currency}
        freeShippingThreshold={freeShippingThreshold}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutMode(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Transient Confirmation Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 whitespace-nowrap rounded-md bg-[#14171A] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
};
