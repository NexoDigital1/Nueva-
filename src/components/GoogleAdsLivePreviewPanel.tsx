import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Monitor,
  Pin,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import type { GoogleAdsBriefInput, GoogleAdsLanguage } from '../types/googleAdsExpert.ts';

interface GoogleAdsLivePreviewPanelProps {
  brief: GoogleAdsBriefInput;
  initialHeadlines?: string[];
  initialDescriptions?: string[];
  initialLocalNegatives?: string[];
  initialGenericNegatives?: string[];
  onApplyToPlan: (payload: {
    headlines: string[];
    descriptions: string[];
    localNegatives: string[];
    genericNegatives: string[];
  }) => void;
}

const ANGLES = [
  { id: 'Urgencia y atención rápida hoy', label: 'Urgencia local' },
  { id: 'Oferta, precio claro y cotización sin costo', label: 'Oferta / Precio' },
  { id: 'Confianza, garantía y experiencia comprobable', label: 'Confianza' },
  { id: 'Atención personalizada por WhatsApp en 2 minutos', label: 'WhatsApp directo' },
];

function normalizeForMatch(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export const GoogleAdsLivePreviewPanel: React.FC<GoogleAdsLivePreviewPanelProps> = ({
  brief,
  initialHeadlines,
  initialDescriptions,
  initialLocalNegatives,
  initialGenericNegatives,
  onApplyToPlan,
}) => {
  const [offerInput, setOfferInput] = useState(
    brief.primaryOffer || 'Mini App comercial con catálogo y WhatsApp'
  );
  const [zoneInput, setZoneInput] = useState(
    brief.targetLocations || 'Mexicali, B.C.'
  );
  const [selectedAngle, setSelectedAngle] = useState(ANGLES[0].id);
  const [language, setLanguage] = useState<GoogleAdsLanguage>(brief.language);

  const [headlines, setHeadlines] = useState<string[]>(
    initialHeadlines && initialHeadlines.length > 0
      ? initialHeadlines
      : [
          'Mini App en Mexicali',
          'Catálogo Digital Pro',
          'Pedidos por WhatsApp',
          'Sin Instalar Apps',
          'Abre en 3 Segundos',
          '0% de Comisiones',
          'QR y NFC Incluidos',
          'Cotiza en 1 Toque',
        ]
  );
  const [descriptions, setDescriptions] = useState<string[]>(
    initialDescriptions && initialDescriptions.length > 0
      ? initialDescriptions
      : [
          'Muestra tus fotos, precios y variantes en celular. Recibe pedidos directo en WhatsApp.',
          'Ideal para negocios en Mexicali. Diseño listo para QR, NFC e Instagram sin comisiones.',
        ]
  );
  const [localNegatives, setLocalNegatives] = useState<string[]>(
    initialLocalNegatives && initialLocalNegatives.length > 0
      ? initialLocalNegatives
      : ['tijuana', 'cdmx', 'guadalajara', 'monterrey']
  );
  const [genericNegatives, setGenericNegatives] = useState<string[]>(
    initialGenericNegatives && initialGenericNegatives.length > 0
      ? initialGenericNegatives
      : ['gratis', 'curso', 'empleo', 'pdf', 'tutorial', 'descargar']
  );

  const [blockedExamples, setBlockedExamples] = useState<string[]>([
    'catalogo digital gratis pdf',
    'curso para hacer mini app',
    'empleo marketing tijuana',
  ]);
  const [positiveExamples, setPositiveExamples] = useState<string[]>([
    'catalogo digital para negocio mexicali',
    'mini app para tienda whatsapp',
  ]);

  const [deviceView, setDeviceView] = useState<'mobile' | 'desktop'>('mobile');
  const [comboOffset, setComboOffset] = useState(0);
  const [pinnedIndex, setPinnedIndex] = useState<number | null>(null);
  const [newNegativeInput, setNewNegativeInput] = useState('');
  const [newNegativeGroup, setNewNegativeGroup] = useState<'generic' | 'local'>('generic');
  const [testQuery, setTestQuery] = useState('catalogo digital gratis pdf');

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const allNegatives = useMemo(
    () => [
      ...localNegatives.map((term) => ({ term, group: 'local' as const })),
      ...genericNegatives.map((term) => ({ term, group: 'generic' as const })),
    ],
    [localNegatives, genericNegatives]
  );

  const matchCheck = useMemo(() => {
    const q = normalizeForMatch(testQuery);
    if (!q) return null;
    const hit = allNegatives.find(({ term }) => {
      const cleanTerm = normalizeForMatch(term.replace(/^[-"[\]]+|["[\]]+$/g, ''));
      if (!cleanTerm) return false;
      const escaped = cleanTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|\\s)${escaped}(\\s|$)`, 'i');
      return regex.test(q);
    });
    return hit || null;
  }, [testQuery, allNegatives]);

  const previewHeadlines = useMemo(() => {
    const valid = headlines.filter((h) => h.trim().length > 0);
    if (valid.length === 0) return ['Tu anuncio aquí'];
    const picked: string[] = [];
    if (pinnedIndex !== null && headlines[pinnedIndex]?.trim()) {
      picked.push(headlines[pinnedIndex].trim());
    }
    for (let i = 0; i < valid.length && picked.length < 3; i += 1) {
      const candidate = valid[(comboOffset + i) % valid.length];
      if (!picked.includes(candidate)) picked.push(candidate);
    }
    return picked;
  }, [headlines, comboOffset, pinnedIndex]);

  const previewDescriptions = useMemo(() => {
    const valid = descriptions.filter((d) => d.trim().length > 0);
    if (valid.length === 0) return ['Escribe una descripción para verla aquí.'];
    const first = valid[comboOffset % valid.length];
    const second = valid.length > 1 ? valid[(comboOffset + 1) % valid.length] : '';
    return second && deviceView === 'desktop' ? [first, second] : [first];
  }, [descriptions, comboOffset, deviceView]);

  const displayUrl = useMemo(() => {
    try {
      const raw = brief.destinationUrl?.trim();
      if (raw && /^https?:\/\//i.test(raw)) {
        const u = new URL(raw);
        return `${u.hostname} › catalogo › ${zoneInput.split(',')[0].toLowerCase().trim().replace(/\s+/g, '-') || 'local'}`;
      }
    } catch {
      // Fallback visual domain
    }
    return `nexodigitalmexicali.com › ${zoneInput.split(',')[0].toLowerCase().trim().replace(/\s+/g, '-') || 'mexicali'}`;
  }, [brief.destinationUrl, zoneInput]);

  const handleGeneratePreview = async () => {
    setErrorMsg('');
    setStatusMsg('');
    setIsGenerating(true);
    try {
      const res = await fetch('/api/google-ads-expert/preview-rsa-negatives', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: brief.businessName,
          businessType: brief.businessType,
          primaryOffer: offerInput,
          targetLocations: zoneInput,
          angle: selectedAngle,
          differentiator: brief.differentiator,
          language,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        preview?: {
          headlines: string[];
          descriptions: string[];
          negativeKeywords: { local: string[]; generic: string[] };
          blockedExamples: string[];
          positiveExamples: string[];
        };
      };
      if (!res.ok || !data.ok || !data.preview) {
        setErrorMsg(data.error || 'No se pudo generar la vista previa en este momento.');
        return;
      }

      setHeadlines(data.preview.headlines);
      setDescriptions(data.preview.descriptions);
      setLocalNegatives(data.preview.negativeKeywords.local);
      setGenericNegatives(data.preview.negativeKeywords.generic);
      setBlockedExamples(data.preview.blockedExamples);
      setPositiveExamples(data.preview.positiveExamples);
      if (data.preview.blockedExamples[0]) {
        setTestQuery(data.preview.blockedExamples[0]);
      }
      setPinnedIndex(null);
      setComboOffset(0);
      setStatusMsg('Vista previa generada en vivo con límites RSA verificados (≤30 / ≤90).');
    } catch {
      setErrorMsg('Error de conexión con el servidor. Intenta nuevamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddNegative = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newNegativeInput.trim().toLowerCase();
    if (!cleaned) return;
    if (newNegativeGroup === 'local') {
      if (!localNegatives.some((n) => n.toLowerCase() === cleaned)) {
        setLocalNegatives((prev) => [...prev, cleaned]);
      }
    } else {
      if (!genericNegatives.some((n) => n.toLowerCase() === cleaned)) {
        setGenericNegatives((prev) => [...prev, cleaned]);
      }
    }
    setNewNegativeInput('');
  };

  const handleRemoveNegative = (term: string, group: 'local' | 'generic') => {
    if (group === 'local') {
      setLocalNegatives((prev) => prev.filter((t) => t !== term));
    } else {
      setGenericNegatives((prev) => prev.filter((t) => t !== term));
    }
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1600);
    } catch {
      setErrorMsg('No se pudo copiar al portapapeles.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Barra interactiva de generación rápida */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 space-y-1">
            <label className="text-[11px] font-bold text-slate-300">
              Producto / servicio a probar en vivo
            </label>
            <input
              type="text"
              value={offerInput}
              onChange={(e) => setOfferInput(e.target.value)}
              placeholder="Ej. Reparación de A/C automotriz, uñas gelish..."
              className="w-full h-10 rounded-xl bg-slate-950 border border-slate-700 px-3 text-sm text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div className="md:col-span-4 space-y-1">
            <label className="text-[11px] font-bold text-slate-300">
              Ciudad / zona
            </label>
            <input
              type="text"
              value={zoneInput}
              onChange={(e) => setZoneInput(e.target.value)}
              className="w-full h-10 rounded-xl bg-slate-950 border border-slate-700 px-3 text-sm text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div className="md:col-span-3 space-y-1">
            <label className="text-[11px] font-bold text-slate-300">Idioma</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as GoogleAdsLanguage)}
              className="w-full h-10 rounded-xl bg-slate-950 border border-slate-700 px-3 text-xs font-bold text-white"
            >
              <option value="es">Español</option>
              <option value="en">Inglés</option>
              <option value="bilingual">Bilingüe</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-400 mr-1">Enfoque:</span>
            {ANGLES.map((angle) => {
              const active = selectedAngle === angle.id;
              return (
                <button
                  key={angle.id}
                  type="button"
                  onClick={() => setSelectedAngle(angle.id)}
                  className={`h-8 px-2.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                      : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {angle.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={isGenerating}
            onClick={() => void handleGeneratePreview()}
            className="h-10 px-4 rounded-xl bg-[#0284C7] hover:bg-sky-500 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Generando...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Generar RSA + Negativas</span>
              </>
            )}
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-rose-950/60 border border-rose-500/50 px-3 py-2 text-xs text-rose-100 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {statusMsg && !errorMsg && (
          <div className="rounded-xl bg-emerald-950/45 border border-emerald-500/35 px-3 py-2 text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}
      </div>

      {/* GRID PRINCIPAL: Simulador Google SERP (izquierda) + Filtro de Negativas en vivo (derecha) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* COLUMNA 1: Simulador Google Ads RSA */}
        <div className="xl:col-span-7 rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-base font-bold text-white">
                Vista previa en Búsqueda de Google
              </h4>
              <p className="text-[11px] text-slate-400">
                Edita cualquier título o descripción abajo y el anuncio se actualiza al instante.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="inline-flex rounded-lg bg-slate-950 border border-slate-800 p-0.5">
                <button
                  type="button"
                  onClick={() => setDeviceView('mobile')}
                  aria-label="Vista móvil"
                  className={`h-7 w-8 rounded-md flex items-center justify-center cursor-pointer ${
                    deviceView === 'mobile'
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeviceView('desktop')}
                  aria-label="Vista escritorio"
                  className={`h-7 w-8 rounded-md flex items-center justify-center cursor-pointer ${
                    deviceView === 'desktop'
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setComboOffset((n) => n + 1)}
                className="h-8 px-2.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3 text-cyan-300" />
                <span>Rotar</span>
              </button>
            </div>
          </div>

          {/* Tarjeta realista estilo Google Search Sponsored Result */}
          <div
            className={`nexo-keep-light mx-auto rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-lg p-4 sm:p-5 space-y-2 transition-all ${
              deviceView === 'mobile' ? 'max-w-[390px]' : 'w-full'
            }`}
          >
            <div className="text-[11px] font-bold text-slate-950 tracking-tight">
              Patrocinado
            </div>
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-slate-950 text-cyan-300 text-[10px] font-bold flex items-center justify-center shrink-0">
                {(brief.businessName || 'N').slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 leading-tight">
                <div className="text-xs font-semibold text-slate-900 truncate">
                  {brief.businessName || 'Tu Negocio Local'}
                </div>
                <div className="text-[11px] text-slate-600 truncate">{displayUrl}</div>
              </div>
            </div>

            <div className="text-[18px] sm:text-[19px] leading-snug font-medium text-[#1A0DAB] hover:underline cursor-default">
              {previewHeadlines.join(' | ')}
            </div>

            <p className="text-[13px] leading-relaxed text-[#4D5156]">
              {previewDescriptions.join(' ')}
            </p>

            <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2 text-[11px] font-medium text-[#1A0DAB]">
              <span>Ver catálogo</span>
              <span className="text-slate-300">·</span>
              <span>Cotizar por WhatsApp</span>
              <span className="text-slate-300">·</span>
              <span>{zoneInput.split(',')[0]}</span>
            </div>
          </div>

          {/* Editores en vivo de títulos y descripciones con contador */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-cyan-300">
                Títulos ({headlines.length}/10 · toca el pin para fijar en posición 1)
              </span>
              <button
                type="button"
                onClick={() =>
                  void handleCopy(
                    'live-rsa',
                    `TÍTULOS:\n${headlines.join('\n')}\n\nDESCRIPCIONES:\n${descriptions.join('\n')}`
                  )
                }
                className="h-7 px-2.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'live-rsa' ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3 text-cyan-300" />
                )}
                <span>{copiedKey === 'live-rsa' ? 'Copiado' : 'Copiar RSA'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {headlines.map((h, i) => {
                const over = h.length > 30;
                const pinned = pinnedIndex === i;
                return (
                  <div
                    key={`live-h-${i}`}
                    className={`flex items-center gap-1.5 rounded-xl border bg-slate-950 px-2.5 py-1.5 ${
                      over
                        ? 'border-rose-500'
                        : pinned
                          ? 'border-cyan-400'
                          : 'border-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setPinnedIndex(pinned ? null : i)}
                      title={pinned ? 'Quitar fijación' : 'Fijar en posición 1'}
                      aria-label={pinned ? 'Quitar fijación' : 'Fijar título'}
                      className={`h-6 w-6 rounded-md flex items-center justify-center shrink-0 cursor-pointer ${
                        pinned
                          ? 'bg-cyan-500/20 text-cyan-300'
                          : 'text-slate-500 hover:text-slate-200'
                      }`}
                    >
                      <Pin className="h-3 w-3" />
                    </button>
                    <input
                      type="text"
                      value={h}
                      onChange={(e) => {
                        const next = [...headlines];
                        next[i] = e.target.value;
                        setHeadlines(next);
                      }}
                      className="flex-1 min-w-0 bg-transparent text-xs font-medium text-white focus:outline-none"
                    />
                    <span
                      className={`text-[10px] font-mono font-bold tabular-nums shrink-0 ${
                        over ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      {h.length}/30
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-cyan-300 block">
                Descripciones ({descriptions.length}/4 · máx. 90 caracteres)
              </span>
              {descriptions.map((d, i) => {
                const over = d.length > 90;
                return (
                  <div
                    key={`live-d-${i}`}
                    className={`flex items-start gap-2 rounded-xl border bg-slate-950 px-3 py-2 ${
                      over ? 'border-rose-500' : 'border-slate-700'
                    }`}
                  >
                    <textarea
                      rows={2}
                      value={d}
                      onChange={(e) => {
                        const next = [...descriptions];
                        next[i] = e.target.value;
                        setDescriptions(next);
                      }}
                      className="flex-1 min-w-0 bg-transparent text-xs text-white leading-relaxed focus:outline-none resize-none"
                    />
                    <span
                      className={`text-[10px] font-mono font-bold tabular-nums shrink-0 mt-0.5 ${
                        over ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      {d.length}/90
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* COLUMNA 2: Simulador en vivo de Palabras Clave Negativas */}
        <div className="xl:col-span-5 rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="font-display text-base font-bold text-white">
                  Simulador de palabras negativas
                </h4>
                <p className="text-[11px] text-slate-400">
                  Prueba una búsqueda real para confirmar si tus negativas frenan el gasto innecesario.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  void handleCopy(
                    'live-neg',
                    [...localNegatives, ...genericNegatives].map((n) => `-${n}`).join('\n')
                  )
                }
                className="h-8 px-2.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                {copiedKey === 'live-neg' ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3 text-cyan-300" />
                )}
                <span>{copiedKey === 'live-neg' ? 'Copiadas' : 'Copiar'}</span>
              </button>
            </div>

            {/* Probador de búsqueda */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={testQuery}
                  onChange={(e) => setTestQuery(e.target.value)}
                  placeholder="Escribe una búsqueda que haría un usuario..."
                  className="w-full h-10 rounded-xl bg-slate-950 border border-slate-700 pl-9 pr-3 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              {testQuery.trim() && (
                <div
                  className={`rounded-xl border p-3 flex items-start gap-2.5 text-xs ${
                    matchCheck
                      ? 'bg-emerald-950/45 border-emerald-500/45 text-emerald-100'
                      : 'bg-sky-950/45 border-sky-500/40 text-sky-100'
                  }`}
                >
                  {matchCheck ? (
                    <Ban className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <ShieldCheck className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    {matchCheck ? (
                      <>
                        <strong className="text-emerald-300 block">
                          BLOQUEADA — Presupuesto protegido
                        </strong>
                        <span>
                          La negativa <strong>-{matchCheck.term}</strong> ({matchCheck.group === 'local' ? 'local' : 'genérica'}) impide mostrar tu anuncio en esta búsqueda.
                        </span>
                      </>
                    ) : (
                      <>
                        <strong className="text-cyan-300 block">
                          ACTIVA — El anuncio sí podría mostrarse
                        </strong>
                        <span>
                          Ninguna palabra negativa bloqueó esta búsqueda. Si no es cliente ideal, agrégala abajo.
                        </span>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Chips rápidos de prueba */}
              <div className="flex flex-wrap gap-1.5">
                {blockedExamples.slice(0, 3).map((ex, i) => (
                  <button
                    key={`bex-${i}`}
                    type="button"
                    onClick={() => setTestQuery(ex)}
                    className="px-2 py-1 rounded-md bg-rose-950/40 border border-rose-500/30 text-rose-200 text-[10px] hover:bg-rose-950/70 cursor-pointer"
                  >
                    Probar: {ex}
                  </button>
                ))}
                {positiveExamples.slice(0, 2).map((ex, i) => (
                  <button
                    key={`pex-${i}`}
                    type="button"
                    onClick={() => setTestQuery(ex)}
                    className="px-2 py-1 rounded-md bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 text-[10px] hover:bg-emerald-950/70 cursor-pointer"
                  >
                    Probar: {ex}
                  </button>
                ))}
              </div>
            </div>

            {/* Agregar nueva negativa en tiempo real */}
            <form onSubmit={handleAddNegative} className="flex gap-2">
              <input
                type="text"
                value={newNegativeInput}
                onChange={(e) => setNewNegativeInput(e.target.value)}
                placeholder="Agregar negativa (ej. vacante, usada)..."
                className="flex-1 min-w-0 h-9 rounded-lg bg-slate-950 border border-slate-700 px-3 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <select
                value={newNegativeGroup}
                onChange={(e) =>
                  setNewNegativeGroup(e.target.value as 'generic' | 'local')
                }
                aria-label="Tipo de negativa"
                className="h-9 rounded-lg bg-slate-950 border border-slate-700 px-2 text-[11px] font-bold text-slate-200"
              >
                <option value="generic">Genérica</option>
                <option value="local">Local</option>
              </select>
              <button
                type="submit"
                aria-label="Agregar palabra negativa"
                className="h-9 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </form>

            {/* Listas de negativas editables */}
            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-amber-300">
                  Locales ({localNegatives.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {localNegatives.map((term) => (
                    <span
                      key={`loc-${term}`}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-950/50 border border-amber-500/35 text-amber-100 text-[11px]"
                    >
                      <span>-{term}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveNegative(term, 'local')}
                        aria-label={`Quitar ${term}`}
                        className="text-amber-300/80 hover:text-white cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-rose-300">
                  Genéricas ({genericNegatives.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {genericNegatives.map((term) => (
                    <span
                      key={`gen-${term}`}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-950/50 border border-rose-500/35 text-rose-100 text-[11px]"
                    >
                      <span>-{term}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveNegative(term, 'generic')}
                        aria-label={`Quitar ${term}`}
                        className="text-rose-300/80 hover:text-white cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onApplyToPlan({
                headlines,
                descriptions,
                localNegatives,
                genericNegatives,
              })
            }
            className="w-full h-10 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Aplicar estos activos al plan completo</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
