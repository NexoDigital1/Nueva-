import React from 'react';
import {
  CheckCircle2,
  CloudOff,
  CloudUpload,
  Plus,
  RefreshCw,
  Wifi,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  type QueuedOfflineLeadSummary,
  SyncStatusIndicator,
} from './SyncStatusIndicator.tsx';

export type OfflineSyncStatus = 'idle' | 'uploading' | 'completed' | 'error';

interface OfflineModeBannerProps {
  isOfflineActive: boolean;
  isBrowserOnline: boolean;
  simulatedOffline: boolean;
  pendingOfflineLeadsCount: number;
  pendingOfflineLeads?: QueuedOfflineLeadSummary[];
  syncBatchLeads?: QueuedOfflineLeadSummary[];
  activeSyncLeadIndex?: number;
  isSyncingLeads: boolean;
  syncStatus: OfflineSyncStatus;
  syncPercentage: number;
  uploadedCount: number;
  totalSyncCount: number;
  currentSyncLeadName?: string;
  onToggleSimulatedOffline: () => void;
  onSyncPendingLeads: () => void;
  onAddSampleOfflineLead?: () => void;
}

export const OfflineModeBanner: React.FC<OfflineModeBannerProps> = ({
  isOfflineActive,
  isBrowserOnline,
  simulatedOffline,
  pendingOfflineLeadsCount,
  pendingOfflineLeads = [],
  syncBatchLeads = [],
  activeSyncLeadIndex = -1,
  isSyncingLeads,
  syncStatus,
  syncPercentage,
  uploadedCount,
  totalSyncCount,
  currentSyncLeadName,
  onToggleSimulatedOffline,
  onSyncPendingLeads,
  onAddSampleOfflineLead,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const isVisible =
    isOfflineActive ||
    pendingOfflineLeadsCount > 0 ||
    syncStatus === 'uploading' ||
    syncStatus === 'completed';

  const getStatusMeta = () => {
    if (syncStatus === 'uploading' || isSyncingLeads) {
      return {
        badgeText: `SUBIENDO · ${syncPercentage}%`,
        badgeClass:
          'bg-sky-500/20 text-sky-300 border-sky-400/40',
        dotClass: 'bg-sky-400 animate-ping',
        iconBoxClass:
          'bg-sky-500/20 text-sky-300 border border-sky-400/30',
        titleText: 'Sincronizando prospectos con el servidor...',
      };
    }
    if (syncStatus === 'completed') {
      return {
        badgeText: '100% COMPLETADO',
        badgeClass:
          'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
        dotClass: 'bg-emerald-400',
        iconBoxClass:
          'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30',
        titleText: 'Conexión restablecida · Carga finalizada',
      };
    }
    if (isOfflineActive) {
      return {
        badgeText:
          pendingOfflineLeadsCount > 0
            ? `OFFLINE · ${pendingOfflineLeadsCount} EN COLA`
            : 'MODO OFFLINE ACTIVO',
        badgeClass:
          'bg-amber-500/20 text-amber-300 border-amber-400/40',
        dotClass: 'bg-amber-400 animate-pulse',
        iconBoxClass:
          'bg-amber-500/20 text-amber-300 border border-amber-400/30',
        titleText: 'Modo Offline Activo — Datos locales en caché',
      };
    }
    return {
      badgeText: `CONEXIÓN RESTABLECIDA · ${pendingOfflineLeadsCount} PENDIENTE${
        pendingOfflineLeadsCount === 1 ? '' : 'S'
      }`,
      badgeClass:
        'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
      dotClass: 'bg-emerald-400',
      iconBoxClass:
        'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30',
      titleText: 'Conexión restablecida',
    };
  };

  const statusMeta = getStatusMeta();

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }
          }
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 z-50 w-[calc(100vw-2rem)] max-w-md rounded-2xl bg-[#0A0F1D]/95 text-white border border-sky-500/40 shadow-2xl backdrop-blur-md p-3.5 sm:px-4"
        >
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${statusMeta.iconBoxClass}`}
            >
              {syncStatus === 'uploading' || isSyncingLeads ? (
                <CloudUpload className="h-4 w-4 animate-bounce" />
              ) : isOfflineActive ? (
                <CloudOff className="h-4 w-4" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              {/* Fila superior: Título + Indicador de estado + Botón Volver en línea */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border font-mono text-[10px] font-bold tracking-wider ${statusMeta.badgeClass}`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`}
                    />
                    <span>{statusMeta.badgeText}</span>
                  </span>
                </div>

                {simulatedOffline && isBrowserOnline && (
                  <button
                    type="button"
                    onClick={onToggleSimulatedOffline}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-400/30 text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    <Wifi className="h-3 w-3" />
                    <span>Volver en línea</span>
                  </button>
                )}
              </div>

              <div className="text-xs font-bold tracking-wide text-white">
                {statusMeta.titleText}
              </div>

              <p className="text-[11px] text-slate-300 leading-relaxed">
                {syncStatus === 'uploading' || isSyncingLeads
                  ? `Subiendo solicitudes almacenadas en caché local (${uploadedCount} de ${totalSyncCount})${
                      currentSyncLeadName ? ` · ${currentSyncLeadName}` : ''
                    }...`
                  : syncStatus === 'completed'
                    ? `Se subieron exitosamente ${totalSyncCount} ${
                        totalSyncCount === 1
                          ? 'solicitud pendiente'
                          : 'solicitudes pendientes'
                      } al servidor de NEXO DIGITAL MEXICALI.`
                    : isOfflineActive
                      ? 'Catálogos, paquetes, demostraciones interactivas de Mexicali y orientación de NEXO AI funcionan sin internet. Las solicitudes se guardan en este dispositivo.'
                      : 'Conexión activa. Tienes solicitudes guardadas en Modo Offline listas para subirse al servidor.'}
              </p>

              {/* Componente SyncStatusIndicator: Visualización detallada en tiempo real de la cola pendingOfflineLeads */}
              <SyncStatusIndicator
                pendingLeads={pendingOfflineLeads}
                syncBatchLeads={syncBatchLeads}
                activeSyncIndex={activeSyncLeadIndex}
                currentSyncLeadName={currentSyncLeadName}
                syncStatus={syncStatus}
                syncPercentage={syncPercentage}
                uploadedCount={uploadedCount}
                totalSyncCount={totalSyncCount}
                isOfflineActive={isOfflineActive}
              />

              {/* Pie de controles del banner: cola offline y botones de acción */}
              <div className="pt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/90">
                <span className="text-[11px] font-mono text-amber-300">
                  {pendingOfflineLeadsCount > 0 ? (
                    <>
                      {pendingOfflineLeadsCount}{' '}
                      {pendingOfflineLeadsCount === 1
                        ? 'solicitud en cola local'
                        : 'solicitudes en cola local'}
                    </>
                  ) : syncStatus === 'completed' ? (
                    <span className="text-emerald-300">
                      0 solicitudes pendientes · Cola limpia
                    </span>
                  ) : (
                    <span className="text-slate-400">
                      0 solicitudes en cola local
                    </span>
                  )}
                </span>

                <div className="flex items-center gap-2">
                  {isOfflineActive && onAddSampleOfflineLead && (
                    <button
                      type="button"
                      onClick={onAddSampleOfflineLead}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-400/30 text-[11px] font-semibold transition-colors cursor-pointer"
                      title="Agrega un prospecto de ejemplo en cola para probar la barra de progreso de subida al volver en línea"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Simular prospecto en cola</span>
                    </button>
                  )}

                  {!isOfflineActive && pendingOfflineLeadsCount > 0 && (
                    <button
                      type="button"
                      disabled={isSyncingLeads || syncStatus === 'uploading'}
                      onClick={onSyncPendingLeads}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      <RefreshCw
                        className={`h-3 w-3 ${
                          isSyncingLeads || syncStatus === 'uploading'
                            ? 'animate-spin'
                            : ''
                        }`}
                      />
                      <span>
                        {isSyncingLeads || syncStatus === 'uploading'
                          ? `Subiendo (${syncPercentage}%)...`
                          : 'Sincronizar ahora'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
