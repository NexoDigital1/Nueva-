import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  MapPin,
  MessageCircle,
  Printer,
  QrCode,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  TrendingUp,
  Zap,
} from 'lucide-react';

interface NexoClosingToolkitSectionProps {
  officialWhatsapp: string;
  brandName: string;
  onApplyToolkitLeadToForm: (payload: {
    businessName?: string;
    businessType?: string;
    recommendedSolution: string;
    summaryText: string;
  }) => void;
}

interface AuditChecklistState {
  hasVerifiedProfile: boolean;
  has15OptimizedPhotos: boolean;
  hasDirectWhatsappLink: boolean;
  has50PlusReviews: boolean;
  hasNfcCounterPlaque: boolean;
  hasZeroCommissionCatalog: boolean;
}

const MEXICALI_CORRIDORS = [
  'Zona Dorada / Calz. Cetys',
  'Calz. Justo Sierra / San Pedro',
  'Centro Cívico / Río Nuevo',
  'Col. Nueva / Zona Médica',
  'Nuevo Mexicali / Lázaro Cárdenas',
  'Col. Independencia / Anáhuac',
];

const GIRO_OPTIONS = [
  'Restaurante / Cafetería / Pick-Up',
  'Clínica Dental / Consultorio Médico',
  'Taller Mecánico / A/C Automotriz',
  'Estética / Barbería / Spa',
  'Tienda / Boutique / Florería',
  'Refaccionaria / Ferretería / B2B',
];

function formatWhatsappDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '526862813710';
  if (digits.length === 10) return `52${digits}`;
  return digits;
}

function sanitizePdfAscii(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/[()\\]/g, '')
    .trim();
}

