import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Link2,
  Megaphone,
  MessageCircle,
  PauseCircle,
  PlayCircle,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { createDefaultNexoCampaignsState } from '../data/defaultNexoCampaigns.ts';
import type {
  NexoCampaign,
  NexoCampaignChannel,
  NexoCampaignStatus,
  NexoCampaignTargetSection,
  NexoCampaignsState,
} from '../types/campaigns.ts';
import { buildCampaignUrl } from '../utils/campaignTracking.ts';

interface AdminCampaignsSectionProps {
  officialWhatsapp: string;
}

const CHANNEL_META: Record<
  NexoCampaignChannel,
  { label: string; badgeClass: string }
> = {
  meta_ads: {
    label: 'Meta Ads (FB/IG)',
    badgeClass: 'bg-blue-100 text-blue-900 border-blue-200',
  },
  tiktok_reels: {
    label: 'TikTok / Reels',
    badgeClass: 'bg-fuchsia-100 text-fuchsia-900 border-fuchsia-200',
  },
  whatsapp: {
    label: 'WhatsApp',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  },
  qr_nfc: {
    label: 'QR / NFC',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-200',
  },
  google: {
    label: 'Google Local',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-200',
  },
};

const STATUS_META: Record<
  NexoCampaignStatus,
  { label: string; badgeClass: string }
