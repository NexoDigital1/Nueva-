import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  HelpCircle,
  Lock,
  MessageCircle,
  Play,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Store,
  Target,
  Terminal,
  TrendingUp,
  Utensils,
  Wrench,
} from 'lucide-react';
import type {
  NexoAgentToolName,
  NexoAgentTurnResponse,
  NexoMandatoryScenarioId,
  NexoMandatoryScenarioReport,
  NexoSalesAgentMemory,
  NexoSalesObjectiveStep,
  NexoToolExecutionRecord,
} from '../types/nexoSalesAgent.ts';
import { VoiceDictationButton } from './VoiceDictationButton.tsx';
import {
  generateProposal,
  LeadProposalInput,
  NexoStructuredPdfProposal,
} from '../utils/generateProposal.ts';
import { ProposalPdfPreviewModal } from './ProposalPdfPreviewModal.tsx';

interface NexoSalesAgentConsoleProps {
  officialWhatsapp?: string;
  onApplySummaryToLeadForm: (summary: {
    businessType: string;
    interestedSolution: string;
    needDescription: string;
  }) => void;
}

interface AgentConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  badge?: string;
  toolExecutions?: NexoToolExecutionRecord[];
}

interface ConnectedToolDescriptor {
  name: string;
  description: string;
  requiresAuthorization: boolean;
  status: string;
}

interface QuickCustomerSituationCard {
  id: string;
  businessId: string;
  title: string;
  everydaySubtitle: string;
  badgeText: string;
  iconType: 'workshop' | 'restaurant' | 'store' | 'social' | 'custom';
  imageUrl: string;
  promptToSend: string;
}

const CUSTOMER_EASY_SITUATIONS: QuickCustomerSituationCard[] = [
  {
    id: 'taller',
    businessId: 'escenario_a_taller_mecanico_mxl',
    title: 'Taller o Negocio de Servicios',
    everydaySubtitle: '“No tengo página web y quiero que me lleguen más clientes”',
    badgeText: 'Caso A · Sin presencia digital',
    iconType: 'workshop',
    imageUrl: '/images/auto_ac_service_mexicali_1794721058955.webp',
    promptToSend:
      'Tengo un taller mecánico en Mexicali y no tengo presencia digital. Solo me llegan clientes que pasan por la calle y quiero atraer más autos para afinaciones, frenos y aire acondicionado.',
  },
  {
    id: 'restaurante',
    businessId: 'escenario_b_restaurante_pickup_mxl',
    title: 'Restaurante o Negocio de Comida',
    everydaySubtitle: '“Quiero recibir más pedidos sin pagar 30% a apps de reparto”',
    badgeText: 'Caso B · Aumentar pedidos',
    iconType: 'restaurant',
    imageUrl: '/images/nexo_gastronomy_pickup_mxl_1794725333268.webp',
    promptToSend:
      'Tengo un restaurante en Mexicali y quiero aumentar mis pedidos a domicilio y para recoger sin que las aplicaciones de reparto se queden con el 30% de comisión ni perder tiempo contestando el menú uno por uno.',
  },
  {
    id: 'tienda',
    businessId: 'escenario_c_tienda_catalogo_mxl',
    title: 'Tienda, Boutique o Comercio',
    everydaySubtitle: '“Necesito un catálogo digital y controlar mis productos”',
    badgeText: 'Caso C · Catálogo + Inventario',
    iconType: 'store',
    imageUrl: '/images/floreria_luxury_hatbox_roses_1794721061981.webp',
    promptToSend:
      'Tengo una tienda en Mexicali y necesito un catálogo digital con control de productos donde pueda actualizar precios, pausar agotados y recibir los pedidos armados directo en mi WhatsApp.',
  },
  {
    id: 'redes',
    businessId: 'escenario_d_redes_sin_clientes_mxl',
    title: 'Ya tengo Redes Sociales',
    everydaySubtitle: '“La gente solo da like o pregunta precio, pero casi no compran”',
    badgeText: 'Caso D · Convertir seguidores',
    iconType: 'social',
    imageUrl: '/images/hero_mexicali_owner_scene1_1794722862476.webp',
    promptToSend:
      'Mi negocio en Mexicali ya tiene redes sociales activas en Facebook e Instagram, pero solo me preguntan "precio" o dan like y no consigo que se conviertan en clientes reales.',
  },
];

const MANDATORY_SCENARIO_CARDS: Array<{
  id: NexoMandatoryScenarioId;
  code: string;
  title: string;
  subtitle: string;
  businessName: string;
  businessType: string;
  expectedTools: NexoAgentToolName[];
}> = [
  {
    id: 'A',
    code: 'ESCENARIO A',
    title: 'Un taller mecánico que no tiene presencia digital',
    subtitle:
      'Evalúa detección de invisibilidad en búsquedas locales de Mexicali, recomendación de Mini App + Tarjeta NFC + Google Business y generación de propuesta.',
    businessName: 'Taller Mecánico & A/C Baja Motors',
    businessType: 'Taller Mecánico y A/C Automotriz',
    expectedTools: [
      'getServicesCatalog',
      'analyzeBusiness',
      'createMarketingPlan',
      'generateProposal',
      'registerLead',
      'scheduleFollowUp',
      'getLeadStatus',
    ],
  },
  {
    id: 'B',
    code: 'ESCENARIO B',
    title: 'Un restaurante que quiere aumentar pedidos',
    subtitle:
      'Evalúa reducción de comisiones de apps de reparto (30%), implementación de Menú Digital Interactivo con pedidos a WhatsApp + Placas NFC en mesas.',
    businessName: 'Asadero & Taquería El Brasero Cachanilla',
    businessType: 'Restaurante y Gastronomía Pick-Up',
    expectedTools: [
      'getServicesCatalog',
      'analyzeBusiness',
      'createMarketingPlan',
      'generateProposal',
      'registerLead',
      'scheduleFollowUp',
      'getLeadStatus',
    ],
  },
  {
    id: 'C',
    code: 'ESCENARIO C',
    title: 'Una tienda que necesita catálogo digital y control de productos',
    subtitle:
      'Evalúa sincronización entre Catálogo Digital Interactivo y Punto de Venta (POS) / Gestión de Inventario con control de existencias y precios.',
    businessName: 'Comercial & Boutique San Pedro MXL',
    businessType: 'Tienda Minorista / Comercio con Catálogo Digital',
    expectedTools: [
      'getServicesCatalog',
      'analyzeBusiness',
      'createMarketingPlan',
      'generateProposal',
      'registerLead',
      'scheduleFollowUp',
      'getLeadStatus',
    ],
  },
  {
    id: 'D',
    code: 'ESCENARIO D',
    title: 'Un negocio que ya tiene redes sociales, pero no consigue clientes',
    subtitle:
      'Evalúa diagnóstico de fuga en embudo ("likes sin ventas"), conexión con Mini App de conversión + Chatbot IA 24/7 + Estrategia de Marketing.',
    businessName: 'Estudio & Clínica Estética Aura MXL',
    businessType: 'Negocio con Redes Sociales Activas sin Conversión',
    expectedTools: [
      'getServicesCatalog',
      'analyzeBusiness',
      'createMarketingPlan',
      'generateProposal',
      'registerLead',
      'scheduleFollowUp',
      'getLeadStatus',
    ],
  },
];

