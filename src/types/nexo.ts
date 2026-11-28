export interface ServiceItem {
  id: string;
  index: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl?: string;
  features: string[];
  clarification?: string;
  enabled: boolean;
}

export interface DemoCatalogItem {
  id: string;
  name: string;
  category: string;
  description: string;
  examplePrice: string;
  availability: string;
  tag: string;
  imageUrl?: string;
  durationOrSpec?: string;
  includesList?: string[];
  sellingPointTooltip?: string;
}

export interface DemoGalleryWorkItem {
  id: string;
  imageUrl: string;
  title: string;
  colonia: string;
  timeAgo: string;
  description?: string;
  highlightSpec?: string;
}

export interface DemoCustomerReview {
  id: string;
  clientName: string;
  colonia: string;
  serviceName: string;
  comment: string;
}

export type MiniAppLayoutDensity =
  | 'editorial-2col'
  | 'boutique-grid'
  | 'compact-menu';

export type MiniAppCardTheme =
  | 'obsidian-gold'
  | 'pearl-executive'
  | 'border-chrome';

export type MiniAppSeasonalPaletteId =
  | 'clasico-oro'
  | 'navidad-rojo'
  | 'patrio-mexico'
  | 'buen-fin-rojo'
  | 'san-valentin-rosa'
  | 'ejecutivo-azul'
  | 'color-libre';

export interface MiniAppMasterStyleConfig {
  styleName: string;
  layoutDensity: MiniAppLayoutDensity;
  cardTheme: MiniAppCardTheme;
  showQuickInlineEditBar: boolean;
  showIncludesChecklist: boolean;
  showDurationOrSpec: boolean;
  showWhatsappLivePreview: boolean;
  seasonalPaletteId?: MiniAppSeasonalPaletteId;
  primaryAccentHex?: string;
  secondaryAccentHex?: string;
  seasonalBannerText?: string;
}

