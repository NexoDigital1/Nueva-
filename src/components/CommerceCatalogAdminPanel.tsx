import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  FolderPlus,
  ImagePlus,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Star,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CommerceAiDraftResult,
  CommerceAvailabilityStatus,
  CommerceCatalogSettings,
  CommerceCategory,
  CommerceProduct,
  CommerceVariantGroup,
} from '../types/commerceCatalog.ts';
import { CommerceMagicProductCreator } from './CommerceMagicProductCreator.tsx';

export interface CommerceOwnerInsights {
  totalViews: number;
  totalCartAdds: number;
  favoritesCount: number;
  alertsCount: number;
  topProducts: Array<{
    id: string;
    name: string;
    views: number;
    cartAdds: number;
  }>;
}

interface CommerceCatalogAdminPanelProps {
  categories: CommerceCategory[];
  products: CommerceProduct[];
  settings: CommerceCatalogSettings;
  syncLabel: string;
  isSaving: boolean;
  ownerInsights?: CommerceOwnerInsights;
  onSaveCategories: (categories: CommerceCategory[]) => void;
  onSaveProducts: (products: CommerceProduct[]) => void;
  onSaveSettings: (settings: CommerceCatalogSettings) => void;
  onResetDefaults: () => void;
  onPreviewProduct: (product: CommerceProduct) => void;
}

type AdminSubTab = 'productos' | 'categorias' | 'configuracion';

function formatMoney(amount: number, currency = 'MXN'): string {
  try {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: currency === 'USD' ? 'USD' : 'MXN',
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `$${amount.toLocaleString('es-MX')}`;
  }
}

async function compressImageToDataUrl(file: File, maxDim = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = () => reject(new Error('IMAGE_LOAD_FAILED'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('FILE_READ_FAILED'));
    reader.readAsDataURL(file);
  });
}

function createEmptyProduct(defaultCategoryId: string, currency: string): CommerceProduct {
  const ts = Date.now();
  return {
    id: `prod-${ts}`,
    sku: `SKU-${String(ts).slice(-4)}`,
    name: '',
    shortDescription: '',
    descriptionSections: [
      {
        title: 'Acerca de este producto',
        body: '',
      },
    ],
    categoryId: defaultCategoryId,
    businessType: 'Comercio local',
    price: 0,
    compareAtPrice: undefined,
    currency,
    images: [],
    highlights: [''],
    specs: [{ label: '', value: '' }],
    materialsOrComposition: '',
    dimensionsOrWeight: '',
    careOrUsage: '',
    warrantyOrGuarantee: '',
    deliveryNote: '',
    variantGroups: [],
    stock: 10,
    availabilityStatus: 'in_stock',
    isFeatured: false,
    isOffer: false,
    isVisible: true,
    isDemoExample: false,
    relatedProductIds: [],
    tags: [],
    updatedAt: new Date().toISOString(),
  };
}

export const CommerceCatalogAdminPanel: React.FC<
  CommerceCatalogAdminPanelProps
