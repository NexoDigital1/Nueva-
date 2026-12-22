export type VirtualStoreCurrency = 'MXN' | 'USD';

export type VirtualStoreChannelType = 'whatsapp' | 'email';

export interface VirtualStoreTheme {
  accentHex: string;
  accentHoverHex: string;
  accentSoftHex: string;
  canvasHex: string;
  surfaceHex: string;
  inkHex: string;
}

export interface VirtualStoreDeliveryMethod {
  id: string;
  label: string;
  description: string;
  fee: number;
  freeAbove?: number;
  etaLabel: string;
  requiresAddress: boolean;
  pickupLocation?: string;
}

export interface VirtualStoreConfig {
  storeId: string;
  slug: string;
  brandName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  heroCtaLabel: string;
  storyEyebrow: string;
  storyTitle: string;
  storyBody: string;
  storyPoints: { label: string; detail: string }[];
  announcement?: string;
  cityLabel: string;
  currency: VirtualStoreCurrency;
  contactChannel: VirtualStoreChannelType;
  whatsappNumber: string;
  email: string;
  supportHours: string;
  demoNotice: string;
  paymentNote: string;
  theme: VirtualStoreTheme;
}

export interface VirtualStoreCategory {
  id: string;
  name: string;
  description: string;
}

export interface VirtualStoreVariantOption {
  id: string;
  label: string;
  priceDelta: number;
  stock?: number;
  swatchHex?: string;
}

export interface VirtualStoreVariantGroup {
  id: string;
  name: string;
  options: VirtualStoreVariantOption[];
}

export interface VirtualStoreProduct {
  id: string;
  sku: string;
  categoryId: string;
  name: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  featured: boolean;
  badge?: string;
  stock: number;
  variantGroups: VirtualStoreVariantGroup[];
  details: string[];
  leadTime?: string;
}

export interface VirtualStoreCartItem {
  lineId: string;
  productId: string;
  sku: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  selectedVariants: Record<string, { optionId: string; label: string; priceDelta: number }>;
  variantSummary: string;
  maxStock: number;
}

export interface VirtualStoreBuyerInfo {
  fullName: string;
  phone: string;
  email: string;
  address?: string;
  neighborhood?: string;
  city?: string;
  postalCode?: string;
  reference?: string;
  notes?: string;
}

export interface VirtualStoreOrderItem {
  productId: string;
  sku: string;
  name: string;
  image: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  variantSummary: string;
  selectedVariants: Record<string, { optionId: string; label: string; priceDelta: number }>;
}

export type VirtualStoreOrderStatus = 'confirmado' | 'en_preparacion' | 'enviado' | 'entregado';

export interface VirtualStoreOrder {
  orderCode: string;
  receiptToken: string;
  storeId: string;
  status: VirtualStoreOrderStatus;
  currency: VirtualStoreCurrency;
  items: VirtualStoreOrderItem[];
  subtotal: number;
  deliveryFee: number;
  freeShippingApplied: boolean;
  total: number;
  deliveryMethod: {
    id: string;
    label: string;
    etaLabel: string;
    requiresAddress: boolean;
    pickupLocation?: string;
  };
  buyer: VirtualStoreBuyerInfo;
  dispatchChannel: VirtualStoreChannelType;
  dispatchUrl: string;
  summaryText: string;
  demoOrder: true;
  createdAt: string;
}

export interface VirtualStorePublicState {
  config: VirtualStoreConfig;
  categories: VirtualStoreCategory[];
  products: VirtualStoreProduct[];
  deliveryMethods: VirtualStoreDeliveryMethod[];
  updatedAt: string;
}

export interface VirtualStoreDiskState extends VirtualStorePublicState {
  orders: VirtualStoreOrder[];
  nextOrderSeq: number;
}

export interface CreateVirtualStoreOrderPayload {
  items: Array<{
    productId: string;
    quantity: number;
    selectedVariantOptionIds: Record<string, string>;
  }>;
  deliveryMethodId: string;
  buyer: VirtualStoreBuyerInfo;
}
