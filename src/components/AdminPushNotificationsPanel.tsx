import React, { useEffect, useState } from 'react';
import {
  Bell,
  BellOff,
  BellRing,
  CheckCircle2,
  Clock,
  RefreshCw,
  Send,
  ShieldCheck,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ensurePushServiceWorkerRegistered,
  isAdminPushEnabledLocally,
  isAdminPushSoundEnabled,
  type PushSubscriptionStatusResponse,
  setAdminPushSoundEnabled,
  subscribeAdminDeviceToPush,
  triggerServiceWorkerLeadNotification,
  unsubscribeAdminDeviceFromPush,
} from '../utils/pushNotifications.ts';

interface AdminPushNotificationsPanelProps {
  onTestLeadReceived?: () => void;
}

export const AdminPushNotificationsPanel: React.FC<
  AdminPushNotificationsPanelProps
> = ({ onTestLeadReceived }) => {
  const [swReady, setSwReady] = useState<boolean>(false);
  const [permissionState, setPermissionState] = useState<
    NotificationPermission | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });
  const [isSubscribedLocally, setIsSubscribedLocally] = useState<boolean>(() =>
    isAdminPushEnabledLocally()
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    isAdminPushSoundEnabled()
  );
  const [deviceLabelInput, setDeviceLabelInput] = useState<string>(
    'Teléfono / Escritorio Administrador NEXO'
  );
  const [statusData, setStatusData] =
    useState<PushSubscriptionStatusResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string>('');

  const fetchPushStatus = async () => {
    try {
      const res = await fetch('/api/push/status');
      const data = (await res.json()) as PushSubscriptionStatusResponse;
      if (data.ok) {
        setStatusData(data);
      }
    } catch {
      // Ignorar errores de red temporales
    }
  };

  useEffect(() => {
    ensurePushServiceWorkerRegistered().then((reg) => {
      setSwReady(Boolean(reg));
    });
    void fetchPushStatus();
  }, []);

  const handleToggleSubscription = async () => {
    setIsLoading(true);
    setFeedbackMsg('');
    try {
      if (isSubscribedLocally) {
        await unsubscribeAdminDeviceFromPush();
        setIsSubscribedLocally(false);
        setFeedbackMsg(
          'Notificaciones Push desactivadas en este dispositivo.'
        );
      } else {
        const res = await subscribeAdminDeviceToPush(deviceLabelInput);
        setIsSubscribedLocally(res.ok);
        setPermissionState(res.permission);
        setFeedbackMsg(res.message);
      }
      await fetchPushStatus();
    } catch {
      setFeedbackMsg(
        'No se pudo actualizar la suscripción Push. Verifica tu conexión.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendTestPush = async () => {
    setIsTesting(true);
    setFeedbackMsg('');
    try {
      if (!isSubscribedLocally) {
        const subRes = await subscribeAdminDeviceToPush(deviceLabelInput);
        setIsSubscribedLocally(subRes.ok);
        setPermissionState(subRes.permission);
      }

      const res = await fetch('/api/push/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customBusinessName: 'Clínica Dental San Pedro (Mexicali)',
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        deliveredCount: number;
        logItem?: {
          title: string;
          body: string;
          leadId: string;
        };
      };

      if (data.ok && data.logItem) {
        await triggerServiceWorkerLeadNotification({
          title: data.logItem.title,
          body: data.logItem.body,
          leadId: data.logItem.leadId,
          isTest: true,
        });
        setFeedbackMsg(
          'Alerta Push de prueba enviada mediante el Service Worker (/push-sw.js).'
        );
        onTestLeadReceived?.();
      }
      await fetchPushStatus();
    } catch {
      setFeedbackMsg('Error al disparar la notificación Push de prueba.');
    } finally {
      setIsTesting(false);
    }
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setAdminPushSoundEnabled(next);
  };

  const subscribedCount = statusData?.subscribedDevicesCount || 0;
  const recentHistory = statusData?.history || [];

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#0A0F1D] via-slate-900 to-[#0F172A] border border-cyan-500/30 p-5 sm:p-6 text-white space-y-5 shadow-md">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono text-cyan-400">
            <BellRing className="h-3.5 w-3.5 animate-pulse" />
            <span>
              ALERTAS PUSH EN TIEMPO REAL · SERVICE WORKER (/push-sw.js) + VAPID
            </span>
          </div>
          <h3 className="font-display text-lg font-bold text-white">
            Notificaciones Push para Administradores (Nuevos Leads)
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
            Recibe una alerta instantánea en tu teléfono o computadora cada vez
            que un prospecto en Mexicali envíe sus datos desde el formulario de
            captación{' '}
            <span className="font-mono text-cyan-300">POST /api/leads</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleSound}
            className={`px-3 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              soundEnabled
                ? 'bg-slate-800/90 border-cyan-500/40 text-cyan-300'
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
            title="Activar o silenciar sonido ejecutivo al recibir un nuevo lead"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-cyan-400" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span>{soundEnabled ? 'Sonido Activo' : 'Silenciado'}</span>
          </button>

          <button
            type="button"
            onClick={handleSendTestPush}
            disabled={isTesting}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {isTesting ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-cyan-400" />
            ) : (
              <Send className="h-3.5 w-3.5 text-cyan-400" />
            )}
            <span>Probar Alerta Push de Lead</span>
          </button>

          <button
            type="button"
            onClick={handleToggleSubscription}
            disabled={isLoading}
            className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer ${
              isSubscribedLocally
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
            }`}
          >
            {isLoading ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : isSubscribedLocally ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <Bell className="h-3.5 w-3.5" />
            )}
            <span>
              {isSubscribedLocally
                ? 'Alertas Push Activas en este Dispositivo'
                : 'Activar Notificaciones Push aquí'}
            </span>
          </button>
        </div>
      </div>

      {/* Indicadores de estado del Service Worker, Permisos y Dispositivos Suscritos */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 flex items-center gap-3">
          <div
            className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
              swReady
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-mono text-slate-400 uppercase">
              Service Worker Push
            </div>
            <div className="text-xs font-bold text-white truncate">
              {swReady
                ? 'Registrado (/push-sw.js)'
                : 'Inicializando Service Worker...'}
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 flex items-center gap-3">
          <div
            className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
              isSubscribedLocally
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                : 'bg-slate-800 text-slate-400 border border-slate-700'
            }`}
          >
            {isSubscribedLocally ? (
              <BellRing className="h-4 w-4" />
            ) : (
              <BellOff className="h-4 w-4" />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-mono text-slate-400 uppercase">
              Permiso del Navegador / SO
            </div>
            <div className="text-xs font-bold text-white truncate">
              {permissionState === 'granted'
                ? 'Concedido (Notificaciones Nativas)'
                : isSubscribedLocally
                  ? 'Activo (Stream + Service Worker)'
                  : permissionState === 'denied'
                    ? 'Bloqueado en navegador (Alerta interna activa)'
                    : 'Listo para activar en 1 clic'}
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 flex items-center justify-center shrink-0">
            <Smartphone className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-mono text-slate-400 uppercase">
              Dispositivos Admin Suscritos
            </div>
            <div className="text-xs font-bold text-white truncate">
              {subscribedCount}{' '}
              {subscribedCount === 1
                ? 'dispositivo recibiendo alertas'
                : 'dispositivos recibiendo alertas'}
            </div>
          </div>
        </div>
      </div>

      {/* Etiqueta personalizada del dispositivo e historial de alertas Push enviadas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5 rounded-xl bg-slate-900/75 border border-slate-800 p-4 space-y-3">
          <label className="block text-xs font-semibold text-slate-200">
            Nombre identificador de este dispositivo administrador
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={deviceLabelInput}
              onChange={(e) => setDeviceLabelInput(e.target.value)}
              placeholder="Ej. iPhone de Héctor · Mexicali"
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={async () => {
                setIsLoading(true);
                const res = await subscribeAdminDeviceToPush(deviceLabelInput);
                setIsSubscribedLocally(res.ok);
                setPermissionState(res.permission);
                setFeedbackMsg(
                  `Dispositivo "${deviceLabelInput}" vinculado a las alertas Push.`
                );
                await fetchPushStatus();
                setIsLoading(false);
              }}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold transition-colors shrink-0 cursor-pointer"
            >
              Guardar
            </button>
          </div>

          {feedbackMsg && (
            <div className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>{feedbackMsg}</span>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-xl bg-slate-900/75 border border-slate-800 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-cyan-400" />
              <span>Últimas alertas Push despachadas por nuevos leads</span>
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              {recentHistory.length} recientes
            </span>
          </div>

          {recentHistory.length === 0 ? (
            <p className="text-xs text-slate-400 py-2">
              Aún no se han despachado alertas Push en esta sesión. Haz clic en{' '}
              <strong className="text-cyan-300">
                &ldquo;Probar Alerta Push de Lead&rdquo;
              </strong>{' '}
              arriba o envía un prospecto desde el formulario principal para
              verlo en acción.
            </p>
          ) : (
            <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
              {recentHistory.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg bg-slate-950/90 border border-slate-800/90 px-3 py-2 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-xs font-bold text-white truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-slate-300 line-clamp-1">
                      {item.body}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-cyan-400 whitespace-nowrap shrink-0">
                    {new Date(item.sentAt).toLocaleTimeString('es-MX', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
