import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Edit3,
  Eye,
  History,
  Layers,
  Loader2,
  Megaphone,
  MessageCircle,
  Save,
  Search,
  ShieldAlert,
  Sparkles,
  Target,
  Trash2,
  Wand2,
} from 'lucide-react';
import type {
  GoogleAdsAuditResult,
  GoogleAdsBriefInput,
  GoogleAdsBusinessProfileOption,
  GoogleAdsCurrency,
  GoogleAdsLanguage,
  GoogleAdsObjective,
  GoogleAdsPlanResult,
  GoogleAdsSavedPlan,
} from '../types/googleAdsExpert.ts';
import { VoiceDictationButton } from './VoiceDictationButton.tsx';
import { GoogleAdsLivePreviewPanel } from './GoogleAdsLivePreviewPanel.tsx';
import { resolveCampaignBaseUrl } from '../utils/campaignTracking.ts';

export interface NexoGoogleAdsExpertPanelProps {
  businessName: string;
  cityLabel: string;
  officialWhatsapp: string;
  businessProfiles: GoogleAdsBusinessProfileOption[];
  onApplySummaryToLeadForm?: (prefill: {
    businessType: string;
    interestedSolution: string;
    needDescription: string;
  }) => void;
}

type InternalTab = 'preview' | 'plan' | 'audit' | 'summary' | 'history';

const OBJECTIVE_LABELS: Record<GoogleAdsObjective, string> = {
  whatsapp: 'Mensajes a WhatsApp',
  calls: 'Llamadas directas',
  quotes: 'Cotizaciones / Formulario',
  store_visits: 'Visitas al local',
  catalog_sales: 'Ventas en catálogo',
};

const LANGUAGE_LABELS: Record<GoogleAdsLanguage, string> = {
  es: 'Español',
  en: 'Inglés',
  bilingual: 'Bilingüe (ES y EN separados)',
};

function formatWhatsappDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '526862813710';
  if (digits.length === 10) return `52${digits}`;
  return digits;
}

function buildFullPlanMarkdown(
  input: GoogleAdsBriefInput,
  plan: GoogleAdsPlanResult
): string {
  const lines: string[] = [
    `PLAN GOOGLE ADS — ${input.businessName || input.businessType}`,
    `Giro: ${input.businessType} | Oferta: ${input.primaryOffer}`,
    `Zonas: ${input.targetLocations} | Idioma: ${LANGUAGE_LABELS[input.language]} | Objetivo: ${OBJECTIVE_LABELS[input.objective]}`,
    `Presupuesto mensual estimado: $${input.monthlyBudget.toLocaleString('es-MX')} ${input.currency}`,
    '',
    '1. ESTRUCTURA DE CAMPAÑA',
    `- Campaña: ${plan.campaignStructure.campaignName}`,
    `- Tipo: ${plan.campaignStructure.campaignType}`,
    `- Red: ${plan.campaignStructure.network}`,
    `- Puja inicial: ${plan.campaignStructure.biddingStrategy}`,
    `- Presupuesto: ${plan.campaignStructure.budgetRecommendation}`,
    ...plan.campaignStructure.warnings.map((w) => `- Advertencia: ${w}`),
    '',
    '2. GRUPOS DE ANUNCIOS Y PALABRAS CLAVE',
    ...plan.adGroups.flatMap((g) => [
      `[${g.groupName}] — ${g.intentSummary}`,
      `  Frase: ${g.phraseKeywords.join(', ')}`,
      `  Exacta: ${g.exactKeywords.join(', ')}`,
    ]),
    '',
    '3. PALABRAS CLAVE NEGATIVAS',
    `- Locales: ${plan.negativeKeywords.local.join(', ')}`,
    `- Genéricas: ${plan.negativeKeywords.generic.join(', ')}`,
    '',
    '4. ANUNCIOS RESPONSIVOS DE BÚSQUEDA (RSA)',
    'Títulos (máx. 30 caracteres):',
    ...plan.rsaAds.headlines.map((h, i) => `  ${i + 1}. ${h} (${h.length}/30)`),
    'Descripciones (máx. 90 caracteres):',
    ...plan.rsaAds.descriptions.map((d, i) => `  ${i + 1}. ${d} (${d.length}/90)`),
    '',
    '5. EXTENSIONES / RECURSOS',
    ...plan.extensions.sitelinks.map((s) => `- Enlace de sitio: ${s.title} — ${s.description}`),
    `- Textos destacados: ${plan.extensions.callouts.join(' · ')}`,
    ...plan.extensions.structuredSnippets.map(
      (sn) => `- ${sn.header}: ${sn.values.join(', ')}`
    ),
    `- Llamada: ${plan.extensions.callNote}`,
    `- WhatsApp: ${plan.extensions.whatsappNote}`,
    '',
    '6. LANDING / DESTINO RECOMENDADO',
    `- URL: ${plan.landingRecommendation.recommendedUrl}`,
    `- Titular sugerido: ${plan.landingRecommendation.headlineSuggestion}`,
    ...plan.landingRecommendation.requiredElements.map((e) => `- Elemento: ${e}`),
    ...plan.landingRecommendation.conversionTips.map((t) => `- Conversión: ${t}`),
    '',
    '7. CHECKLIST SEMANAL Y ERRORES A EVITAR',
    ...plan.weeklyChecklist.map((c) => `[ ] ${c}`),
    ...plan.commonMistakes.map((m) => `✗ Evitar: ${m}`),
    '',
    plan.disclaimer,
  ];
  return lines.join('\n');
}

function buildAuditMarkdown(result: GoogleAdsAuditResult): string {
  return [
    'AUDITORÍA RÁPIDA — NEXO GOOGLE ADS EXPERT',
    result.executiveSummary,
    '',
    'FUGAS DE PRESUPUESTO:',
    ...result.budgetLeaks.map(
      (b) => `- ${b.termOrIssue}: ${b.reason} → Acción: ${b.action}`
    ),
    '',
    `NUEVAS NEGATIVAS SUGERIDAS:\n${result.suggestedNegatives.join('\n')}`,
    '',
    `OPORTUNIDADES:\n${result.keywordOpportunities.map((k) => `- ${k}`).join('\n')}`,
    '',
    `ACCIONES RÁPIDAS:\n${result.quickWins.map((q) => `- ${q}`).join('\n')}`,
    '',
    result.disclaimer,
  ].join('\n');
}

