import React from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  CloudUpload,
  RefreshCw,
  Sparkles,
  User,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { OfflineSyncStatus } from './OfflineModeBanner.tsx';

export interface QueuedOfflineLeadSummary {
  businessName: string;
  contactName: string;
  businessType: string;
  interestedSolution: string;
  phoneOrWhatsapp?: string;
  queuedAt?: string;
}

export interface SyncStatusIndicatorProps {
  pendingLeads: QueuedOfflineLeadSummary[];
  syncBatchLeads?: QueuedOfflineLeadSummary[];
  activeSyncIndex?: number;
  currentSyncLeadName?: string;
  syncStatus: OfflineSyncStatus;
  syncPercentage: number;
  uploadedCount: number;
  totalSyncCount: number;
  isOfflineActive: boolean;
}

export const SyncStatusIndicator: React.FC<SyncStatusIndicatorProps> = ({
  pendingLeads,
  syncBatchLeads = [],
  activeSyncIndex = -1,
  currentSyncLeadName,
  syncStatus,
  syncPercentage,
  uploadedCount,
  totalSyncCount,
  isOfflineActive,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const displayLeads =
    (syncStatus === 'uploading' || syncStatus === 'completed') &&
    syncBatchLeads.length > 0
      ? syncBatchLeads
      : pendingLeads;

  const activeLead: QueuedOfflineLeadSummary | undefined =
    syncStatus === 'uploading' &&
    activeSyncIndex >= 0 &&
    activeSyncIndex < displayLeads.length
      ? displayLeads[activeSyncIndex]
      : displayLeads.find(
          (l) =>
            currentSyncLeadName &&
            (l.businessName === currentSyncLeadName ||
              l.contactName === currentSyncLeadName)
        );

  const effectiveTotal =
    totalSyncCount > 0 ? totalSyncCount : displayLeads.length;

  if (
    displayLeads.length === 0 &&
    syncStatus !== 'uploading' &&
    syncStatus !== 'completed'
  ) {
    return null;
  }

  return (
    <div
      className="pt-2 space-y-2.5"
      aria-label="Visualizador detallado de sincronización de prospectos en cola"
    >
      {/* Tarjeta Spotlight en Tiempo Real del Prospecto que se está subiendo */}
      {syncStatus === 'uploading' && (activeLead || currentSyncLeadName) && (
        <motion.div
          key={activeLead?.businessName || currentSyncLeadName || 'active-sync'}
          initial={
            prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }
          }
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="rounded-xl bg-sky-950/60 border border-sky-400/45 p-2.5 space-y-1.5 shadow-inner"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-extrabold uppercase tracking-wider text-sky-300">
              <CloudUpload className="h-3.5 w-3.5 text-sky-400 animate-bounce shrink-0" />
              <span>SUBIENDO EN TIEMPO REAL</span>
            </span>
            <span className="rounded-md bg-sky-500/25 border border-sky-400/35 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-200">
              {Math.min(
                effectiveTotal,
                activeSyncIndex >= 0 ? activeSyncIndex + 1 : uploadedCount + 1
              )}{' '}
              de {effectiveTotal}
            </span>
          </div>

          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-white truncate">
                <Building2 className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                <span className="truncate">
                  {activeLead?.businessName || currentSyncLeadName}
                </span>
              </div>
              {activeLead && (
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1 truncate">
                    <User className="h-3 w-3 text-sky-300 shrink-0" />
                    <span className="truncate">{activeLead.contactName}</span>
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className="inline-flex items-center gap-1 text-sky-200 font-medium truncate">
                    <Sparkles className="h-3 w-3 text-amber-300 shrink-0" />
                    <span className="truncate">
                      {activeLead.interestedSolution}
                    </span>
                  </span>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Barra de Progreso Continua + Segmentos por Prospecto */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="text-slate-300 flex items-center gap-1.5">
            {syncStatus === 'uploading' ? (
              <>
                <RefreshCw className="h-3 w-3 text-sky-400 animate-spin shrink-0" />
                <span>
                  Sincronizando cola ({uploadedCount}/{effectiveTotal})
                </span>
              </>
            ) : syncStatus === 'completed' ? (
              <span className="text-emerald-300 font-semibold flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0" />
                <span>
                  Cola sincronizada ({effectiveTotal}/{effectiveTotal})
                </span>
              </span>
            ) : (
              <span className="text-amber-300 flex items-center gap-1">
                <Clock className="h-3 w-3 text-amber-400 shrink-0" />
                <span>
                  Cola local lista ({displayLeads.length} pendiente
                  {displayLeads.length === 1 ? '' : 's'})
                </span>
              </span>
            )}
          </span>

          <span
            className={`font-bold tabular-nums ${
              syncStatus === 'completed'
                ? 'text-emerald-400'
                : syncStatus === 'uploading'
                  ? 'text-sky-300'
                  : 'text-amber-300'
            }`}
          >
            {syncStatus === 'completed'
              ? '100%'
              : syncStatus === 'uploading'
                ? `${syncPercentage}%`
                : isOfflineActive
                  ? 'EN CACHÉ'
                  : 'LISTO'}
          </span>
        </div>

        {/* Barra de progreso principal animada */}
        <div
          role="progressbar"
          aria-label="Porcentaje de solicitudes offline subidas al servidor"
          aria-valuenow={
            syncStatus === 'completed'
              ? 100
              : syncStatus === 'uploading'
                ? syncPercentage
                : 0
          }
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2 w-full rounded-full bg-slate-900 border border-slate-700/80 overflow-hidden p-0.5"
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{
              width: `${
                syncStatus === 'completed'
                  ? 100
                  : syncStatus === 'uploading'
                    ? syncPercentage
                    : isOfflineActive
                      ? 15
                      : 25
              }%`,
            }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.3,
              ease: 'easeOut',
            }}
            className={`h-full rounded-full ${
              syncStatus === 'completed'
                ? 'bg-emerald-400'
                : syncStatus === 'uploading'
                  ? 'bg-gradient-to-r from-[#0284C7] via-sky-400 to-emerald-400'
                  : 'bg-amber-400/70'
            }`}
          />
        </div>

        {/* Segmentos individuales por prospecto en cola */}
        {displayLeads.length > 1 && (
          <div
            className="grid gap-1 pt-0.5"
            style={{
              gridTemplateColumns: `repeat(${Math.min(displayLeads.length, 8)}, minmax(0, 1fr))`,
            }}
          >
            {displayLeads.slice(0, 8).map((lead, idx) => {
              const isItemDone =
                syncStatus === 'completed' || idx < uploadedCount;
              const isItemCurrent =
                syncStatus === 'uploading' &&
                (idx === activeSyncIndex ||
                  (!activeLead && idx === uploadedCount));
              return (
                <div
                  key={`${lead.businessName}-${idx}`}
                  title={`${idx + 1}. ${lead.businessName} (${
                    isItemDone
                      ? 'Sincronizado'
                      : isItemCurrent
                        ? 'Subiendo ahora'
                        : 'En cola'
                  })`}
                  className={`h-1 rounded-full transition-all ${
                    isItemDone
                      ? 'bg-emerald-400'
                      : isItemCurrent
                        ? 'bg-sky-400 animate-pulse'
                        : 'bg-slate-700'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Lista detallada en tiempo real de la cola de prospectos (pendingOfflineLeads) */}
      <div className="rounded-xl bg-slate-950/85 border border-slate-800/90 p-2 space-y-1.5 max-h-36 overflow-y-auto">
        {displayLeads.map((lead, idx) => {
          const isDone = syncStatus === 'completed' || idx < uploadedCount;
          const isUploadingThis =
            syncStatus === 'uploading' &&
            (idx === activeSyncIndex ||
              (activeSyncIndex === -1 &&
                currentSyncLeadName === lead.businessName));

          return (
            <div
              key={`${lead.businessName}-${lead.contactName}-${idx}`}
              className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[11px] transition-colors border ${
                isUploadingThis
                  ? 'bg-sky-500/15 border-sky-400/45 text-white'
                  : isDone
                    ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-200'
                    : 'bg-white/[0.02] border-slate-800/80 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {isDone ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                ) : isUploadingThis ? (
                  <RefreshCw className="h-3.5 w-3.5 text-sky-400 animate-spin shrink-0" />
                ) : (
                  <Clock className="h-3.5 w-3.5 text-amber-400/80 shrink-0" />
                )}

                <div className="min-w-0">
                  <div className="font-bold truncate text-white">
                    {lead.businessName}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {lead.contactName} · {lead.interestedSolution}
                  </div>
                </div>
              </div>

              <span
                className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider border ${
                  isDone
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                    : isUploadingThis
                      ? 'bg-sky-500/25 text-sky-200 border-sky-400/40'
                      : 'bg-amber-500/15 text-amber-300 border-amber-400/30'
                }`}
              >
                {isDone
                  ? 'SUBIDO ✓'
                  : isUploadingThis
                    ? 'SUBIENDO...'
                    : `COLA #${idx + 1}`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
