export type CommerceAvailabilityStatus =
  | 'in_stock'
  | 'low_stock'
  | 'out_of_stock'
  | 'on_request';

export type CommerceAttentionMode =
  | 'cart_whatsapp'
  | 'direct_whatsapp'
  | 'quote_request';

export interface CommerceCategory {
  id: string;
  name: string;
  description: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface CommerceVariantOption {
  id: string;
  label: string;
  swatchHex?: string;
  priceDelta?: number;
  inStock?: boolean;
}

export interface CommerceVariantGroup {
  id: string;
  name: string; // e.g., "Color", "Talla", "Presentación", "Almacenamiento"
  options: CommerceVariantOption[];
}

export interface CommerceProductSpec {
  label: string;
  value: string;
}

export interface CommerceDescriptionSection {
  title: string;
  body: string;
}

export interface CommerceProduct {
  id: string;
  sku: string;
  name: string;
  shortDescription: string;
  descriptionSections: CommerceDescriptionSection[];
  categoryId: string;
  businessType: string;
  price: number;
  compareAtPrice?: number;
  currency: string;
  images: string[];
  highlights: string[];
  specs: CommerceProductSpec[];
  materialsOrComposition: string;
  dimensionsOrWeight: string;
  careOrUsage?: string;
  warrantyOrGuarantee?: string;
  deliveryNote?: string;
  variantGroups: CommerceVariantGroup[];
  stock: number;
  availabilityStatus: CommerceAvailabilityStatus;
  isFeatured: boolean;
  isOffer: boolean;
  isVisible: boolean;
  isDemoExample: boolean;
  relatedProductIds: string[];
  tags: string[];
  updatedAt: string;
}

export interface CommerceCatalogSettings {
  storeName: string;
  storeTagline: string;
  businessProfileLabel: string;
  attentionMode: CommerceAttentionMode;
  whatsappNumber: string;
  currency: string;
  accentColorHex: string;
  enableCart: boolean;
  showDemoNotice: boolean;
  shippingNote: string;
  pickupLocation: string;
}

export interface CommerceCartItem {
  cartKey: string;
  productId: string;
  quantity: number;
  selectedVariants: Record<string, string>;
  unitPrice: number;
}

export interface CommerceCatalogState {
  version: number;
  categories: CommerceCategory[];
  products: CommerceProduct[];
  settings: CommerceCatalogSettings;
  updatedAt: string;
}

export interface CommerceBundle {
  id: string;
  title: string;
  subtitle: string;
  productIds: string[];
  discountPct: number;
  badgeLabel?: string;
}

export type CommerceAlertType = 'price_drop' | 'restock';

export interface CommerceStockPriceAlert {
  id: string;
  storeSlug: string;
  productId: string;
  productName: string;
  alertType: CommerceAlertType;
  contact: string;
  createdAt: string;
}

export interface CommerceShowcaseProfile {
  slug: string;
  shortLabel: string;
  industryLabel: string;
  accentColorHex: string;
  pitchNote: string;
  useServerPersistence: boolean;
  defaultState: CommerceCatalogState;
  bundles: CommerceBundle[];
}

export interface CommerceAiDraftResult {
  name: string;
  shortDescription: string;
  descriptionTitle: string;
  descriptionBody: string;
  categoryId: string;
  businessType: string;
  suggestedPrice: number;
  suggestedCompareAtPrice?: number;
  highlights: string[];
  specs: CommerceProductSpec[];
  materialsOrComposition: string;
  dimensionsOrWeight: string;
  tags: string[];
}