> = {
  activa: {
    label: 'Activa',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  pausada: {
    label: 'Pausada',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  borrador: {
    label: 'Borrador',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

const TARGET_OPTIONS: Array<{ value: NexoCampaignTargetSection; label: string }> = [
  { value: 'catalogo-commerce-360', label: 'Catálogo 360 (Tienda Demo)' },
  { value: 'demostraciones', label: 'Demos Interactivas en Vivo' },
  { value: 'simulador-nfc', label: 'Sección QR + Placa NFC' },
  { value: 'propuesta', label: 'Formulario de Cotización' },
  { value: 'paquete', label: 'Paquete Negocio en Crecimiento' },
  { value: 'inicio', label: 'Portada principal (Inicio)' },
];

function slugifyUtm(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
}

function createBlankCampaign(): NexoCampaign {
  const now = new Date().toISOString();
  const stamp = String(Date.now()).slice(-5);
  return {
    id: `cmp-${Date.now()}`,
    name: 'Nueva campaña NEXO',
    channel: 'meta_ads',
    status: 'borrador',
    objective: 'Generar prospectos de negocios locales en Mexicali.',
    targetSection: 'catalogo-commerce-360',
    storeSlug: 'nexo-store',
    utmSource: 'meta',
    utmMedium: 'paid_social',
    utmCampaign: `nexo_campana_${stamp}`,
    audienceNote: 'Mexicali (radio 5–7 km) · Dueños de negocios locales.',
    dailyBudgetNote: '$100 MXN/día',
    headline: 'Tu negocio de Mexicali en el celular del cliente en 3 segundos',
    primaryCopy:
      'Muestra tu catálogo con fotos reales, precios claros y recibe pedidos listos directo en tu WhatsApp con 0% de comisiones. Prueba el ejemplo en vivo.',
    videoHookScript:
      '[0-3s] Muestra tu catálogo abriendo rápido.\n[3-10s] Recorre fotos y variantes.\n[10-15s] Invita a pedir su demo por WhatsApp.',
    ctaLabel: 'Ver Demo en Vivo',
    whatsappMessage:
      'Hola NEXO, vi su campaña y quiero conocer la Mini App para mi negocio.',
    metrics: { visits: 0, leads: 0, whatsappClicks: 0 },
    createdAt: now,
    updatedAt: now,
  };
}

export const AdminCampaignsSection: React.FC<AdminCampaignsSectionProps> = ({
  officialWhatsapp,
}) => {
  const [campaigns, setCampaigns] = useState<NexoCampaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [channelFilter, setChannelFilter] = useState<'all' | NexoCampaignChannel>('all');
  const [editingCampaign, setEditingCampaign] = useState<NexoCampaign | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [shorteningId, setShorteningId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const loadCampaigns = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/campaigns');
      if (res.ok) {
        const data = (await res.json()) as {
          ok?: boolean;
          state?: NexoCampaignsState;
        };
        if (data.ok && Array.isArray(data.state?.campaigns)) {
          setCampaigns(data.state.campaigns);
          setSyncMessage('Datos reales sincronizados');
          return;
        }
      }
    } catch {
      // Fallback local con presets iniciales
    } finally {
      setIsLoading(false);
    }
    setCampaigns(createDefaultNexoCampaignsState(officialWhatsapp).campaigns);
    setSyncMessage('Mostrando campañas base');
  }, [officialWhatsapp]);

  useEffect(() => {
    void loadCampaigns();
  }, [loadCampaigns]);

  const persistCampaigns = useCallback(async (nextList: NexoCampaign[]) => {
    setCampaigns(nextList);
    setIsSaving(true);
    try {
      const res = await fetch('/api/campaigns', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaigns: nextList }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          ok?: boolean;
          state?: NexoCampaignsState;
        };
        if (data.ok && Array.isArray(data.state?.campaigns)) {
          setCampaigns(data.state.campaigns);
          setSyncMessage('Cambios guardados en servidor');
          return;
        }
      }
      setSyncMessage('Error al guardar cambios');
    } catch {
      setSyncMessage('Sin conexión: intenta de nuevo');
    } finally {
      setIsSaving(false);
    }
  }, []);

  const handleCopy = useCallback(async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      setSyncMessage('No se pudo copiar automáticamente');
    }
  }, []);

  const handleShortenUrl = useCallback(
    async (campaign: NexoCampaign) => {
      const targetUrl = buildCampaignUrl(campaign);
      setShorteningId(campaign.id);
      try {
        const res = await fetch('/api/create-ad-link', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetUrl,
            customSlug: slugifyUtm(campaign.utmCampaign).replace(/-/g, '_').slice(0, 22),
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { ok?: boolean; shortUrl?: string };
          if (data.ok && data.shortUrl) {
            const updated = campaigns.map((c) =>
              c.id === campaign.id ? { ...c, shortUrl: data.shortUrl } : c
            );
            await persistCampaigns(updated);
            await handleCopy(`short-${campaign.id}`, data.shortUrl);
            setSyncMessage('Enlace corto listo y copiado');
          }
        }
      } catch {
        setSyncMessage('No se pudo acortar el enlace ahora');
      } finally {
        setShorteningId(null);
      }
    },
    [campaigns, persistCampaigns, handleCopy]
  );

  const handleToggleStatus = useCallback(
    async (campaign: NexoCampaign) => {
      const nextStatus: NexoCampaignStatus =
        campaign.status === 'activa' ? 'pausada' : 'activa';
      const updated = campaigns.map((c) =>
        c.id === campaign.id ? { ...c, status: nextStatus } : c
      );
      await persistCampaigns(updated);
    },
    [campaigns, persistCampaigns]
  );

  const handleDuplicate = useCallback(
    async (campaign: NexoCampaign) => {
      const now = new Date().toISOString();
      const copy: NexoCampaign = {
        ...campaign,
        id: `cmp-${Date.now()}`,
        name: `${campaign.name} (Copia)`,
        status: 'borrador',
        utmCampaign: `${campaign.utmCampaign}_copia`,
        shortUrl: undefined,
        metrics: { visits: 0, leads: 0, whatsappClicks: 0 },
        createdAt: now,
        updatedAt: now,
      };
      await persistCampaigns([copy, ...campaigns]);
    },
    [campaigns, persistCampaigns]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      await persistCampaigns(campaigns.filter((c) => c.id !== id));
      setDeleteConfirmId(null);
    },
    [campaigns, persistCampaigns]
  );

  const handleResetMetrics = useCallback(
    async (id: string) => {
      const updated = campaigns.map((c) =>
        c.id === id
          ? { ...c, metrics: { visits: 0, leads: 0, whatsappClicks: 0 } }
          : c
      );
      await persistCampaigns(updated);
    },
    [campaigns, persistCampaigns]
  );

  const handleSaveEditing = useCallback(async () => {
    if (!editingCampaign) return;
    const cleaned: NexoCampaign = {
      ...editingCampaign,
      name: editingCampaign.name.trim() || 'Nueva campaña NEXO',
      utmSource: slugifyUtm(editingCampaign.utmSource) || editingCampaign.channel,
      utmMedium: slugifyUtm(editingCampaign.utmMedium) || 'social',
      utmCampaign: slugifyUtm(editingCampaign.utmCampaign) || `cmp_${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };
    const exists = campaigns.some((c) => c.id === cleaned.id);
    const next = exists
      ? campaigns.map((c) => (c.id === cleaned.id ? cleaned : c))
      : [cleaned, ...campaigns];
    setEditingCampaign(null);
    await persistCampaigns(next);
  }, [editingCampaign, campaigns, persistCampaigns]);

  const handleResetDefaults = useCallback(async () => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/campaigns/reset', { method: 'POST' });
      if (res.ok) {
        const data = (await res.json()) as {
          ok?: boolean;
          state?: NexoCampaignsState;
        };
        if (data.ok && Array.isArray(data.state?.campaigns)) {
          setCampaigns(data.state.campaigns);
          setSyncMessage('5 campañas recomendadas restauradas');
          return;
        }
      }
    } catch {
      setSyncMessage('No se pudo restaurar');
    } finally {
      setIsSaving(false);
    }
  }, []);

  const filteredCampaigns = useMemo(() => {
    if (channelFilter === 'all') return campaigns;
    return campaigns.filter((c) => c.channel === channelFilter);
  }, [campaigns, channelFilter]);

  const totals = useMemo(() => {
    return campaigns.reduce(
      (acc, c) => {
        if (c.status === 'activa') acc.active += 1;
        acc.visits += c.metrics.visits;
        acc.leads += c.metrics.leads;
        acc.whatsappClicks += c.metrics.whatsappClicks;
        return acc;
      },
      { active: 0, visits: 0, leads: 0, whatsappClicks: 0 }
    );
  }, [campaigns]);

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-sky-700 font-bold">
            <Megaphone className="h-3.5 w-3.5" />
            <span>Centro de Campañas · NEXO Digital Mexicali</span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950">
            Campañas optimizadas y enlaces medibles para tu Mini App
          </h3>
          <p className="text-xs sm:text-sm text-slate-600">
            Cada enlace incluye seguimiento real (<span className="font-mono">utm_campaign</span>) para medir visitas, prospectos y clics a WhatsApp en tu servidor.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void loadCampaigns()}
            className="h-10 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Actualizar datos</span>
          </button>
          <button
            type="button"
            onClick={() => void handleResetDefaults()}
            className="h-10 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restaurar base</span>
          </button>
          <button
            type="button"
            onClick={() => setEditingCampaign(createBlankCampaign())}
            className="h-10 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Nueva campaña</span>
          </button>
        </div>
      </div>

      {/* KPIs reales */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Campañas activas
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-slate-950 tabular-nums">
            {totals.active}
          </div>
          <div className="text-[11px] text-slate-500">
            de {campaigns.length} creadas
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Visitas reales
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-sky-700 tabular-nums">
            {totals.visits}
          </div>
          <div className="text-[11px] text-slate-500">
            abiertas desde enlaces UTM
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Prospectos reales
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-emerald-700 tabular-nums">
            {totals.leads}
          </div>
          <div className="text-[11px] text-slate-500">
            enviados desde cotización
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Clics a WhatsApp
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-slate-950 tabular-nums">
            {totals.whatsappClicks}
          </div>
          <div className="text-[11px] text-slate-500">
            {isSaving ? 'Guardando...' : syncMessage || 'En tiempo real'}
          </div>
        </div>
      </div>

      {/* Guía rápida de lanzamiento */}
      <div className="rounded-2xl bg-slate-950 text-white p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300">
            <Video className="h-3.5 w-3.5" />
            <span>1. Graba simple en celular (15 s)</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Usa el guion incluido en cada campaña y graba tu pantalla deslizando el <strong>Modo Reels</strong> y una ficha de producto real.
          </p>
        </div>
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
            <Link2 className="h-3.5 w-3.5" />
            <span>2. Pega siempre el enlace medible</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Copia el link con UTM (o el enlace corto) para Facebook, TikTok, WhatsApp o QR impreso y nunca pierdas qué canal trae prospectos.
          </p>
        </div>
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>3. Mide 5 días y escala la ganadora</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Compara <strong>visitas vs. prospectos</strong> reales por campaña; pausa la que solo genera clics y duplica presupuesto en la que convierte.
          </p>
        </div>
      </div>

      {/* Filtros por canal */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: `Todas (${campaigns.length})` },
            { id: 'meta_ads', label: 'Meta Ads' },
            { id: 'tiktok_reels', label: 'TikTok / Reels' },
            { id: 'whatsapp', label: 'WhatsApp' },
            { id: 'qr_nfc', label: 'QR / NFC' },
            { id: 'google', label: 'Google Local' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setChannelFilter(tab.id)}
            className={`h-9 px-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
              channelFilter === tab.id
                ? 'bg-slate-950 border-slate-950 text-white'
                : 'bg-white border-slate-300 text-slate-700 hover:border-slate-500'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Lista de campañas */}
      <div className="space-y-4">
        {filteredCampaigns.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            No hay campañas en este canal. Crea una nueva para empezar.
          </div>
        ) : (
          filteredCampaigns.map((campaign) => {
            const channelMeta = CHANNEL_META[campaign.channel];
            const statusMeta = STATUS_META[campaign.status];
            const trackedUrl = buildCampaignUrl(campaign);
            const conversionPct =
              campaign.metrics.visits > 0
                ? Math.round((campaign.metrics.leads / campaign.metrics.visits) * 100)
                : 0;

            return (
              <article
                key={campaign.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-xs"
              >
                {/* Fila superior */}
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${channelMeta.badgeClass}`}
                      >
                        {channelMeta.label}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">
                        utm_campaign={campaign.utmCampaign}
                      </span>
                    </div>
                    <h4 className="font-display text-lg font-bold text-slate-950">
                      {campaign.name}
                    </h4>
                    <p className="text-xs text-slate-600">{campaign.objective}</p>
                  </div>

                  {/* Contadores reales compactos */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-center min-w-[66px]">
                      <div className="text-sm font-bold text-sky-700 tabular-nums">
                        {campaign.metrics.visits}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500">
                        Visitas
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-center min-w-[66px]">
                      <div className="text-sm font-bold text-emerald-700 tabular-nums">
                        {campaign.metrics.leads}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500">
                        Leads
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-center min-w-[66px]">
                      <div className="text-sm font-bold text-slate-900 tabular-nums">
                        {campaign.metrics.whatsappClicks}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500">
                        WA
                      </div>
                    </div>
                    {campaign.metrics.visits > 0 && (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-2.5 py-2 text-center min-w-[58px]">
                        <div className="text-sm font-bold text-emerald-800 tabular-nums">
                          {conversionPct}%
                        </div>
                        <div className="text-[10px] font-semibold text-emerald-700">
                          Conv.
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Enlace medible + Copy + Guion */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-700 inline-flex items-center gap-1">
                        <Link2 className="h-3.5 w-3.5 text-sky-700" />
                        <span>Enlace medible directo</span>
                      </span>
                      <a
                        href={trackedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-bold text-sky-700 hover:underline inline-flex items-center gap-1"
                      >
                        <span>Abrir</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <div className="text-[11px] font-mono text-slate-600 break-all bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
                      {trackedUrl}
                    </div>
                    {campaign.shortUrl && (
                      <div className="flex items-center justify-between gap-2 text-[11px] bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                        <span className="font-mono font-bold text-emerald-900 truncate">
                          {campaign.shortUrl}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            void handleCopy(`short-${campaign.id}`, campaign.shortUrl || '')
                          }
                          className="font-bold text-emerald-800 hover:underline shrink-0 cursor-pointer"
                        >
                          {copiedKey === `short-${campaign.id}` ? 'Copiado' : 'Copiar'}
                        </button>
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => void handleCopy(`url-${campaign.id}`, trackedUrl)}
                        className="h-8 px-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedKey === `url-${campaign.id}` ? (
                          <Check className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        <span>
                          {copiedKey === `url-${campaign.id}`
                            ? 'Enlace copiado'
                            : 'Copiar UTM'}
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={shorteningId === campaign.id}
                        onClick={() => void handleShortenUrl(campaign)}
                        className="h-8 px-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-900 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                      >
                        <QrCode className="h-3 w-3" />
                        <span>
                          {shorteningId === campaign.id
                            ? 'Acortando...'
                            : 'Generar link corto'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                    <div className="text-[11px] font-bold text-slate-900">
                      Titular: {campaign.headline}
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed line-clamp-3">
                      {campaign.primaryCopy}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy(
                            `copy-${campaign.id}`,
                            `${campaign.headline}\n\n${campaign.primaryCopy}\n\n${campaign.ctaLabel}: ${campaign.shortUrl || trackedUrl}`
                          )
                        }
                        className="h-8 px-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-900 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedKey === `copy-${campaign.id}` ? (
                          <Check className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        <span>
                          {copiedKey === `copy-${campaign.id}`
                            ? 'Copy copiado'
                            : 'Copiar anuncio'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy(`script-${campaign.id}`, campaign.videoHookScript)
                        }
                        className="h-8 px-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-900 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedKey === `script-${campaign.id}` ? (
                          <Check className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Video className="h-3 w-3" />
                        )}
                        <span>
                          {copiedKey === `script-${campaign.id}`
                            ? 'Guion copiado'
                            : 'Copiar guion 15s'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy(
                            `wa-${campaign.id}`,
                            `${campaign.primaryCopy}\n${campaign.shortUrl || trackedUrl}`
                          )
                        }
                        className="h-8 px-2.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedKey === `wa-${campaign.id}` ? (
                          <Check className="h-3 w-3 text-emerald-700" />
                        ) : (
                          <MessageCircle className="h-3 w-3" />
                        )}
                        <span>
                          {copiedKey === `wa-${campaign.id}`
                            ? 'Copiado'
                            : 'Copiar p/ WhatsApp'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Audiencia / presupuesto / acciones */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span>
                      <strong className="text-slate-800">Audiencia:</strong>{' '}
                      {campaign.audienceNote || 'Sin definir'}
                    </span>
                    <span>
                      <strong className="text-slate-800">Presupuesto:</strong>{' '}
                      {campaign.dailyBudgetNote || 'Orgánico'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleToggleStatus(campaign)}
                      className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      {campaign.status === 'activa' ? (
                        <>
                          <PauseCircle className="h-3.5 w-3.5 text-amber-600" />
                          <span>Pausar</span>
                        </>
                      ) : (
                        <>
                          <PlayCircle className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Activar</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCampaign({ ...campaign })}
                      className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Editar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDuplicate(campaign)}
                      className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold cursor-pointer"
                    >
                      Duplicar
                    </button>
                    {(campaign.metrics.visits > 0 ||
                      campaign.metrics.leads > 0 ||
                      campaign.metrics.whatsappClicks > 0) && (
                      <button
                        type="button"
                        onClick={() => void handleResetMetrics(campaign.id)}
                        className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold cursor-pointer"
                      >
                        Poner en 0
                      </button>
                    )}
                    {deleteConfirmId === campaign.id ? (
                      <button
                        type="button"
                        onClick={() => void handleDelete(campaign.id)}
                        className="h-8 px-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Confirmar</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(campaign.id)}
                        aria-label={`Eliminar ${campaign.name}`}
                        className="h-8 w-8 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-500 inline-flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Modal Crear / Editar campaña */}
      {editingCampaign && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[90] bg-[#060B16]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
        >
          <div className="w-full max-w-2xl max-h-[90vh] bg-white rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden text-slate-900">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-sky-700" />
                <h4 className="font-display text-lg font-bold text-slate-950">
                  Editar campaña y enlace medible
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setEditingCampaign(null)}
                aria-label="Cerrar editor de campaña"
                className="h-9 w-9 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5 text-slate-700" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Nombre de la campaña
                  </label>
                  <input
                    type="text"
                    value={editingCampaign.name}
                    onChange={(e) =>
                      setEditingCampaign({ ...editingCampaign, name: e.target.value })
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Canal</label>
                  <select
                    value={editingCampaign.channel}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        channel: e.target.value as NexoCampaignChannel,
                      })
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm bg-white text-slate-900"
                  >
                    <option value="meta_ads">Meta Ads (FB/IG)</option>
                    <option value="tiktok_reels">TikTok / Reels</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="qr_nfc">QR / NFC</option>
                    <option value="google">Google Local</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Estado</label>
                  <select
                    value={editingCampaign.status}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        status: e.target.value as NexoCampaignStatus,
                      })
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm bg-white text-slate-900"
                  >
                    <option value="activa">Activa</option>
                    <option value="pausada">Pausada</option>
                    <option value="borrador">Borrador</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Destino en tu Mini App
                  </label>
                  <select
                    value={editingCampaign.targetSection}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        targetSection: e.target.value as NexoCampaignTargetSection,
                      })
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm bg-white text-slate-900"
                  >
                    {TARGET_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Presupuesto / Frecuencia
                  </label>
                  <input
                    type="text"
                    value={editingCampaign.dailyBudgetNote}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        dailyBudgetNote: e.target.value,
                      })
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    utm_source
                  </label>
                  <input
                    type="text"
                    value={editingCampaign.utmSource}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        utmSource: e.target.value,
                      })
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 px-3 text-xs font-mono text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    utm_medium
                  </label>
                  <input
                    type="text"
                    value={editingCampaign.utmMedium}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        utmMedium: e.target.value,
                      })
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 px-3 text-xs font-mono text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    utm_campaign (identificador único para medir)
                  </label>
                  <input
                    type="text"
                    value={editingCampaign.utmCampaign}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        utmCampaign: e.target.value,
                      })
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 px-3 text-xs font-mono text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2 rounded-xl bg-sky-50 border border-sky-200 px-3 py-2 text-[11px] font-mono text-sky-900 break-all">
                  {buildCampaignUrl(editingCampaign)}
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Objetivo</label>
                  <input
                    type="text"
                    value={editingCampaign.objective}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        objective: e.target.value,
                      })
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Audiencia / Ubicación
                  </label>
                  <input
                    type="text"
                    value={editingCampaign.audienceNote}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        audienceNote: e.target.value,
                      })
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Titular del anuncio
                  </label>
                  <input
                    type="text"
                    value={editingCampaign.headline}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        headline: e.target.value,
                      })
                    }
                    className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Texto principal (Copy)
                  </label>
                  <textarea
                    rows={3}
                    value={editingCampaign.primaryCopy}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        primaryCopy: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Guion corto para Reels / TikTok (15 s)
                  </label>
                  <textarea
                    rows={3}
                    value={editingCampaign.videoHookScript}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        videoHookScript: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900"
                  />
                </div>
              </div>
            </div>

            <div className="px-5 py-4 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0 bg-slate-50">
              <button
                type="button"
                onClick={() => setEditingCampaign(null)}
                className="h-10 px-4 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void handleSaveEditing()}
                className="h-10 px-5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>Guardar campaña</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
