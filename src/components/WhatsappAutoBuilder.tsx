import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  MessageCircle,
  Save,
  Sparkles,
  TrendingUp,
  UserCheck,
  Zap,
} from 'lucide-react';
import type {
  BusinessVerticalPlaybook,
  LeadSubmission,
  PlatformConfig,
} from '../types/nexo.ts';

interface WhatsappAutoBuilderProps {
  config: PlatformConfig;
  leads: LeadSubmission[];
  preselectedLead?: LeadSubmission | null;
  preselectedPlaybookId?: string | null;
  onSaveTemplateToPlaybook: (playbookId: string, newTemplate: string) => void;
}

type FunnelStageId =
  | 'first_touch'
  | 'demo_roi'
  | 'ai_24_7'
  | 'follow_up'
  | 'closing';

type MessageTone = 'ejecutivo' | 'cachanilla' | 'roi_directo';

interface StageOption {
  id: FunnelStageId;
  label: string;
  badge: string;
  conversionGoal: string;
}

const FUNNEL_STAGES: StageOption[] = [
  {
    id: 'first_touch',
    label: '1. Primer Contacto (< 5 min)',
    badge: 'Alta tasa de respuesta',
    conversionGoal: 'Abrir conversación rápida mostrando que conoces su giro en Mexicali.',
  },
  {
    id: 'demo_roi',
    label: '2. Demo en Vivo + Cálculo ROI',
    badge: 'Demostración visual',
    conversionGoal: 'Mostrar cómo se ve su negocio en una Mini App y el retorno mensual estimado.',
  },
  {
    id: 'ai_24_7',
    label: '3. Enfoque Asistente IA 24/7',
    badge: 'Diferenciador clave',
    conversionGoal: 'Destacar cómo la IA responde precios y agenda en WhatsApp de noche y domingos.',
  },
  {
    id: 'follow_up',
    label: '4. Seguimiento Día 2–3 (Reactivación)',
    badge: 'Recuperación de prospecto',
    conversionGoal: 'Retomar el contacto ofreciendo una maqueta sin compromiso con su logo.',
  },
  {
    id: 'closing',
    label: '5. Cierre y Arranque de Proyecto',
    badge: 'Cierre comercial',
    conversionGoal: 'Confirmar los módulos recomendados y agendar entrega de su sistema NEXO.',
  },
];

