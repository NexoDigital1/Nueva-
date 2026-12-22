import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  Eye,
  EyeOff,
  GitCompare,
  Heart,
  PlaySquare,
  QrCode,
  Search,
  Settings2,
  ShoppingBag,
  Store,
  WifiOff,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const NEXO_MOTION_EASE = [0.22, 1, 0.36, 1] as const;
import { buildCommerceShowcaseProfiles } from '../data/commerceShowcaseProfiles.ts';
import { createDefaultCommerceCatalogState } from '../data/defaultCommerceCatalog.ts';
import type {
  CommerceBundle,
  CommerceCartItem,
  CommerceCatalogSettings,
  CommerceCatalogState,
  CommerceCategory,
  CommerceProduct,
  CommerceStockPriceAlert,
} from '../types/commerceCatalog.ts';
import { CommerceAlertModal } from './CommerceAlertModal.tsx';
import { CommerceBundlesStrip } from './CommerceBundlesStrip.tsx';
import {
  CommerceCatalogAdminPanel,
  type CommerceOwnerInsights,
} from './CommerceCatalogAdminPanel.tsx';
import { CommerceCatalogCartDrawer } from './CommerceCatalogCartDrawer.tsx';
import { CommerceCompareModal } from './CommerceCompareModal.tsx';
import { CommerceProductDetailModal } from './CommerceProductDetailModal.tsx';
import { CommerceQrShareModal } from './CommerceQrShareModal.tsx';
import { CommerceReelsViewerModal } from './CommerceReelsViewerModal.tsx';
import { resolveCampaignBaseUrl } from '../utils/campaignTracking.ts';

interface NexoCommerceCatalogSectionProps {
  officialWhatsapp?: string;
}

const STORAGE_KEY = 'nexo_commerce_catalog_state_v1';
const PROFILE_STORAGE_PREFIX = 'nexo_commerce_catalog_profile_v1_';
const CART_STORAGE_KEY = 'nexo_commerce_catalog_cart_v1';
const FAVORITES_STORAGE_KEY = 'nexo_commerce_catalog_favorites_v1';
const ALERTS_STORAGE_KEY = 'nexo_commerce_catalog_alerts_v1';
const STATS_STORAGE_KEY = 'nexo_commerce_catalog_stats_v1';

interface CommerceLocalStats {
  viewsByProduct: Record<string, number>;
  cartAddsByProduct: Record<string, number>;
}

type QuickFilterId = 'all' | 'featured' | 'offers' | 'in_stock' | 'favorites';
type SortMode = 'relevance' | 'price_asc' | 'price_desc' | 'discount';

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

