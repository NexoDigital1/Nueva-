export type NexoCampaignChannel =
  | 'meta_ads'
  | 'tiktok_reels'
  | 'whatsapp'
  | 'qr_nfc'
  | 'google';

export type NexoCampaignStatus = 'activa' | 'pausada' | 'borrador';

export type NexoCampaignTargetSection =
  | 'inicio'
  | 'catalogo-commerce-360'
  | 'demostraciones'
  | 'simulador-nfc'
  | 'paquete'
  | 'propuesta';

export interface NexoCampaignMetrics {
  visits: number;
  leads: number;
  whatsappClicks: number;
  lastActivityAt?: string;
}

export interface NexoCampaign {
  id: string;
  name: string;
  channel: NexoCampaignChannel;
  status: NexoCampaignStatus;
  objective: string;
  targetSection: NexoCampaignTargetSection;
  storeSlug?: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  audienceNote: string;
  dailyBudgetNote: string;
  headline: string;
  primaryCopy: string;
  videoHookScript: string;
  ctaLabel: string;
  whatsappMessage: string;
  shortUrl?: string;
  metrics: NexoCampaignMetrics;
  createdAt: string;
  updatedAt: string;
}

export interface NexoCampaignsState {
  version: number;
  campaigns: NexoCampaign[];
  updatedAt: string;
}