export const WhatsappAutoBuilder: React.FC<WhatsappAutoBuilderProps> = ({
  config,
  leads,
  preselectedLead,
  preselectedPlaybookId,
  onSaveTemplateToPlaybook,
}) => {
  const playbooks = useMemo(
    () => config.businessPlaybooks || [],
    [config.businessPlaybooks]
  );

  const [selectedPlaybookId, setSelectedPlaybookId] = useState<string>(
    preselectedPlaybookId || playbooks[0]?.id || ''
  );
  const [selectedLeadId, setSelectedLeadId] = useState<string>(
    preselectedLead?.id || ''
  );
  const [stage, setStage] = useState<FunnelStageId>('first_touch');
  const [tone, setTone] = useState<MessageTone>('ejecutivo');

  // Variables dinámicas editables en tiempo real
  const [contactName, setContactName] = useState<string>('Carlos Mendoza');
  const [businessName, setBusinessName] = useState<string>('Tu Negocio');
  const [phoneNumber, setPhoneNumber] = useState<string>('6861234567');
  const [mexicaliZone, setMexicaliZone] = useState<string>('Zona Dorada / Col. Nueva');
  const [customOfferNote, setCustomOfferNote] = useState<string>('');

  // Interruptores de argumentos de conversión
  const [includeQrNfc, setIncludeQrNfc] = useState<boolean>(true);
  const [includeAi247, setIncludeAi247] = useState<boolean>(true);
  const [includeZeroCommission, setIncludeZeroCommission] = useState<boolean>(true);
  const [includeDemoLink, setIncludeDemoLink] = useState<boolean>(true);

  const [customEditedMessage, setCustomEditedMessage] = useState<string>('');
  const [isManualOverride, setIsManualOverride] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [savedToPlaybook, setSavedToPlaybook] = useState<boolean>(false);

  const activePlaybook: BusinessVerticalPlaybook | undefined = useMemo(
    () => playbooks.find((pb) => pb.id === selectedPlaybookId) || playbooks[0],
    [playbooks, selectedPlaybookId]
  );

  // Sincronizar cuando se recibe un prospecto preseleccionado desde el CRM
  useEffect(() => {
    if (preselectedLead) {
      setSelectedLeadId(preselectedLead.id);
      setContactName(preselectedLead.contactName);
      setBusinessName(preselectedLead.businessName);
      setPhoneNumber(preselectedLead.phoneOrWhatsapp);

      const cleanType = preselectedLead.businessType.toLowerCase();
      const matched = playbooks.find(
        (pb) =>
          pb.verticalName.toLowerCase().includes(cleanType) ||
          pb.shortLabel.toLowerCase().includes(cleanType) ||
          cleanType.includes(pb.shortLabel.toLowerCase().split(' ')[0])
      );
      if (matched) {
        setSelectedPlaybookId(matched.id);
        setMexicaliZone(matched.mexicaliZones);
      }
      setIsManualOverride(false);
    }
  }, [preselectedLead, playbooks]);

  // Sincronizar cuando se recibe un giro preseleccionado
  useEffect(() => {
    if (preselectedPlaybookId) {
      setSelectedPlaybookId(preselectedPlaybookId);
      const found = playbooks.find((pb) => pb.id === preselectedPlaybookId);
      if (found) {
        setMexicaliZone(found.mexicaliZones);
      }
      setIsManualOverride(false);
    }
  }, [preselectedPlaybookId, playbooks]);

  const handleSelectLead = (leadId: string) => {
    setSelectedLeadId(leadId);
    setIsManualOverride(false);
    if (!leadId) return;

    const foundLead = leads.find((l) => l.id === leadId);
    if (!foundLead) return;

    setContactName(foundLead.contactName);
    setBusinessName(foundLead.businessName);
    setPhoneNumber(foundLead.phoneOrWhatsapp);

    const cleanType = foundLead.businessType.toLowerCase();
    const matched = playbooks.find(
      (pb) =>
        pb.verticalName.toLowerCase().includes(cleanType) ||
        pb.shortLabel.toLowerCase().includes(cleanType) ||
        cleanType.includes(pb.shortLabel.toLowerCase().split(' ')[0])
    );
    if (matched) {
      setSelectedPlaybookId(matched.id);
      setMexicaliZone(matched.mexicaliZones);
    }
  };

  const handleSelectPlaybook = (playbookId: string) => {
    setSelectedPlaybookId(playbookId);
    setIsManualOverride(false);
    const found = playbooks.find((pb) => pb.id === playbookId);
    if (found) {
      setMexicaliZone(found.mexicaliZones);
    }
  };

  const recommendedServicesList = useMemo(() => {
    if (!activePlaybook) return 'Mini App Comercial y Catálogo Digital';
    const titles = activePlaybook.recommendedServiceCodes
      .map((code) => {
        const srv = config.services.find((s) => s.code === code);
        return srv ? `${srv.code}. ${srv.title}` : null;
      })
      .filter(Boolean);
    return titles.join(' + ');
  }, [activePlaybook, config.services]);

  const getSuggestedDemoName = (pb?: BusinessVerticalPlaybook): string => {
    if (!pb) return 'NEXO DIGITAL EXPERIENCE LAB';
    const v = pb.verticalName.toLowerCase();
    if (v.includes('taller') || v.includes('auto') || v.includes('refaccion')) {
      return 'AUTO SERVICE DEMO (Taller Baja A/C & Frenos)';
    }
    if (v.includes('florer') || v.includes('boutique') || v.includes('regalo')) {
      return 'FLORERÍA EXPERIENCE (Florería Aura)';
    }
    if (
      v.includes('restaurante') ||
      v.includes('reposter') ||
      v.includes('café') ||
      v.includes('pastel') ||
      v.includes('gastronom')
    ) {
      return 'CAKE EXPERIENCE (Maison Dulce Repostería & Pick-Up)';
    }
    if (
      v.includes('médic') ||
      v.includes('dental') ||
      v.includes('clínica') ||
      v.includes('frontera')
    ) {
      return 'DENTAL & MED BORDER DEMO (Bilingüe ES/EN · MXN/USD)';
    }
    return `Demo interactiva adaptada a ${pb.shortLabel}`;
  };

  // Generador inteligente de plantilla según giro comercial, etapa y tono
  const generatedTemplate = useMemo(() => {
    const cleanContact = contactName.trim() || '{contacto}';
    const cleanBusiness = businessName.trim() || '{negocio}';
    const verticalLabel = activePlaybook?.shortLabel || 'tu giro comercial';
    const recommendedPkg =
      activePlaybook?.recommendedPackage || config.growthPackageTitle;
    const whyFits =
      activePlaybook?.whyItWorks ||
      'facilita que tus clientes consulten tu catálogo y te envíen pedidos listos a WhatsApp';
    const demoName = getSuggestedDemoName(activePlaybook);

    const greeting =
      tone === 'cachanilla'
        ? `¡Qué tal ${cleanContact}! Te saludo con gusto del equipo de *${config.brandName}* aquí en Mexicali ☀️.`
        : tone === 'roi_directo'
          ? `Hola ${cleanContact}, soy asesor de *${config.brandName}*. Analizamos el potencial digital para *${cleanBusiness}* en Mexicali.`
          : `Hola ${cleanContact}, un gusto saludarte de parte de *${config.brandName}*.`;

    const modulesAddOn: string[] = [];
    if (includeQrNfc) {
      modulesAddOn.push(
        '📲 *Kit NEXO CONNECT (QR + NFC)* en mostrador para que tus clientes en Mexicali abran tu catálogo sin instalar apps'
      );
    }
    if (includeAi247) {
      modulesAddOn.push(
        '🤖 *Asistente IA 24/7* entrenado con tus precios y horarios para responder dudas de noche y fines de semana'
      );
    }
    if (includeZeroCommission) {
      modulesAddOn.push(
        '💰 *0% comisiones por pedido*: todas las solicitudes llegan estructuradas directo a tu WhatsApp'
      );
    }
    if (includeDemoLink) {
      modulesAddOn.push(
        `✨ *Ejemplo en vivo para tu giro*: tenemos lista la demostración *${demoName}* con simulador de pedidos y asistente IA`
      );
    }

    const bulletsBlock =
      modulesAddOn.length > 0 ? `\n\n${modulesAddOn.join('\n')}` : '';

    const customNoteBlock = customOfferNote.trim()
      ? `\n\n📌 *Nota para ${cleanBusiness}*: ${customOfferNote.trim()}`
      : '';

    if (stage === 'first_touch') {
      return `${greeting}\n\nPara negocios de *${verticalLabel}* en la zona de *${mexicaliZone}*, diseñamos la arquitectura *${recommendedPkg}* porque ${whyFits.charAt(0).toLowerCase() + whyFits.slice(1)}${bulletsBlock}${customNoteBlock}\n\n¿Te parece bien si te comparto por aquí una vista previa personalizada de cómo luciría la Mini App de *${cleanBusiness}*?`;
    }

    if (stage === 'demo_roi') {
      return `${greeting}\n\nPreparamos una proyección para *${cleanBusiness}* (*${verticalLabel}*). Con solo captar 1 a 2 solicitudes adicionales al día desde tu Mini App Comercial y soportes QR/NFC en *${mexicaliZone}*, el sistema se paga solo desde el primer mes.${bulletsBlock}${customNoteBlock}\n\nIntegraríamos para ti: *${recommendedServicesList}*.\n\n¿Tienes 10 minutos hoy o mañana para mostrarte la demo funcionando en tu celular?`;
    }

    if (stage === 'ai_24_7') {
      return `${greeting}\n\nSabemos que en el giro de *${verticalLabel}* muchos clientes en Mexicali preguntan por precios, disponibilidad o ubicación fuera de horario. Por eso integramos un *Asistente de IA 24/7* dentro de la Mini App de *${cleanBusiness}*: responde al instante con tus datos reales y te pasa el pedido ya armado a WhatsApp.${bulletsBlock}${customNoteBlock}\n\n¿Te gustaría probar hacerle 2 preguntas al asistente de demostración para ver cómo atendería a tus clientes?`;
    }

    if (stage === 'follow_up') {
      return `${greeting}\n\nTe escribo brevemente en seguimiento a la modernización digital de *${cleanBusiness}*. Ya tenemos lista la estructura base de *${recommendedPkg}* adaptada para *${verticalLabel}* en Mexicali.${bulletsBlock}${customNoteBlock}\n\nSi gustas, envíame tu logotipo y 3 de tus servicios/productos principales por aquí para montarte una vista previa sin costo ni compromiso. ¿Qué opinas?`;
    }

    // stage === 'closing'
    return `${greeting}\n\n¡Todo listo para arrancar el proyecto digital de *${cleanBusiness}*! 🚀\n\nResumen de tu implementación *${recommendedPkg}*:\n• Giro: *${verticalLabel}* (${mexicaliZone})\n• Módulos activos: *${recommendedServicesList}*${bulletsBlock}${customNoteBlock}\n\n¿Confirmamos hoy el levantamiento de tu catálogo y fotografías para dejar tu Mini App y códigos QR/NFC listos?`;
  }, [
    activePlaybook,
    businessName,
    config.brandName,
    config.growthPackageTitle,
    contactName,
    customOfferNote,
    includeAi247,
    includeDemoLink,
    includeQrNfc,
    includeZeroCommission,
    mexicaliZone,
    recommendedServicesList,
    stage,
    tone,
  ]);

  const activeMessage = isManualOverride ? customEditedMessage : generatedTemplate;

  const cleanPhone = phoneNumber.replace(/\D/g, '');
  const formattedWaPhone =
    cleanPhone.length === 10 ? `52${cleanPhone}` : cleanPhone;

  const waMeUrl = formattedWaPhone
    ? `https://wa.me/${formattedWaPhone}?text=${encodeURIComponent(activeMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(activeMessage)}`;

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(activeMessage);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2500);
    } catch {
      // Ignorar si portapapeles no está disponible
    }
  };

  const handleCopyWaLink = async () => {
    try {
      await navigator.clipboard.writeText(waMeUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Ignorar
    }
  };

  const handleSaveAsPlaybookDefault = () => {
    if (!activePlaybook) return;
    // Convertir el nombre actual de prueba a los placeholders dinámicos {contacto} y {negocio}
    const templateWithPlaceholders = activeMessage
      .replace(new RegExp(contactName.trim() || '___', 'g'), '{contacto}')
      .replace(new RegExp(businessName.trim() || '___', 'g'), '{negocio}');

    onSaveTemplateToPlaybook(activePlaybook.id, templateWithPlaceholders);
    setSavedToPlaybook(true);
    setTimeout(() => setSavedToPlaybook(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Encabezado estratégico de la herramienta */}
      <div className="rounded-2xl bg-[#0A0F1D] text-white p-6 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400">
            <Zap className="h-3.5 w-3.5" />
            <span>WHATSAPP AUTO-BUILDER · MOTOR DE CONVERSIÓN POR GIRO COMERCIAL</span>
          </div>
          <h3 className="font-display text-xl font-bold">
            Generador Inteligente de Plantillas de WhatsApp para Cerrar Prospectos en Mexicali
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Selecciona el giro del negocio o carga los datos de un prospecto real del CRM. El Auto-Builder ensambla el mensaje ideal según la etapa del embudo, inyectando automáticamente los servicios NEXO que le convienen, las zonas de Mexicali y la demostración interactiva correspondiente.
          </p>
        </div>

        <div className="rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-right shrink-0">
          <div className="text-[11px] font-mono text-emerald-400 flex items-center justify-end gap-1.5">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>IMPACTO EN CONVERSIÓN</span>
          </div>
          <div className="font-display text-sm font-bold text-white mt-0.5">
            12 Giros · 5 Etapas de Venta
          </div>
          <div className="text-[11px] text-slate-400">
            Listo para enviar en 1 clic
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna izquierda (7 cols): Configuración de giro, etapa de conversión y variables */}
        <div className="lg:col-span-7 space-y-5">
          {/* Paso 1: Elegir Prospecto del CRM o Giro Comercial */}
          <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display text-sm font-bold text-[#0A0F1D] flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-[#0284C7]" />
                <span>1. Selecciona un Prospecto del CRM o el Giro Comercial en Mexicali</span>
              </h4>
              <span className="text-[11px] font-mono text-[#0284C7]">
                Auto-detección de módulos
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Cargar prospecto registrado ({leads.length} en CRM)
                </label>
                <select
                  value={selectedLeadId}
                  onChange={(e) => handleSelectLead(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-[#0A0F1D] focus:border-[#0284C7] focus:outline-none"
                >
                  <option value="">
                    -- Personalizado / Escribir datos manualmente --
                  </option>
                  {leads.map((lead) => (
                    <option key={lead.id} value={lead.id}>
                      {lead.businessName} ({lead.contactName}) · {lead.businessType}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Giro Comercial en Mexicali *
                </label>
                <select
                  value={selectedPlaybookId}
                  onChange={(e) => handleSelectPlaybook(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0A0F1D] focus:border-[#0284C7] focus:outline-none"
                >
                  {playbooks.map((pb) => (
                    <option key={pb.id} value={pb.id}>
                      {pb.verticalName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Tarjeta resumen de lo que le conviene a este giro */}
            {activePlaybook && (
              <div className="rounded-xl bg-sky-50/80 border border-sky-200/90 p-3.5 space-y-1.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[#0284C7]">
                    SOLUCIÓN IDEAL: {activePlaybook.recommendedPackage}
                  </span>
                  <span className="font-mono text-[11px] text-slate-600">
                    Zonas: {activePlaybook.mexicaliZones}
                  </span>
                </div>
                <div className="text-slate-700 leading-relaxed">
                  <strong className="text-[#0A0F1D]">Argumento de venta:</strong>{' '}
                  {activePlaybook.whyItWorks}
                </div>
              </div>
            )}

            {/* Datos específicos del destinatario */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nombre del contacto (&#123;contacto&#125;)
                </label>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => {
                    setContactName(e.target.value);
                    setIsManualOverride(false);
                  }}
                  placeholder="Ej. Dra. Laura Gómez"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nombre del comercio (&#123;negocio&#125;)
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => {
                    setBusinessName(e.target.value);
                    setIsManualOverride(false);
                  }}
                  placeholder="Ej. Clínica Dental Sonrisa"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  WhatsApp del prospecto (10 dígitos)
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="Ej. 686 123 4567"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Zona / Colonia en Mexicali
                </label>
                <input
                  type="text"
                  value={mexicaliZone}
                  onChange={(e) => {
                    setMexicaliZone(e.target.value);
                    setIsManualOverride(false);
                  }}
                  placeholder="Ej. Zona Médica / Col. Nueva"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Paso 2: Etapa del embudo y Tono de comunicación */}
          <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-4">
            <h4 className="font-display text-sm font-bold text-[#0A0F1D]">
              2. Elige la Etapa de Conversión y el Tono del Mensaje
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {FUNNEL_STAGES.map((st) => {
                const isSelected = stage === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setStage(st.id);
                      setIsManualOverride(false);
                    }}
                    className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0A0F1D] text-white border-[#0A0F1D] shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 text-[#0A0F1D] border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{st.label}</span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-md ${
                          isSelected
                            ? 'bg-cyan-500/20 text-cyan-300'
                            : 'bg-sky-100 text-[#0284C7]'
                        }`}
                      >
                        {st.badge}
                      </span>
                    </div>
                    <p
                      className={`text-[11px] mt-1 leading-snug ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {st.conversionGoal}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Selector de Tono */}
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-700">
                Tono comercial:
              </span>
              <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl">
                {(
                  [
                    ['ejecutivo', 'Ejecutivo Consultivo'],
                    ['cachanilla', 'Cercano Local (Mexicali)'],
                    ['roi_directo', 'Enfocado en ROI y Ventas'],
                  ] as Array<[MessageTone, string]>
                ).map(([tKey, tLabel]) => (
                  <button
                    key={tKey}
                    type="button"
                    onClick={() => {
                      setTone(tKey);
                      setIsManualOverride(false);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      tone === tKey
                        ? 'bg-white text-[#0A0F1D] shadow-2xs'
                        : 'text-slate-600 hover:text-[#0A0F1D]'
                    }`}
                  >
                    {tLabel}
                  </button>
                ))}
              </div>
            </div>

            {/* Checkboxes de bloques de valor */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="text-xs font-semibold text-slate-700">
                Bloques de conversión incluidos en el mensaje:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeDemoLink}
                    onChange={(e) => {
                      setIncludeDemoLink(e.target.checked);
                      setIsManualOverride(false);
                    }}
                    className="h-4 w-4 accent-[#0284C7]"
                  />
                  <span>Mencionar Demo Interactiva del giro</span>
                </label>

                <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeAi247}
                    onChange={(e) => {
                      setIncludeAi247(e.target.checked);
                      setIsManualOverride(false);
                    }}
                    className="h-4 w-4 accent-[#0284C7]"
                  />
                  <span>Destacar Asistente IA 24/7 en la Mini App</span>
                </label>

                <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeQrNfc}
                    onChange={(e) => {
                      setIncludeQrNfc(e.target.checked);
                      setIsManualOverride(false);
                    }}
                    className="h-4 w-4 accent-[#0284C7]"
                  />
                  <span>Incluir Soportes QR + NFC de mostrador</span>
                </label>

                <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeZeroCommission}
                    onChange={(e) => {
                      setIncludeZeroCommission(e.target.checked);
                      setIsManualOverride(false);
                    }}
                    className="h-4 w-4 accent-[#0284C7]"
                  />
                  <span>Resaltar 0% comisiones por pedido</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nota u oferta personalizada adicional (opcional)
              </label>
              <input
                type="text"
                value={customOfferNote}
                onChange={(e) => {
                  setCustomOfferNote(e.target.value);
                  setIsManualOverride(false);
                }}
                placeholder="Ej. Pasamos hoy por Av. Reforma a las 4:00 PM / Incluye expositor acrílico NFC sin costo..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Columna derecha (5 cols): Vista Previa en Vivo estilo WhatsApp y Acciones en 1 Clic */}
        <div className="lg:col-span-5 lg:sticky lg:top-4 space-y-4">
          <div className="rounded-3xl bg-[#0A0F1D] text-white p-6 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3.5">
              <div>
                <div className="text-[11px] font-mono text-emerald-400 uppercase">
                  VISTA PREVIA EN TIEMPO REAL · WHATSAPP
                </div>
                <h4 className="font-display text-base font-bold text-white mt-0.5">
                  Mensaje listo para {businessName || 'tu prospecto'}
                </h4>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-mono">
                {activeMessage.length} caracteres
              </span>
            </div>

            {/* Simulador visual de burbuja de WhatsApp */}
            <div className="rounded-2xl bg-[#0B141A] p-4 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-emerald-400">
                <span>Para: {contactName} ({phoneNumber || 'Sin número'})</span>
                <span>WhatsApp Oficial</span>
              </div>

              <textarea
                rows={11}
                value={activeMessage}
                onChange={(e) => {
                  setCustomEditedMessage(e.target.value);
                  setIsManualOverride(true);
                }}
                className="w-full rounded-xl bg-[#005C4B] text-white p-3.5 text-xs leading-relaxed border border-emerald-700/60 focus:border-emerald-400 focus:outline-none font-sans"
              />

              {isManualOverride && (
                <div className="flex items-center justify-between text-[11px] text-amber-300 pt-1">
                  <span>Editado manualmente</span>
                  <button
                    type="button"
                    onClick={() => setIsManualOverride(false)}
                    className="underline hover:text-white cursor-pointer"
                  >
                    Restaurar auto-generado
                  </button>
                </div>
              )}
            </div>

            {/* Botones de acción de conversión */}
            <div className="space-y-2.5 pt-1">
              <a
                href={waMeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Abrir en WhatsApp con este mensaje pre-llenado</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedText ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Mensaje copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-cyan-300" />
                      <span>Copiar texto</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCopyWaLink}
                  className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Enlace wa.me copiado</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5 text-cyan-300" />
                      <span>Copiar link wa.me</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={handleSaveAsPlaybookDefault}
                className="w-full py-2.5 px-4 rounded-xl bg-[#0284C7]/20 hover:bg-[#0284C7]/30 border border-[#0284C7]/40 text-cyan-300 text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {savedToPlaybook ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-300">
                      Plantilla guardada en el giro {activePlaybook?.shortLabel}
                    </span>
                  </>
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5" />
                    <span>
                      Guardar como plantilla predeterminada de{' '}
                      {activePlaybook?.shortLabel || 'este giro'}
                    </span>
                  </>
                )}
              </button>
            </div>

            <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3 text-[11px] text-slate-400 flex items-start gap-2">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                Al presionar <strong className="text-slate-200">&ldquo;Guardar como plantilla predeterminada&rdquo;</strong> y luego guardar cambios en el Panel Administrativo, todos los prospectos futuros de este giro usarán este nuevo guion automáticamente.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