export const NexoCommerceCatalogSection: React.FC<NexoCommerceCatalogSectionProps> =
  React.memo(({ officialWhatsapp }) => {
    const prefersReducedMotion = useReducedMotion();

    const profiles = useMemo(
      () => buildCommerceShowcaseProfiles(officialWhatsapp || '686 281 3710'),
      [officialWhatsapp]
    );

    const [activeStoreSlug, setActiveStoreSlug] = useState<string>(() => {
      try {
        const param = new URLSearchParams(window.location.search).get('catalogo');
        if (param && ['nexo-store', 'solaria-cafe', 'navarro-barber'].includes(param)) {
          return param;
        }
      } catch {
        // Default storefront
      }
      return 'nexo-store';
    });

    const activeProfile = useMemo(
      () => profiles.find((p) => p.slug === activeStoreSlug) || profiles[0],
      [profiles, activeStoreSlug]
    );

    const [catalogState, setCatalogState] = useState<CommerceCatalogState>(() => {
      try {
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached) as CommerceCatalogState;
          if (Array.isArray(parsed.products) && Array.isArray(parsed.categories) && parsed.settings) {
            return parsed;
          }
        }
      } catch {
        // Usar ejemplos iniciales si no hay caché válido
      }
      return createDefaultCommerceCatalogState(officialWhatsapp || '686 281 3710');
    });

    const [cartItems, setCartItems] = useState<CommerceCartItem[]>(() => {
      try {
        const saved = localStorage.getItem(CART_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as CommerceCartItem[];
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {
        // Carrito vacío
      }
      return [];
    });

    const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
      try {
        const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as string[];
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {
        // Sin favoritos
      }
      return [];
    });

    const [alerts, setAlerts] = useState<CommerceStockPriceAlert[]>(() => {
      try {
        const saved = localStorage.getItem(ALERTS_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as CommerceStockPriceAlert[];
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {
        // Sin alertas
      }
      return [];
    });

    const [stats, setStats] = useState<CommerceLocalStats>(() => {
      try {
        const saved = localStorage.getItem(STATS_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<CommerceLocalStats>;
          return {
            viewsByProduct:
              parsed.viewsByProduct && typeof parsed.viewsByProduct === 'object'
                ? parsed.viewsByProduct
                : {},
            cartAddsByProduct:
              parsed.cartAddsByProduct && typeof parsed.cartAddsByProduct === 'object'
                ? parsed.cartAddsByProduct
                : {},
          };
        }
      } catch {
        // Sin métricas previas
      }
      return { viewsByProduct: {}, cartAddsByProduct: {} };
    });

    const pendingDeepLinkProductIdRef = useRef<string | null>(
      (() => {
        try {
          return new URLSearchParams(window.location.search).get('producto');
        } catch {
          return null;
        }
      })()
    );

    const [isPresentationMode, setIsPresentationMode] = useState(false);
    const [activeView, setActiveView] = useState<'catalog' | 'admin'>('catalog');
    const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
    const [quickFilter, setQuickFilter] = useState<QuickFilterId>('all');
    const [sortMode, setSortMode] = useState<SortMode>('relevance');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedProduct, setSelectedProduct] = useState<CommerceProduct | null>(null);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isReelsOpen, setIsReelsOpen] = useState(false);
    const [isQrShareOpen, setIsQrShareOpen] = useState(false);
    const [compareIds, setCompareIds] = useState<string[]>([]);
    const [isCompareOpen, setIsCompareOpen] = useState(false);
    const [isAlertOpen, setIsAlertOpen] = useState(false);
    const [alertTargetProduct, setAlertTargetProduct] = useState<CommerceProduct | null>(null);
    const [isOffline, setIsOffline] = useState(
      typeof navigator !== 'undefined' ? !navigator.onLine : false
    );
    const [isSaving, setIsSaving] = useState(false);
    const [syncLabel, setSyncLabel] = useState('Sincronizado con el servidor');

    useEffect(() => {
      const goOnline = () => setIsOffline(false);
      const goOffline = () => setIsOffline(true);
      window.addEventListener('online', goOnline);
      window.addEventListener('offline', goOffline);
      return () => {
        window.removeEventListener('online', goOnline);
        window.removeEventListener('offline', goOffline);
      };
    }, []);

    // Cargar estado correspondiente al perfil de negocio seleccionado
    useEffect(() => {
      let active = true;
      setSelectedCategoryId('all');
      setQuickFilter('all');
      setSearchQuery('');
      setCompareIds([]);
      setSelectedProduct(null);

      if (!activeProfile.useServerPersistence) {
        try {
          const cached = localStorage.getItem(PROFILE_STORAGE_PREFIX + activeProfile.slug);
          if (cached) {
            const parsed = JSON.parse(cached) as CommerceCatalogState;
            if (Array.isArray(parsed.products) && Array.isArray(parsed.categories) && parsed.settings) {
              setCatalogState(parsed);
              setSyncLabel(`Guardado en dispositivo · ${activeProfile.shortLabel}`);
              return () => {
                active = false;
              };
            }
          }
        } catch {
          // Usar estado por defecto del perfil
        }
        setCatalogState(activeProfile.defaultState);
        setSyncLabel(`Perfil demo local · ${activeProfile.shortLabel}`);
        return () => {
          active = false;
        };
      }

      fetch('/api/commerce-catalog')
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { ok?: boolean; state?: CommerceCatalogState } | null) => {
          if (!active || !data?.ok || !data.state) return;
          setCatalogState(data.state);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data.state));
          } catch {
            // Ignorar si localStorage está lleno
          }
          setSyncLabel('Sincronizado con el servidor');
        })
        .catch(() => {
          if (active) setSyncLabel('Modo local (sin conexión)');
        });
      return () => {
        active = false;
      };
    }, [activeProfile]);

    // Persistir carrito, favoritos y alertas en localStorage
    useEffect(() => {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
      } catch {
        // Ignorar
      }
    }, [cartItems]);

    useEffect(() => {
      try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
      } catch {
        // Ignorar
      }
    }, [favoriteIds]);

    useEffect(() => {
      try {
        localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(alerts));
      } catch {
        // Ignorar
      }
    }, [alerts]);

    useEffect(() => {
      try {
        localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
      } catch {
        // Ignorar
      }
    }, [stats]);

    // Auto-abrir ficha cuando el enlace incluye ?producto=<id>
    useEffect(() => {
      const targetId = pendingDeepLinkProductIdRef.current;
      if (!targetId) return;
      const match = catalogState.products.find(
        (p) => p.id === targetId && p.isVisible
      );
      if (match) {
        pendingDeepLinkProductIdRef.current = null;
        setSelectedProduct(match);
      }
    }, [catalogState.products]);

    // Registrar apertura real de ficha (tarjetas, Reels, comparador, relacionados o enlace directo)
    useEffect(() => {
      const productId = selectedProduct?.id;
      if (!productId) return;
      setStats((prev) => ({
        ...prev,
        viewsByProduct: {
          ...prev.viewsByProduct,
          [productId]: (prev.viewsByProduct[productId] || 0) + 1,
        },
      }));
    }, [selectedProduct?.id]);

    const handleSwitchStoreProfile = useCallback((slug: string) => {
      pendingDeepLinkProductIdRef.current = null;
      setActiveStoreSlug(slug);
      setCartItems([]);
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('catalogo', slug);
        url.searchParams.delete('producto');
        window.history.replaceState({}, '', url.toString());
      } catch {
        // Ignorar si no es posible actualizar la URL
      }
    }, []);

    const persistState = useCallback(
      async (nextState: CommerceCatalogState) => {
        setCatalogState(nextState);
        const key = activeProfile.useServerPersistence
          ? STORAGE_KEY
          : PROFILE_STORAGE_PREFIX + activeProfile.slug;
        try {
          localStorage.setItem(key, JSON.stringify(nextState));
        } catch {
          // Ignorar si localStorage está lleno
        }

        if (!activeProfile.useServerPersistence) {
          setSyncLabel(`Guardado localmente · ${activeProfile.shortLabel}`);
          return;
        }

        setIsSaving(true);
        try {
          const res = await fetch('/api/commerce-catalog', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nextState),
          });
          if (res.ok) {
            const data = (await res.json()) as { ok?: boolean; state?: CommerceCatalogState };
            if (data.ok && data.state) {
              setCatalogState(data.state);
              try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(data.state));
              } catch {
                // Ignorar
              }
            }
            setSyncLabel('Guardado en servidor');
          } else {
            setSyncLabel('Guardado localmente');
          }
        } catch {
          setSyncLabel('Guardado localmente (sin conexión)');
        } finally {
          setIsSaving(false);
        }
      },
      [activeProfile]
    );

    const handleSaveCategories = useCallback(
      (categories: CommerceCategory[]) => {
        void persistState({
          ...catalogState,
          categories,
          updatedAt: new Date().toISOString(),
        });
      },
      [catalogState, persistState]
    );

    const handleSaveProducts = useCallback(
      (products: CommerceProduct[]) => {
        void persistState({
          ...catalogState,
          products,
          updatedAt: new Date().toISOString(),
        });
      },
      [catalogState, persistState]
    );

    const handleSaveSettings = useCallback(
      (settings: CommerceCatalogSettings) => {
        void persistState({
          ...catalogState,
          settings,
          updatedAt: new Date().toISOString(),
        });
      },
      [catalogState, persistState]
    );

    const handleResetDefaults = useCallback(async () => {
      if (!activeProfile.useServerPersistence) {
        setCatalogState(activeProfile.defaultState);
        try {
          localStorage.removeItem(PROFILE_STORAGE_PREFIX + activeProfile.slug);
        } catch {
          // Ignorar
        }
        setSyncLabel(`Ejemplos restaurados · ${activeProfile.shortLabel}`);
        return;
      }

      setIsSaving(true);
      try {
        const res = await fetch('/api/commerce-catalog/reset', {
          method: 'POST',
        });
        if (res.ok) {
          const data = (await res.json()) as { ok?: boolean; state?: CommerceCatalogState };
          if (data.ok && data.state) {
            setCatalogState(data.state);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data.state));
            setSyncLabel('Ejemplos restaurados');
            return;
          }
        }
      } catch {
        // Fallback local
      } finally {
        setIsSaving(false);
      }
      const fallback = createDefaultCommerceCatalogState(
        officialWhatsapp || catalogState.settings.whatsappNumber
      );
      setCatalogState(fallback);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
      } catch {
        // Ignorar
      }
      setSyncLabel('Ejemplos restaurados localmente');
    }, [activeProfile, officialWhatsapp, catalogState.settings.whatsappNumber]);

    const visibleCategories = useMemo(
      () =>
        catalogState.categories
          .filter((c) => c.isVisible)
          .sort((a, b) => a.sortOrder - b.sortOrder),
      [catalogState.categories]
    );

    const filteredPublicProducts = useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      let list = catalogState.products.filter((p) => p.isVisible);

      if (selectedCategoryId !== 'all') {
        list = list.filter((p) => p.categoryId === selectedCategoryId);
      }

      if (quickFilter === 'featured') {
        list = list.filter((p) => p.isFeatured);
      } else if (quickFilter === 'offers') {
        list = list.filter(
          (p) => (p.compareAtPrice && p.compareAtPrice > p.price) || p.isOffer
        );
      } else if (quickFilter === 'in_stock') {
        list = list.filter((p) => p.availabilityStatus !== 'out_of_stock');
      } else if (quickFilter === 'favorites') {
        list = list.filter((p) => favoriteIds.includes(p.id));
      }

      if (q) {
        list = list.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.shortDescription.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.tags.some((t) => t.toLowerCase().includes(q))
        );
      }

      const sorted = [...list];
      if (sortMode === 'price_asc') {
        sorted.sort((a, b) => a.price - b.price);
      } else if (sortMode === 'price_desc') {
        sorted.sort((a, b) => b.price - a.price);
      } else if (sortMode === 'discount') {
        const disc = (p: CommerceProduct) =>
          p.compareAtPrice && p.compareAtPrice > p.price
            ? (p.compareAtPrice - p.price) / p.compareAtPrice
            : 0;
        sorted.sort((a, b) => disc(b) - disc(a));
      } else {
        sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
      }
      return sorted;
    }, [
      catalogState.products,
      selectedCategoryId,
      quickFilter,
      searchQuery,
      sortMode,
      favoriteIds,
    ]);

    const totalCartCount = useMemo(
      () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
      [cartItems]
    );

    const [cartPulseKey, setCartPulseKey] = useState(0);

    const handleAddToCart = useCallback(
      (
        product: CommerceProduct,
        selectedVariants: Record<string, string>,
        quantity: number,
        unitPrice: number
      ) => {
        const variantKey = Object.entries(selectedVariants)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([k, v]) => `${k}:${v}`)
          .join('|');
        const cartKey = `${product.id}__${variantKey}`;

        setCartItems((prev) => {
          const existing = prev.find((i) => i.cartKey === cartKey);
          if (existing) {
            return prev.map((i) =>
              i.cartKey === cartKey
                ? { ...i, quantity: i.quantity + quantity, unitPrice }
                : i
            );
          }
          return [
            ...prev,
            { cartKey, productId: product.id, quantity, selectedVariants, unitPrice },
          ];
        });
        setCartPulseKey((k) => k + 1);
        setStats((prev) => ({
          ...prev,
          cartAddsByProduct: {
            ...prev.cartAddsByProduct,
            [product.id]: (prev.cartAddsByProduct[product.id] || 0) + 1,
          },
        }));
      },
      []
    );

    const handleUpdateCartQty = useCallback((cartKey: string, delta: number) => {
      setCartItems((prev) =>
        prev
          .map((item) =>
            item.cartKey === cartKey
              ? { ...item, quantity: item.quantity + delta }
              : item
          )
          .filter((item) => item.quantity > 0)
      );
    }, []);

    const handleUpdateCartVariant = useCallback(
      (
        cartKey: string,
        groupName: string,
        optionLabel: string,
        newUnitPrice: number
      ) => {
        setCartItems((prev) => {
          const current = prev.find((i) => i.cartKey === cartKey);
          if (!current) return prev;
          const nextVariants = {
            ...current.selectedVariants,
            [groupName]: optionLabel,
          };
          const nextVariantKey = Object.entries(nextVariants)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([k, v]) => `${k}:${v}`)
            .join('|');
          const nextCartKey = `${current.productId}__${nextVariantKey}`;

          if (nextCartKey === cartKey) {
            return prev.map((i) =>
              i.cartKey === cartKey
                ? { ...i, selectedVariants: nextVariants, unitPrice: newUnitPrice }
                : i
            );
          }

          const duplicate = prev.find((i) => i.cartKey === nextCartKey);
          if (duplicate) {
            return prev
              .filter((i) => i.cartKey !== cartKey)
              .map((i) =>
                i.cartKey === nextCartKey
                  ? {
                      ...i,
                      quantity: i.quantity + current.quantity,
                      unitPrice: newUnitPrice,
                    }
                  : i
              );
          }

          return prev.map((i) =>
            i.cartKey === cartKey
              ? {
                  ...i,
                  cartKey: nextCartKey,
                  selectedVariants: nextVariants,
                  unitPrice: newUnitPrice,
                }
              : i
          );
        });
      },
      []
    );

    const handleRemoveCartItem = useCallback((cartKey: string) => {
      setCartItems((prev) => prev.filter((i) => i.cartKey !== cartKey));
    }, []);

    const handleToggleFavorite = useCallback((productId: string) => {
      setFavoriteIds((prev) =>
        prev.includes(productId)
          ? prev.filter((id) => id !== productId)
          : [...prev, productId]
      );
    }, []);

    const handleToggleCompare = useCallback((productId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(productId)) return prev.filter((id) => id !== productId);
        if (prev.length >= 3) return [...prev.slice(1), productId];
        return [...prev, productId];
      });
    }, []);

    const handleAddBundle = useCallback(
      (bundle: CommerceBundle, bundleProducts: CommerceProduct[]) => {
        const multiplier = 1 - bundle.discountPct / 100;
        for (const prod of bundleProducts) {
          const defaults: Record<string, string> = {};
          for (const g of prod.variantGroups) {
            const firstOpt = g.options.find((o) => o.inStock !== false) || g.options[0];
            if (firstOpt) defaults[g.name] = firstOpt.label;
          }
          const discountedUnit = Math.round(prod.price * multiplier);
          handleAddToCart(prod, defaults, 1, discountedUnit);
        }
        setIsCartOpen(true);
      },
      [handleAddToCart]
    );

    const handleQuickAddDefault = useCallback(
      (product: CommerceProduct) => {
        const defaults: Record<string, string> = {};
        for (const g of product.variantGroups) {
          const firstOpt = g.options.find((o) => o.inStock !== false) || g.options[0];
          if (firstOpt) defaults[g.name] = firstOpt.label;
        }
        handleAddToCart(product, defaults, 1, product.price);
        setIsCartOpen(true);
      },
      [handleAddToCart]
    );

    const handleCreateAlert = useCallback(
      (alert: Omit<CommerceStockPriceAlert, 'id' | 'createdAt'>) => {
        setAlerts((prev) => [
          {
            ...alert,
            id: `alert-${Date.now()}`,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      },
      []
    );

    const handleDeleteAlert = useCallback((alertId: string) => {
      setAlerts((prev) => prev.filter((a) => a.id !== alertId));
    }, []);

    const compareProducts = useMemo(
      () =>
        compareIds
          .map((id) => catalogState.products.find((p) => p.id === id))
          .filter((p): p is CommerceProduct => Boolean(p)),
      [compareIds, catalogState.products]
    );

    const activeStoreAlertsCount = useMemo(
      () => alerts.filter((a) => a.storeSlug === activeProfile.slug).length,
      [alerts, activeProfile.slug]
    );

    const ownerInsights = useMemo<CommerceOwnerInsights>(() => {
      let totalViews = 0;
      let totalCartAdds = 0;
      let favoritesCount = 0;
      const topProducts: CommerceOwnerInsights['topProducts'] = [];

      for (const p of catalogState.products) {
        const views = stats.viewsByProduct[p.id] || 0;
        const cartAdds = stats.cartAddsByProduct[p.id] || 0;
        totalViews += views;
        totalCartAdds += cartAdds;
        if (favoriteIds.includes(p.id)) favoritesCount += 1;
        if (views > 0 || cartAdds > 0) {
          topProducts.push({ id: p.id, name: p.name, views, cartAdds });
        }
      }

      topProducts.sort(
        (a, b) => b.views + b.cartAdds * 2 - (a.views + a.cartAdds * 2)
      );

      return {
        totalViews,
        totalCartAdds,
        favoritesCount,
        alertsCount: activeStoreAlertsCount,
        topProducts: topProducts.slice(0, 3),
      };
    }, [catalogState.products, stats, favoriteIds, activeStoreAlertsCount]);

    const selectedProductShareUrl = useMemo(() => {
      if (!selectedProduct) return undefined;
      try {
        const url = new URL(`${resolveCampaignBaseUrl()}/`);
        url.searchParams.set('catalogo', activeProfile.slug);
        url.searchParams.set('producto', selectedProduct.id);
        url.hash = 'catalogo-commerce-360';
        return url.toString();
      } catch {
        return undefined;
      }
    }, [selectedProduct, activeProfile.slug]);

    const settings = catalogState.settings;
    const demoCount = catalogState.products.filter((p) => p.isDemoExample).length;

    return (
      <section
        id="catalogo-commerce-360"
        className="relative py-16 sm:py-24 bg-[#FAFAFA] text-slate-900 border-y border-slate-200 scroll-mt-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {/* CABECERA EDITORIAL */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-3xl">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-500">
                NEXO PREMIUM COMMERCE CATALOG 360 · {settings.businessProfileLabel}
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 text-balance">
                {settings.storeName}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {settings.storeTagline}
              </p>
              {isOffline && (
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-amber-100 border border-amber-300 px-2.5 py-1 text-[11px] font-bold text-amber-900">
                  <WifiOff className="h-3.5 w-3.5" />
                  <span>Navegando con caché sin conexión</span>
                </div>
              )}
            </div>

            {/* Selector Catálogo Público / Panel Admin + Alertas + Carrito */}
            <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2 shrink-0">
              <div className="inline-flex rounded-xl bg-slate-200/80 border border-slate-300/60 p-1">
                <button
                  type="button"
                  onClick={() => setActiveView('catalog')}
                  className={`h-9 px-3 sm:px-3.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    activeView === 'catalog'
                      ? 'bg-white text-slate-950 shadow-xs border border-slate-200/80'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  <Store className="h-3.5 w-3.5 shrink-0" />
                  <span>Catálogo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('admin')}
                  className={`h-9 px-3 sm:px-3.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    activeView === 'admin'
                      ? 'bg-slate-950 text-white shadow-xs border border-slate-700/70'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  <Settings2 className="h-3.5 w-3.5 shrink-0" />
                  <span>Admin</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAlertTargetProduct(null);
                    setIsAlertOpen(true);
                  }}
                  aria-label="Ver alertas guardadas"
                  className="h-11 px-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Bell className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline">Alertas</span>
                  {activeStoreAlertsCount > 0 && (
                    <span className="h-5 min-w-5 px-1 rounded-md bg-slate-950 text-white text-[10px] font-mono inline-flex items-center justify-center">
                      {activeStoreAlertsCount}
                    </span>
                  )}
                </button>

                {settings.enableCart && (
                  <motion.button
                    key={`cart-btn-${cartPulseKey}`}
                    type="button"
                    onClick={() => setIsCartOpen(true)}
                    initial={
                      prefersReducedMotion || cartPulseKey === 0
                        ? false
                        : { scale: 1 }
                    }
                    animate={
                      prefersReducedMotion || cartPulseKey === 0
                        ? { scale: 1 }
                        : { scale: [1, 1.07, 1] }
                    }
                    transition={{ duration: 0.34, ease: NEXO_MOTION_EASE }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                    style={{ backgroundColor: settings.accentColorHex }}
                    className="h-11 px-3.5 sm:px-4 rounded-xl text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer hover:opacity-95 transition-opacity whitespace-nowrap"
                  >
                    <ShoppingBag className="h-4 w-4 shrink-0" />
                    <span>Carrito</span>
                    <motion.span
                      key={`cart-count-${totalCartCount}`}
                      initial={prefersReducedMotion ? false : { scale: 0.72, opacity: 0.7 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.22, ease: NEXO_MOTION_EASE }}
                      className="h-5 min-w-5 px-1.5 rounded-md bg-white/20 text-[11px] font-mono tabular-nums inline-flex items-center justify-center"
                    >
                      {totalCartCount}
                    </motion.span>
                  </motion.button>
                )}
              </div>
            </div>
          </div>

          {/* SELECTOR MULTI-CLIENTE MARCA BLANCA + QR INDEPENDIENTE */}
          <div className="rounded-2xl bg-white border border-slate-200 p-3 sm:p-3.5 space-y-2.5 md:space-y-0 md:flex md:items-center md:justify-between md:gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 md:pb-0">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 mr-1 whitespace-nowrap shrink-0">
                Marca blanca:
              </span>
              {profiles.map((prof) => {
                const isSelected = prof.slug === activeProfile.slug;
                return (
                  <button
                    key={prof.slug}
                    type="button"
                    onClick={() => handleSwitchStoreProfile(prof.slug)}
                    style={
                      isSelected
                        ? { backgroundColor: prof.accentColorHex, borderColor: prof.accentColorHex }
                        : undefined
                    }
                    className={`h-8 px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {!isSelected && (
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: prof.accentColorHex }}
                      />
                    )}
                    <span>{prof.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 md:pb-0">
              <button
                type="button"
                onClick={() => setIsPresentationMode((prev) => !prev)}
                className={`h-8 px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isPresentationMode
                    ? 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-900'
                }`}
              >
                {isPresentationMode ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5 shrink-0" />
                    <span>Salir presentación</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5 shrink-0" />
                    <span>Vista cliente</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setIsReelsOpen(true)}
                className="h-8 px-3 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700/80 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <PlaySquare className="h-3.5 w-3.5 shrink-0" />
                <span>Modo Reels</span>
              </button>
              <button
                type="button"
                onClick={() => setIsQrShareOpen(true)}
                className="h-8 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <QrCode className="h-3.5 w-3.5 shrink-0" />
                <span>QR / NFC</span>
              </button>
            </div>
          </div>

          {/* Aviso sutil de productos de ejemplo */}
          {!isPresentationMode && activeView === 'catalog' && settings.showDemoNotice && demoCount > 0 && (
            <div className="rounded-2xl bg-white border border-slate-200 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                {activeProfile.pitchNote} Puedes probar <strong>Modo Reels</strong>, <strong>Combos</strong>, <strong>Comparar</strong>, <strong>Favoritos</strong>, <strong>Alertas</strong> o crear productos desde <strong>foto/voz</strong> en Administrar.
              </span>
              <button
                type="button"
                onClick={() => setActiveView('admin')}
                className="font-bold text-slate-950 hover:underline whitespace-nowrap cursor-pointer text-left"
              >
                Abrir editor →
              </button>
            </div>
          )}

          {/* VISTA 1: CATÁLOGO PÚBLICO PREMIUM */}
          {activeView === 'catalog' ? (
            <div className="space-y-6">
              {/* Barra de categorías + búsqueda + filtros */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-6 border-b border-slate-200 overflow-x-auto pb-0">
                  <button
                    type="button"
                    onClick={() => setSelectedCategoryId('all')}
                    className={`relative pb-3 text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      selectedCategoryId === 'all'
                        ? 'text-slate-950'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <span>Todos ({catalogState.products.filter((p) => p.isVisible).length})</span>
                    {selectedCategoryId === 'all' && (
                      <motion.span
                        layoutId="nexo-catalog-cat-indicator"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 460, damping: 36 }
                        }
                        style={{ backgroundColor: settings.accentColorHex }}
                        className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full"
                      />
                    )}
                  </button>
                  {visibleCategories.map((cat) => {
                    const count = catalogState.products.filter(
                      (p) => p.isVisible && p.categoryId === cat.id
                    ).length;
                    const active = selectedCategoryId === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategoryId(cat.id)}
                        className={`relative pb-3 text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'text-slate-950'
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        <span>
                          {cat.name} ({count})
                        </span>
                        {active && (
                          <motion.span
                            layoutId="nexo-catalog-cat-indicator"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : { type: 'spring', stiffness: 460, damping: 36 }
                            }
                            style={{ backgroundColor: settings.accentColorHex }}
                            className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar por nombre, material, SKU o categoría..."
                      className="w-full h-10 rounded-xl border border-slate-300 bg-white pl-10 pr-9 text-sm text-slate-900 focus:outline-none focus:border-slate-900"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Limpiar búsqueda"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { id: 'all', label: 'Todos' },
                        { id: 'featured', label: 'Destacados' },
                        { id: 'offers', label: 'En oferta' },
                        { id: 'in_stock', label: 'Disponibles' },
                        {
                          id: 'favorites',
                          label: `Favoritos${favoriteIds.length > 0 ? ` (${favoriteIds.length})` : ''}`,
                        },
                      ] as const
                    ).map((chip) => (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => setQuickFilter(chip.id)}
                        className={`h-9 px-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1 ${
                          quickFilter === chip.id
                            ? 'bg-slate-950 border-slate-950 text-white'
                            : 'bg-white border-slate-300 text-slate-700 hover:border-slate-600'
                        }`}
                      >
                        {chip.id === 'favorites' && (
                          <Heart className={`h-3 w-3 ${quickFilter === 'favorites' ? 'fill-current' : ''}`} />
                        )}
                        <span>{chip.label}</span>
                      </button>
                    ))}

                    <select
                      value={sortMode}
                      onChange={(e) => setSortMode(e.target.value as SortMode)}
                      aria-label="Ordenar productos"
                      className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      <option value="relevance">Orden: Destacados</option>
                      <option value="price_asc">Menor precio</option>
                      <option value="price_desc">Mayor precio</option>
                      <option value="discount">Mayor descuento</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Combos / Arma tu paquete */}
              {selectedCategoryId === 'all' && !searchQuery && quickFilter === 'all' && (
                <CommerceBundlesStrip
                  bundles={activeProfile.bundles}
                  products={catalogState.products}
                  settings={settings}
                  onAddBundle={handleAddBundle}
                />
              )}

              {/* Cuadrícula de productos premium con transición fluida entre categorías */}
              <AnimatePresence mode="wait">
                {filteredPublicProducts.length === 0 ? (
                  <motion.div
                    key="catalog-empty"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: NEXO_MOTION_EASE }}
                    className="rounded-2xl bg-white border border-slate-200 p-12 text-center space-y-2"
                  >
                    <p className="text-sm font-bold text-slate-900">
                      No encontramos productos con esos filtros
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategoryId('all');
                        setQuickFilter('all');
                        setSearchQuery('');
                      }}
                      className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
                    >
                      Mostrar todos los productos
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`${activeProfile.slug}-${selectedCategoryId}-${quickFilter}-${sortMode}`}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.22, ease: NEXO_MOTION_EASE }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
                  >
                    {filteredPublicProducts.map((product, idx) => {
                      const hasRealOffer = Boolean(
                        product.compareAtPrice && product.compareAtPrice > product.price
                      );
                      const discountPct =
                        hasRealOffer && product.compareAtPrice
                          ? Math.round(
                              ((product.compareAtPrice - product.price) /
                                product.compareAtPrice) *
                                100
                            )
                          : 0;
                      const colorGroup = product.variantGroups.find((vg) =>
                        vg.options.some((o) => Boolean(o.swatchHex))
                      );
                      const totalVariantsCount = product.variantGroups.reduce(
                        (sum, g) => sum + g.options.length,
                        0
                      );
                      const stockLabel =
                        product.availabilityStatus === 'out_of_stock'
                          ? 'Agotado'
                          : product.availabilityStatus === 'low_stock'
                            ? `Últimas ${product.stock}`
                            : product.availabilityStatus === 'on_request'
                              ? 'Bajo pedido'
                              : 'Disponible';

                      return (
                        <motion.article
                          key={product.id}
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.34,
                            delay: prefersReducedMotion ? 0 : Math.min(idx * 0.04, 0.24),
                            ease: NEXO_MOTION_EASE,
                          }}
                          whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                          whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                          onClick={() => setSelectedProduct(product)}
                          className="group rounded-2xl bg-white border border-slate-200/90 hover:border-slate-400 hover:shadow-[0_14px_32px_rgba(15,23,42,0.08)] overflow-hidden flex flex-col transition-shadow duration-300 cursor-pointer will-change-transform"
                        >
                          {/* Fotografía cuadrada nítida */}
                          <div className="relative aspect-square bg-[#F4F5F7] overflow-hidden">
                            <img
                              src={
                                product.images[0] ||
                                '/src/assets/images/catalog_sneaker_main_1797755604906.jpg'
                              }
                              alt={product.name}
                              className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                            />

                            {/* Etiqueta limpia de oferta o destacado */}
                            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 pointer-events-none">
                              {discountPct > 0 && (
                                <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[11px] font-bold">
                                  -{discountPct}%
                                </span>
                              )}
                              {product.isFeatured && (
                                <span className="px-2 py-0.5 rounded-md bg-slate-950/90 text-white text-[11px] font-semibold">
                                  Destacado
                                </span>
                              )}
                            </div>

                            {/* Acciones rápidas: Favorito + Comparar */}
                            <div className="absolute top-3 right-3 flex flex-col gap-1.5">
                              <motion.button
                                type="button"
                                whileTap={prefersReducedMotion ? undefined : { scale: 0.86 }}
                                transition={{ duration: 0.14 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleFavorite(product.id);
                                }}
                                aria-label={
                                  favoriteIds.includes(product.id)
                                    ? 'Quitar de favoritos'
                                    : 'Guardar en favoritos'
                                }
                                className={`h-8 w-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                                  favoriteIds.includes(product.id)
                                    ? 'bg-rose-600 border-rose-500 text-white'
                                    : 'bg-[#090C12]/65 hover:bg-[#090C12] border-white/25 text-white'
                                }`}
                              >
                                <Heart
                                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                                    favoriteIds.includes(product.id) ? 'fill-current scale-110' : ''
                                  }`}
                                />
                              </motion.button>
                              <motion.button
                                type="button"
                                whileTap={prefersReducedMotion ? undefined : { scale: 0.86 }}
                                transition={{ duration: 0.14 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleCompare(product.id);
                                }}
                                aria-label={
                                  compareIds.includes(product.id)
                                    ? 'Quitar del comparador'
                                    : 'Agregar al comparador'
                                }
                                title="Comparar lado a lado (hasta 3)"
                                className={`h-8 w-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                                  compareIds.includes(product.id)
                                    ? 'bg-[#0284C7] border-sky-400 text-white'
                                    : 'bg-[#090C12]/65 hover:bg-[#090C12] border-white/25 text-white'
                                }`}
                              >
                                <GitCompare className="h-3.5 w-3.5" />
                              </motion.button>
                            </div>
                          </div>

                        {/* Información editorial limpia */}
                        <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span
                                className={`font-semibold ${
                                  product.availabilityStatus === 'out_of_stock'
                                    ? 'text-rose-600'
                                    : product.availabilityStatus === 'low_stock'
                                      ? 'text-amber-700'
                                      : 'text-emerald-700'
                                }`}
                              >
                                {stockLabel}
                              </span>
                              {!isPresentationMode && product.isDemoExample && (
                                <span className="text-slate-400">Ejemplo</span>
                              )}
                            </div>

                            <h3 className="font-display text-base font-bold text-slate-950 leading-snug group-hover:text-sky-700 transition-colors line-clamp-2">
                              {product.name}
                            </h3>

                            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                              {product.shortDescription}
                            </p>
                          </div>

                          <div className="space-y-3 pt-2 border-t border-slate-100">
                            {/* Muestras de color y conteo de variantes */}
                            {totalVariantsCount > 0 && (
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5">
                                  {colorGroup?.options.slice(0, 4).map((opt) => (
                                    <span
                                      key={opt.id}
                                      title={opt.label}
                                      style={{ backgroundColor: opt.swatchHex }}
                                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                                    />
                                  ))}
                                </div>
                                <span className="text-[11px] text-slate-500">
                                  {totalVariantsCount} variantes
                                </span>
                              </div>
                            )}

                            {/* Precio y apertura de ficha */}
                            <div className="flex items-end justify-between gap-2">
                              <div className="flex items-baseline gap-2 flex-wrap">
                                <span className="font-display text-lg font-bold tabular-nums text-slate-950">
                                  {formatMoney(product.price, product.currency)}
                                </span>
                                {hasRealOffer && product.compareAtPrice && (
                                  <span className="text-xs text-slate-400 line-through tabular-nums">
                                    {formatMoney(product.compareAtPrice, product.currency)}
                                  </span>
                                )}
                              </div>

                              <span
                                className="inline-flex items-center gap-1 text-xs font-bold shrink-0"
                                style={{ color: settings.accentColorHex }}
                              >
                                <span>Ver ficha</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            /* VISTA 2: PANEL ADMINISTRATIVO EDITABLE */
            <CommerceCatalogAdminPanel
              categories={catalogState.categories}
              products={catalogState.products}
              settings={catalogState.settings}
              syncLabel={syncLabel}
              isSaving={isSaving}
              ownerInsights={ownerInsights}
              onSaveCategories={handleSaveCategories}
              onSaveProducts={handleSaveProducts}
              onSaveSettings={handleSaveSettings}
              onResetDefaults={() => void handleResetDefaults()}
              onPreviewProduct={(prod) => setSelectedProduct(prod)}
            />
          )}
        </div>

        {/* Barra flotante compacta del comparador */}
        {compareProducts.length > 0 && activeView === 'catalog' && (
          <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[62] rounded-2xl bg-slate-950/95 text-white border border-white/15 shadow-2xl px-3.5 py-2.5 flex items-center gap-3 backdrop-blur-md max-w-[calc(100vw-2rem)]">
            <div className="flex -space-x-2 shrink-0">
              {compareProducts.map((p) => (
                <img
                  key={p.id}
                  src={p.images[0]}
                  alt={p.name}
                  className="h-8 w-8 rounded-lg object-cover border border-slate-800"
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setIsCompareOpen(true)}
              style={{ backgroundColor: settings.accentColorHex }}
              className="h-8 px-3 rounded-lg text-xs font-bold text-white whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer"
            >
              <GitCompare className="h-3.5 w-3.5" />
              <span>Comparar ({compareProducts.length}/3)</span>
            </button>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              aria-label="Limpiar comparador"
              className="h-7 w-7 rounded-full hover:bg-white/15 text-white/75 flex items-center justify-center cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Ficha Individual de Producto */}
        <CommerceProductDetailModal
          product={selectedProduct}
          categories={catalogState.categories}
          allProducts={catalogState.products}
          settings={catalogState.settings}
          isFavorite={selectedProduct ? favoriteIds.includes(selectedProduct.id) : false}
          shareUrl={selectedProductShareUrl}
          hideDemoLabels={isPresentationMode}
          onToggleFavorite={handleToggleFavorite}
          onOpenAlert={(prod) => {
            setAlertTargetProduct(prod);
            setIsAlertOpen(true);
          }}
          onClose={() => setSelectedProduct(null)}
          onSelectProduct={(next) => setSelectedProduct(next)}
          onAddToCart={handleAddToCart}
        />

        {/* Vista Deslizable Tipo Historia / Reels */}
        <CommerceReelsViewerModal
          isOpen={isReelsOpen}
          products={catalogState.products}
          categories={catalogState.categories}
          settings={catalogState.settings}
          favoriteIds={favoriteIds}
          onClose={() => setIsReelsOpen(false)}
          onToggleFavorite={handleToggleFavorite}
          onOpenDetail={(prod) => setSelectedProduct(prod)}
          onQuickAdd={(prod, variants, unitPrice) =>
            handleAddToCart(prod, variants, 1, unitPrice)
          }
        />

        {/* QR y NFC Independiente por Negocio */}
        <CommerceQrShareModal
          isOpen={isQrShareOpen}
          profile={activeProfile}
          storeName={catalogState.settings.storeName}
          accentColorHex={catalogState.settings.accentColorHex}
          onClose={() => setIsQrShareOpen(false)}
        />

        {/* Comparador Rápido Lado a Lado */}
        <CommerceCompareModal
          isOpen={isCompareOpen}
          products={compareProducts}
          settings={catalogState.settings}
          onClose={() => setIsCompareOpen(false)}
          onRemoveProduct={handleToggleCompare}
          onClearAll={() => setCompareIds([])}
          onOpenDetail={(prod) => setSelectedProduct(prod)}
          onQuickAdd={handleQuickAddDefault}
        />

        {/* Alertas de Precio y Regreso de Stock */}
        <CommerceAlertModal
          isOpen={isAlertOpen}
          storeSlug={activeProfile.slug}
          accentColorHex={catalogState.settings.accentColorHex}
          targetProduct={alertTargetProduct}
          alerts={alerts.filter((a) => a.storeSlug === activeProfile.slug)}
          onClose={() => setIsAlertOpen(false)}
          onCreateAlert={handleCreateAlert}
          onDeleteAlert={handleDeleteAlert}
        />

        {/* Carrito de Compras / Cotización por WhatsApp */}
        <CommerceCatalogCartDrawer
          isOpen={isCartOpen}
          items={cartItems}
          products={catalogState.products}
          settings={catalogState.settings}
          onClose={() => setIsCartOpen(false)}
          onUpdateQty={handleUpdateCartQty}
          onUpdateVariant={handleUpdateCartVariant}
          onQuickAddProduct={handleQuickAddDefault}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={() => setCartItems([])}
        />
      </section>
    );
  });

NexoCommerceCatalogSection.displayName = 'NexoCommerceCatalogSection';
