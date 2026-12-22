import type { NexoCampaign } from '../types/campaigns.ts';

const ACTIVE_UTM_STORAGE_KEY = 'nexo_active_utm_campaign_v1';
const TRACKED_SESSION_PREFIX = 'nexo_tracked_visit_v1_';

export const DEFAULT_PUBLIC_APP_URL =
  'https://ais-pre-5otjsj5dwi6h6udt2gkhon-77939428326.us-east1.run.app';

export function resolveCampaignBaseUrl(): string {
  if (
    typeof window !== 'undefined' &&
    window.location.origin &&
    !window.location.origin.includes('localhost') &&
    !window.location.origin.includes('127.0.0.1') &&
    !window.location.origin.includes('ais-dev-')
  ) {
    return window.location.origin;
  }
  return DEFAULT_PUBLIC_APP_URL;
}

export function buildCampaignUrl(
  campaign: Pick<
    NexoCampaign,
    'targetSection' | 'storeSlug' | 'utmSource' | 'utmMedium' | 'utmCampaign'
  >,
  baseUrl?: string
): string {
  const origin = (baseUrl || resolveCampaignBaseUrl()).replace(/\/+$/, '');
  const url = new URL(`${origin}/`);
  if (campaign.targetSection === 'catalogo-commerce-360' && campaign.storeSlug) {
    url.searchParams.set('catalogo', campaign.storeSlug);
  }
  url.searchParams.set('utm_source', campaign.utmSource);
  url.searchParams.set('utm_medium', campaign.utmMedium);
  url.searchParams.set('utm_campaign', campaign.utmCampaign);
  if (campaign.targetSection && campaign.targetSection !== 'inicio') {
    url.hash = campaign.targetSection;
  }
  return url.toString();
}

export function getActiveUtmCampaign(): string | null {
  try {
    return sessionStorage.getItem(ACTIVE_UTM_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function captureAndTrackInitialCampaignVisit(): void {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const utmCampaign = (params.get('utm_campaign') || '').trim().toLowerCase();
    if (!utmCampaign) return;

    sessionStorage.setItem(ACTIVE_UTM_STORAGE_KEY, utmCampaign);

    const sessionKey = `${TRACKED_SESSION_PREFIX}${utmCampaign}`;
    if (sessionStorage.getItem(sessionKey)) return;
    sessionStorage.setItem(sessionKey, '1');

    void fetch('/api/campaigns/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ utmCampaign, event: 'visit' }),
      keepalive: true,
    }).catch(() => {
      // Fallo silencioso sin afectar la experiencia del visitante
    });
  } catch {
    // Ignorar si sessionStorage no está disponible
  }
}

export function trackCampaignEvent(
  event: 'lead' | 'whatsapp',
  explicitCampaign?: string
): void {
  try {
    const utmCampaign = explicitCampaign || getActiveUtmCampaign();
    if (!utmCampaign) return;
    void fetch('/api/campaigns/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ utmCampaign, event }),
      keepalive: true,
    }).catch(() => {
      // Fallo silencioso
    });
  } catch {
    // Ignorar
  }
}
