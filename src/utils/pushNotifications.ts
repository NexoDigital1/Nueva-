export interface PushNotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  leadId?: string;
  isTest?: boolean;
  data?: {
    url?: string;
    leadId?: string;
    lead?: unknown;
    timestamp?: string;
  };
}

export interface PushSubscriptionStatusResponse {
  ok: boolean;
  publicKey: string;
  subscribedDevicesCount: number;
  subscriptions: Array<{
    id: string;
    deviceLabel: string;
    mode: 'web-push' | 'service-worker-local';
    createdAt: string;
    lastNotifiedAt?: string;
  }>;
  history: Array<{
    id: string;
    sentAt: string;
    title: string;
    body: string;
    leadId: string;
    businessName: string;
    businessType: string;
    deliveredDevices: number;
    isTest?: boolean;
  }>;
}

const ADMIN_PUSH_ENABLED_KEY = 'nexo_admin_push_enabled_v1';
const ADMIN_PUSH_DEVICE_ID_KEY = 'nexo_admin_push_device_id_v1';
const ADMIN_PUSH_SOUND_KEY = 'nexo_admin_push_sound_v1';

export function getOrCreateAdminDeviceId(): string {
  try {
    const existing = localStorage.getItem(ADMIN_PUSH_DEVICE_ID_KEY);
    if (existing) return existing;
    const created = `admin-dev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    localStorage.setItem(ADMIN_PUSH_DEVICE_ID_KEY, created);
    return created;
  } catch {
    return `admin-dev-${Date.now()}`;
  }
}

export function isAdminPushEnabledLocally(): boolean {
  try {
    return localStorage.getItem(ADMIN_PUSH_ENABLED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setAdminPushEnabledLocally(enabled: boolean): void {
  try {
    localStorage.setItem(ADMIN_PUSH_ENABLED_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignorar error de almacenamiento
  }
}

export function isAdminPushSoundEnabled(): boolean {
  try {
    const val = localStorage.getItem(ADMIN_PUSH_SOUND_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

export function setAdminPushSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(ADMIN_PUSH_SOUND_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignorar error de almacenamiento
  }
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export async function ensurePushServiceWorkerRegistered(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }

  try {
    const existingRegs = await navigator.serviceWorker.getRegistrations();
    const pushReg = existingRegs.find((reg) =>
      reg.active?.scriptURL.includes('push-sw.js')
    );
    if (pushReg) {
      return pushReg;
    }

    const reg = await navigator.serviceWorker.register('/push-sw.js', {
      scope: '/',
    });
    await navigator.serviceWorker.ready;
    return reg;
  } catch {
    try {
      const readyReg = await navigator.serviceWorker.ready;
      return readyReg;
    } catch {
      return null;
    }
  }
}

export async function subscribeAdminDeviceToPush(
  deviceLabel?: string
): Promise<{
  ok: boolean;
  mode: 'web-push' | 'service-worker-local';
  permission: NotificationPermission | 'unsupported';
  subscriptionId?: string;
  subscribedDevicesCount?: number;
  message: string;
}> {
  const reg = await ensurePushServiceWorkerRegistered();
  const deviceId = getOrCreateAdminDeviceId();

  let permission: NotificationPermission | 'unsupported' =
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported';

  if (permission === 'default' && 'Notification' in window) {
    try {
      permission = await Notification.requestPermission();
    } catch {
      permission = Notification.permission;
    }
  }

  const statusRes = await fetch('/api/push/status');
  const statusData = (await statusRes.json()) as PushSubscriptionStatusResponse;
  const publicKey = statusData.publicKey;

  let webPushSub: PushSubscription | null = null;

  if (
    reg &&
    'pushManager' in reg &&
    permission === 'granted' &&
    publicKey
  ) {
    try {
      webPushSub = await reg.pushManager.getSubscription();
      if (!webPushSub) {
        const appServerKey = urlBase64ToUint8Array(publicKey);
        webPushSub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: appServerKey.buffer as ArrayBuffer,
        });
      }
    } catch {
      // Si el navegador está en un iframe de previsualización o sin relay externo, usamos el Service Worker local en tiempo real
      webPushSub = null;
    }
  }

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const detectedPlatform = /iPhone|iPad|iPod/i.test(ua)
    ? 'iPhone / iOS'
    : /Android/i.test(ua)
      ? 'Android Mobile'
      : /Mac/i.test(ua)
        ? 'MacOS Desktop'
        : /Win/i.test(ua)
          ? 'Windows Desktop'
          : 'Navegador Web';

  const finalLabel =
    deviceLabel?.trim() || `Admin NEXO · ${detectedPlatform}`;

  const subscribeRes = await fetch('/api/push/subscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      subscription: webPushSub ? webPushSub.toJSON() : undefined,
      deviceId,
      deviceLabel: finalLabel,
      mode: webPushSub ? 'web-push' : 'service-worker-local',
    }),
  });

  const subJson = (await subscribeRes.json()) as {
    ok: boolean;
    subscriptionId: string;
    subscribedDevicesCount: number;
  };

  setAdminPushEnabledLocally(true);

  return {
    ok: Boolean(subJson.ok),
    mode: webPushSub ? 'web-push' : 'service-worker-local',
    permission,
    subscriptionId: subJson.subscriptionId,
    subscribedDevicesCount: subJson.subscribedDevicesCount,
    message:
      permission === 'granted'
        ? 'Notificaciones Push con Service Worker activadas en este dispositivo.'
        : 'Alertas en tiempo real de nuevos leads activadas para este dispositivo administrador.',
  };
}

export async function unsubscribeAdminDeviceFromPush(): Promise<{
  ok: boolean;
  subscribedDevicesCount: number;
}> {
  const deviceId = getOrCreateAdminDeviceId();
  let endpointOrId = deviceId;

  try {
    const reg = await ensurePushServiceWorkerRegistered();
    if (reg && 'pushManager' in reg) {
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        endpointOrId = sub.endpoint;
        await sub.unsubscribe();
      }
    }
  } catch {
    // Ignorar errores al desuscribir en el navegador
  }

  setAdminPushEnabledLocally(false);

  const res = await fetch('/api/push/unsubscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ endpointOrId }),
  });
  const data = (await res.json()) as {
    ok: boolean;
    subscribedDevicesCount: number;
  };
  return data;
}

export function playLeadAlertChime(): void {
  if (!isAdminPushSoundEnabled() || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [587.33, 880]; // D5 -> A5 acorde ejecutivo limpio
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);

      gain.gain.setValueAtTime(0.001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.3);
    });
  } catch {
    // Ignorar si el navegador bloquea AudioContext sin interacción previa
  }
}

export async function triggerServiceWorkerLeadNotification(
  payload: PushNotificationPayload
): Promise<boolean> {
  playLeadAlertChime();

  try {
    const reg = await ensurePushServiceWorkerRegistered();
    if (
      reg &&
      typeof Notification !== 'undefined' &&
      Notification.permission === 'granted'
    ) {
      if (reg.active) {
        reg.active.postMessage({
          type: 'SHOW_LEAD_NOTIFICATION',
          payload,
        });
        return true;
      }
      await reg.showNotification(payload.title, {
        body: payload.body,
        icon: payload.icon || '/pwa-192x192.png',
        badge: payload.badge || '/pwa-192x192.png',
        tag: payload.tag || `nexo-lead-${Date.now()}`,
        data: payload.data,
      });
      return true;
    }
  } catch {
    // Fallback si Notification API está restringida por iframe
  }
  return false;
}
