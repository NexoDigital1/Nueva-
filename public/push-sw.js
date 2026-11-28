/* eslint-disable no-restricted-globals */
// Service Worker especializado para Notificaciones Push de Nuevos Leads — NEXO DIGITAL MEXICALI

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

function buildNotificationOptions(payload) {
  const title =
    payload.title || '🔔 Nuevo Lead Captado · NEXO DIGITAL MEXICALI';
  const body =
    payload.body ||
    'Un comercio en Mexicali acaba de solicitar una propuesta comercial.';
  const icon = payload.icon || '/pwa-192x192.png';
  const badge = payload.badge || '/pwa-192x192.png';
  const tag = payload.tag || `nexo-lead-${Date.now()}`;
  const data = payload.data || {
    url: '/?admin=prospectos',
    leadId: payload.leadId || null,
    timestamp: new Date().toISOString(),
  };

  return {
    title,
    options: {
      body,
      icon,
      badge,
      tag,
      renotify: true,
      requireInteraction: false,
      vibrate: [180, 90, 180],
      data,
      actions: [
        {
          action: 'open_crm',
          title: 'Abrir CRM de Prospectos',
        },
        {
          action: 'dismiss',
          title: 'Cerrar',
        },
      ],
    },
  };
}

// 1. Escuchar eventos Web Push estándar (VAPID) enviados desde el servidor backend
self.addEventListener('push', (event) => {
  let payload = {};
  if (event.data) {
    try {
      payload = event.data.json();
    } catch {
      payload = {
        title: '🔔 Nuevo Lead Captado · NEXO DIGITAL',
        body: event.data.text(),
      };
    }
  }

  const { title, options } = buildNotificationOptions(payload);

  event.waitUntil(
    (async () => {
      await self.registration.showNotification(title, options);
      const clientList = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      });
      for (const client of clientList) {
        client.postMessage({
          type: 'PUSH_NOTIFICATION_RECEIVED',
          payload: {
            title,
            body: options.body,
            data: options.data,
          },
        });
      }
    })()
  );
});

// 2. Escuchar mensajes directos desde el cliente (canal en tiempo real SSE / prueba administrativa)
self.addEventListener('message', (event) => {
  if (!event.data) return;

  if (event.data.type === 'SHOW_LEAD_NOTIFICATION') {
    const payload = event.data.payload || {};
    const { title, options } = buildNotificationOptions(payload);
    event.waitUntil(self.registration.showNotification(title, options));
  }
});

// 3. Al hacer clic en la notificación del sistema, enfocar la app y abrir el CRM de Prospectos
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'dismiss') {
    return;
  }

  const notificationData = event.notification.data || {};
  const targetUrl = notificationData.url || '/?admin=prospectos';

  event.waitUntil(
    (async () => {
      const windowClients = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      });

      for (const client of windowClients) {
        if ('focus' in client) {
          await client.focus();
          client.postMessage({
            type: 'OPEN_ADMIN_CRM_FROM_NOTIFICATION',
            leadId: notificationData.leadId || null,
            lead: notificationData.lead || null,
          });
          return;
        }
      }

      if (self.clients.openWindow) {
        await self.clients.openWindow(targetUrl);
      }
    })()
  );
});