> = ({
  categories,
  products,
  settings,
  syncLabel,
  isSaving,
  ownerInsights,
  onSaveCategories,
  onSaveProducts,
  onSaveSettings,
  onResetDefaults,
  onPreviewProduct,
}) => {
  const [subTab, setSubTab] = useState<AdminSubTab>('productos');
  const [search, setSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<CommerceProduct | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [isUploadingImg, setIsUploadingImg] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleteCatConfirmId, setDeleteCatConfirmId] = useState<string | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [settingsDraft, setSettingsDraft] = useState<CommerceCatalogSettings>(settings);
  const [settingsSavedFlag, setSettingsSavedFlag] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q)
    );
  }, [products, search]);

  const handleOpenNewProduct = () => {
    setIsCreatingNew(true);
    setUploadError('');
    setImageUrlInput('');
    setEditingProduct(
      createEmptyProduct(categories[0]?.id || 'cat-general', settings.currency)
    );
  };

  const handleAiDraftReady = async (
    draft: CommerceAiDraftResult,
    attachedImageDataUrl?: string
  ) => {
    setIsCreatingNew(true);
    setUploadError('');
    setImageUrlInput('');
    const base = createEmptyProduct(
      categories.some((c) => c.id === draft.categoryId)
        ? draft.categoryId
        : categories[0]?.id || 'cat-general',
      settings.currency
    );

    const images: string[] = [];
    if (attachedImageDataUrl) {
      try {
        const res = await fetch('/api/commerce-catalog/upload-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dataUrl: attachedImageDataUrl }),
        });
        if (res.ok) {
          const data = (await res.json()) as { imageUrl?: string };
          if (data.imageUrl) images.push(data.imageUrl);
        }
      } catch {
        images.push(attachedImageDataUrl);
      }
      if (images.length === 0) images.push(attachedImageDataUrl);
    }

    const price = Math.max(0, Number(draft.suggestedPrice) || 0);
    const compareRaw = Number(draft.suggestedCompareAtPrice) || 0;
    const compareAtPrice = compareRaw > price ? compareRaw : undefined;

    setEditingProduct({
      ...base,
      name: draft.name || '',
      shortDescription: draft.shortDescription || '',
      descriptionSections: [
        {
          title: draft.descriptionTitle || 'Acerca de este producto',
          body: draft.descriptionBody || '',
        },
      ],
      businessType: draft.businessType || settings.businessProfileLabel || base.businessType,
      price,
      compareAtPrice,
      isOffer: Boolean(compareAtPrice),
      images,
      highlights: Array.isArray(draft.highlights) ? draft.highlights.filter(Boolean) : [],
      specs: Array.isArray(draft.specs)
        ? draft.specs.filter((s) => s.label && s.value)
        : [],
      materialsOrComposition: draft.materialsOrComposition || '',
      dimensionsOrWeight: draft.dimensionsOrWeight || '',
      tags: Array.isArray(draft.tags) ? draft.tags.filter(Boolean) : [],
    });
  };

  const handleOpenEditProduct = (product: CommerceProduct) => {
    setIsCreatingNew(false);
    setUploadError('');
    setImageUrlInput('');
    setEditingProduct({
      ...product,
      images: [...product.images],
      highlights: [...product.highlights],
      specs: product.specs.map((s) => ({ ...s })),
      descriptionSections: product.descriptionSections.map((d) => ({ ...d })),
      variantGroups: product.variantGroups.map((vg) => ({
        ...vg,
        options: vg.options.map((o) => ({ ...o })),
      })),
      relatedProductIds: [...product.relatedProductIds],
    });
  };

  const handleSaveProductForm = () => {
    if (!editingProduct || !editingProduct.name.trim()) return;
    const compareValid =
      editingProduct.compareAtPrice !== undefined &&
      editingProduct.compareAtPrice > editingProduct.price;
    const normalized: CommerceProduct = {
      ...editingProduct,
      name: editingProduct.name.trim(),
      sku: editingProduct.sku.trim() || `SKU-${Date.now().toString().slice(-4)}`,
      shortDescription: editingProduct.shortDescription.trim(),
      compareAtPrice: compareValid ? editingProduct.compareAtPrice : undefined,
      isOffer: compareValid || editingProduct.isOffer,
      highlights: editingProduct.highlights.map((h) => h.trim()).filter(Boolean),
      specs: editingProduct.specs.filter((s) => s.label.trim() && s.value.trim()),
      descriptionSections: editingProduct.descriptionSections.filter(
        (d) => d.title.trim() || d.body.trim()
      ),
      variantGroups: editingProduct.variantGroups
        .filter((g) => g.name.trim())
        .map((g) => ({
          ...g,
          name: g.name.trim(),
          options: g.options.filter((o) => o.label.trim()),
        })),
      updatedAt: new Date().toISOString(),
    };

    if (isCreatingNew) {
      onSaveProducts([normalized, ...products]);
    } else {
      onSaveProducts(
        products.map((p) => (p.id === normalized.id ? normalized : p))
      );
    }
    setEditingProduct(null);
    setIsCreatingNew(false);
  };

  const handleDuplicateProduct = (product: CommerceProduct) => {
    const copy: CommerceProduct = {
      ...product,
      id: `prod-${Date.now()}`,
      sku: `${product.sku}-COPY`,
      name: `${product.name} (Copia)`,
      isDemoExample: false,
      updatedAt: new Date().toISOString(),
    };
    onSaveProducts([copy, ...products]);
  };

  const handleQuickToggle = (
    id: string,
    field: 'isVisible' | 'isFeatured'
  ) => {
    onSaveProducts(
      products.map((p) =>
        p.id === id
          ? { ...p, [field]: !p[field], updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const handleQuickStockChange = (id: string, delta: number) => {
    onSaveProducts(
      products.map((p) => {
        if (p.id !== id) return p;
        const nextStock = Math.max(0, p.stock + delta);
        const nextStatus: CommerceAvailabilityStatus =
          p.availabilityStatus === 'on_request'
            ? 'on_request'
            : nextStock === 0
              ? 'out_of_stock'
              : nextStock <= 5
                ? 'low_stock'
                : 'in_stock';
        return {
          ...p,
          stock: nextStock,
          availabilityStatus: nextStatus,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const handleConfirmDeleteProduct = (id: string) => {
    onSaveProducts(products.filter((p) => p.id !== id));
    setDeleteConfirmId(null);
  };

  const handleUploadImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;
    setIsUploadingImg(true);
    setUploadError('');
    try {
      const compressed = await compressImageToDataUrl(file);
      let finalUrl = compressed;
      try {
        const res = await fetch('/api/commerce-catalog/upload-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dataUrl: compressed }),
        });
        if (res.ok) {
          const data = (await res.json()) as { ok?: boolean; imageUrl?: string };
          if (data.ok && data.imageUrl) {
            finalUrl = data.imageUrl;
          }
        }
      } catch {
        // Respaldo local en Data URL si no hay conexión al servidor
      }
      setEditingProduct((prev) =>
        prev ? { ...prev, images: [...prev.images, finalUrl] } : null
      );
    } catch {
      setUploadError('No se pudo procesar la fotografía. Prueba con JPG o PNG.');
    } finally {
      setIsUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const clean = imageUrlInput.trim();
    if (!clean || !editingProduct) return;
    if (
      !clean.startsWith('/') &&
      !clean.startsWith('https://') &&
      !clean.startsWith('http://')
    ) {
      setUploadError('Ingresa una dirección web válida que empiece con https://');
      return;
    }
    setUploadError('');
    setEditingProduct((prev) =>
      prev ? { ...prev, images: [...prev.images, clean] } : null
    );
    setImageUrlInput('');
  };

  const handleAddCategory = () => {
    const name = newCatName.trim();
    if (!name) return;
    const cat: CommerceCategory = {
      id: `cat-${Date.now()}`,
      name,
      description: newCatDesc.trim(),
      sortOrder: categories.length + 1,
      isVisible: true,
    };
    onSaveCategories([...categories, cat]);
    setNewCatName('');
    setNewCatDesc('');
  };

  const handleSaveSettingsSubmit = () => {
    onSaveSettings(settingsDraft);
    setSettingsSavedFlag(true);
    window.setTimeout(() => setSettingsSavedFlag(false), 2200);
  };

  const addVariantGroup = () => {
    if (!editingProduct) return;
    const newGroup: CommerceVariantGroup = {
      id: `vg-${Date.now()}`,
      name: 'Color',
      options: [{ id: `opt-${Date.now()}`, label: 'Estándar', priceDelta: 0, inStock: true }],
    };
    setEditingProduct({
      ...editingProduct,
      variantGroups: [...editingProduct.variantGroups, newGroup],
    });
  };

  return (
    <div className="space-y-6">
      {/* Barra superior del panel administrativo */}
      <div className="rounded-2xl bg-slate-950 text-white p-4 sm:p-5 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono font-semibold text-cyan-400 uppercase tracking-wider">
              Panel Editable · Sin Programación
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-300">
              {isSaving ? 'Guardando cambios...' : syncLabel}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300">
            Todo lo que agregues, edites, ocultes o elimines se actualiza al instante en el catálogo público y se guarda de forma permanente.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="h-10 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restaurar ejemplos</span>
          </button>
          <button
            type="button"
            onClick={handleOpenNewProduct}
            style={{ backgroundColor: settings.accentColorHex }}
            className="h-10 px-4 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-95 transition-opacity"
          >
            <Plus className="h-4 w-4" />
            <span>Nuevo producto</span>
          </button>
        </div>
      </div>

      {/* Sub-navegación limpia */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {(
          [
            { id: 'productos', label: `Productos (${products.length})`, icon: Tag },
            { id: 'categorias', label: `Categorías (${categories.length})`, icon: FolderPlus },
            { id: 'configuracion', label: 'Configuración de tienda', icon: Settings },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSubTab(tab.id);
                if (tab.id === 'configuracion') setSettingsDraft(settings);
              }}
              className={`h-10 px-4 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                active
                  ? 'bg-slate-950 text-white'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUB-TAB 1: GESTIÓN DE PRODUCTOS */}
      {subTab === 'productos' && (
        <div className="space-y-4">
          {ownerInsights && (
            <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-display text-sm font-bold text-slate-950">
                    Resumen de interés real (este dispositivo)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Así ve el dueño qué productos atraen más atención antes de recibir mensajes en WhatsApp.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: 'Fichas abiertas', value: ownerInsights.totalViews },
                  { label: 'Agregados al carrito', value: ownerInsights.totalCartAdds },
                  { label: 'En favoritos', value: ownerInsights.favoritesCount },
                  { label: 'Alertas activas', value: ownerInsights.alertsCount },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5"
                  >
                    <div className="font-display text-2xl font-extrabold text-slate-950 tabular-nums leading-none">
                      {stat.value}
                    </div>
                    <div className="text-[11px] font-medium text-slate-600 mt-1">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>

              {ownerInsights.topProducts.length > 0 && (
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-slate-700">Más consultados:</span>
                  {ownerInsights.topProducts.map((tp) => (
                    <span
                      key={tp.id}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-[11px] font-medium"
                    >
                      {tp.name} · <strong className="tabular-nums">{tp.views}</strong> vistas
                      {tp.cartAdds > 0 ? ` · ${tp.cartAdds} carrito` : ''}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          <CommerceMagicProductCreator
            categories={categories}
            settings={settings}
            onDraftReady={(draft, img) => void handleAiDraftReady(draft, img)}
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar producto por nombre o SKU..."
              className="w-full sm:max-w-sm h-10 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:border-slate-900"
            />
            <span className="text-xs text-slate-500 font-mono">
              {products.filter((p) => p.isVisible).length} visibles ·{' '}
              {products.filter((p) => !p.isVisible).length} ocultos
            </span>
          </div>

          <div className="space-y-2.5">
            {filteredProducts.map((product) => {
              const catName =
                categories.find((c) => c.id === product.categoryId)?.name ||
                'Sin categoría';
              const hasOffer =
                product.compareAtPrice && product.compareAtPrice > product.price;
              return (
                <div
                  key={product.id}
                  className={`rounded-2xl border p-3.5 sm:p-4 bg-white flex flex-col sm:flex-row sm:items-center gap-4 transition-all ${
                    product.isVisible
                      ? 'border-slate-200'
                      : 'border-dashed border-slate-300 opacity-70 bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3.5 flex-1 min-w-0">
                    <img
                      src={
                        product.images[0] ||
                        '/src/assets/images/catalog_sneaker_main_1797755604906.jpg'
                      }
                      alt={product.name}
                      className="h-16 w-16 rounded-xl object-cover bg-[#F4F5F7] border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-bold text-slate-950 truncate">
                          {product.name}
                        </span>
                        {product.isFeatured && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                            Destacado
                          </span>
                        )}
                        {hasOffer && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold">
                            Oferta
                          </span>
                        )}
                        {!product.isVisible && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-600 text-[10px] font-bold">
                            Oculto
                          </span>
                        )}
                        {product.isDemoExample && (
                          <span className="px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 text-[10px] font-semibold">
                            Ejemplo
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                        <span>{catName}</span>
                        <span>·</span>
                        <span className="font-mono">{product.sku}</span>
                        <span>·</span>
                        <span className="font-bold text-slate-900 tabular-nums">
                          {formatMoney(product.price, product.currency)}
                        </span>
                        {hasOffer && product.compareAtPrice && (
                          <span className="line-through text-slate-400 tabular-nums">
                            {formatMoney(product.compareAtPrice, product.currency)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Controles rápidos de inventario y acciones */}
                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0">
                    <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 h-9">
                      <button
                        type="button"
                        onClick={() => handleQuickStockChange(product.id, -1)}
                        aria-label="Reducir inventario"
                        className="px-2 h-full hover:bg-slate-200 text-slate-700 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="px-2 text-xs font-mono font-bold tabular-nums text-slate-800">
                        {product.stock} pz
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuickStockChange(product.id, 1)}
                        aria-label="Aumentar inventario"
                        className="px-2 h-full hover:bg-slate-200 text-slate-700 cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleQuickToggle(product.id, 'isFeatured')}
                      title={product.isFeatured ? 'Quitar destacado' : 'Destacar producto'}
                      className={`h-9 w-9 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
                        product.isFeatured
                          ? 'bg-amber-50 border-amber-300 text-amber-600'
                          : 'bg-white border-slate-200 text-slate-400 hover:text-amber-600'
                      }`}
                    >
                      <Star className="h-4 w-4" fill={product.isFeatured ? 'currentColor' : 'none'} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickToggle(product.id, 'isVisible')}
                      title={product.isVisible ? 'Ocultar temporalmente' : 'Mostrar en catálogo'}
                      className={`h-9 w-9 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
                        product.isVisible
                          ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                          : 'bg-slate-900 border-slate-900 text-white'
                      }`}
                    >
                      {product.isVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => onPreviewProduct(product)}
                      className="h-9 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Ver ficha
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenEditProduct(product)}
                      className="h-9 px-3 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Editar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDuplicateProduct(product)}
                      title="Duplicar producto"
                      className="h-9 w-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(product.id)}
                      title="Eliminar producto"
                      className="h-9 w-9 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: GESTIÓN DE CATEGORÍAS */}
      {subTab === 'categorias' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-4 space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                Nombre de la nueva categoría
              </label>
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Ej. Accesorios, Refacciones..."
                className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
              />
            </div>
            <div className="md:col-span-6 space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                Descripción breve
              </label>
              <input
                type="text"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Ayuda al cliente a entender qué incluye esta sección"
                className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="button"
                onClick={handleAddCategory}
                style={{ backgroundColor: settings.accentColorHex }}
                className="w-full h-10 rounded-xl text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Crear</span>
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {categories.map((cat, idx) => {
              const count = products.filter((p) => p.categoryId === cat.id).length;
              return (
                <div
                  key={cat.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between"
                >
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={cat.name}
                      onChange={(e) =>
                        onSaveCategories(
                          categories.map((c) =>
                            c.id === cat.id ? { ...c, name: e.target.value } : c
                          )
                        )
                      }
                      className="h-9 rounded-lg border border-slate-300 px-3 text-sm font-bold text-slate-900"
                    />
                    <input
                      type="text"
                      value={cat.description}
                      onChange={(e) =>
                        onSaveCategories(
                          categories.map((c) =>
                            c.id === cat.id ? { ...c, description: e.target.value } : c
                          )
                        )
                      }
                      className="h-9 rounded-lg border border-slate-300 px-3 text-xs text-slate-600"
                    />
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-mono text-slate-500">
                      {count} prod.
                    </span>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => {
                        const next = [...categories];
                        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                        onSaveCategories(next.map((c, i) => ({ ...c, sortOrder: i + 1 })));
                      }}
                      className="h-8 w-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === categories.length - 1}
                      onClick={() => {
                        const next = [...categories];
                        [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                        onSaveCategories(next.map((c, i) => ({ ...c, sortOrder: i + 1 })));
                      }}
                      className="h-8 w-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveCategories(
                          categories.map((c) =>
                            c.id === cat.id ? { ...c, isVisible: !c.isVisible } : c
                          )
                        )
                      }
                      className="h-8 w-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
                    >
                      {cat.isVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      disabled={categories.length <= 1}
                      onClick={() => setDeleteCatConfirmId(cat.id)}
                      className="h-8 w-8 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 flex items-center justify-center disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: CONFIGURACIÓN DEL NEGOCIO Y MÉTODO DE ATENCIÓN */}
      {subTab === 'configuracion' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Nombre comercial de la tienda
              </label>
              <input
                type="text"
                value={settingsDraft.storeName}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, storeName: e.target.value })
                }
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Giro / perfil del negocio
              </label>
              <input
                type="text"
                value={settingsDraft.businessProfileLabel}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    businessProfileLabel: e.target.value,
                  })
                }
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
              />
            </div>
            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Descripción corta de la tienda
              </label>
              <input
                type="text"
                value={settingsDraft.storeTagline}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, storeTagline: e.target.value })
                }
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                WhatsApp de atención y pedidos
              </label>
              <input
                type="text"
                value={settingsDraft.whatsappNumber}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    whatsappNumber: e.target.value,
                  })
                }
                placeholder="Ej. 686 281 3710"
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm font-mono text-slate-900"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Método de atención principal
              </label>
              <select
                value={settingsDraft.attentionMode}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    attentionMode: e.target.value as CommerceCatalogSettings['attentionMode'],
                  })
                }
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm text-slate-900 bg-white"
              >
                <option value="cart_whatsapp">Carrito de compras + WhatsApp</option>
                <option value="direct_whatsapp">Compra directa por WhatsApp</option>
                <option value="quote_request">Solicitud de cotización</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Color de marca del cliente
              </label>
              <div className="flex items-center gap-2.5">
                <input
                  type="color"
                  value={settingsDraft.accentColorHex}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      accentColorHex: e.target.value,
                    })
                  }
                  className="h-10 w-14 rounded-lg border border-slate-300 cursor-pointer"
                />
                <span className="text-xs font-mono text-slate-600">
                  {settingsDraft.accentColorHex}
                </span>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Nota de envíos y entregas
              </label>
              <input
                type="text"
                value={settingsDraft.shippingNote}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, shippingNote: e.target.value })
                }
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={settingsDraft.enableCart}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, enableCart: e.target.checked })
                }
                className="h-4 w-4 accent-[#0284C7]"
              />
              <span>Habilitar carrito de compras</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={settingsDraft.showDemoNotice}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    showDemoNotice: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-[#0284C7]"
              />
              <span>Mostrar aviso de productos de ejemplo</span>
            </label>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
            {settingsSavedFlag && (
              <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                <Check className="h-4 w-4" />
                <span>Configuración guardada</span>
              </span>
            )}
            <button
              type="button"
              onClick={handleSaveSettingsSubmit}
              style={{ backgroundColor: settingsDraft.accentColorHex }}
              className="h-11 px-5 rounded-xl text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Guardar configuración</span>
            </button>
          </div>
        </div>
      )}

      {/* MODAL EDITOR COMPLETO DE PRODUCTO */}
      {editingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#060B16]/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5"
        >
          <div className="w-full max-w-4xl max-h-[92vh] bg-white text-slate-900 rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
              <h3 className="font-display text-lg font-bold text-slate-950">
                {isCreatingNew ? 'Crear nuevo producto' : `Editar: ${editingProduct.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="h-9 w-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
              {/* Información principal */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Nombre del producto *</label>
                  <input
                    type="text"
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                    placeholder="Ej. Tenis deportivos modelo Urbano"
                    className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Categoría</label>
                  <select
                    value={editingProduct.categoryId}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, categoryId: e.target.value })
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm bg-white"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">SKU / Código</label>
                  <input
                    type="text"
                    value={editingProduct.sku}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, sku: e.target.value })
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm font-mono"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Descripción breve (tarjeta)</label>
                  <textarea
                    rows={2}
                    value={editingProduct.shortDescription}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        shortDescription: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 p-3 text-sm resize-none"
                  />
                </div>
              </div>

              {/* Precios e inventario */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Precio actual</label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Precio anterior (oferta)</label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.compareAtPrice ?? ''}
                    placeholder="Opcional"
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        compareAtPrice: e.target.value
                          ? Math.max(0, Number(e.target.value) || 0)
                          : undefined,
                      })
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Existencias</label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.stock}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        stock: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                      })
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Disponibilidad</label>
                  <select
                    value={editingProduct.availabilityStatus}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        availabilityStatus: e.target.value as CommerceAvailabilityStatus,
                      })
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 px-2 text-xs bg-white"
                  >
                    <option value="in_stock">Disponible</option>
                    <option value="low_stock">Pocas piezas</option>
                    <option value="on_request">Bajo pedido</option>
                    <option value="out_of_stock">Agotado</option>
                  </select>
                </div>
              </div>

              {/* Fotografías */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold text-slate-900">
                    Fotografías del producto ({editingProduct.images.length})
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => void handleUploadImageFile(e)}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    disabled={isUploadingImg}
                    onClick={() => fileInputRef.current?.click()}
                    className="h-9 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>{isUploadingImg ? 'Subiendo...' : 'Subir foto desde dispositivo'}</span>
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="O pega la URL de una imagen (https://...)"
                    className="flex-1 h-9 rounded-xl border border-slate-300 px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="h-9 px-3 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
                  >
                    Añadir URL
                  </button>
                </div>

                {uploadError && (
                  <p className="text-xs text-rose-600">{uploadError}</p>
                )}

                <div className="flex flex-wrap gap-3">
                  {editingProduct.images.map((img, idx) => (
                    <div
                      key={`edit-img-${idx}`}
                      className="relative h-20 w-20 rounded-xl overflow-hidden border border-slate-300 bg-[#F4F5F7] group"
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      {idx === 0 && (
                        <span className="absolute bottom-0 inset-x-0 bg-slate-950/80 text-white text-[9px] font-bold text-center py-0.5">
                          Principal
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            images: editingProduct.images.filter((_, i) => i !== idx),
                          })
                        }
                        className="absolute top-1 right-1 h-5 w-5 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Descripción estructurada */}
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-900">
                    Apartados de descripción detallada
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct({
                        ...editingProduct,
                        descriptionSections: [
                          ...editingProduct.descriptionSections,
                          { title: '', body: '' },
                        ],
                      })
                    }
                    className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
                  >
                    + Añadir apartado
                  </button>
                </div>
                {editingProduct.descriptionSections.map((sec, idx) => (
                  <div key={`sec-${idx}`} className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/50">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={sec.title}
                        placeholder="Título del apartado"
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            descriptionSections: editingProduct.descriptionSections.map(
                              (s, i) => (i === idx ? { ...s, title: e.target.value } : s)
                            ),
                          })
                        }
                        className="flex-1 h-8 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-bold"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            descriptionSections: editingProduct.descriptionSections.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="text-rose-600 hover:bg-rose-50 px-2 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={sec.body}
                      placeholder="Redacta aquí la explicación detallada..."
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          descriptionSections: editingProduct.descriptionSections.map(
                            (s, i) => (i === idx ? { ...s, body: e.target.value } : s)
                          ),
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs resize-none"
                    />
                  </div>
                ))}
              </div>

              {/* Características y especificaciones */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-900">Características principales</label>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct({
                          ...editingProduct,
                          highlights: [...editingProduct.highlights, ''],
                        })
                      }
                      className="text-xs font-semibold text-sky-700 cursor-pointer"
                    >
                      + Añadir
                    </button>
                  </div>
                  {editingProduct.highlights.map((hl, idx) => (
                    <div key={`hl-${idx}`} className="flex gap-1.5">
                      <input
                        type="text"
                        value={hl}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            highlights: editingProduct.highlights.map((h, i) =>
                              i === idx ? e.target.value : h
                            ),
                          })
                        }
                        className="flex-1 h-8 rounded-lg border border-slate-300 px-2.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            highlights: editingProduct.highlights.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-slate-400 hover:text-rose-600 px-1 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-900">Especificaciones técnicas</label>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct({
                          ...editingProduct,
                          specs: [...editingProduct.specs, { label: '', value: '' }],
                        })
                      }
                      className="text-xs font-semibold text-sky-700 cursor-pointer"
                    >
                      + Añadir
                    </button>
                  </div>
                  {editingProduct.specs.map((sp, idx) => (
                    <div key={`sp-${idx}`} className="flex gap-1.5">
                      <input
                        type="text"
                        value={sp.label}
                        placeholder="Dato"
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            specs: editingProduct.specs.map((s, i) =>
                              i === idx ? { ...s, label: e.target.value } : s
                            ),
                          })
                        }
                        className="w-2/5 h-8 rounded-lg border border-slate-300 px-2 text-xs"
                      />
                      <input
                        type="text"
                        value={sp.value}
                        placeholder="Valor"
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            specs: editingProduct.specs.map((s, i) =>
                              i === idx ? { ...s, value: e.target.value } : s
                            ),
                          })
                        }
                        className="flex-1 h-8 rounded-lg border border-slate-300 px-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            specs: editingProduct.specs.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-slate-400 hover:text-rose-600 px-1 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Materiales y dimensiones */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Materiales / composición</label>
                  <textarea
                    rows={2}
                    value={editingProduct.materialsOrComposition}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        materialsOrComposition: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs resize-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Dimensiones / peso</label>
                  <textarea
                    rows={2}
                    value={editingProduct.dimensionsOrWeight}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        dimensionsOrWeight: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs resize-none"
                  />
                </div>
              </div>

              {/* Variantes */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-900">
                    Variantes (color, talla, presentación, capacidad)
                  </label>
                  <button
                    type="button"
                    onClick={addVariantGroup}
                    className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
                  >
                    + Agregar grupo de variantes
                  </button>
                </div>

                {editingProduct.variantGroups.map((group, gIdx) => (
                  <div key={group.id} className="rounded-xl border border-slate-200 p-3 space-y-2.5 bg-slate-50/60">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={group.name}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            variantGroups: editingProduct.variantGroups.map((g, i) =>
                              i === gIdx ? { ...g, name: e.target.value } : g
                            ),
                          })
                        }
                        placeholder="Ej. Color, Talla"
                        className="h-8 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-bold"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            variantGroups: editingProduct.variantGroups.map((g, i) =>
                              i === gIdx
                                ? {
                                    ...g,
                                    options: [
                                      ...g.options,
                                      {
                                        id: `opt-${Date.now()}`,
                                        label: '',
                                        priceDelta: 0,
                                        inStock: true,
                                      },
                                    ],
                                  }
                                : g
                            ),
                          })
                        }
                        className="text-xs font-semibold text-sky-700 cursor-pointer"
                      >
                        + Opción
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            variantGroups: editingProduct.variantGroups.filter(
                              (_, i) => i !== gIdx
                            ),
                          })
                        }
                        className="ml-auto text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      {group.options.map((opt, oIdx) => (
                        <div key={opt.id} className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={opt.label}
                            placeholder="Ej. Negro / Talla 27"
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                variantGroups: editingProduct.variantGroups.map((g, i) =>
                                  i === gIdx
                                    ? {
                                        ...g,
                                        options: g.options.map((o, j) =>
                                          j === oIdx ? { ...o, label: e.target.value } : o
                                        ),
                                      }
                                    : g
                                ),
                              })
                            }
                            className="flex-1 min-w-[120px] h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs"
                          />
                          <input
                            type="number"
                            value={opt.priceDelta || 0}
                            title="Ajuste de precio (+ o -)"
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                variantGroups: editingProduct.variantGroups.map((g, i) =>
                                  i === gIdx
                                    ? {
                                        ...g,
                                        options: g.options.map((o, j) =>
                                          j === oIdx
                                            ? { ...o, priceDelta: Number(e.target.value) || 0 }
                                            : o
                                        ),
                                      }
                                    : g
                                ),
                              })
                            }
                            className="w-20 h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs font-mono"
                          />
                          <label className="text-[11px] flex items-center gap-1 text-slate-600">
                            <input
                              type="checkbox"
                              checked={opt.inStock !== false}
                              onChange={(e) =>
                                setEditingProduct({
                                  ...editingProduct,
                                  variantGroups: editingProduct.variantGroups.map((g, i) =>
                                    i === gIdx
                                      ? {
                                          ...g,
                                          options: g.options.map((o, j) =>
                                            j === oIdx ? { ...o, inStock: e.target.checked } : o
                                          ),
                                        }
                                      : g
                                  ),
                                })
                              }
                            />
                            <span>Stock</span>
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingProduct({
                                ...editingProduct,
                                variantGroups: editingProduct.variantGroups.map((g, i) =>
                                  i === gIdx
                                    ? {
                                        ...g,
                                        options: g.options.filter((_, j) => j !== oIdx),
                                      }
                                    : g
                                ),
                              })
                            }
                            className="text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Banderas */}
              <div className="flex flex-wrap gap-5 pt-2 border-t border-slate-100">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.isFeatured}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#0284C7]"
                  />
                  <span>Producto destacado</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.isVisible}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isVisible: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#0284C7]"
                  />
                  <span>Visible en catálogo público</span>
                </label>
              </div>
            </div>

            <div className="px-5 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="h-10 px-4 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={!editingProduct.name.trim()}
                onClick={handleSaveProductForm}
                style={{ backgroundColor: settings.accentColorHex }}
                className="h-10 px-5 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>Guardar producto</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmación de eliminación de producto */}
      {deleteConfirmId && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2.5 text-rose-700">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <h4 className="font-display text-base font-bold">¿Eliminar este producto?</h4>
            </div>
            <p className="text-xs text-slate-600">
              Esta acción quitará el producto del catálogo público de inmediato y se guardará el cambio.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="h-9 px-3.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleConfirmDeleteProduct(deleteConfirmId)}
                className="h-9 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmación de eliminación de categoría */}
      {deleteCatConfirmId && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2.5 text-rose-700">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <h4 className="font-display text-base font-bold">¿Eliminar esta categoría?</h4>
            </div>
            <p className="text-xs text-slate-600">
              Los productos asociados pasarán automáticamente a la primera categoría disponible para evitar pérdida de datos.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteCatConfirmId(null)}
                className="h-9 px-3.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const remaining = categories.filter((c) => c.id !== deleteCatConfirmId);
                  if (remaining.length > 0) {
                    const fallbackId = remaining[0].id;
                    onSaveProducts(
                      products.map((p) =>
                        p.categoryId === deleteCatConfirmId ? { ...p, categoryId: fallbackId } : p
                      )
                    );
                    onSaveCategories(remaining);
                  }
                  setDeleteCatConfirmId(null);
                }}
                className="h-9 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmación para restaurar ejemplos */}
      {resetConfirmOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2.5 text-amber-700">
              <RotateCcw className="h-5 w-5 shrink-0" />
              <h4 className="font-display text-base font-bold">¿Restaurar catálogo de ejemplo?</h4>
            </div>
            <p className="text-xs text-slate-600">
              Se volverán a cargar los productos de demostración (Calzado, Cuidado Personal y Electrónica) y se perderán los cambios personalizados.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="h-9 px-3.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDefaults();
                  setResetConfirmOpen(false);
                }}
                className="h-9 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                Restaurar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