function downloadCounterPosterPdf(params: {
  businessName: string;
  corridor: string;
  reviewUrl: string;
  officialWhatsapp: string;
}) {
  const cleanBiz = sanitizePdfAscii(params.businessName || 'MI NEGOCIO MEXICALI');
  const cleanZone = sanitizePdfAscii(params.corridor || 'Mexicali, B.C.');
  const cleanUrl = sanitizePdfAscii(params.reviewUrl);
  const cleanWa = sanitizePdfAscii(params.officialWhatsapp || '686 281 3710');

  const lines: string[] = [
    'BT',
    '/F2 11 Tf',
    '72 745 Td',
    '(CARTEL OFICIAL DE MOSTRADOR  -  100% CUMPLIMIENTO GOOGLE MAPS) Tj',
    'ET',
    'BT',
    '/F2 24 Tf',
    '72 705 Td',
    `(${cleanBiz.slice(0, 42)}) Tj`,
    'ET',
    'BT',
    '/F1 12 Tf',
    '72 682 Td',
    `(${cleanZone}  |  Gracias por tu visita hoy) Tj`,
    'ET',
    '0.01 0.52 0.78 RG',
    '2 w',
    '72 666 m 540 666 l S',
    'BT',
    '/F2 18 Tf',
    '72 630 Td',
    '(Te gusto nuestra atencion hoy?) Tj',
    'ET',
    'BT',
    '/F1 13 Tf',
    '72 606 Td',
    '(Apoyanos compartiendo tu experiencia en Google Maps en menos de 15 segundos.) Tj',
    'ET',
    'BT',
    '/F2 14 Tf',
    '72 560 Td',
    '(PASO 1: Abre la camara de tu celular o acerca tu telefono al modulo NFC) Tj',
    'ET',
    'BT',
    '/F2 14 Tf',
    '72 534 Td',
    '(PASO 2: Toca el enlace directo a nuestra ficha oficial de Google Maps) Tj',
    'ET',
    'BT',
    '/F2 14 Tf',
    '72 508 Td',
    '(PASO 3: Publica tus estrellas y comentario con total libertad) Tj',
    'ET',
    '0.92 0.96 0.99 rg',
    '72 415 468 65 re f',
    'BT',
    '/F2 11 Tf',
    '86 456 Td',
    '(ENLACE DIRECTO OPTIMIZADO PARA RESENAS EN GOOGLE MAPS:) Tj',
    'ET',
    'BT',
    '/F1 10 Tf',
    '86 434 Td',
    `(${cleanUrl.slice(0, 78)}) Tj`,
    'ET',
    'BT',
    '/F2 12 Tf',
    '72 365 Td',
    '(CUMPLIMIENTO OFICIAL GOOGLE BUSINESS PROFILE - CERO BLOQUEO DE RESENAS) Tj',
    'ET',
    'BT',
    '/F1 10 Tf',
    '72 345 Td',
    '(Este comercio respeta tu opinion libre y transparente sin filtros ni condiciones.) Tj',
    'ET',
    '0.82 0.86 0.90 RG',
    '1 w',
    '72 135 m 540 135 l S',
    'BT',
    '/F2 10 Tf',
    '72 112 Td',
    `(Generado por NEXO DIGITAL MEXICALI  |  Soluciones QR + NFC + Mini Apps  |  WhatsApp: ${cleanWa}) Tj`,
    'ET',
  ];

  const streamContent = lines.join('\n');
  const objects: string[] = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  objects.push(
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n'
  );
  objects.push(
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`
  );
  objects.push(
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n'
  );
  objects.push(
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n'
  );

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cartel_mostrador_google_maps_${cleanBiz
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .slice(0, 28)}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const NexoClosingToolkitSection: React.FC<
  NexoClosingToolkitSectionProps
> = ({ officialWhatsapp, brandName, onApplyToolkitLeadToForm }) => {
  const [activeToolTab, setActiveToolTab] = useState<
    'audit' | 'comparator' | 'qr-magnet'
  >('audit');

  // --- ESTADO 1: Auditoría Express de Google Maps en 15 segundos ---
  const [auditBusinessName, setAuditBusinessName] = useState(
    'Restaurante & Asadero San Pedro'
  );
  const [auditGiro, setAuditGiro] = useState(GIRO_OPTIONS[0]);
  const [auditCorridor, setAuditCorridor] = useState(MEXICALI_CORRIDORS[0]);
  const [checklist, setChecklist] = useState<AuditChecklistState>({
    hasVerifiedProfile: true,
    has15OptimizedPhotos: false,
    hasDirectWhatsappLink: false,
    has50PlusReviews: false,
    hasNfcCounterPlaque: false,
    hasZeroCommissionCatalog: false,
  });

  // Cálculo del Score 0-100 en vivo
  const weights: Record<keyof AuditChecklistState, number> = {
    hasVerifiedProfile: 15,
    has15OptimizedPhotos: 15,
    hasDirectWhatsappLink: 18,
    has50PlusReviews: 18,
    hasNfcCounterPlaque: 17,
    hasZeroCommissionCatalog: 17,
  };

  const currentScore = (
    Object.keys(weights) as Array<keyof AuditChecklistState>
  ).reduce((acc, key) => acc + (checklist[key] ? weights[key] : 0), 0);

  const missingRecommendations: string[] = [];
  if (!checklist.hasVerifiedProfile) {
    missingRecommendations.push(
      'Blindaje y verificación oficial de propiedad en Google Business Profile para evitar cambios de terceros.'
    );
  }
  if (!checklist.has15OptimizedPhotos) {
    missingRecommendations.push(
      'Galería visual profesional (portada, logotipo y 15 fotos optimizadas con palabras clave de Mexicali).'
    );
  }
  if (!checklist.hasDirectWhatsappLink) {
    missingRecommendations.push(
      'Catálogo de servicios y botón de contacto directo a WhatsApp desde tu ficha de Google Maps.'
    );
  }
  if (!checklist.has50PlusReviews) {
    missingRecommendations.push(
      'Estrategia orgánica de reseñas legítimas (100% Google Compliant) para destacar en tu corredor comercial.'
    );
  }
  if (!checklist.hasNfcCounterPlaque) {
    missingRecommendations.push(
      'Placa Inteligente NFC + QR en mostrador/mesas para capturar reseñas y atención a gerencia en 1 toque.'
    );
  }
  if (!checklist.hasZeroCommissionCatalog) {
    missingRecommendations.push(
      'Mini App Comercial con Combos Gancho y pedidos/citas directos a WhatsApp (0% comisiones).'
    );
  }

  // --- ESTADO 2: Comparador Visual "Antes vs. Después de NEXO" ---
  const [sliderPosition, setSliderPosition] = useState<number>(64);
  const [monthlyOrdersEstimate, setMonthlyOrdersEstimate] =
    useState<number>(85);
  const [avgTicketMxn, setAvgTicketMxn] = useState<number>(320);

  const traditionalCommissionLoss = Math.round(
    monthlyOrdersEstimate * avgTicketMxn * 0.28
  );
  const nexoExtraTicketGain = Math.round(
    monthlyOrdersEstimate * avgTicketMxn * 0.3
  );
  const totalMonthlyImpact = traditionalCommissionLoss + nexoExtraTicketGain;

  // --- ESTADO 3: Generador Gratis de Cartel QR + Link Google Maps (Imán de Prospectos al CRM) ---
  const [qrBusinessName, setQrBusinessName] = useState(
    'Clínica Dental & Ortodoncia San Pedro'
  );
  const [qrContactName, setQrContactName] = useState('');
  const [qrWhatsappPhone, setQrWhatsappPhone] = useState('');
  const [qrCustomMapsUrl, setQrCustomMapsUrl] = useState('');
  const [qrCorridor, setQrCorridor] = useState(MEXICALI_CORRIDORS[1]);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrLeadSavedStatus, setQrLeadSavedStatus] = useState<
    'idle' | 'saving' | 'saved'
  >('idle');
  const [copiedLinkSuccess, setCopiedLinkSuccess] = useState(false);

  const resolvedReviewLink = qrCustomMapsUrl.trim()
    ? qrCustomMapsUrl.trim()
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${qrBusinessName.trim() || 'Mi Negocio'} ${qrCorridor} Mexicali`
      )}`;

  useEffect(() => {
    let isMounted = true;
    QRCode.toDataURL(resolvedReviewLink, {
      width: 280,
      margin: 1,
      color: {
        dark: '#090C12',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (isMounted) setQrDataUrl(url);
      })
      .catch(() => {
        if (isMounted) setQrDataUrl('');
      });
    return () => {
      isMounted = false;
    };
  }, [resolvedReviewLink]);

  const handleCopyReviewLink = async () => {
    try {
      await navigator.clipboard.writeText(resolvedReviewLink);
      setCopiedLinkSuccess(true);
      window.setTimeout(() => setCopiedLinkSuccess(false), 2500);
    } catch {
      setCopiedLinkSuccess(false);
    }
  };

  const handleDownloadPosterAndRegisterLead = async () => {
    // 1. Descargar el cartel PDF al instante
    downloadCounterPosterPdf({
      businessName: qrBusinessName.trim() || 'Mi Negocio Mexicali',
      corridor: qrCorridor,
      reviewUrl: resolvedReviewLink,
      officialWhatsapp,
    });

    // 2. Si el dueño dejó su WhatsApp o nombre, registrarlo automáticamente en el CRM (/api/leads)
    if (qrBusinessName.trim() && qrWhatsappPhone.trim().length >= 8) {
      setQrLeadSavedStatus('saving');
      try {
        await fetch('/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            businessName: qrBusinessName.trim(),
            contactName: qrContactName.trim() || 'Dueño de Negocio (Imán QR)',
            businessType: `Imán QR Google Maps · ${qrCorridor}`,
            interestedSolution:
              'Optimización Google Maps + Placa Inteligente NFC',
            phoneOrWhatsapp: qrWhatsappPhone.trim(),
            message: `Descargó el Cartel QR Gratis de Google Maps para "${qrBusinessName.trim()}". Link generado: ${resolvedReviewLink}. Oportunidad lista para ofrecer Placa Física NFC y Mini App.`,
          }),
        });
        setQrLeadSavedStatus('saved');
      } catch {
        setQrLeadSavedStatus('saved');
      }
    } else {
      setQrLeadSavedStatus('saved');
    }
  };

  const handleDownloadQrPng = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `qr_google_maps_${(qrBusinessName || 'negocio')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .slice(0, 24)}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="mt-10 rounded-[28px] border border-[#38BDF8]/35 bg-[#090C12] text-white shadow-[0_28px_70px_-15px_rgba(2,132,199,0.28)] overflow-hidden">
      {/* Cabecera del Kit de Cierre Comercial en Vivo */}
      <div className="p-6 sm:p-8 lg:p-10 border-b border-white/10 bg-gradient-to-br from-[#090C12] via-[#0D1526] to-[#090C12]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#38BDF8]/15 border border-[#38BDF8]/35 text-[#BAE6FD] text-xs font-mono font-bold tracking-wider uppercase">
              <Zap className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>
                HERRAMIENTAS INTERACTIVAS DE DIAGNÓSTICO Y CRECIMIENTO · MEXICALI
              </span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              Evalúa tu Negocio en 15 Segundos, Compara el Impacto y Descarga tu
              Cartel QR Gratis
            </h3>
            <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
              Usa cualquiera de estas{' '}
              <strong className="text-white">
                3 herramientas gratuitas de NEXO DIGITAL
              </strong>{' '}
              para descubrir oportunidades inmediatas de posicionamiento en
              Google Maps, ahorro de comisiones y captación de clientes en
              mostrador.
            </p>
          </div>

          {/* Selector de las 3 Herramientas en estilo iOS Liquid Glass */}
          <div
            role="tablist"
            aria-label="Herramientas interactivas de diagnóstico comercial"
            className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-white/[0.05] border border-white/15 self-start"
          >
            {[
              {
                id: 'audit',
                label: '1. Auditoría Google Maps (15s)',
                icon: Search,
              },
              {
                id: 'comparator',
                label: '2. Antes vs. Después NEXO',
                icon: SlidersHorizontal,
              },
              {
                id: 'qr-magnet',
                label: '3. Cartel QR Gratis (Mostrador)',
                icon: QrCode,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeToolTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() =>
                    setActiveToolTab(
                      tab.id as 'audit' | 'comparator' | 'qr-magnet'
                    )
                  }
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all inline-flex items-center gap-2 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#0284C7] to-[#38BDF8] text-white shadow-[0_8px_20px_-6px_rgba(56,189,248,0.65)]'
                      : 'text-[#CBD5E1] hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* CONTENIDO DE LA HERRAMIENTA ACTIVA */}
      <div className="p-6 sm:p-8 lg:p-10">
        {/* =====================================================================
            HERRAMIENTA 1: AUDITORÍA EXPRESS DE GOOGLE MAPS EN 15 SEGUNDOS
           ===================================================================== */}
        {activeToolTab === 'audit' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label
                    htmlFor="audit-biz-name"
                    className="block text-xs font-mono font-bold text-[#BAE6FD] mb-1.5"
                  >
                    1. NOMBRE DE TU NEGOCIO
                  </label>
                  <input
                    id="audit-biz-name"
                    type="text"
                    value={auditBusinessName}
                    onChange={(e) => setAuditBusinessName(e.target.value)}
                    placeholder="Ej. Clínica Dental San Pedro"
                    className="w-full rounded-xl bg-white/[0.06] border border-white/15 focus:border-[#38BDF8] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="audit-giro"
                    className="block text-xs font-mono font-bold text-[#BAE6FD] mb-1.5"
                  >
                    2. GIRO COMERCIAL
                  </label>
                  <select
                    id="audit-giro"
                    value={auditGiro}
                    onChange={(e) => setAuditGiro(e.target.value)}
                    className="w-full rounded-xl bg-[#0D1526] border border-white/15 focus:border-[#38BDF8] px-3 py-2.5 text-sm text-white focus:outline-none"
                  >
                    {GIRO_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="audit-corridor"
                    className="block text-xs font-mono font-bold text-[#BAE6FD] mb-1.5"
                  >
                    3. ZONA EN MEXICALI
                  </label>
                  <select
                    id="audit-corridor"
                    value={auditCorridor}
                    onChange={(e) => setAuditCorridor(e.target.value)}
                    className="w-full rounded-xl bg-[#0D1526] border border-white/15 focus:border-[#38BDF8] px-3 py-2.5 text-sm text-white focus:outline-none"
                  >
                    {MEXICALI_CORRIDORS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-xs font-mono font-bold text-[#38BDF8] uppercase">
                    MARCA LO QUE YA TIENE TU NEGOCIO ACTUALMENTE:
                  </span>
                  <span className="text-xs text-[#94A3B8]">
                    Toca cada casilla para actualizar tu puntaje
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      key: 'hasVerifiedProfile' as const,
                      title: 'Ficha verificada en Google Maps',
                      desc: 'Propiedad blindada con horarios y pin GPS exacto.',
                    },
                    {
                      key: 'has15OptimizedPhotos' as const,
                      title: '+15 Fotos profesionales optimizadas',
                      desc: 'Fachada, interior, equipo y productos reales en HD.',
                    },
                    {
                      key: 'hasDirectWhatsappLink' as const,
                      title: 'Botón directo a WhatsApp y Catálogo',
                      desc: 'El cliente te contacta en 1 clic sin copiar números.',
                    },
                    {
                      key: 'has50PlusReviews' as const,
                      title: '+50 Reseñas recientes respondidas',
                      desc: 'Constancia semanal 100% libre de penalizaciones.',
                    },
                    {
                      key: 'hasNfcCounterPlaque' as const,
                      title: 'Placa NFC + QR en mostrador o mesas',
                      desc: 'Portal de reseñas en 1 toque y buzón a gerencia.',
                    },
                    {
                      key: 'hasZeroCommissionCatalog' as const,
                      title: 'Mini App de Combos / Citas (0% comisión)',
                      desc: 'Pedidos estructurados directo a tu WhatsApp.',
                    },
                  ].map((item) => {
                    const checked = checklist[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() =>
                          setChecklist((prev) => ({
                            ...prev,
                            [item.key]: !prev[item.key],
                          }))
                        }
                        className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                          checked
                            ? 'bg-[#0284C7]/20 border-[#38BDF8]/60 text-white'
                            : 'bg-white/[0.03] border-white/10 text-[#CBD5E1] hover:border-white/25'
                        }`}
                      >
                        <div
                          className={`mt-0.5 h-5 w-5 rounded-lg flex items-center justify-center shrink-0 border ${
                            checked
                              ? 'bg-[#38BDF8] border-[#38BDF8] text-[#090C12]'
                              : 'border-white/25 bg-transparent'
                          }`}
                        >
                          {checked && <CheckCircle2 className="h-3.5 w-3.5" />}
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-white">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-[#94A3B8] leading-snug">
                            {item.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Tarjeta de Resultado de la Auditoría en Tiempo Real (100% Responsiva en Móvil sin desbordes) */}
            <div className="lg:col-span-5 rounded-3xl bg-white/[0.04] border border-[#38BDF8]/40 p-5 sm:p-6 space-y-5 shadow-2xl overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 border-b border-white/10 pb-4">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-[11px] font-mono font-bold text-[#BAE6FD] uppercase">
                    PUNTAJE DE VISIBILIDAD LOCAL
                  </div>
                  <div className="font-display text-lg font-extrabold text-white break-words leading-snug">
                    {auditBusinessName.trim() || 'Tu Negocio en Mexicali'}
                  </div>
                  <div className="text-xs text-[#94A3B8] truncate">
                    {auditCorridor}
                  </div>
                </div>

                <div
                  className={`w-full sm:w-auto px-4 py-2.5 rounded-2xl border flex sm:flex-col items-center justify-between sm:justify-center gap-2 text-center shrink-0 ${
                    currentScore >= 80
                      ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                      : currentScore >= 45
                        ? 'bg-amber-500/15 border-amber-400/50 text-amber-300'
                        : 'bg-rose-500/15 border-rose-400/50 text-rose-300'
                  }`}
                >
                  <div className="font-mono text-2xl sm:text-3xl font-extrabold tabular-nums">
                    {currentScore}/100
                  </div>
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider">
                    {currentScore >= 80
                      ? 'Nivel Líder'
                      : currentScore >= 45
                        ? 'Oportunidad Media'
                        : 'Fuga de Clientes'}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-mono font-bold text-[#BAE6FD] uppercase flex items-start gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    {missingRecommendations.length === 0
                      ? '¡Tu negocio tiene todos los pilares listos!'
                      : `Lo que te falta para dominar ${auditCorridor}:`}
                  </span>
                </div>

                {missingRecommendations.length === 0 ? (
                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-xs text-emerald-200">
                    Excelente configuración. Podemos ayudarte a escalar tus
                    campañas de Meta & Google Ads o automatizar tu seguimiento
                    con IA.
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {missingRecommendations.map((rec, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2.5 text-xs text-[#E2E8F0] bg-white/[0.03] p-3 rounded-xl border border-white/10"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[#38BDF8] shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onApplyToolkitLeadToForm({
                      businessName: auditBusinessName.trim(),
                      businessType: auditGiro,
                      recommendedSolution:
                        'Optimización y Posicionamiento en Google Maps',
                      summaryText: `Auditoría Express Google Maps (${currentScore}/100 pts) en ${auditCorridor}. Giro: ${auditGiro}. Prioridades detectadas: ${missingRecommendations
                        .slice(0, 3)
                        .join(' | ')}`,
                    })
                  }
                  className="nexo-gold-cta w-full py-3.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 text-center cursor-pointer"
                >
                  <FileText className="h-4 w-4 shrink-0" />
                  <span>
                    Solicitar Propuesta con esta Auditoría ({currentScore}/100)
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>

                <a
                  href={`https://wa.me/${formatWhatsappDigits(
                    officialWhatsapp
                  )}?text=${encodeURIComponent(
                    `Hola ${brandName}. Hice la Auditoría Express de mi negocio "${auditBusinessName.trim()}" (${auditGiro} en ${auditCorridor}) y obtuve ${currentScore}/100 puntos. Me interesa cotizar la Optimización de Google Maps + Placa NFC.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-bold text-[#BAE6FD] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Enviar mi puntaje por WhatsApp</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            HERRAMIENTA 2: COMPARADOR VISUAL "ANTES VS. DESPUÉS DE NEXO"
           ===================================================================== */}
        {activeToolTab === 'comparator' && (
          <div className="space-y-7">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Control Deslizable Visual Antes vs Después */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs font-mono">
                  <span className="text-rose-300 font-bold">
                    ← ANTES: NEGOCIO TRADICIONAL EN MEXICALI
                  </span>
                  <span className="text-[#38BDF8] font-bold">
                    DESPUÉS: SISTEMA NEXO DIGITAL →
                  </span>
                </div>

                <div className="relative rounded-3xl border border-white/15 bg-[#060911] p-4 sm:p-6 overflow-hidden">
                  <input
                    type="range"
                    min={15}
                    max={85}
                    value={sliderPosition}
                    onChange={(e) => setSliderPosition(Number(e.target.value))}
                    aria-label="Desliza para comparar Antes vs Después de NEXO DIGITAL"
                    className="w-full accent-[#38BDF8] cursor-pointer mb-5"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Tarjeta ANTES */}
                    <div
                      className="rounded-2xl p-4 border transition-all space-y-3"
                      style={{
                        opacity: sliderPosition < 50 ? 1 : 0.68,
                        borderColor:
                          sliderPosition < 50
                            ? 'rgba(244,63,94,0.55)'
                            : 'rgba(255,255,255,0.1)',
                        background: 'rgba(244,63,94,0.06)',
                      }}
                    >
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 text-[11px] font-mono font-bold">
                        <span>SIN NEXO DIGITAL (FUGA DIARIA)</span>
                      </div>
                      <ul className="space-y-2 text-xs text-[#E2E8F0]">
                        <li className="flex items-start gap-2">
                          <span className="text-rose-400 font-bold">✕</span>
                          <span>
                            <strong>Ficha de Google abandonada:</strong> Sin
                            horarios claros ni botón directo a WhatsApp.
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-rose-400 font-bold">✕</span>
                          <span>
                            <strong>Pérdida del 28%–30% en comisiones</strong> o
                            clientes que se van porque tardas 30 min en
                            contestar precios por inbox.
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-rose-400 font-bold">✕</span>
                          <span>
                            <strong>Clientes se van del mostrador</strong> sin
                            dejarte su reseña en Google Maps ni su contacto para
                            volverles a vender.
                          </span>
                        </li>
                      </ul>
                    </div>

                    {/* Tarjeta DESPUÉS */}
                    <div
                      className="rounded-2xl p-4 border transition-all space-y-3"
                      style={{
                        opacity: sliderPosition >= 50 ? 1 : 0.72,
                        borderColor:
                          sliderPosition >= 50
                            ? 'rgba(56,189,248,0.65)'
                            : 'rgba(255,255,255,0.1)',
                        background: 'rgba(2,132,199,0.14)',
                      }}
                    >
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#38BDF8]/20 text-[#BAE6FD] text-[11px] font-mono font-bold">
                        <span>CON NEXO DIGITAL (VENTA EN 1 TOQUE)</span>
                      </div>
                      <ul className="space-y-2 text-xs text-white">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#38BDF8] shrink-0 mt-0.5" />
                          <span>
                            <strong>Google Maps Optimizado (100% Seguro):</strong>{' '}
                            Apareces en búsquedas locales de Mexicali con fotos
                            HD y contacto directo.
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#38BDF8] shrink-0 mt-0.5" />
                          <span>
                            <strong>Mini App 0% Comisión + Combos:</strong>{' '}
                            Pedidos y citas llegan listos a tu WhatsApp con +30%
                            en ticket promedio.
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#38BDF8] shrink-0 mt-0.5" />
                          <span>
                            <strong>Placa NFC en Mostrador + CRM:</strong>{' '}
                            Reseñas legítimas en 15 segundos y seguimiento
                            organizado de prospectos.
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Simulador Rápido de Diferencia en Dinero Mensual */}
              <div className="lg:col-span-5 rounded-3xl bg-white/[0.04] border border-[#38BDF8]/35 p-5 sm:p-6 space-y-4">
                <div className="text-xs font-mono font-bold text-[#BAE6FD] uppercase flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-[#38BDF8] shrink-0" />
                  <span>IMPACTO MENSUAL ESTIMADO EN TU NEGOCIO</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="comp-orders"
                      className="block text-[11px] font-mono text-[#94A3B8] mb-1"
                    >
                      PEDIDOS O CITAS / MES
                    </label>
                    <input
                      id="comp-orders"
                      type="number"
                      min={10}
                      max={2000}
                      value={monthlyOrdersEstimate}
                      onChange={(e) =>
                        setMonthlyOrdersEstimate(
                          Math.max(10, Number(e.target.value) || 10)
                        )
                      }
                      className="w-full rounded-xl bg-[#090C12] border border-white/15 px-3 py-2 text-sm font-mono font-bold text-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="comp-ticket"
                      className="block text-[11px] font-mono text-[#94A3B8] mb-1"
                    >
                      TICKET PROMEDIO (MXN)
                    </label>
                    <input
                      id="comp-ticket"
                      type="number"
                      min={50}
                      max={25000}
                      value={avgTicketMxn}
                      onChange={(e) =>
                        setAvgTicketMxn(
                          Math.max(50, Number(e.target.value) || 50)
                        )
                      }
                      className="w-full rounded-xl bg-[#090C12] border border-white/15 px-3 py-2 text-sm font-mono font-bold text-white"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between gap-2 text-xs p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
                    <span className="text-[#CBD5E1]">
                      Ahorro en comisiones / fugas (28%):
                    </span>
                    <span className="font-mono font-bold text-emerald-300 shrink-0">
                      +${traditionalCommissionLoss.toLocaleString('es-MX')} MXN
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
                    <span className="text-[#CBD5E1]">
                      Incremento por Combos Gancho (+30%):
                    </span>
                    <span className="font-mono font-bold text-[#38BDF8] shrink-0">
                      +${nexoExtraTicketGain.toLocaleString('es-MX')} MXN
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-3.5 rounded-2xl bg-[#0284C7]/20 border border-[#38BDF8]/50">
                    <span className="text-xs font-extrabold text-white">
                      BENEFICIO ADICIONAL ESTIMADO / MES:
                    </span>
                    <span className="font-mono text-lg font-extrabold text-white">
                      +${totalMonthlyImpact.toLocaleString('es-MX')} MXN
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onApplyToolkitLeadToForm({
                      recommendedSolution:
                        'Paquete Prioritario: NEXO NEGOCIO EN CRECIMIENTO',
                      summaryText: `Comparador Antes vs Después NEXO: Con ${monthlyOrdersEstimate} pedidos/citas al mes y ticket promedio de $${avgTicketMxn} MXN, proyectamos recuperar +$${totalMonthlyImpact.toLocaleString(
                        'es-MX'
                      )} MXN/mes combinando Mini App 0% comisión, Combos Gancho y Placa NFC.`,
                    })
                  }
                  className="nexo-gold-cta w-full py-3.5 px-5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Quiero pasar al &ldquo;Después con NEXO&rdquo;</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            HERRAMIENTA 3: GENERADOR DE CARTEL QR + LINK GOOGLE MAPS GRATIS (IMÁN DE PROSPECTOS AL CRM)
           ===================================================================== */}
        {activeToolTab === 'qr-magnet' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[11px] font-mono font-bold">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span>
                  HERRAMIENTA GRATUITA PARA DUEÑOS DE NEGOCIOS EN MEXICALI
                </span>
              </div>

              <h4 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                Crea y Descarga Gratis tu Cartel QR + Link Directo de Reseñas
                para Mostrador
              </h4>
              <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                Escribe el nombre de tu negocio en Mexicali para generar al
                instante tu{' '}
                <strong className="text-white">
                  código QR oficial de Google Maps
                </strong>{' '}
                y descargar un cartel PDF listo para imprimir, 100% libre de
                bloqueo de reseñas.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="qr-biz-name"
                    className="block text-xs font-mono font-bold text-[#BAE6FD] mb-1"
                  >
                    1. NOMBRE DE TU NEGOCIO *
                  </label>
                  <input
                    id="qr-biz-name"
                    type="text"
                    value={qrBusinessName}
                    onChange={(e) => setQrBusinessName(e.target.value)}
                    placeholder="Ej. Taquería o Clínica San Pedro"
                    className="w-full rounded-xl bg-white/[0.06] border border-white/15 focus:border-[#38BDF8] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="qr-zone"
                    className="block text-xs font-mono font-bold text-[#BAE6FD] mb-1"
                  >
                    2. CORREDOR EN MEXICALI
                  </label>
                  <select
                    id="qr-zone"
                    value={qrCorridor}
                    onChange={(e) => setQrCorridor(e.target.value)}
                    className="w-full rounded-xl bg-[#0D1526] border border-white/15 focus:border-[#38BDF8] px-3 py-2.5 text-sm text-white focus:outline-none"
                  >
                    {MEXICALI_CORRIDORS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="qr-contact"
                    className="block text-xs font-mono font-bold text-[#BAE6FD] mb-1"
                  >
                    3. TU NOMBRE (OPCIONAL)
                  </label>
                  <input
                    id="qr-contact"
                    type="text"
                    value={qrContactName}
                    onChange={(e) => setQrContactName(e.target.value)}
                    placeholder="Para personalizar tu cartel"
                    className="w-full rounded-xl bg-white/[0.06] border border-white/15 focus:border-[#38BDF8] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="qr-whatsapp"
                    className="block text-xs font-mono font-bold text-[#BAE6FD] mb-1"
                  >
                    4. TU WHATSAPP (PARA ENVIARTE GUÍA NFC)
                  </label>
                  <input
                    id="qr-whatsapp"
                    type="tel"
                    value={qrWhatsappPhone}
                    onChange={(e) => setQrWhatsappPhone(e.target.value)}
                    placeholder="Ej. 686 123 4567"
                    className="w-full rounded-xl bg-white/[0.06] border border-white/15 focus:border-[#38BDF8] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="qr-custom-url"
                  className="block text-xs font-mono font-bold text-[#BAE6FD] mb-1"
                >
                  5. LINK DE TU FICHA GOOGLE MAPS (O DÉJALO EN BLANCO PARA
                  AUTOGENERARLO)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="qr-custom-url"
                    type="url"
                    value={qrCustomMapsUrl}
                    onChange={(e) => setQrCustomMapsUrl(e.target.value)}
                    placeholder={resolvedReviewLink}
                    className="flex-1 rounded-xl bg-white/[0.06] border border-white/15 focus:border-[#38BDF8] px-3.5 py-2 text-xs text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopyReviewLink()}
                    className="px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-xs font-bold text-[#BAE6FD] inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>
                      {copiedLinkSuccess ? '¡Link copiado!' : 'Copiar Link'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => void handleDownloadPosterAndRegisterLead()}
                  className="nexo-gold-cta px-5 py-3.5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="h-4 w-4 shrink-0" />
                  <span>Descargar Cartel PDF Gratis para Mostrador</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadQrPng}
                  disabled={!qrDataUrl}
                  className="px-4 py-3.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="h-4 w-4 text-[#38BDF8]" />
                  <span>Descargar solo Imagen QR (PNG)</span>
                </button>
              </div>

              {qrLeadSavedStatus === 'saved' && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span>
                    ¡Cartel PDF descargado! ¿Te gustaría convertir este cartel
                    de papel en una{' '}
                    <strong>Placa Acrílica Inteligente con Chip NFC</strong> que
                    abre Google Maps con solo acercar el celular?
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onApplyToolkitLeadToForm({
                        businessName: qrBusinessName.trim(),
                        recommendedSolution: 'NEXO CONNECT: QR + NFC',
                        summaryText: `Generé mi Cartel QR Gratis para "${qrBusinessName.trim()}" en ${qrCorridor} y quiero cotizar la Placa Física Inteligente NFC + Optimización Completa de Google Maps.`,
                      })
                    }
                    className="px-3 py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold whitespace-nowrap cursor-pointer self-start sm:self-auto"
                  >
                    Cotizar Placa NFC
                  </button>
                </div>
              )}
            </div>

            {/* Vista Previa en Vivo del Cartel de Mostrador iOS Liquid Glass */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="w-full max-w-[360px] rounded-3xl bg-white text-[#090C12] p-6 shadow-2xl border-4 border-[#38BDF8]/50 text-center space-y-3.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-[#0284C7] text-[10px] font-mono font-extrabold uppercase">
                  <MapPin className="h-3 w-3" />
                  <span>FICHA OFICIAL GOOGLE MAPS · MEXICALI</span>
                </div>

                <div className="font-display text-lg font-extrabold text-[#090C12] leading-snug">
                  {qrBusinessName.trim() || 'Tu Negocio en Mexicali'}
                </div>

                <div className="flex justify-center gap-1 text-amber-400">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  ¿Te gustó nuestra atención hoy? Escanea este código QR con tu
                  celular para compartir tu reseña en{' '}
                  <strong>Google Maps</strong> en menos de 15 segundos:
                </p>

                <div className="mx-auto w-44 h-44 rounded-2xl p-2.5 bg-white border-2 border-slate-200 shadow-inner flex items-center justify-center">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={`Código QR Google Maps para ${qrBusinessName}`}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <QrCode className="h-16 w-16 text-slate-400" />
                  )}
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>100% Google Policy Compliant</span>
                  <span className="font-bold text-[#0284C7]">NEXO DIGITAL</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