function createWelcomeMessage(businessId: string): AgentConversationMessage {
  return {
    id: `welcome-${businessId}`,
    role: 'assistant',
    content:
      '¡Hola! Soy tu Asesor Comercial de NEXO DIGITAL MEXICALI.\n\nPara darte una solución clara y sin tecnicismos, toca arriba la tarjeta que más se parezca a tu negocio o escríbeme aquí abajo a qué te dedicas (también puedes usar el micrófono para hablar). En segundos te diré qué te conviene y cuánto cuesta.',
    timestamp: new Date().toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    badge: 'Asesor Comercial NEXO',
  };
}

export const NexoSalesAgentConsole: React.FC<NexoSalesAgentConsoleProps> = ({
  onApplySummaryToLeadForm,
}) => {
  // 'console' = Modo Fácil para cualquier persona | 'scenarios' = Pruebas A,B,C,D | 'tools' = Auditoría Técnica
  const [activeSubView, setActiveSubView] = useState<'console' | 'scenarios' | 'tools'>(
    'console'
  );
  const [showTechnicalDetailsInChat, setShowTechnicalDetailsInChat] = useState(false);

  const [activeBusinessId, setActiveBusinessId] = useState<string>(
    'prospecto_directo_mxl'
  );
  const [customBusinessIdInput, setCustomBusinessIdInput] = useState('');
  const [showCustomWorkspaceInput, setShowCustomWorkspaceInput] = useState(false);

  const [memory, setMemory] = useState<NexoSalesAgentMemory | null>(null);
  const [objectives, setObjectives] = useState<NexoSalesObjectiveStep[]>([]);
  const [connectedTools, setConnectedTools] = useState<ConnectedToolDescriptor[]>([]);
  const [conversationsByBusiness, setConversationsByBusiness] = useState<
    Record<string, AgentConversationMessage[]>
  >({});
  const [suggestedQuickReplies, setSuggestedQuickReplies] = useState<string[]>([
    'Quiero ver una demostración de cómo quedaría mi negocio',
    '¿Qué incluye el paquete de $2,950 MXN?',
    'Tengo una clínica / consultorio y quiero agendar citas por WhatsApp',
  ]);

  const [messageInput, setMessageInput] = useState('');
  const [isLoadingState, setIsLoadingState] = useState(false);
  const [isSendingTurn, setIsSendingTurn] = useState(false);
  const [authorizingTool, setAuthorizingTool] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Estado para el laboratorio de las 4 Pruebas Obligatorias (A, B, C, D)
  const [scenarioReports, setScenarioReports] = useState<
    Partial<Record<NexoMandatoryScenarioId, NexoMandatoryScenarioReport>>
  >({});
  const [runningScenarioId, setRunningScenarioId] = useState<
    NexoMandatoryScenarioId | 'ALL' | null
  >(null);
  const [selectedScenarioDetail, setSelectedScenarioDetail] =
    useState<NexoMandatoryScenarioId>('A');
  const [pdfProposalPreview, setPdfProposalPreview] =
    useState<NexoStructuredPdfProposal | null>(null);
  const [isGeneratingPdfProposal, setIsGeneratingPdfProposal] = useState(false);

  const handleOpenPdfProposalPreview = useCallback(
    async (overrideLead?: LeadProposalInput) => {
      setIsGeneratingPdfProposal(true);
      setErrorBanner(null);
      try {
        const leadInput: LeadProposalInput = {
          businessId: overrideLead?.businessId || memory?.businessId || activeBusinessId,
          businessName:
            overrideLead?.businessName ||
            memory?.businessName ||
            memory?.latestProposal?.businessName ||
            'Comercio Asociado en Mexicali',
          contactName:
            overrideLead?.contactName ||
            memory?.contactName ||
            'Propietario / Dirección Comercial',
          businessType:
            overrideLead?.businessType ||
            memory?.businessType ||
            memory?.latestProposal?.businessType ||
            'Comercio y Servicios en Mexicali',
          productsOrServices:
            overrideLead?.productsOrServices ||
            memory?.recommendedModules?.join(', ') ||
            memory?.businessType ||
            'Catálogo Digital y Automatización WhatsApp',
          phoneOrWhatsapp:
            overrideLead?.phoneOrWhatsapp ||
            memory?.phoneOrWhatsapp ||
            '686 281 3710',
          interestedSolution:
            overrideLead?.interestedSolution ||
            memory?.recommendedPackage ||
            memory?.latestProposal?.recommendedPackageName ||
            'Paquete NEXO NEGOCIO EN CRECIMIENTO',
          needDescription:
            overrideLead?.needDescription ||
            memory?.primaryGoal ||
            memory?.latestAnalysis?.recommendedArchitectureSummary ||
            'Implementar Mini App Comercial iOS 27, Catálogo Editable y Placa NFC en Mexicali.',
          currentDigitalPresence:
            overrideLead?.currentDigitalPresence ||
            memory?.currentDigitalPresence ||
            '',
        };
        const generated = await generateProposal(leadInput);
        setPdfProposalPreview(generated);
        if (generated.memory) {
          setMemory(generated.memory);
        }
        if (generated.objectives) {
          setObjectives(generated.objectives);
        }
      } catch (err) {
        setErrorBanner(
          err instanceof Error
            ? err.message
            : 'No se pudo generar la vista previa PDF de la propuesta.'
        );
      } finally {
        setIsGeneratingPdfProposal(false);
      }
    },
    [activeBusinessId, memory]
  );

  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  const activeConversation = useMemo(() => {
    return (
      conversationsByBusiness[activeBusinessId] || [
        createWelcomeMessage(activeBusinessId),
      ]
    );
  }, [conversationsByBusiness, activeBusinessId]);

  const fetchAgentState = useCallback(async (targetBusinessId: string) => {
    setIsLoadingState(true);
    setErrorBanner(null);
    try {
      const response = await fetch(
        `/api/nexo-ai/agent/state?businessId=${encodeURIComponent(targetBusinessId)}`
      );
      if (!response.ok) {
        throw new Error('No se pudo sincronizar la información de tu consulta.');
      }
      const data = (await response.json()) as {
        ok: boolean;
        businessId: string;
        memory: NexoSalesAgentMemory;
        objectives: NexoSalesObjectiveStep[];
        connectedTools: ConnectedToolDescriptor[];
      };
      setMemory(data.memory);
      setObjectives(data.objectives || []);
      if (data.connectedTools) {
        setConnectedTools(data.connectedTools);
      }
    } catch (err) {
      setErrorBanner(
        err instanceof Error
          ? err.message
          : 'Error al consultar el Asesor Comercial NEXO AI.'
      );
    } finally {
      setIsLoadingState(false);
    }
  }, []);

  useEffect(() => {
    void fetchAgentState(activeBusinessId);
  }, [activeBusinessId, fetchAgentState]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [activeConversation.length, isSendingTurn]);

  const handleSendAgentTurn = async (
    overrideMessage?: string,
    targetBusinessOverride?: string
  ) => {
    const bId = targetBusinessOverride || activeBusinessId;
    const textToSend = (overrideMessage ?? messageInput).trim();
    if (!textToSend) {
      return;
    }

    const nowTime = new Date().toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: AgentConversationMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: nowTime,
    };

    setConversationsByBusiness((prev) => {
      const existing = prev[bId] || [createWelcomeMessage(bId)];
      return {
        ...prev,
        [bId]: [...existing, userMsg],
      };
    });

    setIsSendingTurn(true);
    setErrorBanner(null);
    if (!overrideMessage) {
      setMessageInput('');
    }

    try {
      const response = await fetch('/api/nexo-ai/agent/turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: bId,
          message: textToSend,
        }),
      });

      if (!response.ok) {
        throw new Error('No pudimos procesar tu mensaje en este momento.');
      }

      const data = (await response.json()) as NexoAgentTurnResponse;
      setMemory(data.memory);
      setObjectives(data.objectives || []);
      if (data.suggestedQuickReplies && data.suggestedQuickReplies.length > 0) {
        setSuggestedQuickReplies(data.suggestedQuickReplies);
      }

      const assistantMsg: AgentConversationMessage = {
        id: `ast-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toLocaleTimeString('es-MX', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        badge: 'Asesor Comercial NEXO',
        toolExecutions: data.toolExecutionsThisTurn,
      };

      setConversationsByBusiness((prev) => {
        const existing = prev[bId] || [createWelcomeMessage(bId)];
        return {
          ...prev,
          [bId]: [...existing, assistantMsg],
        };
      });
    } catch (err) {
      setErrorBanner(
        err instanceof Error
          ? err.message
          : 'Ocurrió un inconveniente al consultar al asesor.'
      );
    } finally {
      setIsSendingTurn(false);
    }
  };

  const handleAuthorizeAction = async (
    actionType:
      | 'registerLead'
      | 'scheduleFollowUp'
      | 'requestDemo'
      | 'confirmSaleClosed'
      | 'resetMemory'
  ) => {
    setAuthorizingTool(actionType);
    setErrorBanner(null);
    try {
      const response = await fetch('/api/nexo-ai/agent/authorize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: activeBusinessId,
          actionType,
        }),
      });
      if (!response.ok) {
        throw new Error('No se pudo confirmar tu solicitud.');
      }
      const data = (await response.json()) as {
        ok: boolean;
        memory: NexoSalesAgentMemory;
        objectives: NexoSalesObjectiveStep[];
        executedTools?: NexoToolExecutionRecord[];
      };
      setMemory(data.memory);
      setObjectives(data.objectives || []);

      if (actionType === 'resetMemory') {
        setConversationsByBusiness((prev) => ({
          ...prev,
          [activeBusinessId]: [createWelcomeMessage(activeBusinessId)],
        }));
      } else if (data.executedTools && data.executedTools.length > 0) {
        const confirmMsg: AgentConversationMessage = {
          id: `auth-${Date.now()}`,
          role: 'assistant',
          content:
            actionType === 'registerLead'
              ? `✅ ¡Listo! Con tu permiso hemos guardado tu propuesta comercial (Folio: **${data.memory.registeredLeadId || 'Registrado'}**) para que no se pierda tu cotización.`
              : actionType === 'scheduleFollowUp'
                ? `✅ ¡Agendado! Con tu autorización programamos tu demostración sin compromiso para **${data.memory.scheduledFollowUps[0]?.scheduledDate || 'Mañana'} a las ${data.memory.scheduledFollowUps[0]?.scheduledTime || '11:00 AM'}**.`
                : actionType === 'confirmSaleClosed'
                  ? `✅ ¡Muchas gracias por tu confianza! Hemos confirmado el cierre de tu paquete para **${data.memory.businessName || 'tu negocio'}**.`
                  : `✅ Solicitud de demostración confirmada.`,
          timestamp: new Date().toLocaleTimeString('es-MX', {
            hour: '2-digit',
            minute: '2-digit',
          }),
          badge: 'Confirmación Guardada',
          toolExecutions: data.executedTools,
        };
        setConversationsByBusiness((prev) => {
          const existing = prev[activeBusinessId] || [
            createWelcomeMessage(activeBusinessId),
          ];
          return {
            ...prev,
            [activeBusinessId]: [...existing, confirmMsg],
          };
        });
      }
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Error al confirmar la solicitud.'
      );
    } finally {
      setAuthorizingTool(null);
    }
  };

  const handleRunMandatoryScenario = async (scenarioId: NexoMandatoryScenarioId) => {
    setRunningScenarioId(scenarioId);
    setSelectedScenarioDetail(scenarioId);
    setErrorBanner(null);
    try {
      const response = await fetch('/api/nexo-ai/agent/run-scenario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioId,
          authorizeActions: true,
        }),
      });
      if (!response.ok) {
        throw new Error(`No se pudo ejecutar el Escenario Obligatorio ${scenarioId}.`);
      }
      const data = (await response.json()) as {
        ok: boolean;
        report: NexoMandatoryScenarioReport;
        memory: NexoSalesAgentMemory;
        objectives: NexoSalesObjectiveStep[];
      };
      setScenarioReports((prev) => ({
        ...prev,
        [scenarioId]: data.report,
      }));
      setConversationsByBusiness((prev) => ({
        ...prev,
        [data.report.businessId]: [
          createWelcomeMessage(data.report.businessId),
          {
            id: `sc-user-${scenarioId}`,
            role: 'user',
            content: data.report.clientPrompt,
            timestamp: new Date().toLocaleTimeString('es-MX', {
              hour: '2-digit',
              minute: '2-digit',
            }),
          },
          {
            id: `sc-ast-${scenarioId}`,
            role: 'assistant',
            content: data.report.agentExecutiveResponse,
            timestamp: new Date().toLocaleTimeString('es-MX', {
              hour: '2-digit',
              minute: '2-digit',
            }),
            badge: `Caso ${scenarioId} Verificado`,
            toolExecutions: data.report.toolsInvoked,
          },
        ],
      }));
      await fetchAgentState(activeBusinessId);
    } catch (err) {
      setErrorBanner(
        err instanceof Error
          ? err.message
          : `Error al ejecutar el escenario ${scenarioId}.`
      );
    } finally {
      setRunningScenarioId(null);
    }
  };

  const handleRunAllMandatoryScenarios = async () => {
    setRunningScenarioId('ALL');
    setErrorBanner(null);
    const ids: NexoMandatoryScenarioId[] = ['A', 'B', 'C', 'D'];
    try {
      for (const id of ids) {
        setSelectedScenarioDetail(id);
        const response = await fetch('/api/nexo-ai/agent/run-scenario', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scenarioId: id,
            authorizeActions: true,
          }),
        });
        if (response.ok) {
          const data = (await response.json()) as {
            ok: boolean;
            report: NexoMandatoryScenarioReport;
          };
          setScenarioReports((prev) => ({
            ...prev,
            [id]: data.report,
          }));
          setConversationsByBusiness((prev) => ({
            ...prev,
            [data.report.businessId]: [
              createWelcomeMessage(data.report.businessId),
              {
                id: `sc-user-${id}`,
                role: 'user',
                content: data.report.clientPrompt,
                timestamp: new Date().toLocaleTimeString('es-MX', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              },
              {
                id: `sc-ast-${id}`,
                role: 'assistant',
                content: data.report.agentExecutiveResponse,
                timestamp: new Date().toLocaleTimeString('es-MX', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
                badge: `Caso ${id} Verificado`,
                toolExecutions: data.report.toolsInvoked,
              },
            ],
          }));
        }
      }
      await fetchAgentState(activeBusinessId);
    } catch (err) {
      setErrorBanner(
        err instanceof Error
          ? err.message
          : 'Error al ejecutar la batería de escenarios obligatorios.'
      );
    } finally {
      setRunningScenarioId(null);
    }
  };

  const completedObjectivesCount = useMemo(() => {
    return objectives.filter((o) => o.completed).length;
  }, [objectives]);

  const pendingAuthorizations = useMemo(() => {
    return memory?.pendingAuthorizations || [];
  }, [memory]);

  const activeScenarioReport = scenarioReports[selectedScenarioDetail];

  // Progreso simplificado en 3 pasos humanos para el cliente
  const customerEasyStep = useMemo(() => {
    if (!memory?.latestProposal) return 1;
    if (!memory.registeredLeadId && memory.scheduledFollowUps.length === 0) return 2;
    return 3;
  }, [memory]);

  return (
    <div className="mb-8 rounded-2xl bg-slate-950/95 border border-cyan-500/40 shadow-[0_20px_60px_rgba(2,132,199,0.18)] overflow-hidden">
      {/* Encabezado Humano, Claro y Directo + Selector discreto de Pruebas Técnicas */}
      <div className="px-5 sm:px-7 py-5 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-b border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-xs font-semibold text-cyan-300">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              <span>Asesor Comercial Inteligente · Fácil y sin tecnicismos</span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
              Descubre en 30 segundos qué necesita tu negocio para vender más
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Elige abajo la situación que más se parezca a tu negocio en Mexicali (o escríbela con tus propias palabras) y recibe al instante tu diagnóstico, plan de acción y cotización exacta.
            </p>
          </div>

          {/* Pestañas: Modo Cliente Fácil vs Pruebas Obligatorias vs Herramientas */}
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800 self-start">
            <button
              type="button"
              onClick={() => setActiveSubView('console')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                activeSubView === 'console'
                  ? 'bg-[#0284C7] text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Modo Cliente (Fácil)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubView('scenarios')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                activeSubView === 'scenarios'
                  ? 'bg-gradient-to-r from-[#0284C7] to-cyan-600 text-white shadow-sm'
                  : 'text-cyan-200 hover:text-white bg-cyan-500/10 border border-cyan-500/30'
              }`}
            >
              <Play className="h-3.5 w-3.5 text-cyan-300" />
              <span>Pruebas Obligatorias (A, B, C, D)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubView('tools')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                activeSubView === 'tools'
                  ? 'bg-[#0284C7] text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>Panel Técnico (7 Herramientas)</span>
            </button>
          </div>
        </div>

        {/* Guía Visual de 3 Pasos Sencillos para que cualquier persona entienda cómo usarlo */}
        {activeSubView === 'console' && (
          <div className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div
              className={`rounded-xl p-3 border flex items-center gap-3 ${
                customerEasyStep >= 1
                  ? 'bg-cyan-950/40 border-cyan-500/40 text-white'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400'
              }`}
            >
              <div className="h-7 w-7 rounded-lg bg-[#0284C7] text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
                1
              </div>
              <div>
                <div className="text-xs font-bold">Paso 1: Cuéntanos tu giro</div>
                <div className="text-[11px] text-slate-300">
                  Toca un botón de ejemplo o escribe a qué te dedicas
                </div>
              </div>
            </div>

            <div
              className={`rounded-xl p-3 border flex items-center gap-3 ${
                customerEasyStep >= 2
                  ? 'bg-cyan-950/40 border-cyan-500/40 text-white'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400'
              }`}
            >
              <div
                className={`h-7 w-7 rounded-lg font-display font-bold text-xs flex items-center justify-center shrink-0 ${
                  customerEasyStep >= 2
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                2
              </div>
              <div>
                <div className="text-xs font-bold">
                  Paso 2: Revisa tu Propuesta Lista
                </div>
                <div className="text-[11px] text-slate-300">
                  Mira qué incluye, cómo te ayudará y el precio exacto
                </div>
              </div>
            </div>

            <div
              className={`rounded-xl p-3 border flex items-center gap-3 ${
                customerEasyStep >= 3
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-white'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400'
              }`}
            >
              <div
                className={`h-7 w-7 rounded-lg font-display font-bold text-xs flex items-center justify-center shrink-0 ${
                  customerEasyStep >= 3
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                3
              </div>
              <div>
                <div className="text-xs font-bold">
                  Paso 3: Guarda o Agenda tu Demo
                </div>
                <div className="text-[11px] text-slate-300">
                  Solo si te convence, autoriza con 1 clic que te contactemos
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {errorBanner && (
        <div className="mx-5 sm:mx-7 mt-4 rounded-xl bg-amber-500/15 border border-amber-400/40 px-4 py-3 text-xs text-amber-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
            <span>{errorBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorBanner(null)}
            className="text-amber-300 hover:text-white font-mono text-[11px]"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* =====================================================================
          VISTA 1: MODO CLIENTE (FÁCIL, HUMANO Y GUIADO PASO A PASO)
      ===================================================================== */}
      {activeSubView === 'console' && (
        <div className="p-5 sm:p-7 space-y-6">
          {/* Tarjetas Grandes y Claras para elegir situación con 1 toque */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-cyan-400" />
                <span>
                  ¿Cuál de estas situaciones describe mejor a tu negocio hoy? (Toca una para empezar):
                </span>
              </span>
              <button
                type="button"
                onClick={() => void handleAuthorizeAction('resetMemory')}
                className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Empezar nueva consulta</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {CUSTOMER_EASY_SITUATIONS.map((item) => {
                const isSelected = activeBusinessId === item.businessId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isSendingTurn}
                    onClick={() => {
                      setActiveBusinessId(item.businessId);
                      void handleSendAgentTurn(item.promptToSend, item.businessId);
                    }}
                    className={`rounded-2xl overflow-hidden text-left border transition-all cursor-pointer flex flex-col justify-between group ${
                      isSelected
                        ? 'bg-cyan-950/50 border-cyan-400 shadow-[0_0_25px_rgba(34,211,238,0.18)]'
                        : 'bg-slate-900/90 hover:bg-slate-900 border-slate-800 hover:border-cyan-500/40'
                    }`}
                  >
                    <div>
                      <div className="relative h-28 w-full overflow-hidden">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-slate-950/85 backdrop-blur-xs border border-cyan-400/40 text-[10px] font-semibold text-cyan-300">
                            {item.badgeText}
                          </span>
                          <span className="h-7 w-7 rounded-lg bg-slate-950/80 border border-white/15 flex items-center justify-center">
                            {item.iconType === 'workshop' && (
                              <Wrench className="h-3.5 w-3.5 text-cyan-400" />
                            )}
                            {item.iconType === 'restaurant' && (
                              <Utensils className="h-3.5 w-3.5 text-amber-400" />
                            )}
                            {item.iconType === 'store' && (
                              <Store className="h-3.5 w-3.5 text-emerald-400" />
                            )}
                            {item.iconType === 'social' && (
                              <TrendingUp className="h-3.5 w-3.5 text-sky-400" />
                            )}
                          </span>
                        </div>
                      </div>
                      <div className="p-3.5 space-y-1.5">
                        <div className="font-display text-sm font-bold text-white group-hover:text-cyan-300">
                          {item.title}
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {item.everydaySubtitle}
                        </p>
                      </div>
                    </div>

                    <div className="px-3.5 pb-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs font-semibold text-cyan-300">
                      <span>Ver solución y precio</span>
                      <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Área Principal: Conversación Amigable (Izquierda) + Resumen Claro de tu Propuesta (Derecha) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Columna Izquierda (7 cols): Chat Claro con Micrófono y Confirmación en 1 Clic */}
            <div className="lg:col-span-7 space-y-4">
              {/* Tarjeta Amigable de Confirmación (Regla #6 en lenguaje sencillo para el cliente) */}
              {pendingAuthorizations.length > 0 && (
                <div className="rounded-2xl bg-gradient-to-r from-emerald-950/60 via-slate-900 to-emerald-950/60 border-2 border-emerald-400/60 p-4 sm:p-5 space-y-3 shadow-lg">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-300 uppercase">
                    <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>
                      ¿Te gustaría guardar esta propuesta o agendar una demostración?
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    Por tu privacidad, nunca guardamos tus datos ni agendamos citas sin tu permiso. Si te gustó la propuesta, confirma aquí abajo con un clic:
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    {pendingAuthorizations.map((authItem) => (
                      <button
                        key={authItem.actionId}
                        type="button"
                        disabled={authorizingTool === authItem.toolName}
                        onClick={() => void handleAuthorizeAction(authItem.toolName)}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-colors shadow-sm"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>
                          {authorizingTool === authItem.toolName
                            ? 'Confirmando...'
                            : authItem.toolName === 'registerLead'
                              ? 'Sí, guardar mi propuesta comercial'
                              : 'Sí, agendar mi demostración sin compromiso'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Ventana de Conversación Fácil */}
              <div className="rounded-2xl bg-slate-900/95 border border-slate-800 overflow-hidden flex flex-col">
                <div className="px-5 py-3.5 bg-slate-950/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
                      <Bot className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">
                        Asesor Comercial NEXO DIGITAL
                      </div>
                      <div className="text-xs text-slate-400">
                        {memory?.businessType
                          ? `Propuesta preparada para: ${memory.businessType}`
                          : 'Responde en segundos para cualquier tipo de negocio en Mexicali'}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setShowTechnicalDetailsInChat((prev) => !prev)
                    }
                    className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-400 hover:text-cyan-300 cursor-pointer"
                  >
                    {showTechnicalDetailsInChat
                      ? 'Ocultar etiquetas técnicas'
                      : 'Ver etiquetas técnicas'}
                  </button>
                </div>

                <div
                  ref={chatContainerRef}
                  className="p-5 space-y-4 max-h-[450px] overflow-y-auto"
                >
                  {isLoadingState && !memory ? (
                    <div className="text-xs text-slate-400 py-8 text-center">
                      Preparando asesor comercial...
                    </div>
                  ) : (
                    activeConversation.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${
                          msg.role === 'user' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`max-w-[92%] rounded-2xl px-4 py-3.5 text-xs sm:text-sm leading-relaxed ${
                            msg.role === 'user'
                              ? 'bg-[#0284C7] text-white'
                              : 'bg-slate-950/90 text-slate-100 border border-slate-800'
                          }`}
                        >
                          {/* En Modo Cliente solo mostramos detalles técnicos si el usuario los activa */}
                          {showTechnicalDetailsInChat &&
                            msg.toolExecutions &&
                            msg.toolExecutions.length > 0 && (
                              <div className="mb-2.5 pb-2 border-b border-slate-800 flex flex-wrap items-center gap-1.5">
                                {msg.toolExecutions.map((exec) => (
                                  <span
                                    key={exec.id}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/30 text-[10px] font-mono text-cyan-200"
                                  >
                                    <Terminal className="h-2.5 w-2.5 text-cyan-400" />
                                    <span>{exec.toolName}()</span>
                                  </span>
                                ))}
                              </div>
                            )}

                          <div className="whitespace-pre-line">{msg.content}</div>

                          <div
                            className={`mt-2 text-[11px] ${
                              msg.role === 'user' ? 'text-sky-200' : 'text-slate-400'
                            }`}
                          >
                            {msg.role === 'user' ? 'Tú' : 'Asesor NEXO'} · {msg.timestamp}
                          </div>
                        </div>
                      </div>
                    ))
                  )}

                  {isSendingTurn && (
                    <div className="flex justify-start">
                      <div className="rounded-2xl px-4 py-3 bg-slate-950 border border-cyan-500/40 text-xs sm:text-sm text-cyan-200 flex items-center gap-2.5">
                        <RefreshCw className="h-4 w-4 animate-spin text-cyan-400 shrink-0" />
                        <span>
                          Analizando tu giro comercial y preparando tu propuesta personalizada...
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Preguntas rápidas sugeridas en lenguaje cotidiano */}
                {suggestedQuickReplies.length > 0 && (
                  <div className="px-4 py-2.5 bg-slate-950/70 border-t border-slate-800/80 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-400 mr-1">
                      Preguntas rápidas:
                    </span>
                    {suggestedQuickReplies.map((replyText, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={isSendingTurn}
                        onClick={() => void handleSendAgentTurn(replyText)}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-cyan-200 transition-colors cursor-pointer"
                      >
                        {replyText}
                      </button>
                    ))}
                  </div>
                )}

                {/* Barra para escribir o hablar por micrófono */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleSendAgentTurn();
                  }}
                  className="p-4 bg-slate-950/90 border-t border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
                >
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    disabled={isSendingTurn}
                    placeholder="Escribe aquí qué negocio tienes (ej. Soy dentista, tengo una estética, vendo repuestos)..."
                    className="flex-1 rounded-xl bg-slate-900 border border-slate-700/90 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <VoiceDictationButton
                      variant="dark"
                      label="Hablar"
                      disabled={isSendingTurn}
                      onTranscript={(dictated) => {
                        setMessageInput(dictated);
                        void handleSendAgentTurn(dictated);
                      }}
                    />
                    <button
                      type="submit"
                      disabled={isSendingTurn || !messageInput.trim()}
                      className="flex-1 sm:flex-initial px-5 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shrink-0"
                    >
                      <Send className="h-4 w-4" />
                      <span>Recibir mi Propuesta</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Columna Derecha (5 cols): Resumen Humano y Claro de la Solución y Precio */}
            <div className="lg:col-span-5 space-y-4">
              {memory?.latestProposal ? (
                <div className="rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-cyan-500/50 p-5 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-xs font-bold text-emerald-300">
                      ✓ TU PROPUESTA LISTA
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      Entrega en 5 días hábiles
                    </span>
                  </div>

                  <div>
                    <div className="text-xs text-cyan-300 font-semibold">
                      Solución recomendada para {memory.latestProposal.businessType}:
                    </div>
                    <h4 className="font-display text-lg font-bold text-white mt-0.5">
                      {memory.latestProposal.recommendedPackageName}
                    </h4>
                  </div>

                  <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-1">
                    <div className="text-xs text-slate-400">Inversión única (sin rentas ni comisiones):</div>
                    <div className="text-2xl font-display font-bold text-cyan-300">
                      {memory.latestProposal.authorizedInvestmentMxn}
                    </div>
                    <div className="text-xs text-emerald-300 pt-1">
                      <strong>Beneficio esperado:</strong>{' '}
                      {memory.latestProposal.estimatedRoiMexicali}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-bold text-white">
                      ¿Qué te entregamos funcionando?
                    </div>
                    {memory.latestProposal.includedServices.map((srv) => (
                      <div
                        key={srv.code}
                        className="rounded-xl bg-slate-950/80 border border-slate-800/90 p-3 flex items-start gap-2.5"
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs font-bold text-white">
                            {srv.title}
                          </div>
                          <div className="text-xs text-slate-300 mt-0.5">
                            {srv.purpose}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      disabled={isGeneratingPdfProposal}
                      onClick={() => void handleOpenPdfProposalPreview()}
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 hover:bg-slate-900 border border-cyan-400/60 text-cyan-200 hover:text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all shadow-sm"
                    >
                      <FileText className="h-4 w-4 text-cyan-400" />
                      <span>
                        {isGeneratingPdfProposal
                          ? 'Generando Propuesta Comercial PDF...'
                          : 'Vista Previa y Descarga de Propuesta PDF'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const prop = memory.latestProposal!;
                        onApplySummaryToLeadForm({
                          businessType: `${prop.businessName} (${prop.businessType})`,
                          interestedSolution: prop.recommendedPackageName,
                          needDescription: `Propuesta ${prop.proposalId}: ${prop.includedServices
                            .map((s) => s.title)
                            .join(' + ')}. ${prop.estimatedRoiMexicali}`,
                        });
                      }}
                      className="w-full px-4 py-3.5 rounded-xl bg-gradient-to-r from-[#0284C7] to-cyan-600 hover:from-[#0369A1] hover:to-cyan-500 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md"
                    >
                      <ClipboardCheck className="h-4 w-4" />
                      <span>Me interesa esta propuesta · Continuar</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 space-y-4">
                  <div className="h-11 w-11 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="font-display text-base font-bold text-white">
                      Aquí aparecerá tu Propuesta y Precio Exacto
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      En cuanto toques una de las 4 tarjetas de arriba o nos escribas qué negocio tienes, aquí verás:
                    </p>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0" />
                      <span>Qué problema está frenando tus ventas hoy</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0" />
                      <span>Qué sistema digital + Placa NFC necesita tu giro</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0" />
                      <span>Cuánto cuesta y en cuántos días recuperas tu inversión</span>
                    </li>
                  </ul>
                </div>
              )}

              {/* Tarjeta simple del Plan de Marketing para atraer clientes */}
              {memory?.latestMarketingPlan && (
                <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-2.5">
                  <div className="text-xs font-bold text-emerald-300 uppercase flex items-center gap-1.5">
                    <TrendingUp className="h-4 w-4" />
                    <span>Idea práctica para atraer clientes en tu negocio</span>
                  </div>
                  <p className="text-xs text-white font-semibold leading-relaxed">
                    {memory.latestMarketingPlan.hookOffer}
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    <strong>En tu mostrador:</strong>{' '}
                    {memory.latestMarketingPlan.nfcQrCounterStrategy}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          VISTA 2: LABORATORIO DE PRUEBAS OBLIGATORIAS (ESCENARIOS A, B, C y D)
      ===================================================================== */}
      {activeSubView === 'scenarios' && (
        <div className="p-5 sm:p-7 space-y-6">
          <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/30 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-mono font-bold text-cyan-400 uppercase">
                SECCIÓN 7 · PRUEBAS OBLIGATORIAS COMPROBABLES EN BACKEND
              </div>
              <h4 className="font-display text-lg sm:text-xl font-bold text-white">
                Verificación de los 4 Escenarios Comerciales con Ejecución Real de Herramientas
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 max-w-3xl">
                Cada escenario ejecuta en el servidor las 7 funciones reales{' '}
                <code className="text-cyan-300">getServicesCatalog()</code>,{' '}
                <code className="text-cyan-300">analyzeBusiness()</code>,{' '}
                <code className="text-cyan-300">createMarketingPlan()</code>,{' '}
                <code className="text-cyan-300">generateProposal()</code>,{' '}
                <code className="text-cyan-300">registerLead()</code>,{' '}
                <code className="text-cyan-300">scheduleFollowUp()</code> y{' '}
                <code className="text-cyan-300">getLeadStatus()</code> con datos persistidos en el CRM de NEXO DIGITAL.
              </p>
            </div>

            <button
              type="button"
              disabled={runningScenarioId !== null}
              onClick={() => void handleRunAllMandatoryScenarios()}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#0284C7] to-cyan-600 hover:from-[#0369A1] hover:to-cyan-500 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-md shrink-0"
            >
              <Play className="h-4 w-4" />
              <span>
                {runningScenarioId === 'ALL'
                  ? 'Ejecutando los 4 Escenarios en Backend...'
                  : 'Ejecutar los 4 Escenarios Obligatorios (A, B, C y D)'}
              </span>
            </button>
          </div>

          {/* Tarjetas de los 4 Escenarios A, B, C y D */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {MANDATORY_SCENARIO_CARDS.map((sc) => {
              const report = scenarioReports[sc.id];
              const isSelected = selectedScenarioDetail === sc.id;
              const isRunningThis =
                runningScenarioId === sc.id ||
                (runningScenarioId === 'ALL' && selectedScenarioDetail === sc.id);

              return (
                <div
                  key={sc.id}
                  onClick={() => setSelectedScenarioDetail(sc.id)}
                  className={`rounded-xl p-4 border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-slate-900 border-cyan-400 shadow-[0_0_25px_rgba(34,211,238,0.15)]'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/30 text-[10px] font-mono font-bold text-cyan-300">
                        {sc.code}
                      </span>
                      {report ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-mono text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>VERIFICADO</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-slate-400">
                          Listo para prueba
                        </span>
                      )}
                    </div>

                    <h5 className="font-display text-sm font-bold text-white leading-snug">
                      {sc.title}
                    </h5>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {sc.subtitle}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2">
                    <div className="text-[11px] font-mono text-slate-300 truncate">
                      {sc.businessName}
                    </div>
                    <button
                      type="button"
                      disabled={runningScenarioId !== null}
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleRunMandatoryScenario(sc.id);
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>
                        {isRunningThis
                          ? `Ejecutando Escenario ${sc.id}...`
                          : report
                            ? `Volver a Ejecutar Escenario ${sc.id}`
                            : `Ejecutar Escenario ${sc.id} en Backend`}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Reporte Comprobable del Escenario Seleccionado */}
          {activeScenarioReport ? (
            <div className="rounded-2xl bg-slate-900/95 border border-emerald-500/40 p-5 sm:p-6 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded bg-emerald-500/15 border border-emerald-400/40 text-xs font-mono font-bold text-emerald-300">
                      REPORTE DE PRUEBA OBLIGATORIA · ESCENARIO {activeScenarioReport.scenarioId}
                    </span>
                    <span className="text-xs font-mono text-cyan-300">
                      {activeScenarioReport.toolsInvoked.length} herramientas ejecutadas en{' '}
                      {activeScenarioReport.totalLatencyMs}ms
                    </span>
                  </div>
                  <h4 className="font-display text-lg sm:text-xl font-bold text-white mt-1.5">
                    {activeScenarioReport.title} — {activeScenarioReport.analysis.businessName}
                  </h4>
                  <p className="text-xs text-slate-300 mt-1">
                    Mensaje de prueba:{' '}
                    <span className="italic text-slate-200">
                      &ldquo;{activeScenarioReport.clientPrompt}&rdquo;
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveBusinessId(activeScenarioReport.businessId);
                    setActiveSubView('console');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-cyan-300 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <span>Ver este caso en Modo Cliente</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Cadena de Herramientas Invocadas */}
              <div className="space-y-2">
                <div className="text-xs font-mono font-bold text-cyan-400 uppercase">
                  1. SECUENCIA DE LAS 7 HERRAMIENTAS CONECTADAS INVOCADAS EN BACKEND:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {activeScenarioReport.toolsInvoked.map((toolExec, index) => (
                    <div
                      key={toolExec.id}
                      className="rounded-xl bg-slate-950/90 border border-slate-800 p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-cyan-300 font-bold">
                          #{index + 1} {toolExec.toolName}()
                        </span>
                        <span className="text-emerald-400">
                          {toolExec.latencyMs}ms
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-snug truncate">
                        Estado: {toolExec.status}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3 Columnas: Análisis Comercial + Estrategia Marketing + Propuesta Comercial y Registro CRM */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-amber-300">
                      2. analyzeBusiness()
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      Diagnóstico Comercial
                    </span>
                  </div>
                  <div className="text-xs text-slate-200 font-medium">
                    {activeScenarioReport.analysis.digitalPresenceDiagnosis}
                  </div>
                  <div className="space-y-1">
                    <div className="text-[10px] font-mono text-rose-300 uppercase">
                      Problemas que afectan sus ventas:
                    </div>
                    <ul className="space-y-1 text-[11px] text-slate-300">
                      {activeScenarioReport.analysis.salesProblemsDetected.map(
                        (item, i) => (
                          <li key={i}>• {item}</li>
                        )
                      )}
                    </ul>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-cyan-300">
                      3. createMarketingPlan()
                    </span>
                    <code className="text-[10px] font-mono text-slate-400">
                      {activeScenarioReport.marketingPlan.planId}
                    </code>
                  </div>
                  <div className="text-xs font-bold text-white">
                    Oferta Gancho: {activeScenarioReport.marketingPlan.hookOffer}
                  </div>
                  <div className="text-[11px] text-slate-300">
                    <strong>Ticket Promedio:</strong>{' '}
                    {activeScenarioReport.marketingPlan.averageTicketStrategy}
                  </div>
                  <div className="text-[11px] text-cyan-200 bg-cyan-950/30 border border-cyan-500/30 rounded-lg p-2.5">
                    <strong>Activación NFC/QR:</strong>{' '}
                    {activeScenarioReport.marketingPlan.nfcQrCounterStrategy}
                  </div>
                </div>

                <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-emerald-300">
                      4. generateProposal() + CRM
                    </span>
                    <code className="text-[10px] font-mono text-cyan-300">
                      {activeScenarioReport.proposal.proposalId}
                    </code>
                  </div>
                  <div className="text-xs font-bold text-white">
                    {activeScenarioReport.proposal.recommendedPackageName}
                  </div>
                  <div className="text-base font-display font-bold text-cyan-300">
                    {activeScenarioReport.proposal.authorizedInvestmentMxn}
                  </div>
                  <div className="pt-2 border-t border-slate-800 space-y-1 text-[11px]">
                    <div className="text-emerald-300 font-mono">
                      ✓ registerLead(): ID{' '}
                      {String(activeScenarioReport.leadStatus.registeredLeadId || 'OK')}
                    </div>
                    <div className="text-cyan-300 font-mono">
                      ✓ scheduleFollowUp():{' '}
                      {String(
                        activeScenarioReport.leadStatus.scheduledFollowUpsCount || 1
                      )}{' '}
                      seguimiento(s) activo(s)
                    </div>
                    <div className="text-slate-300 font-mono">
                      ✓ getLeadStatus():{' '}
                      {activeScenarioReport.objectivesCompleted.length}/8 objetivos
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isGeneratingPdfProposal}
                    onClick={() =>
                      void handleOpenPdfProposalPreview({
                        businessId: activeScenarioReport.businessId,
                        businessName: activeScenarioReport.analysis.businessName,
                        businessType: activeScenarioReport.analysis.businessType,
                        interestedSolution:
                          activeScenarioReport.proposal.recommendedPackageName,
                        needDescription: activeScenarioReport.clientPrompt,
                      })
                    }
                    className="w-full mt-2 px-3 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Ver Propuesta PDF de este Escenario</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-6 text-center space-y-3">
              <Sparkles className="h-7 w-7 text-cyan-400 mx-auto" />
              <div className="text-sm font-bold text-white">
                Haz clic en &ldquo;Ejecutar los 4 Escenarios Obligatorios (A, B, C y D)&rdquo;
              </div>
              <p className="text-xs text-slate-400 max-w-xl mx-auto">
                El servidor ejecutará las 7 herramientas reales en cada escenario y mostrará el reporte técnico comprobable aquí mismo.
              </p>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          VISTA 3: PANEL TÉCNICO (7 HERRAMIENTAS + 8 OBJETIVOS + EXPEDIENTES AISLADOS)
      ===================================================================== */}
      {activeSubView === 'tools' && (
        <div className="p-5 sm:p-7 space-y-6">
          {/* Sistema de 8 Objetivos Comerciales */}
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-cyan-400" />
                <span className="text-xs font-mono font-bold uppercase text-white">
                  SISTEMA DE 8 OBJETIVOS COMERCIALES ({completedObjectivesCount}/8 COMPLETADOS)
                </span>
              </div>
              {memory?.latestProposal && !memory.saleClosedConfirmed && (
                <button
                  type="button"
                  disabled={authorizingTool !== null}
                  onClick={() => void handleAuthorizeAction('confirmSaleClosed')}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-[11px] font-semibold text-emerald-200 cursor-pointer"
                >
                  Confirmar Venta Cerrada (#8)
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
              {objectives.map((obj) => (
                <div
                  key={obj.id}
                  className={`rounded-xl p-2.5 border flex flex-col justify-between ${
                    obj.completed
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                      : 'bg-slate-950/70 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[10px] font-mono font-bold uppercase">
                      OBJ 0{obj.order}
                    </span>
                    {obj.completed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <Clock className="h-3.5 w-3.5 text-slate-600 shrink-0" />
                    )}
                  </div>
                  <div className="text-[11px] font-semibold leading-snug">
                    {obj.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Control de Expedientes Aislados por Negocio */}
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-400">
                <Lock className="h-3.5 w-3.5" />
                <span>AISLAMIENTO DE DATOS POR NEGOCIO (ID ACTUAL: {activeBusinessId})</span>
              </span>
              <button
                type="button"
                onClick={() => setShowCustomWorkspaceInput((prev) => !prev)}
                className="px-2.5 py-1 rounded-lg text-xs bg-slate-950 hover:bg-slate-800 border border-slate-700 text-cyan-300 inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Crear Expediente Aislado</span>
              </button>
            </div>

            {showCustomWorkspaceInput && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const sanitized = customBusinessIdInput
                    .trim()
                    .toLowerCase()
                    .replace(/[^a-z0-9-_]/g, '_')
                    .slice(0, 48);
                  if (sanitized) {
                    setActiveBusinessId(sanitized);
                    setCustomBusinessIdInput('');
                    setShowCustomWorkspaceInput(false);
                  }
                }}
                className="flex flex-wrap items-center gap-2"
              >
                <input
                  type="text"
                  value={customBusinessIdInput}
                  onChange={(e) => setCustomBusinessIdInput(e.target.value)}
                  placeholder="ej. clinica_dental_san_pedro"
                  className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-[#0284C7] text-white text-xs font-semibold cursor-pointer"
                >
                  Activar Expediente
                </button>
              </form>
            )}
          </div>

          {/* Las 7 Herramientas Conectadas al Backend */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {connectedTools.map((tool) => {
              const countInSession = (memory?.toolExecutions || []).filter(
                (t) => t.toolName === tool.name
              ).length;
              return (
                <div
                  key={tool.name}
                  className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <code className="px-2.5 py-1 rounded bg-cyan-500/15 border border-cyan-400/30 text-xs font-mono font-bold text-cyan-300">
                        {tool.name}()
                      </code>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-mono text-emerald-300">
                        <Activity className="h-3 w-3" />
                        <span>{tool.status}</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-400">
                      Autorización:{' '}
                      <strong
                        className={
                          tool.requiresAuthorization
                            ? 'text-amber-300'
                            : 'text-emerald-300'
                        }
                      >
                        {tool.requiresAuthorization ? 'REQUERIDA' : 'Directa'}
                      </strong>
                    </span>
                    <span className="text-cyan-300 font-bold">
                      {countInSession} llamadas
                    </span>
                  </div>
                  {tool.name === 'generateProposal' && (
                    <button
                      type="button"
                      disabled={isGeneratingPdfProposal}
                      onClick={() => void handleOpenPdfProposalPreview()}
                      className="w-full mt-2 px-3 py-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-xs font-mono font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <FileText className="h-3.5 w-3.5 text-cyan-300" />
                      <span>Ejecutar generateProposal() → Vista Previa PDF</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal de Vista Previa Estructurada de Propuesta Comercial PDF */}
      <ProposalPdfPreviewModal
        isOpen={Boolean(pdfProposalPreview)}
        proposalData={pdfProposalPreview}
        onClose={() => setPdfProposalPreview(null)}
        onSelectProposalForLeadForm={(propData) => {
          onApplySummaryToLeadForm({
            businessType: `${propData.client.businessName} (${propData.client.businessType})`,
            interestedSolution: propData.proposal.recommendedPackageName,
            needDescription: `Propuesta PDF ${propData.proposalId}: ${propData.proposal.includedServices
              .map((s) => s.title)
              .join(' + ')}. ${propData.proposal.estimatedRoiMexicali}`,
          });
        }}
      />
    </div>
  );
};