export const NexoGoogleAdsExpertPanel: React.FC<NexoGoogleAdsExpertPanelProps> =
  React.memo(
    ({
      businessName,
      cityLabel,
      officialWhatsapp,
      businessProfiles,
      onApplySummaryToLeadForm,
    }) => {
      const defaultProfile = useMemo<GoogleAdsBusinessProfileOption>(
        () =>
          businessProfiles[0] || {
            id: 'nexo-main',
            businessName,
            businessType: 'Mini Apps Comerciales y Catálogos Digitales',
            primaryOffer: 'Mini App comercial con catálogo editable, QR/NFC y pedidos a WhatsApp',
            targetLocations: `${cityLabel} (radio 5–7 km: Zona Dorada, Col. Nueva, Lázaro Cárdenas)`,
            whatsappNumber: officialWhatsapp,
            destinationUrl: `${resolveCampaignBaseUrl()}/#catalogo-commerce-360`,
            currency: 'MXN',
            differentiator: 'Abre en 3 segundos sin instalar apps y con 0% de comisiones',
          },
        [businessProfiles, businessName, cityLabel, officialWhatsapp]
      );

      const [activeTab, setActiveTab] = useState<InternalTab>('plan');
      const [selectedProfileId, setSelectedProfileId] = useState<string>(
        defaultProfile.id
      );

      const [brief, setBrief] = useState<GoogleAdsBriefInput>({
        profileId: defaultProfile.id,
        businessName: defaultProfile.businessName,
        businessType: defaultProfile.businessType,
        primaryOffer: defaultProfile.primaryOffer,
        targetLocations: defaultProfile.targetLocations,
        language: 'es',
        objective: 'whatsapp',
        monthlyBudget: 4500,
        currency: defaultProfile.currency,
        differentiator: defaultProfile.differentiator,
        destinationUrl: defaultProfile.destinationUrl,
        whatsappNumber: defaultProfile.whatsappNumber,
      });

      const [plan, setPlan] = useState<GoogleAdsPlanResult | null>(null);
      const [auditText, setAuditText] = useState('');
      const [auditResult, setAuditResult] = useState<GoogleAdsAuditResult | null>(null);
      const [customSummaryText, setCustomSummaryText] = useState('');
      const [activePlanId, setActivePlanId] = useState<string | null>(null);
      const [activePlanTitle, setActivePlanTitle] = useState('');

      const [history, setHistory] = useState<GoogleAdsSavedPlan[]>([]);
      const [isLoadingHistory, setIsLoadingHistory] = useState(false);
      const [isGenerating, setIsGenerating] = useState(false);
      const [isAuditing, setIsAuditing] = useState(false);
      const [isSaving, setIsSaving] = useState(false);
      const [errorMsg, setErrorMsg] = useState('');
      const [statusMsg, setStatusMsg] = useState('');
      const [copiedKey, setCopiedKey] = useState<string | null>(null);
      const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

      const fetchHistory = useCallback(async () => {
        setIsLoadingHistory(true);
        try {
          const res = await fetch('/api/google-ads-expert/history');
          if (res.ok) {
            const data = (await res.json()) as {
              ok?: boolean;
              items?: GoogleAdsSavedPlan[];
            };
            if (data.ok && Array.isArray(data.items)) {
              setHistory(data.items);
            }
          }
        } catch {
          // Mantener historial en memoria
        } finally {
          setIsLoadingHistory(false);
        }
      }, []);

      useEffect(() => {
        void fetchHistory();
      }, [fetchHistory]);

      const handleSelectProfile = (profileId: string) => {
        setSelectedProfileId(profileId);
        const found = businessProfiles.find((p) => p.id === profileId);
        if (!found) return;
        setBrief((prev) => ({
          ...prev,
          profileId: found.id,
          businessName: found.businessName,
          businessType: found.businessType,
          primaryOffer: found.primaryOffer,
          targetLocations: found.targetLocations,
          whatsappNumber: found.whatsappNumber,
          destinationUrl: found.destinationUrl,
          currency: found.currency,
          differentiator: found.differentiator,
        }));
        setStatusMsg(`Perfil cargado: ${found.businessName}`);
      };

      const handleCopy = useCallback(async (key: string, text: string) => {
        try {
          await navigator.clipboard.writeText(text);
          setCopiedKey(key);
          window.setTimeout(() => {
            setCopiedKey((prev) => (prev === key ? null : prev));
          }, 1800);
        } catch {
          setErrorMsg('No se pudo copiar automáticamente al portapapeles.');
        }
      }, []);

      const handleGeneratePlan = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setStatusMsg('');
        if (!brief.businessType.trim() && !brief.businessName.trim()) {
          setErrorMsg('Indica el giro o nombre comercial del negocio.');
          return;
        }
        if (!brief.primaryOffer.trim()) {
          setErrorMsg('Describe el servicio o producto principal que deseas anunciar.');
          return;
        }

        setIsGenerating(true);
        try {
          const res = await fetch('/api/google-ads-expert/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(brief),
          });
          const data = (await res.json()) as {
            ok?: boolean;
            error?: string;
            plan?: GoogleAdsPlanResult;
            input?: GoogleAdsBriefInput;
          };
          if (!res.ok || !data.ok || !data.plan) {
            setErrorMsg(
              data.error || 'No se pudo generar el plan de Google Ads en este momento.'
            );
            return;
          }

          setPlan(data.plan);
          if (data.input) setBrief(data.input);
          setCustomSummaryText(data.plan.clientSummaryWhatsapp);
          setActivePlanId(null);
          setActivePlanTitle(
            `${brief.businessName || brief.businessType} · Google Ads (${LANGUAGE_LABELS[brief.language]})`
          );
          setStatusMsg('Plan estructurado listo con límites RSA verificados.');
        } catch {
          setErrorMsg('Sin conexión con el servidor. Verifica tu internet e intenta de nuevo.');
        } finally {
          setIsGenerating(false);
        }
      };

      const handleRunAudit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setStatusMsg('');
        if (auditText.trim().length < 10) {
          setErrorMsg('Pega al menos una lista de términos de búsqueda o detalles de la campaña.');
          return;
        }

        setIsAuditing(true);
        try {
          const res = await fetch('/api/google-ads-expert/audit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ input: brief, auditText }),
          });
          const data = (await res.json()) as {
            ok?: boolean;
            error?: string;
            auditResult?: GoogleAdsAuditResult;
          };
          if (!res.ok || !data.ok || !data.auditResult) {
            setErrorMsg(data.error || 'No se pudo completar la auditoría rápida.');
            return;
          }

          setAuditResult(data.auditResult);
          setCustomSummaryText(data.auditResult.clientSummaryWhatsapp);
          setActivePlanId(null);
          setActivePlanTitle(
            `Auditoría · ${brief.businessName || brief.businessType || 'Google Ads'}`
          );
          setStatusMsg('Auditoría lista: revisa fugas y negativas sugeridas.');
        } catch {
          setErrorMsg('Error de conexión con el servidor al auditar.');
        } finally {
          setIsAuditing(false);
        }
      };

      const handleSaveToHistory = async (mode: 'plan' | 'audit') => {
        if (mode === 'plan' && !plan) return;
        if (mode === 'audit' && !auditResult) return;

        setIsSaving(true);
        setErrorMsg('');
        try {
          const payload: Partial<GoogleAdsSavedPlan> = {
            id: activePlanId || undefined,
            title:
              activePlanTitle.trim() ||
              `${brief.businessName || brief.businessType} · ${
                mode === 'audit' ? 'Auditoría' : 'Google Ads'
              }`,
            mode,
            input: brief,
            plan:
              mode === 'plan' && plan
                ? { ...plan, clientSummaryWhatsapp: customSummaryText || plan.clientSummaryWhatsapp }
                : undefined,
            auditSourceText: mode === 'audit' ? auditText : undefined,
            auditResult:
              mode === 'audit' && auditResult
                ? {
                    ...auditResult,
                    clientSummaryWhatsapp:
                      customSummaryText || auditResult.clientSummaryWhatsapp,
                  }
                : undefined,
          };

          const res = await fetch('/api/google-ads-expert/history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          const data = (await res.json()) as {
            ok?: boolean;
            item?: GoogleAdsSavedPlan;
            items?: GoogleAdsSavedPlan[];
            error?: string;
          };
          if (!res.ok || !data.ok) {
            setErrorMsg(data.error || 'No se pudo guardar en el historial.');
            return;
          }
          if (data.item) setActivePlanId(data.item.id);
          if (Array.isArray(data.items)) setHistory(data.items);
          setStatusMsg('Guardado en el historial del servidor.');
        } catch {
          setErrorMsg('No se pudo conectar para guardar el historial.');
        } finally {
          setIsSaving(false);
        }
      };

      const handleOpenSaved = (saved: GoogleAdsSavedPlan) => {
        setActivePlanId(saved.id);
        setActivePlanTitle(saved.title);
        setBrief(saved.input);
        if (saved.mode === 'plan' && saved.plan) {
          setPlan(saved.plan);
          setCustomSummaryText(saved.plan.clientSummaryWhatsapp);
          setActiveTab('plan');
        } else if (saved.mode === 'audit' && saved.auditResult) {
          setAuditText(saved.auditSourceText || '');
          setAuditResult(saved.auditResult);
          setCustomSummaryText(saved.auditResult.clientSummaryWhatsapp);
          setActiveTab('audit');
        }
        setStatusMsg(`Cargado: ${saved.title}`);
      };

      const handleDeleteSaved = async (id: string) => {
        try {
          const res = await fetch(`/api/google-ads-expert/history/${encodeURIComponent(id)}`, {
            method: 'DELETE',
          });
          const data = (await res.json()) as {
            ok?: boolean;
            items?: GoogleAdsSavedPlan[];
          };
          if (res.ok && data.ok && Array.isArray(data.items)) {
            setHistory(data.items);
            if (activePlanId === id) setActivePlanId(null);
            setDeleteConfirmId(null);
            setStatusMsg('Registro eliminado del historial.');
          }
        } catch {
          setErrorMsg('No se pudo eliminar el registro.');
        }
      };

      const updateRsaHeadline = (index: number, value: string) => {
        setPlan((prev) => {
          if (!prev) return prev;
          const next = [...prev.rsaAds.headlines];
          next[index] = value;
          return { ...prev, rsaAds: { ...prev.rsaAds, headlines: next } };
        });
      };

      const updateRsaDescription = (index: number, value: string) => {
        setPlan((prev) => {
          if (!prev) return prev;
          const next = [...prev.rsaAds.descriptions];
          next[index] = value;
          return { ...prev, rsaAds: { ...prev.rsaAds, descriptions: next } };
        });
      };

      const hasRsaViolation = useMemo(() => {
        if (!plan) return false;
        return (
          plan.rsaAds.headlines.some((h) => h.length > 30) ||
          plan.rsaAds.descriptions.some((d) => d.length > 90)
        );
      }, [plan]);

      const whatsappShareHref = useMemo(() => {
        const text =
          customSummaryText ||
          plan?.clientSummaryWhatsapp ||
          auditResult?.clientSummaryWhatsapp ||
          '';
        return `https://wa.me/${formatWhatsappDigits(brief.whatsappNumber || officialWhatsapp)}?text=${encodeURIComponent(text)}`;
      }, [customSummaryText, plan, auditResult, brief.whatsappNumber, officialWhatsapp]);

      const renderCopyButton = (key: string, text: string, label = 'Copiar') => (
        <button
          type="button"
          onClick={() => void handleCopy(key, text)}
          className="h-8 px-2.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          {copiedKey === key ? (
            <Check className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <Copy className="h-3.5 w-3.5 text-cyan-300" />
          )}
          <span>{copiedKey === key ? 'Copiado' : label}</span>
        </button>
      );

      return (
        <div className="space-y-6">
          {/* Cabecera independiente del agente */}
          <div className="rounded-2xl bg-slate-900/95 border border-cyan-500/30 p-4 sm:p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-400">
                  <Megaphone className="h-3.5 w-3.5" />
                  <span>NEXO GOOGLE ADS EXPERT · AGENTE INDEPENDIENTE</span>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                  Arquitecto de campañas Google Ads para negocios locales
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                  Genera estructura técnica, palabras clave en Frase y Exacta, negativas, anuncios RSA con contador real (30/90), extensiones, auditoría de fugas y resumen listo para WhatsApp.
                </p>
              </div>

              {/* Pestañas internas */}
              <div className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-950 border border-slate-800 p-1 self-start">
                {(
                  [
                    { id: 'preview', label: 'Vista previa en vivo', icon: Eye },
                    { id: 'plan', label: 'Plan completo', icon: Target },
                    { id: 'audit', label: 'Auditoría rápida', icon: Search },
                    { id: 'summary', label: 'Resumen cliente', icon: MessageCircle },
                    {
                      id: 'history',
                      label: `Historial${history.length > 0 ? ` (${history.length})` : ''}`,
                      icon: History,
                    },
                  ] as const
                ).map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className={`h-9 px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#0284C7] text-white'
                          : 'text-slate-300 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selector automático de perfil de negocio existente */}
            {businessProfiles.length > 0 && activeTab !== 'history' && (
              <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  Perfil precargado:
                </span>
                {businessProfiles.map((prof) => {
                  const active = selectedProfileId === prof.id;
                  return (
                    <button
                      key={prof.id}
                      type="button"
                      onClick={() => handleSelectProfile(prof.id)}
                      className={`h-8 px-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                          : 'bg-slate-950/60 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {prof.businessName}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Avisos */}
            {errorMsg && (
              <div className="rounded-xl bg-rose-950/60 border border-rose-500/50 px-3.5 py-2.5 text-xs text-rose-100 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}
            {statusMsg && !errorMsg && (
              <div className="rounded-xl bg-emerald-950/50 border border-emerald-500/40 px-3.5 py-2 text-xs text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}
          </div>

          {/* MODO 1: PLAN COMPLETO */}
          {activeTab === 'plan' && (
            <div className="space-y-6">
              <form
                onSubmit={handleGeneratePlan}
                className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-6 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-200">
                      Nombre comercial
                    </label>
                    <input
                      type="text"
                      value={brief.businessName}
                      onChange={(e) =>
                        setBrief({ ...brief, businessName: e.target.value })
                      }
                      className="w-full h-10 rounded-xl bg-slate-950 border border-slate-700 px-3 text-sm text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-200">
                      Giro / categoría
                    </label>
                    <input
                      type="text"
                      value={brief.businessType}
                      onChange={(e) =>
                        setBrief({ ...brief, businessType: e.target.value })
                      }
                      placeholder="Ej. Clínica dental, Taller A/C, Boutique..."
                      className="w-full h-10 rounded-xl bg-slate-950 border border-slate-700 px-3 text-sm text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-200">
                      Objetivo principal
                    </label>
                    <select
                      value={brief.objective}
                      onChange={(e) =>
                        setBrief({
                          ...brief,
                          objective: e.target.value as GoogleAdsObjective,
                        })
                      }
                      className="w-full h-10 rounded-xl bg-slate-950 border border-slate-700 px-3 text-sm text-white focus:outline-none focus:border-cyan-400"
                    >
                      {Object.entries(OBJECTIVE_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-bold text-slate-200">
                        Servicio o producto principal a anunciar
                      </label>
                      <VoiceDictationButton
                        onTranscript={(text) =>
                          setBrief((prev) => ({
                            ...prev,
                            primaryOffer: prev.primaryOffer
                              ? `${prev.primaryOffer} ${text}`
                              : text,
                          }))
                        }
                        label="Dictar"
                        variant="dark"
                        compact
                      />
                    </div>
                    <input
                      type="text"
                      value={brief.primaryOffer}
                      onChange={(e) =>
                        setBrief({ ...brief, primaryOffer: e.target.value })
                      }
                      placeholder="Ej. Limpieza dental, reparación de A/C automotriz, calzado urbano..."
                      className="w-full h-10 rounded-xl bg-slate-950 border border-slate-700 px-3 text-sm text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-200">
                      Idioma de la campaña
                    </label>
                    <select
                      value={brief.language}
                      onChange={(e) =>
                        setBrief({
                          ...brief,
                          language: e.target.value as GoogleAdsLanguage,
                        })
                      }
                      className="w-full h-10 rounded-xl bg-slate-950 border border-slate-700 px-3 text-sm text-white focus:outline-none focus:border-cyan-400"
                    >
                      {Object.entries(LANGUAGE_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2 space-y-1.5">
                    <label className="text-xs font-bold text-slate-200">
                      Ciudad, zonas o radio objetivo
                    </label>
                    <input
                      type="text"
                      value={brief.targetLocations}
                      onChange={(e) =>
                        setBrief({ ...brief, targetLocations: e.target.value })
                      }
                      placeholder="Ej. Mexicali, Zona Dorada, Calexico / Valle Imperial"
                      className="w-full h-10 rounded-xl bg-slate-950 border border-slate-700 px-3 text-sm text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-200">
                      Presupuesto mensual estimado
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min={0}
                        value={brief.monthlyBudget}
                        onChange={(e) =>
                          setBrief({
                            ...brief,
                            monthlyBudget: Number(e.target.value) || 0,
                          })
                        }
                        className="flex-1 min-w-0 h-10 rounded-xl bg-slate-950 border border-slate-700 px-3 text-sm text-white tabular-nums focus:outline-none focus:border-cyan-400"
                      />
                      <select
                        value={brief.currency}
                        onChange={(e) =>
                          setBrief({
                            ...brief,
                            currency: e.target.value as GoogleAdsCurrency,
                          })
                        }
                        aria-label="Moneda"
                        className="w-20 h-10 rounded-xl bg-slate-950 border border-slate-700 px-2 text-xs font-bold text-white"
                      >
                        <option value="MXN">MXN</option>
                        <option value="USD">USD</option>
                      </select>
                    </div>
                  </div>

                  <div className="md:col-span-2 space-y-1.5">
                    <label className="text-xs font-bold text-slate-200">
                      Oferta o diferenciador clave
                    </label>
                    <input
                      type="text"
                      value={brief.differentiator}
                      onChange={(e) =>
                        setBrief({ ...brief, differentiator: e.target.value })
                      }
                      placeholder="Ej. Diagnóstico gratis, entrega el mismo día, atención bilingüe..."
                      className="w-full h-10 rounded-xl bg-slate-950 border border-slate-700 px-3 text-sm text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-200">
                      URL de destino (opcional)
                    </label>
                    <input
                      type="text"
                      value={brief.destinationUrl}
                      onChange={(e) =>
                        setBrief({ ...brief, destinationUrl: e.target.value })
                      }
                      placeholder="https://..."
                      className="w-full h-10 rounded-xl bg-slate-950 border border-slate-700 px-3 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800">
                  <span className="text-[11px] text-slate-400">
                    WhatsApp vinculado: <strong className="text-slate-200 font-mono">{brief.whatsappNumber || officialWhatsapp}</strong>
                  </span>
                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="h-11 px-5 rounded-xl bg-[#0284C7] hover:bg-sky-500 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Diseñando plan...</span>
                      </>
                    ) : (
                      <>
                        <Wand2 className="h-4 w-4" />
                        <span>Generar plan Google Ads</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* RESULTADOS ESTRUCTURADOS (7 SECCIONES COPIABLES) */}
              {plan && (
                <div className="space-y-4">
                  {/* Barra de acciones globales */}
                  <div className="rounded-2xl bg-slate-900 border border-cyan-500/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex-1 min-w-0 flex items-center gap-2">
                      <Edit3 className="h-4 w-4 text-cyan-400 shrink-0" />
                      <input
                        type="text"
                        value={activePlanTitle}
                        onChange={(e) => setActivePlanTitle(e.target.value)}
                        aria-label="Título para guardar este plan"
                        className="w-full h-9 rounded-lg bg-slate-950 border border-slate-700 px-3 text-sm font-bold text-white"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {renderCopyButton(
                        'all-plan',
                        buildFullPlanMarkdown(brief, plan),
                        'Copiar todo'
                      )}
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => void handleSaveToHistory('plan')}
                        className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>{isSaving ? 'Guardando...' : 'Guardar plan'}</span>
                      </button>
                    </div>
                  </div>

                  {/* 1. Estructura */}
                  <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-base font-bold text-white inline-flex items-center gap-2">
                        <Layers className="h-4 w-4 text-cyan-400" />
                        <span>1. Estructura de campaña recomendada</span>
                      </h4>
                      {renderCopyButton(
                        'sec-1',
                        `Campaña: ${plan.campaignStructure.campaignName}\nTipo: ${plan.campaignStructure.campaignType}\nRed: ${plan.campaignStructure.network}\nPuja: ${plan.campaignStructure.biddingStrategy}\nPresupuesto: ${plan.campaignStructure.budgetRecommendation}\nAdvertencias:\n${plan.campaignStructure.warnings.map((w) => `- ${w}`).join('\n')}`
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
                        <span className="text-slate-400 block mb-0.5">Nombre y tipo</span>
                        <strong className="text-white">{plan.campaignStructure.campaignName}</strong>
                        <p className="text-cyan-300 mt-0.5">{plan.campaignStructure.campaignType}</p>
                      </div>
                      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
                        <span className="text-slate-400 block mb-0.5">Red recomendada</span>
                        <strong className="text-white">{plan.campaignStructure.network}</strong>
                      </div>
                      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
                        <span className="text-slate-400 block mb-0.5">Estrategia de puja inicial</span>
                        <strong className="text-white">{plan.campaignStructure.biddingStrategy}</strong>
                      </div>
                      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
                        <span className="text-slate-400 block mb-0.5">Presupuesto sugerido</span>
                        <strong className="text-white">{plan.campaignStructure.budgetRecommendation}</strong>
                      </div>
                    </div>
                    {plan.campaignStructure.warnings.length > 0 && (
                      <div className="rounded-xl bg-amber-950/40 border border-amber-500/35 p-3 space-y-1.5">
                        <div className="text-[11px] font-bold text-amber-300 inline-flex items-center gap-1.5">
                          <ShieldAlert className="h-3.5 w-3.5" />
                          <span>Advertencias para no desperdiciar presupuesto</span>
                        </div>
                        <ul className="space-y-1 text-xs text-amber-100/90">
                          {plan.campaignStructure.warnings.map((w, i) => (
                            <li key={`warn-${i}`}>· {w}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* 2. Grupos y palabras clave */}
                  <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-base font-bold text-white">
                        2. Grupos de anuncios y palabras clave (Frase y Exacta)
                      </h4>
                      {renderCopyButton(
                        'sec-2',
                        plan.adGroups
                          .map(
                            (g) =>
                              `${g.groupName}\nFrase:\n${g.phraseKeywords.join('\n')}\nExacta:\n${g.exactKeywords.join('\n')}`
                          )
                          .join('\n\n')
                      )}
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                      {plan.adGroups.map((group, idx) => (
                        <div
                          key={`grp-${idx}`}
                          className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 space-y-2.5"
                        >
                          <div>
                            <div className="text-sm font-bold text-white">{group.groupName}</div>
                            <p className="text-[11px] text-slate-400">{group.intentSummary}</p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 font-bold">
                              Concordancia de Frase
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {group.phraseKeywords.map((kw, ki) => (
                                <span
                                  key={`ph-${ki}`}
                                  className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-100 text-[11px] font-mono"
                                >
                                  {kw}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold">
                              Concordancia Exacta
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {group.exactKeywords.map((kw, ki) => (
                                <span
                                  key={`ex-${ki}`}
                                  className="px-2 py-0.5 rounded-md bg-emerald-950/70 border border-emerald-500/30 text-emerald-200 text-[11px] font-mono"
                                >
                                  {kw}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 3. Negativas */}
                  <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-base font-bold text-white">
                        3. Palabras clave negativas (locales y genéricas)
                      </h4>
                      {renderCopyButton(
                        'sec-3',
                        [...plan.negativeKeywords.local, ...plan.negativeKeywords.generic].join('\n')
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-2">
                        <div className="text-[11px] font-bold text-amber-300">
                          Negativas locales / de cobertura
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {plan.negativeKeywords.local.map((neg, i) => (
                            <span
                              key={`nl-${i}`}
                              className="px-2 py-0.5 rounded-md bg-amber-950/50 border border-amber-500/30 text-amber-100 text-[11px]"
                            >
                              -{neg}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-2">
                        <div className="text-[11px] font-bold text-rose-300">
                          Negativas genéricas / baja intención
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {plan.negativeKeywords.generic.map((neg, i) => (
                            <span
                              key={`ng-${i}`}
                              className="px-2 py-0.5 rounded-md bg-rose-950/50 border border-rose-500/30 text-rose-100 text-[11px]"
                            >
                              -{neg}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 4. RSA con contador real editable */}
                  <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-display text-base font-bold text-white">
                          4. Anuncios responsivos de búsqueda (RSA)
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          Editables inline con verificación exacta: títulos ≤ 30 caracteres y descripciones ≤ 90 caracteres.
                        </p>
                      </div>
                      {renderCopyButton(
                        'sec-4',
                        `TÍTULOS (<=30):\n${plan.rsaAds.headlines.join('\n')}\n\nDESCRIPCIONES (<=90):\n${plan.rsaAds.descriptions.join('\n')}`
                      )}
                    </div>

                    {hasRsaViolation && (
                      <div className="rounded-xl bg-rose-950/60 border border-rose-500/50 px-3 py-2 text-xs text-rose-100">
                        Uno o más textos superan el límite real de Google Ads (30/90). Acórtalos antes de copiar.
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="text-xs font-bold text-cyan-300">
                        Títulos ({plan.rsaAds.headlines.length}/10 · máx. 30 caracteres)
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {plan.rsaAds.headlines.map((headline, idx) => {
                          const len = headline.length;
                          const over = len > 30;
                          return (
                            <div
                              key={`hl-${idx}`}
                              className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 bg-slate-950 ${
                                over ? 'border-rose-500' : 'border-slate-700'
                              }`}
                            >
                              <span className="text-[11px] font-mono text-slate-500 w-4 shrink-0">
                                {idx + 1}.
                              </span>
                              <input
                                type="text"
                                value={headline}
                                onChange={(e) => updateRsaHeadline(idx, e.target.value)}
                                className="flex-1 min-w-0 bg-transparent text-xs font-semibold text-white focus:outline-none"
                              />
                              <span
                                className={`text-[11px] font-mono font-bold tabular-nums shrink-0 ${
                                  over ? 'text-rose-400' : 'text-emerald-400'
                                }`}
                              >
                                {len}/30
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-bold text-cyan-300">
                        Descripciones ({plan.rsaAds.descriptions.length}/4 · máx. 90 caracteres)
                      </div>
                      <div className="space-y-2">
                        {plan.rsaAds.descriptions.map((desc, idx) => {
                          const len = desc.length;
                          const over = len > 90;
                          return (
                            <div
                              key={`ds-${idx}`}
                              className={`flex items-start gap-2 rounded-xl border px-3 py-2 bg-slate-950 ${
                                over ? 'border-rose-500' : 'border-slate-700'
                              }`}
                            >
                              <span className="text-[11px] font-mono text-slate-500 mt-0.5 w-4 shrink-0">
                                {idx + 1}.
                              </span>
                              <textarea
                                rows={2}
                                value={desc}
                                onChange={(e) => updateRsaDescription(idx, e.target.value)}
                                className="flex-1 min-w-0 bg-transparent text-xs text-white leading-relaxed focus:outline-none resize-none"
                              />
                              <span
                                className={`text-[11px] font-mono font-bold tabular-nums shrink-0 mt-0.5 ${
                                  over ? 'text-rose-400' : 'text-emerald-400'
                                }`}
                              >
                                {len}/90
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* 5. Extensiones / recursos */}
                  <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-base font-bold text-white">
                        5. Extensiones / recursos recomendados
                      </h4>
                      {renderCopyButton(
                        'sec-5',
                        [
                          'ENLACES DE SITIO:',
                          ...plan.extensions.sitelinks.map((s) => `- ${s.title}: ${s.description}`),
                          `TEXTOS DESTACADOS: ${plan.extensions.callouts.join(' · ')}`,
                          ...plan.extensions.structuredSnippets.map(
                            (sn) => `${sn.header}: ${sn.values.join(', ')}`
                          ),
                          `LLAMADA: ${plan.extensions.callNote}`,
                          `WHATSAPP: ${plan.extensions.whatsappNote}`,
                        ].join('\n')
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {plan.extensions.sitelinks.map((sl, i) => (
                        <div
                          key={`sl-${i}`}
                          className="rounded-xl bg-slate-950 border border-slate-800 p-3"
                        >
                          <div className="font-bold text-cyan-300">{sl.title}</div>
                          <div className="text-slate-300 mt-0.5">{sl.description}</div>
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {plan.extensions.callouts.map((c, i) => (
                        <span
                          key={`co-${i}`}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-100 text-[11px] font-medium"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                    {plan.extensions.structuredSnippets.map((sn, i) => (
                      <div key={`sn-${i}`} className="text-xs text-slate-300">
                        <strong className="text-white">{sn.header}:</strong>{' '}
                        {sn.values.join(' · ')}
                      </div>
                    ))}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300 pt-1 border-t border-slate-800">
                      <div>
                        <strong className="text-white">Llamada:</strong> {plan.extensions.callNote}
                      </div>
                      <div>
                        <strong className="text-emerald-300">WhatsApp:</strong>{' '}
                        {plan.extensions.whatsappNote}
                      </div>
                    </div>
                  </div>

                  {/* 6. Landing recomendada */}
                  <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-base font-bold text-white">
                        6. Recomendación de landing / destino
                      </h4>
                      {renderCopyButton(
                        'sec-6',
                        `URL: ${plan.landingRecommendation.recommendedUrl}\nTitular: ${plan.landingRecommendation.headlineSuggestion}\nElementos:\n${plan.landingRecommendation.requiredElements.map((e) => `- ${e}`).join('\n')}\nTips:\n${plan.landingRecommendation.conversionTips.map((t) => `- ${t}`).join('\n')}`
                      )}
                    </div>
                    <div className="text-xs space-y-2 text-slate-300">
                      <div>
                        <strong className="text-white">Destino sugerido:</strong>{' '}
                        <span className="font-mono text-cyan-300 break-all">
                          {plan.landingRecommendation.recommendedUrl}
                        </span>
                      </div>
                      <div>
                        <strong className="text-white">Titular principal:</strong>{' '}
                        {plan.landingRecommendation.headlineSuggestion}
                      </div>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                        {plan.landingRecommendation.requiredElements.map((el, i) => (
                          <li key={`re-${i}`} className="flex items-start gap-1.5">
                            <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{el}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="pt-2 border-t border-slate-800 space-y-1">
                        {plan.landingRecommendation.conversionTips.map((tip, i) => (
                          <p key={`tip-${i}`}>· {tip}</p>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 7. Checklist semanal y errores */}
                  <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-base font-bold text-white inline-flex items-center gap-2">
                        <ClipboardCheck className="h-4 w-4 text-emerald-400" />
                        <span>7. Checklist semanal y errores comunes a evitar</span>
                      </h4>
                      {renderCopyButton(
                        'sec-7',
                        `CHECKLIST:\n${plan.weeklyChecklist.map((c) => `[ ] ${c}`).join('\n')}\n\nEVITAR:\n${plan.commonMistakes.map((m) => `- ${m}`).join('\n')}`
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <ul className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-1.5 text-slate-200">
                        {plan.weeklyChecklist.map((item, i) => (
                          <li key={`chk-${i}`} className="flex items-start gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                      <ul className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-1.5 text-amber-100">
                        {plan.commonMistakes.map((item, i) => (
                          <li key={`err-${i}`} className="flex items-start gap-1.5">
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400 px-1 leading-relaxed">
                    {plan.disclaimer}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* MODO 2: AUDITORÍA RÁPIDA */}
          {activeTab === 'audit' && (
            <div className="space-y-5">
              <form
                onSubmit={handleRunAudit}
                className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-base font-bold text-white">
                      Auditoría rápida de fugas de presupuesto
                    </h4>
                    <p className="text-xs text-slate-400">
                      Pega tus términos de búsqueda reales, lista de palabras clave o descripción de campaña actual para detectar desperdicio y nuevas negativas.
                    </p>
                  </div>
                  <VoiceDictationButton
                    onTranscript={(text) =>
                      setAuditText((prev) => (prev ? `${prev}\n${text}` : text))
                    }
                    label="Dictar"
                    variant="dark"
                    compact
                  />
                </div>
                <textarea
                  rows={6}
                  value={auditText}
                  onChange={(e) => setAuditText(e.target.value)}
                  placeholder="Ejemplo:
curso de uñas mexicali gratis
dentista empleo tijuana
taller ac automotriz cerca de mi
mini app pdf descargar..."
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="submit"
                    disabled={isAuditing}
                    className="h-11 px-5 rounded-xl bg-[#0284C7] hover:bg-sky-500 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isAuditing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Auditando...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        <span>Detectar fugas y negativas</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {auditResult && (
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-base font-bold text-white">
                      Resultado de auditoría
                    </h4>
                    <div className="flex flex-wrap items-center gap-2">
                      {renderCopyButton(
                        'audit-all',
                        buildAuditMarkdown(auditResult),
                        'Copiar todo'
                      )}
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => void handleSaveToHistory('audit')}
                        className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>Guardar auditoría</span>
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {auditResult.executiveSummary}
                  </p>

                  {auditResult.budgetLeaks.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-rose-300">
                        Fugas detectadas
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {auditResult.budgetLeaks.map((leak, idx) => (
                          <div
                            key={`lk-${idx}`}
                            className="rounded-xl bg-rose-950/35 border border-rose-500/35 p-3 text-xs space-y-1"
                          >
                            <div className="font-bold text-white">{leak.termOrIssue}</div>
                            <p className="text-rose-100/90">{leak.reason}</p>
                            <p className="text-cyan-300 font-semibold">→ {leak.action}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-amber-300">
                          Nuevas negativas sugeridas
                        </span>
                        {renderCopyButton(
                          'audit-neg',
                          auditResult.suggestedNegatives.join('\n')
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {auditResult.suggestedNegatives.map((n, i) => (
                          <span
                            key={`an-${i}`}
                            className="px-2 py-0.5 rounded-md bg-amber-950/50 border border-amber-500/30 text-amber-100 text-[11px]"
                          >
                            -{n}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-2">
                      <span className="font-bold text-emerald-300 block">
                        Oportunidades y acciones rápidas
                      </span>
                      <ul className="space-y-1 text-slate-200">
                        {auditResult.keywordOpportunities.map((k, i) => (
                          <li key={`ao-${i}`}>+ {k}</li>
                        ))}
                        {auditResult.quickWins.map((q, i) => (
                          <li key={`aq-${i}`} className="text-cyan-300">
                            · {q}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400">{auditResult.disclaimer}</p>
                </div>
              )}
            </div>
          )}

          {/* MODO 3: RESUMEN PARA CLIENTE (WHATSAPP) */}
          {activeTab === 'summary' && (
            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-display text-base font-bold text-white">
                    Resumen comercial listo para WhatsApp
                  </h4>
                  <p className="text-xs text-slate-400">
                    Versión clara y sin exceso de tecnicismos para compartir con el cliente o editar antes de enviar.
                  </p>
                </div>
                {renderCopyButton('wa-summary', customSummaryText, 'Copiar mensaje')}
              </div>

              <textarea
                rows={8}
                value={customSummaryText}
                onChange={(e) => setCustomSummaryText(e.target.value)}
                placeholder="Genera primero un Plan completo o una Auditoría rápida para obtener automáticamente el resumen listo para WhatsApp..."
                className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3.5 text-sm text-white leading-relaxed focus:outline-none focus:border-cyan-400"
              />

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={whatsappShareHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-11 px-5 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Abrir en WhatsApp</span>
                </a>
                {onApplySummaryToLeadForm && customSummaryText && (
                  <button
                    type="button"
                    onClick={() =>
                      onApplySummaryToLeadForm({
                        businessType: brief.businessType || brief.businessName,
                        interestedSolution: 'Campaña Google Ads Local (NEXO)',
                        needDescription: customSummaryText.slice(0, 600),
                      })
                    }
                    className="h-11 px-4 rounded-xl border border-slate-600 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Pasar al formulario de propuesta
                  </button>
                )}
              </div>
            </div>
          )}

          {/* MODO 4: HISTORIAL GUARDADO */}
          {activeTab === 'history' && (
            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-base font-bold text-white">
                  Historial de planes y auditorías guardados
                </h4>
                <button
                  type="button"
                  onClick={() => void fetchHistory()}
                  className="h-8 px-3 rounded-lg border border-slate-700 bg-slate-800 text-xs font-semibold text-slate-200 cursor-pointer"
                >
                  {isLoadingHistory ? 'Actualizando...' : 'Actualizar'}
                </button>
              </div>

              {history.length === 0 ? (
                <div className="rounded-xl bg-slate-950 border border-slate-800 p-8 text-center text-sm text-slate-400">
                  Aún no has guardado ningún plan o auditoría. Genera uno y pulsa <strong className="text-white">Guardar plan</strong> para consultarlo después.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                              item.mode === 'audit'
                                ? 'bg-amber-950 text-amber-300 border border-amber-500/30'
                                : 'bg-sky-950 text-sky-300 border border-sky-500/30'
                            }`}
                          >
                            {item.mode === 'audit' ? 'Auditoría' : 'Plan completo'}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {new Date(item.updatedAt).toLocaleDateString('es-MX', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-white truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {item.input.businessType} · {item.input.targetLocations}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenSaved(item)}
                          className="h-9 px-3 rounded-lg bg-[#0284C7] hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
                        >
                          Abrir / Editar
                        </button>
                        {deleteConfirmId === item.id ? (
                          <button
                            type="button"
                            onClick={() => void handleDeleteSaved(item.id)}
                            className="h-9 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                          >
                            Confirmar
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(item.id)}
                            aria-label={`Eliminar ${item.title}`}
                            className="h-9 w-9 rounded-lg border border-slate-700 bg-slate-900 hover:bg-rose-950 hover:text-rose-300 text-slate-400 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MODO VISTA PREVIA INTERACTIVA EN VIVO (RSA + NEGATIVAS) */}
          {activeTab === 'preview' && (
            <GoogleAdsLivePreviewPanel
              brief={brief}
              initialHeadlines={plan?.rsaAds.headlines}
              initialDescriptions={plan?.rsaAds.descriptions}
              initialLocalNegatives={plan?.negativeKeywords.local}
              initialGenericNegatives={plan?.negativeKeywords.generic}
              onApplyToPlan={({
                headlines: nextH,
                descriptions: nextD,
                localNegatives: nextL,
                genericNegatives: nextG,
              }) => {
                setPlan((prev) =>
                  prev
                    ? {
                        ...prev,
                        rsaAds: { headlines: nextH, descriptions: nextD },
                        negativeKeywords: { local: nextL, generic: nextG },
                      }
                    : {
                        campaignStructure: {
                          campaignName: `${brief.businessName || brief.businessType} · Búsqueda Local`,
                          campaignType: 'Búsqueda (Search)',
                          network: 'Solo Red de Búsqueda de Google',
                          biddingStrategy: 'Maximizar clics con límite de CPC manual',
                          budgetRecommendation:
                            brief.monthlyBudget > 0
                              ? `$${brief.monthlyBudget.toLocaleString('es-MX')} ${brief.currency}/mes`
                              : 'Definir presupuesto inicial de prueba',
                          warnings: [
                            'Desactiva Red de Display y socios de búsqueda al iniciar.',
                            'Usa orientación geográfica "Presencia" en tu ciudad.',
                          ],
                        },
                        adGroups: [],
                        negativeKeywords: { local: nextL, generic: nextG },
                        rsaAds: { headlines: nextH, descriptions: nextD },
                        extensions: {
                          sitelinks: [],
                          callouts: [],
                          structuredSnippets: [],
                          callNote: brief.whatsappNumber || officialWhatsapp,
                          whatsappNote: 'Enlace directo con mensaje prellenado',
                        },
                        landingRecommendation: {
                          recommendedUrl: brief.destinationUrl || 'Catálogo / Mini App NEXO',
                          headlineSuggestion: nextH[0] || brief.primaryOffer,
                          requiredElements: [],
                          conversionTips: [],
                        },
                        weeklyChecklist: [],
                        commonMistakes: [],
                        clientSummaryWhatsapp: customSummaryText,
                        disclaimer:
                          'Activos creados desde la Vista Previa interactiva. No representan métricas reales ni resultados garantizados de Google Ads.',
                      }
                );
                setActiveTab('plan');
                setStatusMsg('RSA y palabras negativas aplicados al plan completo.');
              }}
            />
          )}
        </div>
      );
    }
  );

NexoGoogleAdsExpertPanel.displayName = 'NexoGoogleAdsExpertPanel';