export interface DemoBusinessConfig {
  id: string;
  badge: string;
  name: string;
  categoryLabel: string;
  tagline: string;
  description: string;
  heroImage: string;
  schedule: string;
  fictionalLocation: string;
  whatsappDemoNumber: string;
  primaryActionLabel: string;
  specialties: string[];
  categories: string[];
  catalog: DemoCatalogItem[];
  enabled: boolean;
  neighborhood?: string;
  mexicaliClimateNote?: string;
  liveStatusText?: string;
  responseTimeText?: string;
  coverageZones?: string[];
  customField1Label?: string;
  customField1Options?: string[];
  customField2Label?: string;
  customField2Placeholder?: string;
  layoutStyleOverride?: MiniAppLayoutDensity;
  cardThemeOverride?: MiniAppCardTheme;
  seasonalPaletteId?: MiniAppSeasonalPaletteId;
  primaryAccentHex?: string;
  secondaryAccentHex?: string;
  seasonalBannerText?: string;
  ownerProfile?: {
    name: string;
    role: string;
    message: string;
  };
  gallery?: DemoGalleryWorkItem[];
  reviews?: DemoCustomerReview[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface EducationalTopic {
  id: string;
  number: string;
  title: string;
  summary: string;
  mexicaliExample: string;
  keyTakeaways: string[];
}

export interface BusinessVerticalPlaybook {
  id: string;
  verticalName: string;
  shortLabel: string;
  mexicaliZones: string;
  clientPainPoint: string;
  recommendedPackage: string;
  recommendedServiceCodes: string[];
  whyItWorks: string;
  qrNfcApplication: string;
  whatsappFollowUpTemplate: string;
  followUpStatus:
    | 'alta_demanda'
    | 'prioritario_temporada'
    | 'activo_prospeccion'
    | 'seguimiento_continuo';
  internalFollowUpNotes: string;
  enabled: boolean;
}

export interface LeadSubmission {
  id: string;
  createdAt: string;
  businessName: string;
  contactName: string;
  businessType: string;
  productsOrServices: string;
  phoneOrWhatsapp: string;
  interestedSolution: string;
  needDescription: string;
  source: 'form' | 'demo_request' | 'nexo_ai';
  status: 'nuevo' | 'en_revision' | 'atendido';
  recommendedServices?: string[];
  followUpNotes?: string;
  nextFollowUpAction?: string;
}

export interface PlatformModules {
  services: boolean;
  growthPackage: boolean;
  demosLab: boolean;
  nexoAi: boolean;
  education: boolean;
  leadCapture: boolean;
}

export interface SectionHeadingsConfig {
  servicesKicker: string;
  servicesTitle: string;
  servicesSubtitle: string;
  nexoConnectKicker: string;
  nexoConnectTitle: string;
  nexoConnectSubtitle: string;
  nexoConnectQrTitle: string;
  nexoConnectQrBody: string;
  nexoConnectNfcTitle: string;
  nexoConnectNfcBody: string;
  nexoConnectTechnicalNote: string;
  demosKicker: string;
  demosTitle: string;
  demosSubtitle: string;
  educationKicker: string;
  educationTitle: string;
  educationSubtitle: string;
  leadCaptureKicker: string;
  leadCaptureTitle: string;
  leadCaptureSubtitle: string;
  footerDisclaimer: string;
}

export interface PwaConfig {
  appName: string;
  shortName: string;
  description: string;
  themeColor: string;
  backgroundColor: string;
  iconUrl: string;
  appleTouchIconUrl?: string;
  displayMode: 'standalone' | 'minimal-ui' | 'fullscreen';
}

export type HighContrastPresetId =
  | 'standard'
  | 'solar-daylight'
  | 'obsidian-gold-aaa'
  | 'custom';

export interface HighContrastConfig {
  enabled: boolean;
  preset: HighContrastPresetId;
  canvasBgColor: string;
  canvasTextColor: string;
  cardBgColor: string;
  cardTextColor: string;
  accentGoldColor: string;
  accentChromeColor: string;
  enforceBoldBorders: boolean;
  enhanceFocusRings: boolean;
}

export interface SocialPromotionLinksConfig {
  googleReviewsUrl: string;
  googleMapsUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
  promotionBadgeText: string;
}

export interface PlatformConfig {
  brandName: string;
  cityLabel: string;
  slogan: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroImageUrl: string;
  heroVideoUrl?: string;
  showcaseVideoUrl?: string;
  showcaseVideoPosterUrl?: string;
  showcaseVideoTitle?: string;
  showcaseVideoSubtitle?: string;
  nfcQrImageUrl: string;
  officialWhatsapp: string; // Empty string = Configuración pendiente
  contactEmail: string;
  socialLinks?: SocialPromotionLinksConfig;
  growthPackageTitle: string;
  growthPackageSubtitle: string;
  growthPackageSectionTitle: string;
  growthPackageSectionBody: string;
  growthPackageSecondaryBody: string;
  growthPackagePriceNote: string;
  growthPackageFeatures: string[];
  sectionHeadings: SectionHeadingsConfig;
  services: ServiceItem[];
  demos: DemoBusinessConfig[];
  businessPlaybooks: BusinessVerticalPlaybook[];
  faqs: FaqItem[];
  educationalTopics: EducationalTopic[];
  modules: PlatformModules;
  aiKnowledgeNotes: string;
  pwaConfig?: PwaConfig;
  highContrastConfig?: HighContrastConfig;
  miniAppMasterStyle?: MiniAppMasterStyleConfig;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  detectedBusinessType?: string;
  suggestedFollowUps?: string[];
  mode?: 'LIVE_AI' | 'DEMO_FALLBACK';
}

export interface BusinessAnalysisResult {
  businessType: string;
  recommendedSolutionTitle: string;
  whyItFits: string;
  includedModules: string[];
  qrNfcStrategy: string;
  aiAssistantRole: string;
  nextStepSummary: string;
  mode: 'LIVE_AI' | 'DEMO_FALLBACK';
}

export interface BusinessContextualizerProfile {
  businessType: string;
  personaTitle: string;
  personaBadge: string;
  industryNeeds: string[];
  strategicFocus: string;
  systemPersonaPrompt: string;
  welcomeGreeting: string;
  tailoredQuestions: string[];
  mode: 'LIVE_AI' | 'DEMO_FALLBACK';
}

