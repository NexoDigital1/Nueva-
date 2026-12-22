import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Lock,
  MapPin,
  Megaphone,
  MessageCircle,
  Palette,
  Plus,
  QrCode,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  TrendingUp,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import type {
  BusinessVerticalPlaybook,
  DemoBusinessConfig,
  DemoCatalogItem,
  EducationalTopic,
  FaqItem,
  LeadSubmission,
  MiniAppMasterStyleConfig,
  PlatformConfig,
  PlatformModules,
  ServiceItem,
} from '../types/nexo.ts';
import { AdminAiPromptLibrary } from './AdminAiPromptLibrary.tsx';
import { AdminBrandThemesSection } from './AdminBrandThemesSection.tsx';
import { AdminHighContrastSelector } from './AdminHighContrastSelector.tsx';
import { AdminMexicaliLeadMap } from './AdminMexicaliLeadMap.tsx';
import { AdminPushNotificationsPanel } from './AdminPushNotificationsPanel.tsx';
import { AdminPwaConfigSection } from './AdminPwaConfigSection.tsx';
import { AdminSalesProjectionTool } from './AdminSalesProjectionTool.tsx';
import { AdminWeeklyLeadsChart } from './AdminWeeklyLeadsChart.tsx';
import { WhatsappAutoBuilder } from './WhatsappAutoBuilder.tsx';
import { AdminMasterManualSection } from './AdminMasterManualSection.tsx';
import { AdminQrNfcStudioSection } from './AdminQrNfcStudioSection.tsx';
import { AdminCampaignsSection } from './AdminCampaignsSection.tsx';
import {
  generateProposal,
  type NexoStructuredPdfProposal,
} from '../utils/generateProposal.ts';
import { ProposalPdfPreviewModal } from './ProposalPdfPreviewModal.tsx';

interface AdminPanelModalProps {
  config: PlatformConfig;
  onUpdateConfig: (updated: PlatformConfig) => void;
  onClose: () => void;
  initialTab?:
    | 'general'
    | 'modulos'
    | 'giros'
    | 'demos'
    | 'educacion'
    | 'ia'
    | 'prospectos'
    | 'whatsapp-builder'
    | 'sales-projection'
    | 'pwa-config'
    | 'brand-themes'
    | 'manual-uso'
    | 'qr-nfc-studio'
    | 'campanas';
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  config,
  onUpdateConfig,
  onClose,
  initialTab = 'general',
}) => {
  const [adminToken, setAdminToken] = useState<string>('');
  const [passcodeInput, setPasscodeInput] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<
    | 'general'
    | 'modulos'
    | 'giros'
    | 'demos'
    | 'educacion'
    | 'ia'
    | 'prospectos'
    | 'whatsapp-builder'
    | 'sales-projection'
    | 'pwa-config'
    | 'brand-themes'
    | 'manual-uso'
    | 'qr-nfc-studio'
    | 'campanas'
  >(initialTab);
  const [draftConfig, setDraftConfig] = useState<PlatformConfig>(config);

  const handlePersistBrandTheme = async (
    nextMaster: MiniAppMasterStyleConfig
  ) => {
    const nextConfig: PlatformConfig = {
      ...draftConfig,
      miniAppMasterStyle: nextMaster,
    };
    setDraftConfig(nextConfig);
    onUpdateConfig(nextConfig);
    try {
      await fetch('/api/config/demos-master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          miniAppMasterStyle: nextMaster,
          demos: nextConfig.demos,
        }),
      });
    } catch {
      // Silencioso en modo offline; persiste en estado local
    }
  };
  const [leads, setLeads] = useState<LeadSubmission[]>([]);
  const [preselectedLeadForBuilder, setPreselectedLeadForBuilder] =
    useState<LeadSubmission | null>(null);
  const [preselectedPlaybookIdForBuilder, setPreselectedPlaybookIdForBuilder] =
    useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [crmPdfProposalPreview, setCrmPdfProposalPreview] =
    useState<NexoStructuredPdfProposal | null>(null);
  const [generatingLeadIdPdf, setGeneratingLeadIdPdf] = useState<string | null>(
    null
  );

  const handleGenerateLeadPdfProposal = async (lead: LeadSubmission) => {
    setGeneratingLeadIdPdf(lead.id);
    try {
      const proposalData = await generateProposal({
        businessId: `crm_${lead.id}`,
        businessName: lead.businessName,
        contactName: lead.contactName,
        businessType: lead.businessType,
        productsOrServices: lead.productsOrServices || lead.businessType,
        phoneOrWhatsapp: lead.phoneOrWhatsapp,
        interestedSolution: lead.interestedSolution,
        needDescription: lead.needDescription,
      });
      setCrmPdfProposalPreview(proposalData);
    } finally {
      setGeneratingLeadIdPdf(null);
    }
  };

  // Nueva entregable en paquete prioritario
  const [newGrowthFeature, setNewGrowthFeature] = useState('');

  // Nueva pregunta frecuente
  const [newFaqCategory, setNewFaqCategory] = useState('General');
  const [newFaqQuestion, setNewFaqQuestion] = useState('');
  const [newFaqAnswer, setNewFaqAnswer] = useState('');

  // Estados del CRM interno (Filtros, búsqueda y alta manual en campo)
  const [crmStatusFilter, setCrmStatusFilter] = useState<
    'all' | LeadSubmission['status']
  >('all');
  const [crmSolutionFilter, setCrmSolutionFilter] = useState<string>('ALL');
  const [crmSearchQuery, setCrmSearchQuery] = useState<string>('');
  const [isAddingManualLead, setIsAddingManualLead] = useState<boolean>(false);
  const [manualBusinessName, setManualBusinessName] = useState<string>('');
  const [manualContactName, setManualContactName] = useState<string>('');
  const [manualBusinessType, setManualBusinessType] = useState<string>(
    'Restaurantes, Cafeterías y Food Trucks'
  );
  const [manualPhone, setManualPhone] = useState<string>('');
  const [manualSolution, setManualSolution] = useState<string>(
    'Paquete NEXO NEGOCIO EN CRECIMIENTO'
  );
  const [manualNotes, setManualNotes] = useState<string>('');
  const [showMexicaliD3Map, setShowMexicaliD3Map] = useState<boolean>(true);
  const [showWeeklyRechartsChart, setShowWeeklyRechartsChart] =
    useState<boolean>(true);

  useEffect(() => {
    setDraftConfig(config);
  }, [config]);

  const fetchLeads = async (token: string) => {
    try {
      const res = await fetch('/api/leads', {
        headers: { 'x-admin-token': token },
      });
      if (res.ok) {
        const data = (await res.json()) as { leads: LeadSubmission[] };
        setLeads(data.leads || []);
      }
    } catch {
      // Silencioso en caso de fallo de red
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcodeInput.trim() || isLoggingIn) return;
    setIsLoggingIn(true);
    setLoginError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.token) {
        setLoginError(
          data.error || 'Acceso denegado. Contraseña administrativa incorrecta.'
        );
      } else {
        setAdminToken(data.token);
        await fetchLeads(data.token);
      }
    } catch {
      setLoginError('Error de conexión con el servidor de administración.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSaveConfig = async () => {
    if (!adminToken || isSaving) return;
    setIsSaving(true);
    setSaveMessage('');

    try {
      const res = await fetch('/api/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminToken,
        },
        body: JSON.stringify(draftConfig),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        config?: PlatformConfig;
      };
      if (res.ok && data.config) {
        onUpdateConfig(data.config);
        setSaveMessage(
          'Todos los cambios fueron guardados en el servidor y aplicados en tiempo real.'
        );
        setTimeout(() => setSaveMessage(''), 4000);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetFactory = async () => {
    if (!adminToken || isSaving) return;
    setIsSaving(true);
    try {
      const res = await fetch('/api/config/reset', {
        method: 'POST',
        headers: { 'x-admin-token': adminToken },
      });
      const data = (await res.json()) as {
        ok?: boolean;
        config?: PlatformConfig;
      };
      if (res.ok && data.config) {
        setDraftConfig(data.config);
        onUpdateConfig(data.config);
        setSaveMessage('Configuración restaurada a los valores originales.');
        setTimeout(() => setSaveMessage(''), 4000);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draftConfig, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexo-digital-config-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result)) as PlatformConfig;
        if (parsed && parsed.brandName && Array.isArray(parsed.services)) {
          setDraftConfig(parsed);
          setSaveMessage(
            'Archivo JSON cargado en el editor. Presiona "Guardar cambios" para aplicarlo en la plataforma.'
          );
        }
      } catch {
        setSaveMessage('El archivo JSON seleccionado no tiene un formato válido.');
      }
    };
    reader.readAsText(file);
  };

  const handleToggleModule = (key: keyof PlatformModules) => {
    setDraftConfig((prev) => ({
      ...prev,
      modules: {
        ...prev.modules,
        [key]: !prev.modules[key],
      },
    }));
  };

  const handleAddService = () => {
    const nextIndex = String(draftConfig.services.length + 1).padStart(2, '0');
    const nextCode = String.fromCharCode(65 + draftConfig.services.length);
    const newSrv: ServiceItem = {
      id: `srv-${Date.now()}`,
      index: nextIndex,
      code: nextCode,
      title: 'Nuevo Servicio Comercial NEXO',
      subtitle: 'Subtítulo descriptivo del servicio para comercios en Mexicali',
      description: 'Descripción detallada de los beneficios y alcances operativos.',
      imageUrl: '/src/assets/images/nexo_hero_showcase_1794681443581.jpg',
      features: [
        'Característica principal editable 1',
        'Característica principal editable 2',
      ],
      enabled: true,
    };
    setDraftConfig((prev) => ({
      ...prev,
      services: [...prev.services, newSrv],
    }));
  };

  const handleDeleteService = (id: string) => {
    setDraftConfig((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== id),
    }));
  };

  const handleAddDemoBusiness = () => {
    const newDemo: DemoBusinessConfig = {
      id: `demo-${Date.now()}`,
      badge: `DEMOSTRACIÓN ${draftConfig.demos.length + 1} · NUEVO GIRO COMERCIAL (NEGOCIO FICTICIO)`,
      name: 'NUEVO COMERCIO DEMO',
      categoryLabel: 'Giro Comercial Personalizado en Mexicali',
      tagline: 'Presentación digital con catálogo interactivo y contacto directo por WhatsApp.',
      description:
        'Demostración creada desde el Panel Administrativo de NEXO DIGITAL MEXICALI para proyectar un nuevo giro comercial.',
      heroImage: '/src/assets/images/nexo_hero_showcase_1794681443581.jpg',
      schedule: 'Lunes a Sábado 9:00 a 19:00 hrs',
      fictionalLocation: 'Mexicali, Baja California (Ubicación de Demostración)',
      whatsappDemoNumber: '',
      primaryActionLabel: 'Solicitar atención o cotización',
      specialties: [
        'Especialidad comercial 1',
        'Especialidad comercial 2',
        'Atención personalizada por WhatsApp',
      ],
      categories: ['Todos', 'Principales', 'Promociones'],
      catalog: [
        {
          id: `item-${Date.now()}`,
          name: 'Servicio o Producto Destacado',
          category: 'Principales',
          description: 'Descripción completa del producto o servicio ofrecido.',
          examplePrice: '$500 MXN (Precio de ejemplo)',
          availability: 'Disponible hoy',
          tag: 'Destacado',
        },
      ],
      enabled: true,
    };
    setDraftConfig((prev) => ({
      ...prev,
      demos: [...prev.demos, newDemo],
    }));
  };

  const handleAddCatalogItemToDemo = (demoIndex: number) => {
    const targetDemo = draftConfig.demos[demoIndex];
    if (!targetDemo) return;
    const defaultCategory =
      targetDemo.categories.find((c) => c !== 'Todos') || 'General';
    const newItem: DemoCatalogItem = {
      id: `cat-${Date.now()}`,
      name: 'Nuevo Producto / Servicio',
      category: defaultCategory,
      description: 'Descripción editable del producto o servicio.',
      examplePrice: '$650 MXN (Precio de ejemplo)',
      availability: 'Disponible',
      tag: 'Nuevo',
    };
    const nextDemos = [...draftConfig.demos];
    nextDemos[demoIndex] = {
      ...targetDemo,
      catalog: [...targetDemo.catalog, newItem],
    };
    setDraftConfig({ ...draftConfig, demos: nextDemos });
  };

  const handleAddEducationalTopic = () => {
    const nextNum = String(draftConfig.educationalTopics.length + 1).padStart(
      2,
      '0'
    );
    const newTopic: EducationalTopic = {
      id: `edu-${Date.now()}`,
      number: nextNum,
      title: 'Nuevo Tema Educativo para Comercios',
      summary: 'Explicación clara de cómo aplicar esta herramienta digital.',
      mexicaliExample:
        'Ejemplo en Mexicali: Cómo un comercio local implementa esta solución.',
      keyTakeaways: ['Punto clave 1', 'Punto clave 2'],
    };
    setDraftConfig((prev) => ({
      ...prev,
      educationalTopics: [...prev.educationalTopics, newTopic],
    }));
  };

  const handleAddFaq = () => {
    if (!newFaqQuestion.trim() || !newFaqAnswer.trim()) return;
    const item: FaqItem = {
      id: `faq-${Date.now()}`,
      category: newFaqCategory.trim() || 'General',
      question: newFaqQuestion.trim(),
      answer: newFaqAnswer.trim(),
    };
    setDraftConfig((prev) => ({
      ...prev,
      faqs: [...prev.faqs, item],
    }));
    setNewFaqQuestion('');
    setNewFaqAnswer('');
  };

  const handleDeleteFaq = (id: string) => {
    setDraftConfig((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((f) => f.id !== id),
    }));
  };

  const handleUpdateLeadStatus = async (
    leadId: string,
    updates: Partial<
      Pick<
        LeadSubmission,
        'status' | 'followUpNotes' | 'recommendedServices' | 'nextFollowUpAction'
      >
    >
  ) => {
    if (!adminToken) return;
    const res = await fetch(`/api/leads/${leadId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-token': adminToken,
      },
      body: JSON.stringify(updates),
    });
    if (res.ok) {
      const data = (await res.json()) as { lead?: LeadSubmission };
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, ...(data.lead || updates) } : l))
      );
      setSaveMessage('Seguimiento del prospecto guardado en el servidor.');
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  const handleCreateManualLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !manualBusinessName.trim() ||
      !manualContactName.trim() ||
      !manualPhone.trim()
    ) {
      return;
    }
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        businessName: manualBusinessName.trim(),
        contactName: manualContactName.trim(),
        businessType: manualBusinessType,
        productsOrServices: 'Registrado manualmente por asesor NEXO en campo',
        phoneOrWhatsapp: manualPhone.trim(),
        interestedSolution: manualSolution,
        needDescription:
          manualNotes.trim() ||
          'Prospecto captado en visita comercial en Mexicali.',
        source: 'form',
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { lead?: LeadSubmission };
      if (data.lead) {
        setLeads((prev) => [data.lead!, ...prev]);
      }
      setManualBusinessName('');
      setManualContactName('');
      setManualPhone('');
      setManualNotes('');
      setIsAddingManualLead(false);
      setSaveMessage('Comercio registrado en el CRM correctamente.');
      setTimeout(() => setSaveMessage(''), 3500);
    }
  };

  const handleSeedMexicaliZoneLeads = async () => {
    const daysAgoIso = (daysAgo: number) => {
      const d = new Date();
      d.setDate(d.getDate() - daysAgo);
      return d.toISOString();
    };

    const sampleBatch: Array<Partial<LeadSubmission>> = [
      {
        businessName: 'Clínica Dental Border Smile Col. Nueva',
        contactName: 'Dr. Roberto Sandoval',
        businessType: 'Consultorios Médicos y Clínicas Dentales',
        productsOrServices:
          'Implantes, diseño de sonrisa y atención bilingüe a pacientes de Calexico/Imperial Valley',
        phoneOrWhatsapp: '686 214 8890',
        interestedSolution: 'NEXO BORDERLESS: Bilingüe ES/EN + MXN/USD',
        needDescription:
          'Ubicados en Av. Reforma, Colonia Nueva (Zona Médica). Necesitan agenda bilingüe y QR/NFC en recepción.',
        source: 'form',
        status: 'atendido',
        createdAt: daysAgoIso(1),
      },
      {
        businessName: 'Abarrotes & Carnicería Selecta San Marcos',
        contactName: 'Sr. Martín Cota',
        businessType: 'Tiendas, Abarrotes y Pequeños Comercios',
        productsOrServices:
          'Paquetes de carne asada, abarrotes y pedidos express a domicilio en Mexicali',
        phoneOrWhatsapp: '686 198 4410',
        interestedSolution: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
        needDescription:
          'Quieren armar Combos Gancho de fin de semana y recibir pedidos de vecinos por WhatsApp.',
        source: 'nexo_ai',
        status: 'nuevo',
        createdAt: daysAgoIso(3),
      },
      {
        businessName: 'DermaCare & MedSpa Av. Madero',
        contactName: 'Dra. Valeria Angulo',
        businessType: 'Consultorios Médicos y Clínicas Dentales',
        productsOrServices:
          'Dermatología láser, bótox y cuidado facial en Zona Médica / Col. Nueva',
        phoneOrWhatsapp: '686 190 3312',
        interestedSolution: 'NEXO BORDERLESS: Bilingüe ES/EN + MXN/USD',
        needDescription:
          'Alta afluencia en Av. Francisco I. Madero, Col. Nueva. Buscan automatizar citas por WhatsApp.',
        source: 'form',
        status: 'en_revision',
        createdAt: daysAgoIso(8),
      },
      {
        businessName: 'Asadero & Craft Grill Calz. Cetys',
        contactName: 'Lic. Mauricio Verdugo',
        businessType: 'Restaurantes, Cafeterías y Food Trucks',
        productsOrServices:
          'Cortes finos, terraza y reservaciones en Zona Dorada / Calz. Cetys',
        phoneOrWhatsapp: '686 305 7741',
        interestedSolution: 'NEXO MENÚ & PICK-UP CACHANILLA',
        needDescription:
          'Restaurante en corredor Calzada Cetys / San Pedro. Requieren menú digital interactivo y soporte NFC en mesas.',
        source: 'demo_request',
        status: 'atendido',
        createdAt: daysAgoIso(10),
      },
      {
        businessName: 'Studio K Beauty & Nails Zona Dorada',
        contactName: 'Karla Montaño',
        businessType: 'Barberías, Estéticas y Salones de Belleza',
        productsOrServices:
          'Diseño de color, uñas acrílicas y maquillaje en Plaza San Pedro / Cetys',
        phoneOrWhatsapp: '686 244 9108',
        interestedSolution: 'NEXO RESERVAS & CITAS EXPRESS',
        needDescription:
          'Quieren que sus clientas de Instagram agenden directo en su mini-app sin perder tiempo en DMs.',
        source: 'form',
        status: 'en_revision',
        createdAt: daysAgoIso(16),
      },
      {
        businessName: 'Taller A/C & Mecánica Express Lázaro Cárdenas',
        contactName: 'Ing. Daniel Osuna',
        businessType: 'Talleres Mecánicos, Llanteras y Autolavados',
        productsOrServices:
          'Diagnóstico de aire acondicionado automotriz 50°C, frenos y afinaciones',
        phoneOrWhatsapp: '686 271 3920',
        interestedSolution: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
        needDescription:
          'Necesitan filtro de citas con marca, modelo y falla exacta antes de ingresar a bahía.',
        source: 'nexo_ai',
        status: 'atendido',
        createdAt: daysAgoIso(22),
      },
      {
        businessName: 'Barbería Imperial Blvd. Benito Juárez',
        contactName: 'Ernesto Beltrán',
        businessType: 'Barberías, Estéticas y Salones de Belleza',
        productsOrServices:
          'Corte clásico, barba con toalla caliente y pigmentación en Blvd. Benito Juárez / Jardines del Valle',
        phoneOrWhatsapp: '686 177 6250',
        interestedSolution: 'NEXO RESERVAS & CITAS EXPRESS',
        needDescription:
          'Ubicados en Blvd. Benito Juárez. Buscan expositor QR + NFC en espejo y reserva rápida por WhatsApp.',
        source: 'form',
        status: 'atendido',
        createdAt: daysAgoIso(29),
      },
      {
        businessName: 'Despacho Fiscal & Aduanal Río Nuevo',
        contactName: 'C.P. Héctor Grijalva',
        businessType: 'Despachos Contables, Legales e Inmobiliarias',
        productsOrServices:
          'Asesoría fiscal fronteriza, RESICO y comercio exterior en Centro Cívico / Río Nuevo',
        phoneOrWhatsapp: '686 152 4099',
        interestedSolution: 'NEXO CONNECT: QR + NFC',
        needDescription:
          'Oficinas en Calz. Independencia y Río Nuevo. Requieren tarjeta digital corporativa NFC y filtro de prospectos.',
        source: 'form',
        status: 'en_revision',
        createdAt: daysAgoIso(36),
      },
      {
        businessName: 'Ferretería y Suministros Industriales Palaco',
        contactName: 'Ing. Gustavo Cazares',
        businessType: 'Talleres Mecánicos, Llanteras y Autolavados',
        productsOrServices:
          'Herramienta industrial, flotillas y refacciones en Blvd. Lázaro Cárdenas / González Ortega',
        phoneOrWhatsapp: '686 289 5510',
        interestedSolution: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
        needDescription:
          'Corredor industrial Lázaro Cárdenas. Quieren catálogo rápido con botón de cotización inmediata a WhatsApp.',
        source: 'form',
        status: 'atendido',
        createdAt: daysAgoIso(43),
      },
      {
        businessName: 'Café & Repostería Artesanal Montecarlo',
        contactName: 'Sofía Villarreal',
        businessType: 'Restaurantes, Cafeterías y Food Trucks',
        productsOrServices:
          'Pastelería sobre pedido, café de especialidad y Pick-Up sin filas',
        phoneOrWhatsapp: '686 312 6088',
        interestedSolution: 'NEXO MENÚ & PICK-UP CACHANILLA',
        needDescription:
          'Buscan dejar de pagar 30% de comisión a plataformas y recibir órdenes Pick-Up directas.',
        source: 'demo_request',
        status: 'atendido',
        createdAt: daysAgoIso(50),
      },
    ];

    for (const item of sampleBatch) {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
    }

    if (adminToken) {
      await fetchLeads(adminToken);
    }
    setSaveMessage(
      'Se generaron 10 prospectos comerciales distribuidos en las últimas 8 semanas y soluciones NEXO para visualizar el gráfico semanal Recharts y el mapa D3.'
    );
    setTimeout(() => setSaveMessage(''), 4500);
  };

  const handleDeleteLead = async (leadId: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/leads/${leadId}`, {
      method: 'DELETE',
      headers: { 'x-admin-token': adminToken },
    });
    if (res.ok) {
      setLeads((prev) => prev.filter((l) => l.id !== leadId));
      setSaveMessage('Prospecto eliminado de la cartera.');
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  const handleExportLeadsCsv = () => {
    if (leads.length === 0) return;
    const headers = [
      'Fecha',
      'Negocio',
      'Contacto',
      'Telefono_WhatsApp',
      'Giro_Comercial',
      'Solucion_Interes',
      'Estado',
      'Servicios_Sugeridos',
      'Notas_Seguimiento',
      'Proximo_Paso',
    ];
    const escapeCsv = (val: string) =>
      `"${String(val || '').replace(/"/g, '""')}"`;
    const rows = leads.map((l) => [
      escapeCsv(new Date(l.createdAt).toLocaleString('es-MX')),
      escapeCsv(l.businessName),
      escapeCsv(l.contactName),
      escapeCsv(l.phoneOrWhatsapp),
      escapeCsv(l.businessType),
      escapeCsv(l.interestedSolution),
      escapeCsv(l.status),
      escapeCsv((l.recommendedServices || []).join(' / ')),
      escapeCsv(l.followUpNotes || ''),
      escapeCsv(l.nextFollowUpAction || ''),
    ]);
    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nexo_crm_mexicali_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAddBusinessPlaybook = () => {
    const newPlaybook: BusinessVerticalPlaybook = {
      id: `playbook-${Date.now()}`,
      verticalName: 'Nuevo Giro Comercial en Mexicali',
      shortLabel: 'Nuevo Giro Mexicali',
      mexicaliZones: 'Zona Comercial Mexicali, Baja California',
      clientPainPoint:
        'Describe aquí el reto o necesidad principal que enfrentan los negocios de este giro.',
      recommendedPackage: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
      recommendedServiceCodes: ['A', 'B', 'C', 'D'],
      whyItWorks:
        'Explica por qué esta combinación de servicios le conviene a este giro de negocio.',
      qrNfcApplication:
        'Soporte QR + NFC en mostrador principal y tarjetas de contacto.',
      whatsappFollowUpTemplate:
        'Hola {contacto}, te saludamos de NEXO DIGITAL MEXICALI. Preparamos una propuesta digital a la medida de {negocio}. ¿Te gustaría ver una demostración?',
      followUpStatus: 'activo_prospeccion',
      internalFollowUpNotes:
        'Notas internas de prospección y seguimiento para este giro.',
      enabled: true,
    };
    setDraftConfig((prev) => ({
      ...prev,
      businessPlaybooks: [newPlaybook, ...(prev.businessPlaybooks || [])],
    }));
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-start justify-center p-0 sm:p-4 md:p-6">
      <div className="relative w-full max-w-6xl rounded-none sm:rounded-3xl bg-[#F8FAFC] text-[#0A0F1D] shadow-2xl border border-slate-200 overflow-hidden my-auto">
        {/* Encabezado del Panel Administrativo */}
        <div className="bg-[#0A0F1D] text-white px-6 py-4 flex items-center justify-between gap-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-cyan-400 shrink-0" />
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Panel Administrativo Experto (100% Editable) · NEXO DIGITAL MEXICALI
              </h2>
              <p className="text-xs text-slate-400">
                Control total de textos, secciones, servicios, paquete prioritario, demostraciones, educación, IA y prospectos
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <X className="h-4 w-4" />
            <span>Cerrar panel</span>
          </button>
        </div>

        {!adminToken ? (
          <div className="p-8 sm:p-14 max-w-md mx-auto text-center space-y-6">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-slate-900 text-cyan-400 flex items-center justify-center">
              <Lock className="h-6 w-6" />
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-xl font-bold text-[#0A0F1D]">
                Acceso Administrativo Protegido
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Área restringida exclusivamente para dirección y administración de{' '}
                <strong className="text-[#0A0F1D]">NEXO DIGITAL MEXICALI</strong>.
                Ingresa tu contraseña privada para continuar.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Contraseña de administrador
                </label>
                <input
                  type="password"
                  required
                  autoFocus
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Ingresa tu contraseña privada"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
                />
              </div>

              {loginError && (
                <p className="text-xs text-rose-600 font-medium">{loginError}</p>
              )}

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-3 px-4 rounded-xl bg-[#0A0F1D] hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                {isLoggingIn ? 'Verificando acceso...' : 'Desbloquear Panel Administrativo'}
              </button>
            </form>

            <p className="text-[11px] text-slate-500 leading-relaxed border-t border-slate-200 pt-4">
              Acceso protegido con verificación en el servidor. Ningún visitante externo puede ver ni modificar la configuración sin autorización.
            </p>
          </div>
        ) : (
          <div className="p-6 sm:p-8 space-y-6">
            {/* Barra de navegación del panel y botones de guardado / exportación */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="flex flex-wrap items-center gap-1.5 bg-slate-200/75 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setActiveTab('general')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'general'
                      ? 'bg-white text-[#0A0F1D] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A0F1D]'
                  }`}
                >
                  1. Portada y Secciones
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('modulos')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'modulos'
                      ? 'bg-white text-[#0A0F1D] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A0F1D]'
                  }`}
                >
                  2. Servicios ({draftConfig.services.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('giros')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'giros'
                      ? 'bg-white text-[#0A0F1D] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A0F1D]'
                  }`}
                >
                  3. Giros y Seguimiento ({(draftConfig.businessPlaybooks || []).length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('demos')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'demos'
                      ? 'bg-white text-[#0A0F1D] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A0F1D]'
                  }`}
                >
                  4. Demos ({draftConfig.demos.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('educacion')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'educacion'
                      ? 'bg-white text-[#0A0F1D] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A0F1D]'
                  }`}
                >
                  5. Aprende con Nexo
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('ia')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'ia'
                      ? 'bg-white text-[#0A0F1D] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A0F1D]'
                  }`}
                >
                  6. NEXO AI · Prompt Library y FAQs
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('prospectos');
                    fetchLeads(adminToken);
                  }}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'prospectos'
                      ? 'bg-white text-[#0A0F1D] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A0F1D]'
                  }`}
                >
                  7. Prospectos CRM ({leads.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('whatsapp-builder');
                    fetchLeads(adminToken);
                  }}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    activeTab === 'whatsapp-builder'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  <Zap className="h-3.5 w-3.5" />
                  <span>8. WhatsApp Auto-Builder</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('sales-projection');
                    fetchLeads(adminToken);
                  }}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    activeTab === 'sales-projection'
                      ? 'bg-[#0284C7] text-white shadow-xs'
                      : 'bg-sky-50 text-[#0284C7] hover:bg-sky-100'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>9. Proyección IA (Mes Siguiente)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('pwa-config')}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    activeTab === 'pwa-config'
                      ? 'bg-[#0A0F1D] text-cyan-300 shadow-xs border border-cyan-500/40'
                      : 'bg-indigo-50 text-indigo-900 hover:bg-indigo-100'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>10. Configuración de PWA</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('brand-themes')}
                  className={`px-3 py-2 rounded-lg text-xs font-extrabold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'brand-themes'
                      ? 'nexo-gold-cta shadow-sm'
                      : 'bg-[#090C12] text-[#BAE6FD] hover:bg-slate-900 border border-[#38BDF8]/40'
                  }`}
                >
                  <Palette className="h-3.5 w-3.5" />
                  <span>11. Temas de Marca</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('manual-uso')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'manual-uso'
                      ? 'bg-[#0284C7] text-white shadow-sm'
                      : 'bg-cyan-950 text-cyan-200 hover:bg-cyan-900 border border-cyan-500/40'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5 text-cyan-300" />
                  <span>12. Manual: Cómo Usar y Editar Todo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('qr-nfc-studio')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'qr-nfc-studio'
                      ? 'bg-amber-400 text-[#090C12] shadow-sm'
                      : 'bg-amber-950 text-amber-200 hover:bg-amber-900 border border-amber-400/50'
                  }`}
                >
                  <QrCode className="h-3.5 w-3.5 text-amber-300" />
                  <span>13. Generar QR + Placa NFC Real</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('campanas')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'campanas'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
                  }`}
                >
                  <Megaphone className="h-3.5 w-3.5" />
                  <span>14. Campañas NEXO (UTM)</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  title="Exportar respaldo JSON"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Exportar JSON</span>
                </button>
                <label className="px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Importar JSON</span>
                  <input
                    type="file"
                    accept="application/json"
                    onChange={handleImportJson}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleResetFactory}
                  disabled={isSaving}
                  className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Restaurar</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveConfig}
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{isSaving ? 'Guardando...' : 'Guardar cambios'}</span>
                </button>
              </div>
            </div>

            {saveMessage && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{saveMessage}</span>
              </div>
            )}

            {/* TAB 1: Portada, Secciones, Fotografías y WhatsApp */}
            {activeTab === 'general' && (
              <div className="space-y-6">
                {/* Sección de Temas de Marca (Colores Primarios, Secundarios y Épocas Festivas) */}
                <AdminBrandThemesSection
                  value={draftConfig.miniAppMasterStyle}
                  compactHeader
                  onChange={(nextMaster) => {
                    const updated = {
                      ...draftConfig,
                      miniAppMasterStyle: nextMaster,
                    };
                    setDraftConfig(updated);
                    onUpdateConfig(updated);
                  }}
                  onPersistNow={handlePersistBrandTheme}
                />

                {/* Selector de Paleta de Alto Contraste (Modo Accesibilidad WCAG AAA) */}
                <AdminHighContrastSelector
                  highContrastConfig={draftConfig.highContrastConfig}
                  onChange={(nextHc) => {
                    const updated = {
                      ...draftConfig,
                      highContrastConfig: nextHc,
                    };
                    setDraftConfig(updated);
                    onUpdateConfig(updated);
                  }}
                />

                {/* Tarjeta de acceso rápido a Configuración de PWA */}
                <div className="rounded-2xl bg-gradient-to-r from-[#0A0F1D] via-slate-900 to-[#0F172A] p-4 sm:p-5 border border-cyan-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-400 shrink-0">
                      <Smartphone className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 block">
                        App Instalable ·Sin editar vite.config.ts
                      </span>
                      <h4 className="font-display text-sm sm:text-base font-bold text-white">
                        Configuración de PWA (Colores Temáticos e Ícono de App)
                      </h4>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Personaliza <span className="font-mono text-cyan-300">theme_color</span>,{' '}
                        <span className="font-mono text-cyan-300">background_color</span> y sube el ícono de tu aplicación directamente desde el panel.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('pwa-config')}
                    className="px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    <span>Abrir Configuración de PWA</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-4">
                    <h3 className="font-display text-base font-bold text-[#0A0F1D]">
                      Identidad y Pantalla Principal (Hero)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Nombre comercial
                        </label>
                        <input
                          type="text"
                          value={draftConfig.brandName}
                          onChange={(e) =>
                            setDraftConfig({
                              ...draftConfig,
                              brandName: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Ciudad / Región
                        </label>
                        <input
                          type="text"
                          value={draftConfig.cityLabel}
                          onChange={(e) =>
                            setDraftConfig({
                              ...draftConfig,
                              cityLabel: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Slogan oficial
                      </label>
                      <input
                        type="text"
                        value={draftConfig.slogan}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            slogan: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Titular principal (Hero)
                      </label>
                      <input
                        type="text"
                        value={draftConfig.heroHeadline}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            heroHeadline: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Subtítulo descriptivo
                      </label>
                      <textarea
                        rows={3}
                        value={draftConfig.heroSubheadline}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            heroSubheadline: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-4">
                    <h3 className="font-display text-base font-bold text-[#0A0F1D]">
                      WhatsApp Oficial y Fotografías Principales
                    </h3>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        WhatsApp Oficial de NEXO DIGITAL MEXICALI (vacío = Configuración pendiente)
                      </label>
                      <input
                        type="text"
                        value={draftConfig.officialWhatsapp}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            officialWhatsapp: e.target.value,
                          })
                        }
                        placeholder="Configuración pendiente (ej. 526861234567)"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Correo electrónico comercial
                      </label>
                      <input
                        type="email"
                        value={draftConfig.contactEmail}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            contactEmail: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                      />
                    </div>

                    {/* Red de Promoción de Pequeños Negocios en Mexicali: Google Reseñas 5.0★ y Redes Sociales */}
                    <div className="rounded-xl bg-amber-50/70 p-4 border border-amber-200/80 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-950">
                          Google Reseñas 5.0★ y Redes de Promoción (Pequeños Negocios MXL)
                        </span>
                        <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                          100% Editable
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Google Reseñas 5.0★ / Google Maps URL
                          </label>
                          <input
                            type="url"
                            value={
                              draftConfig.socialLinks?.googleReviewsUrl ||
                              'https://www.google.com/maps/search/Nexo+Digital+Mexicali+Negocios+Locales'
                            }
                            onChange={(e) =>
                              setDraftConfig({
                                ...draftConfig,
                                socialLinks: {
                                  ...(draftConfig.socialLinks || {
                                    googleReviewsUrl: '',
                                    googleMapsUrl: '',
                                    facebookUrl: '',
                                    instagramUrl: '',
                                    tiktokUrl: '',
                                    youtubeUrl: '',
                                    promotionBadgeText:
                                      'Red de Impulso y Promoción a Pequeños Negocios de Mexicali',
                                  }),
                                  googleReviewsUrl: e.target.value,
                                  googleMapsUrl: e.target.value,
                                },
                              })
                            }
                            placeholder="https://g.page/r/tu-negocio-mexicali/review"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Facebook Oficial (Promoción Local)
                          </label>
                          <input
                            type="url"
                            value={
                              draftConfig.socialLinks?.facebookUrl ||
                              'https://www.facebook.com/nexodigitalmexicali'
                            }
                            onChange={(e) =>
                              setDraftConfig({
                                ...draftConfig,
                                socialLinks: {
                                  ...(draftConfig.socialLinks || {
                                    googleReviewsUrl: '',
                                    googleMapsUrl: '',
                                    facebookUrl: '',
                                    instagramUrl: '',
                                    tiktokUrl: '',
                                    youtubeUrl: '',
                                    promotionBadgeText:
                                      'Red de Impulso y Promoción a Pequeños Negocios de Mexicali',
                                  }),
                                  facebookUrl: e.target.value,
                                },
                              })
                            }
                            placeholder="https://www.facebook.com/..."
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Instagram Oficial (Reels Negocios MXL)
                          </label>
                          <input
                            type="url"
                            value={
                              draftConfig.socialLinks?.instagramUrl ||
                              'https://www.instagram.com/nexodigitalmexicali'
                            }
                            onChange={(e) =>
                              setDraftConfig({
                                ...draftConfig,
                                socialLinks: {
                                  ...(draftConfig.socialLinks || {
                                    googleReviewsUrl: '',
                                    googleMapsUrl: '',
                                    facebookUrl: '',
                                    instagramUrl: '',
                                    tiktokUrl: '',
                                    youtubeUrl: '',
                                    promotionBadgeText:
                                      'Red de Impulso y Promoción a Pequeños Negocios de Mexicali',
                                  }),
                                  instagramUrl: e.target.value,
                                },
                              })
                            }
                            placeholder="https://www.instagram.com/..."
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            TikTok Oficial (Videos Virales MXL)
                          </label>
                          <input
                            type="url"
                            value={
                              draftConfig.socialLinks?.tiktokUrl ||
                              'https://www.tiktok.com/@nexodigitalmexicali'
                            }
                            onChange={(e) =>
                              setDraftConfig({
                                ...draftConfig,
                                socialLinks: {
                                  ...(draftConfig.socialLinks || {
                                    googleReviewsUrl: '',
                                    googleMapsUrl: '',
                                    facebookUrl: '',
                                    instagramUrl: '',
                                    tiktokUrl: '',
                                    youtubeUrl: '',
                                    promotionBadgeText:
                                      'Red de Impulso y Promoción a Pequeños Negocios de Mexicali',
                                  }),
                                  tiktokUrl: e.target.value,
                                },
                              })
                            }
                            placeholder="https://www.tiktok.com/@..."
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            YouTube / Shorts (Casos de Éxito)
                          </label>
                          <input
                            type="url"
                            value={
                              draftConfig.socialLinks?.youtubeUrl ||
                              'https://www.youtube.com/@nexodigitalmexicali'
                            }
                            onChange={(e) =>
                              setDraftConfig({
                                ...draftConfig,
                                socialLinks: {
                                  ...(draftConfig.socialLinks || {
                                    googleReviewsUrl: '',
                                    googleMapsUrl: '',
                                    facebookUrl: '',
                                    instagramUrl: '',
                                    tiktokUrl: '',
                                    youtubeUrl: '',
                                    promotionBadgeText:
                                      'Red de Impulso y Promoción a Pequeños Negocios de Mexicali',
                                  }),
                                  youtubeUrl: e.target.value,
                                },
                              })
                            }
                            placeholder="https://www.youtube.com/@..."
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        URL de Video de Fondo Silencioso en Bucle (Hero Mexicali MP4)
                      </label>
                      <input
                        type="text"
                        value={
                          draftConfig.heroVideoUrl ||
                          '/src/assets/videos/mexicali_hero_loop.mp4'
                        }
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            heroVideoUrl: e.target.value,
                          })
                        }
                        placeholder="/src/assets/videos/mexicali_hero_loop.mp4"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono"
                      />
                    </div>

                    <div className="rounded-xl bg-sky-50/70 p-3.5 border border-sky-200 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="block text-xs font-bold text-[#0A0F1D]">
                          Video Demostración Visual de Servicios (Subir MP4 o pegar URL)
                        </label>
                        <label className="px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors">
                          <Upload className="h-3.5 w-3.5" />
                          <span>Subir archivo MP4</span>
                          <input
                            type="file"
                            accept="video/mp4,video/webm,video/quicktime"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const buf = await file.arrayBuffer();
                                const res = await fetch('/api/upload-video', {
                                  method: 'POST',
                                  headers: {
                                    'Content-Type': file.type || 'video/mp4',
                                    'x-file-name': encodeURIComponent(file.name),
                                    'x-video-target': 'showcase',
                                  },
                                  body: buf,
                                });
                                if (res.ok) {
                                  const data = (await res.json()) as {
                                    videoUrl?: string;
                                  };
                                  if (data.videoUrl) {
                                    const updated = {
                                      ...draftConfig,
                                      showcaseVideoUrl: data.videoUrl,
                                    };
                                    setDraftConfig(updated);
                                    onUpdateConfig(updated);
                                    setSaveMessage(
                                      `Video "${file.name}" subido y guardado en el servidor.`
                                    );
                                    setTimeout(() => setSaveMessage(''), 4000);
                                  }
                                }
                              } catch {
                                setSaveMessage(
                                  'Error al subir el archivo de video.'
                                );
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        value={
                          draftConfig.showcaseVideoUrl ||
                          '/src/assets/videos/mexicali_hero_loop.mp4'
                        }
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            showcaseVideoUrl: e.target.value,
                          })
                        }
                        placeholder="Pega aquí la URL de tu video (.mp4, YouTube, Vimeo)..."
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-mono"
                      />
                      <input
                        type="text"
                        value={
                          draftConfig.showcaseVideoTitle ||
                          'Recorrido Visual: Así transforma NEXO DIGITAL a los negocios de Mexicali'
                        }
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            showcaseVideoTitle: e.target.value,
                          })
                        }
                        placeholder="Título de la sección del video demostración"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        URL de Fotografía Principal (Hero Teléfono)
                      </label>
                      <input
                        type="text"
                        value={draftConfig.heroImageUrl}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            heroImageUrl: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        URL de Fotografía NEXO CONNECT (QR + NFC)
                      </label>
                      <input
                        type="text"
                        value={draftConfig.nfcQrImageUrl}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            nfcQrImageUrl: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Encabezados y textos de todas las secciones */}
                <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-4">
                  <h3 className="font-display text-base font-bold text-[#0A0F1D]">
                    Títulos y Textos de Secciones de la Plataforma (100% Editables)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Título de sección Servicios Comerciales
                      </label>
                      <input
                        type="text"
                        value={draftConfig.sectionHeadings.servicesTitle}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            sectionHeadings: {
                              ...draftConfig.sectionHeadings,
                              servicesTitle: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Subtítulo de sección Servicios Comerciales
                      </label>
                      <input
                        type="text"
                        value={draftConfig.sectionHeadings.servicesSubtitle}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            sectionHeadings: {
                              ...draftConfig.sectionHeadings,
                              servicesSubtitle: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Título de bloque NEXO CONNECT (QR + NFC)
                      </label>
                      <input
                        type="text"
                        value={draftConfig.sectionHeadings.nexoConnectTitle}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            sectionHeadings: {
                              ...draftConfig.sectionHeadings,
                              nexoConnectTitle: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Nota técnica de QR + NFC
                      </label>
                      <input
                        type="text"
                        value={draftConfig.sectionHeadings.nexoConnectTechnicalNote}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            sectionHeadings: {
                              ...draftConfig.sectionHeadings,
                              nexoConnectTechnicalNote: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Título de sección Demostraciones (Experience Lab)
                      </label>
                      <input
                        type="text"
                        value={draftConfig.sectionHeadings.demosTitle}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            sectionHeadings: {
                              ...draftConfig.sectionHeadings,
                              demosTitle: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Título de sección Captación de Clientes
                      </label>
                      <input
                        type="text"
                        value={draftConfig.sectionHeadings.leadCaptureTitle}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            sectionHeadings: {
                              ...draftConfig.sectionHeadings,
                              leadCaptureTitle: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Servicios Comerciales y Paquete Prioritario (100% Editables) */}
            {activeTab === 'modulos' && (
              <div className="space-y-6">
                <div className="rounded-2xl bg-white p-6 border border-slate-200">
                  <h3 className="font-display text-base font-bold text-[#0A0F1D] mb-4">
                    Activar o Desactivar Módulos de la Plataforma
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(
                      [
                        ['services', 'Módulo de Servicios Comerciales (A–F)'],
                        ['growthPackage', 'Paquete NEXO NEGOCIO EN CRECIMIENTO'],
                        ['demosLab', 'NEXO DIGITAL EXPERIENCE LAB (Demos)'],
                        ['nexoAi', 'Asistente Virtual NEXO AI'],
                        ['education', 'Sección Educativa APRENDE CON NEXO'],
                        ['leadCapture', 'Formulario de Captación de Clientes'],
                      ] as Array<[keyof PlatformModules, string]>
                    ).map(([key, label]) => (
                      <label
                        key={key}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer"
                      >
                        <span className="text-xs font-medium text-[#0A0F1D]">
                          {label}
                        </span>
                        <input
                          type="checkbox"
                          checked={draftConfig.modules[key]}
                          onChange={() => handleToggleModule(key)}
                          className="h-4 w-4 accent-[#0284C7]"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                {/* Editor completo del Paquete NEXO NEGOCIO EN CRECIMIENTO */}
                <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-4">
                  <h3 className="font-display text-base font-bold text-[#0A0F1D]">
                    Editar Paquete Principal: {draftConfig.growthPackageTitle}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Nombre del Paquete
                      </label>
                      <input
                        type="text"
                        value={draftConfig.growthPackageTitle}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            growthPackageTitle: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Subtítulo del Paquete
                      </label>
                      <input
                        type="text"
                        value={draftConfig.growthPackageSubtitle}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            growthPackageSubtitle: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Título de sección lateral (&ldquo;Una nueva forma...&rdquo;)
                      </label>
                      <input
                        type="text"
                        value={draftConfig.growthPackageSectionTitle}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            growthPackageSectionTitle: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Nota sobre precios / cotización
                      </label>
                      <input
                        type="text"
                        value={draftConfig.growthPackagePriceNote}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            growthPackagePriceNote: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-2">
                      Entregables incluidos en el paquete ({draftConfig.growthPackageFeatures.length})
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {draftConfig.growthPackageFeatures.map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={feat}
                            onChange={(e) => {
                              const next = [...draftConfig.growthPackageFeatures];
                              next[fIdx] = e.target.value;
                              setDraftConfig({
                                ...draftConfig,
                                growthPackageFeatures: next,
                              });
                            }}
                            className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setDraftConfig({
                                ...draftConfig,
                                growthPackageFeatures:
                                  draftConfig.growthPackageFeatures.filter(
                                    (_, i) => i !== fIdx
                                  ),
                              })
                            }
                            className="p-1.5 text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <input
                        type="text"
                        value={newGrowthFeature}
                        onChange={(e) => setNewGrowthFeature(e.target.value)}
                        placeholder="Nuevo entregable para el paquete prioritario..."
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newGrowthFeature.trim()) return;
                          setDraftConfig({
                            ...draftConfig,
                            growthPackageFeatures: [
                              ...draftConfig.growthPackageFeatures,
                              newGrowthFeature.trim(),
                            ],
                          });
                          setNewGrowthFeature('');
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-[#0A0F1D] text-white text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Agregar entregable</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Editor 100% completo de Servicios Comerciales */}
                <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-display text-base font-bold text-[#0A0F1D]">
                      Servicios Comerciales ({draftConfig.services.length})
                    </h3>
                    <button
                      type="button"
                      onClick={handleAddService}
                      className="px-4 py-2 rounded-xl bg-[#0A0F1D] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Agregar Nuevo Servicio</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {draftConfig.services.map((srv, idx) => (
                      <div
                        key={srv.id}
                        className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/50"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-[#0284C7]">
                            Servicio {srv.code} ({srv.index})
                          </span>
                          <div className="flex items-center gap-3">
                            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={srv.enabled}
                                onChange={(e) => {
                                  const next = [...draftConfig.services];
                                  next[idx] = {
                                    ...srv,
                                    enabled: e.target.checked,
                                  };
                                  setDraftConfig({
                                    ...draftConfig,
                                    services: next,
                                  });
                                }}
                                className="accent-[#0284C7]"
                              />
                              <span>Visible</span>
                            </label>
                            <button
                              type="button"
                              onClick={() => handleDeleteService(srv.id)}
                              className="p-1 text-slate-400 hover:text-rose-600"
                              title="Eliminar servicio"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <input
                          type="text"
                          value={srv.title}
                          onChange={(e) => {
                            const next = [...draftConfig.services];
                            next[idx] = { ...srv, title: e.target.value };
                            setDraftConfig({ ...draftConfig, services: next });
                          }}
                          placeholder="Título del servicio"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold"
                        />

                        <input
                          type="text"
                          value={srv.subtitle}
                          onChange={(e) => {
                            const next = [...draftConfig.services];
                            next[idx] = { ...srv, subtitle: e.target.value };
                            setDraftConfig({ ...draftConfig, services: next });
                          }}
                          placeholder="Subtítulo del servicio"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        />

                        <textarea
                          rows={2}
                          value={srv.description}
                          onChange={(e) => {
                            const next = [...draftConfig.services];
                            next[idx] = { ...srv, description: e.target.value };
                            setDraftConfig({ ...draftConfig, services: next });
                          }}
                          placeholder="Descripción"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        />

                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            URL de imagen de tarjeta (WebP / JPG)
                          </label>
                          <input
                            type="text"
                            value={srv.imageUrl || ''}
                            onChange={(e) => {
                              const next = [...draftConfig.services];
                              next[idx] = { ...srv, imageUrl: e.target.value };
                              setDraftConfig({
                                ...draftConfig,
                                services: next,
                              });
                            }}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-mono"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Características (una por línea)
                          </label>
                          <textarea
                            rows={4}
                            value={srv.features.join('\n')}
                            onChange={(e) => {
                              const next = [...draftConfig.services];
                              next[idx] = {
                                ...srv,
                                features: e.target.value
                                  .split('\n')
                                  .filter((line) => line.trim().length > 0),
                              };
                              setDraftConfig({
                                ...draftConfig,
                                services: next,
                              });
                            }}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Administrar Demostraciones y Mini Apps de Clientes Alojadas (100% Editables) */}
            {activeTab === 'demos' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200">
                  <div className="space-y-1 max-w-3xl">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-mono font-bold text-emerald-700">
                      <span>🔒 ALOJAMIENTO SEGURO GOOGLE CLOUD + FIREBASE SSL (HTTPS)</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#0A0F1D]">
                      Centro de Alojamiento de Mini Apps (Demos y Clientes Reales)
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Cada Mini App que crees aquí queda alojada de forma segura en tu nube con su propio enlace directo (<strong>/c/id-del-cliente</strong> o <strong>?cliente=id</strong>). Puedes entregarle ese enlace, su link corto y su placa NFC/QR a tu cliente sin pagar servidores extra.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddDemoBusiness}
                    className="px-4 py-2.5 rounded-xl bg-[#0A0F1D] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>+ Crear Nueva Mini App de Cliente</span>
                  </button>
                </div>

                {draftConfig.demos.map((demo, dIdx) => {
                  const baseOrigin =
                    typeof window !== 'undefined' && window.location?.origin
                      ? window.location.origin
                      : 'https://ais-pre-5otjsj5dwi6h6udt2gkhon-77939428326.us-east1.run.app';
                  const clientHostedUrl = `${baseOrigin}/c/${demo.id}`;
                  return (
                  <div
                    key={demo.id}
                    className="rounded-2xl bg-white p-6 border border-slate-200 space-y-5"
                  >
                    {/* Barra de Alojamiento y Enlace Directo del Cliente */}
                    <div className="rounded-xl bg-slate-900 text-white p-3.5 flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[10px] font-mono font-bold text-cyan-300 uppercase">
                          🌐 LINK DE ALOJAMIENTO DIRECTO PARA ESTE CLIENTE (ABRE SU MINI APP AL INSTANTE)
                        </div>
                        <div className="text-xs font-mono text-slate-200 truncate">
                          {clientHostedUrl}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard?.writeText(clientHostedUrl);
                            setSaveMessage(
                              `✓ Link directo de "${demo.name}" copiado al portapapeles.`
                            );
                          }}
                          className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold cursor-pointer"
                        >
                          Copiar Link del Cliente
                        </button>
                        <a
                          href={clientHostedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white text-xs font-semibold"
                        >
                          Abrir Mini App
                        </a>
                        <button
                          type="button"
                          onClick={() => setActiveTab('qr-nfc-studio')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-bold cursor-pointer"
                        >
                          Generar su QR / NFC
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                      <div className="space-y-1">
                        <input
                          type="text"
                          value={demo.badge}
                          onChange={(e) => {
                            const nextDemos = [...draftConfig.demos];
                            nextDemos[dIdx] = { ...demo, badge: e.target.value };
                            setDraftConfig({ ...draftConfig, demos: nextDemos });
                          }}
                          className="text-xs font-mono text-[#0284C7] border border-slate-200 rounded-lg px-2.5 py-1 w-full sm:w-96"
                        />
                        <div className="flex items-center gap-3">
                          <input
                            type="text"
                            value={demo.name}
                            onChange={(e) => {
                              const nextDemos = [...draftConfig.demos];
                              nextDemos[dIdx] = {
                                ...demo,
                                name: e.target.value,
                              };
                              setDraftConfig({
                                ...draftConfig,
                                demos: nextDemos,
                              });
                            }}
                            className="font-display text-lg font-bold text-[#0A0F1D] border border-slate-300 rounded-lg px-3 py-1"
                          />
                          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                            <input
                              type="checkbox"
                              checked={demo.enabled}
                              onChange={(e) => {
                                const nextDemos = [...draftConfig.demos];
                                nextDemos[dIdx] = {
                                  ...demo,
                                  enabled: e.target.checked,
                                };
                                setDraftConfig({
                                  ...draftConfig,
                                  demos: nextDemos,
                                });
                              }}
                              className="accent-[#0284C7]"
                            />
                            <span>Activa</span>
                          </label>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddCatalogItemToDemo(dIdx)}
                          className="px-3.5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Agregar Producto / Servicio</span>
                        </button>
                        {draftConfig.demos.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraftConfig({
                                ...draftConfig,
                                demos: draftConfig.demos.filter(
                                  (_, i) => i !== dIdx
                                ),
                              })
                            }
                            className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600"
                            title="Eliminar esta demostración"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Campos generales de la demostración */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Subtítulo / Giro
                        </label>
                        <input
                          type="text"
                          value={demo.categoryLabel}
                          onChange={(e) => {
                            const nextDemos = [...draftConfig.demos];
                            nextDemos[dIdx] = {
                              ...demo,
                              categoryLabel: e.target.value,
                            };
                            setDraftConfig({ ...draftConfig, demos: nextDemos });
                          }}
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Horario de atención
                        </label>
                        <input
                          type="text"
                          value={demo.schedule}
                          onChange={(e) => {
                            const nextDemos = [...draftConfig.demos];
                            nextDemos[dIdx] = {
                              ...demo,
                              schedule: e.target.value,
                            };
                            setDraftConfig({ ...draftConfig, demos: nextDemos });
                          }}
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Ubicación demostrativa en Mexicali
                        </label>
                        <input
                          type="text"
                          value={demo.fictionalLocation}
                          onChange={(e) => {
                            const nextDemos = [...draftConfig.demos];
                            nextDemos[dIdx] = {
                              ...demo,
                              fictionalLocation: e.target.value,
                            };
                            setDraftConfig({ ...draftConfig, demos: nextDemos });
                          }}
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Frase descriptiva (Tagline)
                        </label>
                        <input
                          type="text"
                          value={demo.tagline}
                          onChange={(e) => {
                            const nextDemos = [...draftConfig.demos];
                            nextDemos[dIdx] = {
                              ...demo,
                              tagline: e.target.value,
                            };
                            setDraftConfig({ ...draftConfig, demos: nextDemos });
                          }}
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          URL de Fotografía de Portada
                        </label>
                        <input
                          type="text"
                          value={demo.heroImage}
                          onChange={(e) => {
                            const nextDemos = [...draftConfig.demos];
                            nextDemos[dIdx] = {
                              ...demo,
                              heroImage: e.target.value,
                            };
                            setDraftConfig({ ...draftConfig, demos: nextDemos });
                          }}
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          WhatsApp específico de esta demo (opcional)
                        </label>
                        <input
                          type="text"
                          value={demo.whatsappDemoNumber}
                          onChange={(e) => {
                            const nextDemos = [...draftConfig.demos];
                            nextDemos[dIdx] = {
                              ...demo,
                              whatsappDemoNumber: e.target.value,
                            };
                            setDraftConfig({ ...draftConfig, demos: nextDemos });
                          }}
                          placeholder="Ej. 526861234567"
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-mono"
                        />
                      </div>
                    </div>

                    {/* Artículos del catálogo de la demostración */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      {demo.catalog.map((item, cIdx) => (
                        <div
                          key={item.id}
                          className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) => {
                                const nextDemos = [...draftConfig.demos];
                                const nextCatalog = [...demo.catalog];
                                nextCatalog[cIdx] = {
                                  ...item,
                                  name: e.target.value,
                                };
                                nextDemos[dIdx] = {
                                  ...demo,
                                  catalog: nextCatalog,
                                };
                                setDraftConfig({
                                  ...draftConfig,
                                  demos: nextDemos,
                                });
                              }}
                              className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-[#0A0F1D]"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const nextDemos = [...draftConfig.demos];
                                nextDemos[dIdx] = {
                                  ...demo,
                                  catalog: demo.catalog.filter(
                                    (c) => c.id !== item.id
                                  ),
                                };
                                setDraftConfig({
                                  ...draftConfig,
                                  demos: nextDemos,
                                });
                              }}
                              className="p-1 text-slate-400 hover:text-rose-600"
                              title="Eliminar producto/servicio"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <textarea
                            rows={2}
                            value={item.description}
                            onChange={(e) => {
                              const nextDemos = [...draftConfig.demos];
                              const nextCatalog = [...demo.catalog];
                              nextCatalog[cIdx] = {
                                ...item,
                                description: e.target.value,
                              };
                              nextDemos[dIdx] = {
                                ...demo,
                                catalog: nextCatalog,
                              };
                              setDraftConfig({
                                ...draftConfig,
                                demos: nextDemos,
                              });
                            }}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs"
                          />

                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="block text-[10px] text-slate-500">
                                Precio de ejemplo
                              </label>
                              <input
                                type="text"
                                value={item.examplePrice}
                                onChange={(e) => {
                                  const nextDemos = [...draftConfig.demos];
                                  const nextCatalog = [...demo.catalog];
                                  nextCatalog[cIdx] = {
                                    ...item,
                                    examplePrice: e.target.value,
                                  };
                                  nextDemos[dIdx] = {
                                    ...demo,
                                    catalog: nextCatalog,
                                  };
                                  setDraftConfig({
                                    ...draftConfig,
                                    demos: nextDemos,
                                  });
                                }}
                                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-mono"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-500">
                                Categoría
                              </label>
                              <input
                                type="text"
                                value={item.category}
                                onChange={(e) => {
                                  const nextDemos = [...draftConfig.demos];
                                  const nextCatalog = [...demo.catalog];
                                  nextCatalog[cIdx] = {
                                    ...item,
                                    category: e.target.value,
                                  };
                                  nextDemos[dIdx] = {
                                    ...demo,
                                    catalog: nextCatalog,
                                  };
                                  setDraftConfig({
                                    ...draftConfig,
                                    demos: nextDemos,
                                  });
                                }}
                                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-500">
                                Disponibilidad
                              </label>
                              <input
                                type="text"
                                value={item.availability}
                                onChange={(e) => {
                                  const nextDemos = [...draftConfig.demos];
                                  const nextCatalog = [...demo.catalog];
                                  nextCatalog[cIdx] = {
                                    ...item,
                                    availability: e.target.value,
                                  };
                                  nextDemos[dIdx] = {
                                    ...demo,
                                    catalog: nextCatalog,
                                  };
                                  setDraftConfig({
                                    ...draftConfig,
                                    demos: nextDemos,
                                  });
                                }}
                                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  );
                })}
              </div>
            )}

            {/* TAB 4: Contenido Educativo APRENDE CON NEXO (100% Editable) */}
            {activeTab === 'educacion' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0A0F1D]">
                      Sección Educativa: APRENDE CON NEXO ({draftConfig.educationalTopics.length} temas)
                    </h3>
                    <p className="text-xs text-slate-600">
                      Edita las guías educativas y los ejemplos prácticos de pequeños negocios en Mexicali.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddEducationalTopic}
                    className="px-4 py-2 rounded-xl bg-[#0A0F1D] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Agregar Tema Educativo</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {draftConfig.educationalTopics.map((topic, tIdx) => (
                    <div
                      key={topic.id}
                      className="rounded-2xl bg-white p-5 border border-slate-200 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#0284C7]">
                          Tema {topic.number}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftConfig({
                              ...draftConfig,
                              educationalTopics:
                                draftConfig.educationalTopics.filter(
                                  (_, i) => i !== tIdx
                                ),
                            })
                          }
                          className="p-1 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={topic.title}
                        onChange={(e) => {
                          const next = [...draftConfig.educationalTopics];
                          next[tIdx] = { ...topic, title: e.target.value };
                          setDraftConfig({
                            ...draftConfig,
                            educationalTopics: next,
                          });
                        }}
                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-bold"
                      />
                      <textarea
                        rows={2}
                        value={topic.summary}
                        onChange={(e) => {
                          const next = [...draftConfig.educationalTopics];
                          next[tIdx] = { ...topic, summary: e.target.value };
                          setDraftConfig({
                            ...draftConfig,
                            educationalTopics: next,
                          });
                        }}
                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                      />
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Caso práctico en Mexicali
                        </label>
                        <textarea
                          rows={2}
                          value={topic.mexicaliExample}
                          onChange={(e) => {
                            const next = [...draftConfig.educationalTopics];
                            next[tIdx] = {
                              ...topic,
                              mexicaliExample: e.target.value,
                            };
                            setDraftConfig({
                              ...draftConfig,
                              educationalTopics: next,
                            });
                          }}
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: AI Prompt Library, Base de conocimiento de NEXO AI y Preguntas Frecuentes */}
            {activeTab === 'ia' && (
              <div className="space-y-6">
                <AdminAiPromptLibrary
                  currentPromptNotes={draftConfig.aiKnowledgeNotes}
                  onUpdatePromptNotes={(nextNotes) =>
                    setDraftConfig({
                      ...draftConfig,
                      aiKnowledgeNotes: nextNotes,
                    })
                  }
                  onSaveNow={() => void handleSaveConfig()}
                  isSaving={isSaving}
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-5 rounded-2xl bg-white p-6 border border-slate-200 space-y-4">
                    <h3 className="font-display text-base font-bold text-[#0A0F1D]">
                      Instrucción Activa del Sistema (System Prompt de NEXO AI)
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Esta directriz maestra (pre-configurada arriba desde la{' '}
                      <strong>AI Prompt Library</strong> o editada manualmente)
                      gobierna directamente las respuestas de Gemini en el
                      servidor para que el agente actúe como especialista en
                      marketing y servicios NEXO.
                    </p>
                    <textarea
                      rows={7}
                      value={draftConfig.aiKnowledgeNotes}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          aiKnowledgeNotes: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 p-3 text-xs font-mono leading-relaxed"
                    />

                  <div className="pt-4 border-t border-slate-200 space-y-3">
                    <h4 className="font-display text-sm font-bold text-[#0A0F1D]">
                      Agregar Nueva Pregunta Frecuente
                    </h4>
                    <input
                      type="text"
                      value={newFaqCategory}
                      onChange={(e) => setNewFaqCategory(e.target.value)}
                      placeholder="Categoría (ej. Conectividad, Servicios)"
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={newFaqQuestion}
                      onChange={(e) => setNewFaqQuestion(e.target.value)}
                      placeholder="Pregunta frecuente"
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <textarea
                      rows={3}
                      value={newFaqAnswer}
                      onChange={(e) => setNewFaqAnswer(e.target.value)}
                      placeholder="Respuesta oficial..."
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddFaq}
                      className="px-4 py-2 rounded-xl bg-[#0A0F1D] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Agregar FAQ (luego presiona Guardar cambios)</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 rounded-2xl bg-white p-6 border border-slate-200 space-y-4">
                  <h3 className="font-display text-base font-bold text-[#0A0F1D]">
                    Preguntas Frecuentes Activas ({draftConfig.faqs.length})
                  </h3>
                  <div className="space-y-3">
                    {draftConfig.faqs.map((faq, fIdx) => (
                      <div
                        key={faq.id}
                        className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={faq.category}
                            onChange={(e) => {
                              const next = [...draftConfig.faqs];
                              next[fIdx] = { ...faq, category: e.target.value };
                              setDraftConfig({ ...draftConfig, faqs: next });
                            }}
                            className="text-[11px] font-mono text-[#0284C7] bg-white border border-slate-200 rounded px-2 py-0.5 w-36"
                          />
                          <button
                            type="button"
                            onClick={() => handleDeleteFaq(faq.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                            title="Eliminar pregunta"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={faq.question}
                          onChange={(e) => {
                            const next = [...draftConfig.faqs];
                            next[fIdx] = { ...faq, question: e.target.value };
                            setDraftConfig({ ...draftConfig, faqs: next });
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-[#0A0F1D]"
                        />
                        <textarea
                          rows={2}
                          value={faq.answer}
                          onChange={(e) => {
                            const next = [...draftConfig.faqs];
                            next[fIdx] = { ...faq, answer: e.target.value };
                            setDraftConfig({ ...draftConfig, faqs: next });
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-600"
                        />
                      </div>
                    ))}
                  </div>
                </div>
                </div>
              </div>
            )}

            {/* TAB 3: Matriz de Giros de Mexicali, Servicios que le convienen a cada uno y Seguimiento */}
            {activeTab === 'giros' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0A0F1D]">
                      Matriz Guardada de Giros de Negocios en Mexicali ({(draftConfig.businessPlaybooks || []).length})
                    </h3>
                    <p className="text-xs text-slate-600">
                      Configura y guarda qué servicios NEXO (A–L) le convienen a cada giro comercial de Mexicali, su estrategia QR+NFC, el guion de seguimiento por WhatsApp y tus notas internas de prospección.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddBusinessPlaybook}
                    className="px-4 py-2.5 rounded-xl bg-[#0A0F1D] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Agregar Nuevo Giro Comercial</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-5">
                  {(draftConfig.businessPlaybooks || []).map((pb, pIdx) => (
                    <div
                      key={pb.id}
                      className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-mono text-xs font-bold text-[#0284C7] bg-sky-50 px-2.5 py-1 rounded-md border border-sky-200">
                            GIRO #{String(pIdx + 1).padStart(2, '0')}
                          </span>
                          <input
                            type="text"
                            value={pb.shortLabel}
                            onChange={(e) => {
                              const next = [...(draftConfig.businessPlaybooks || [])];
                              next[pIdx] = { ...pb, shortLabel: e.target.value };
                              setDraftConfig({ ...draftConfig, businessPlaybooks: next });
                            }}
                            placeholder="Etiqueta corta del giro"
                            className="font-display text-sm font-bold text-[#0A0F1D] border border-slate-300 rounded-lg px-3 py-1"
                          />
                          <select
                            value={pb.followUpStatus}
                            onChange={(e) => {
                              const next = [...(draftConfig.businessPlaybooks || [])];
                              next[pIdx] = {
                                ...pb,
                                followUpStatus:
                                  e.target.value as BusinessVerticalPlaybook['followUpStatus'],
                              };
                              setDraftConfig({ ...draftConfig, businessPlaybooks: next });
                            }}
                            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium"
                          >
                            <option value="alta_demanda">Prioridad: Alta Demanda</option>
                            <option value="prioritario_temporada">
                              Prioridad: Temporada Mexicali
                            </option>
                            <option value="activo_prospeccion">
                              Estado: Prospección Activa
                            </option>
                            <option value="seguimiento_continuo">
                              Estado: Seguimiento Continuo / B2B
                            </option>
                          </select>
                        </div>

                        <div className="flex items-center gap-3">
                          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={pb.enabled}
                              onChange={(e) => {
                                const next = [...(draftConfig.businessPlaybooks || [])];
                                next[pIdx] = { ...pb, enabled: e.target.checked };
                                setDraftConfig({ ...draftConfig, businessPlaybooks: next });
                              }}
                              className="accent-[#0284C7]"
                            />
                            <span>Visible en web</span>
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setDraftConfig({
                                ...draftConfig,
                                businessPlaybooks: (
                                  draftConfig.businessPlaybooks || []
                                ).filter((item) => item.id !== pb.id),
                              })
                            }
                            className="p-1.5 text-slate-400 hover:text-rose-600"
                            title="Eliminar giro"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="md:col-span-2">
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Nombre completo del giro comercial
                          </label>
                          <input
                            type="text"
                            value={pb.verticalName}
                            onChange={(e) => {
                              const next = [...(draftConfig.businessPlaybooks || [])];
                              next[pIdx] = { ...pb, verticalName: e.target.value };
                              setDraftConfig({ ...draftConfig, businessPlaybooks: next });
                            }}
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Paquete o Solución Base Recomendada
                          </label>
                          <input
                            type="text"
                            value={pb.recommendedPackage}
                            onChange={(e) => {
                              const next = [...(draftConfig.businessPlaybooks || [])];
                              next[pIdx] = {
                                ...pb,
                                recommendedPackage: e.target.value,
                              };
                              setDraftConfig({ ...draftConfig, businessPlaybooks: next });
                            }}
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#0284C7]"
                          />
                        </div>
                      </div>

                      {/* Selector interactivo de qué servicios NEXO (A-L) le convienen a este giro */}
                      <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200 space-y-2">
                        <div className="text-[11px] font-mono font-bold text-[#0A0F1D]">
                          SERVICIOS NEXO QUE LE CONVIENEN A ESTE GIRO (CLIC PARA ACTIVAR/DESACTIVAR):
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {draftConfig.services.map((srv) => {
                            const isChecked = pb.recommendedServiceCodes.includes(
                              srv.code
                            );
                            return (
                              <button
                                key={srv.id}
                                type="button"
                                onClick={() => {
                                  const nextCodes = isChecked
                                    ? pb.recommendedServiceCodes.filter(
                                        (c) => c !== srv.code
                                      )
                                    : [...pb.recommendedServiceCodes, srv.code];
                                  const next = [
                                    ...(draftConfig.businessPlaybooks || []),
                                  ];
                                  next[pIdx] = {
                                    ...pb,
                                    recommendedServiceCodes: nextCodes,
                                  };
                                  setDraftConfig({
                                    ...draftConfig,
                                    businessPlaybooks: next,
                                  });
                                }}
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                  isChecked
                                    ? 'bg-[#0A0F1D] text-white border-[#0A0F1D]'
                                    : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                                }`}
                              >
                                <span className="font-mono font-bold mr-1">
                                  {srv.code}.
                                </span>
                                {srv.title}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            ¿Por qué le conviene esta combinación en Mexicali?
                          </label>
                          <textarea
                            rows={2}
                            value={pb.whyItWorks}
                            onChange={(e) => {
                              const next = [...(draftConfig.businessPlaybooks || [])];
                              next[pIdx] = { ...pb, whyItWorks: e.target.value };
                              setDraftConfig({ ...draftConfig, businessPlaybooks: next });
                            }}
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <label className="block text-[11px] font-medium text-slate-500">
                              Guion guardado de seguimiento por WhatsApp (usa &#123;contacto&#125; y &#123;negocio&#125;)
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setPreselectedPlaybookIdForBuilder(pb.id);
                                setPreselectedLeadForBuilder(null);
                                setActiveTab('whatsapp-builder');
                              }}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                            >
                              <Zap className="h-3 w-3" />
                              <span>Abrir en Auto-Builder</span>
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            value={pb.whatsappFollowUpTemplate}
                            onChange={(e) => {
                              const next = [...(draftConfig.businessPlaybooks || [])];
                              next[pIdx] = {
                                ...pb,
                                whatsappFollowUpTemplate: e.target.value,
                              };
                              setDraftConfig({ ...draftConfig, businessPlaybooks: next });
                            }}
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Corredores / Zonas en Mexicali
                          </label>
                          <input
                            type="text"
                            value={pb.mexicaliZones}
                            onChange={(e) => {
                              const next = [...(draftConfig.businessPlaybooks || [])];
                              next[pIdx] = { ...pb, mexicaliZones: e.target.value };
                              setDraftConfig({ ...draftConfig, businessPlaybooks: next });
                            }}
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Notas internas de seguimiento y estrategia comercial
                          </label>
                          <input
                            type="text"
                            value={pb.internalFollowUpNotes}
                            onChange={(e) => {
                              const next = [...(draftConfig.businessPlaybooks || [])];
                              next[pIdx] = {
                                ...pb,
                                internalFollowUpNotes: e.target.value,
                              };
                              setDraftConfig({ ...draftConfig, businessPlaybooks: next });
                            }}
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 7: Solicitudes de Demostración, Propuesta y Seguimiento CRM por Giro */}
            {activeTab === 'prospectos' && (
              <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0A0F1D]">
                      CRM de Seguimiento a Prospectos y Giros de Negocios en Mexicali
                    </h3>
                    <p className="text-xs text-slate-600">
                      Cada solicitud detecta automáticamente qué servicios NEXO le convienen según su giro comercial, guarda bitácora y se conecta en 1 clic al WhatsApp Auto-Builder.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowWeeklyRechartsChart((prev) => !prev)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        showWeeklyRechartsChart
                          ? 'bg-[#0A0F1D] text-cyan-300 border border-cyan-500/40'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
                      }`}
                    >
                      <BarChart3 className="h-3.5 w-3.5" />
                      <span>
                        {showWeeklyRechartsChart
                          ? 'Ocultar Flujo Semanal (Recharts)'
                          : 'Ver Flujo Semanal (Recharts)'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowMexicaliD3Map((prev) => !prev)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        showMexicaliD3Map
                          ? 'bg-[#0A0F1D] text-cyan-300 border border-cyan-500/40'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
                      }`}
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      <span>
                        {showMexicaliD3Map
                          ? 'Ocultar Mapa D3 Mexicali'
                          : 'Ver Mapa D3 de Zonas'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('sales-projection')}
                      className="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0284C7] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <TrendingUp className="h-3.5 w-3.5" />
                      <span>Proyectar Giro del Próximo Mes (IA)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSeedMexicaliZoneLeads()}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Zap className="h-3.5 w-3.5" />
                      <span>Simular 10 Prospectos de Mexicali</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAddingManualLead((prev) => !prev)}
                      className="px-3.5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Registrar comercio visitado</span>
                    </button>
                    <button
                      type="button"
                      disabled={leads.length === 0}
                      onClick={handleExportLeadsCsv}
                      className="px-3.5 py-2 rounded-xl bg-[#0A0F1D] hover:bg-slate-800 disabled:opacity-40 text-cyan-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Exportar CSV / Excel</span>
                    </button>
                  </div>
                </div>

                {/* Centro de Control de Notificaciones Push (Service Worker + VAPID) para Nuevos Leads */}
                <AdminPushNotificationsPanel
                  onTestLeadReceived={() => {
                    if (adminToken) {
                      void fetchLeads(adminToken);
                    }
                  }}
                />

                {/* Gráfico de Barras de Flujo Semanal de Prospectos con Hook Recharts y Filtro por interestedSolution */}
                {showWeeklyRechartsChart && (
                  <AdminWeeklyLeadsChart
                    leads={leads}
                    selectedSolutionFilter={crmSolutionFilter}
                    onSelectSolutionFilter={setCrmSolutionFilter}
                    onSeedMultiWeekLeads={handleSeedMexicaliZoneLeads}
                  />
                )}

                {/* Visualización de Mapa Interactivo D3.js por Zonas Comerciales de Mexicali */}
                {showMexicaliD3Map && (
                  <AdminMexicaliLeadMap
                    leads={leads}
                    onFilterCrmByZoneKeyword={(keyword) => {
                      setCrmSearchQuery(keyword);
                    }}
                    onAddSampleMexicaliLeads={handleSeedMexicaliZoneLeads}
                  />
                )}

                {/* Indicadores ejecutivos del embudo CRM */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                    <div className="text-[11px] font-mono text-slate-500">
                      TOTAL EN CARTERA
                    </div>
                    <div className="font-display text-2xl font-extrabold text-[#0A0F1D] font-mono tabular-nums mt-0.5">
                      {leads.length}
                    </div>
                  </div>
                  <div className="rounded-xl bg-sky-50/70 border border-sky-200 p-3.5">
                    <div className="text-[11px] font-mono text-[#0284C7] font-semibold">
                      NUEVOS POR CONTACTAR
                    </div>
                    <div className="font-display text-2xl font-extrabold text-[#0284C7] font-mono tabular-nums mt-0.5">
                      {leads.filter((l) => l.status === 'nuevo').length}
                    </div>
                  </div>
                  <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5">
                    <div className="text-[11px] font-mono text-amber-800 font-semibold">
                      EN SEGUIMIENTO
                    </div>
                    <div className="font-display text-2xl font-extrabold text-amber-700 font-mono tabular-nums mt-0.5">
                      {leads.filter((l) => l.status === 'en_revision').length}
                    </div>
                  </div>
                  <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3.5">
                    <div className="text-[11px] font-mono text-emerald-800 font-semibold">
                      CERRADOS / ATENDIDOS
                    </div>
                    <div className="font-display text-2xl font-extrabold text-emerald-700 font-mono tabular-nums mt-0.5">
                      {leads.filter((l) => l.status === 'atendido').length}
                    </div>
                  </div>
                </div>

                {/* Formulario de alta manual para prospectos visitados en campo en Mexicali */}
                {isAddingManualLead && (
                  <form
                    onSubmit={handleCreateManualLead}
                    className="rounded-2xl bg-sky-50/60 border border-sky-200 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-[#0284C7]">
                        ALTA MANUAL DE COMERCIO VISITADO EN MEXICALI
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsAddingManualLead(false)}
                        className="text-xs text-slate-500 hover:text-slate-800"
                      >
                        Cerrar
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Nombre del negocio *
                        </label>
                        <input
                          type="text"
                          required
                          value={manualBusinessName}
                          onChange={(e) => setManualBusinessName(e.target.value)}
                          placeholder="Ej. Clínica Dental Reforma"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Nombre del encargado / dueño *
                        </label>
                        <input
                          type="text"
                          required
                          value={manualContactName}
                          onChange={(e) => setManualContactName(e.target.value)}
                          placeholder="Ej. Dr. Alejandro Ruiz"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Teléfono o WhatsApp *
                        </label>
                        <input
                          type="text"
                          required
                          value={manualPhone}
                          onChange={(e) => setManualPhone(e.target.value)}
                          placeholder="Ej. 686 188 4500"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                      <div className="sm:col-span-4">
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Giro comercial en Mexicali
                        </label>
                        <select
                          value={manualBusinessType}
                          onChange={(e) => setManualBusinessType(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                        >
                          {(draftConfig.businessPlaybooks || []).map((pb) => (
                            <option key={pb.id} value={pb.shortLabel}>
                              {pb.shortLabel}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-4">
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Solución o paquete de interés
                        </label>
                        <input
                          type="text"
                          value={manualSolution}
                          onChange={(e) => setManualSolution(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Observación inicial de visita
                        </label>
                        <input
                          type="text"
                          value={manualNotes}
                          onChange={(e) => setManualNotes(e.target.value)}
                          placeholder="Ej. Interesado en expositor NFC y agenda"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold cursor-pointer"
                      >
                        Guardar prospecto en CRM
                      </button>
                    </div>
                  </form>
                )}

                {/* Barra de filtrado por etapa del embudo, filtro interestedSolution activo y buscador */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                      {[
                        { id: 'all', label: `Todos (${leads.length})` },
                        {
                          id: 'nuevo',
                          label: `Nuevos (${
                            leads.filter((l) => l.status === 'nuevo').length
                          })`,
                        },
                        {
                          id: 'en_revision',
                          label: `En seguimiento (${
                            leads.filter((l) => l.status === 'en_revision').length
                          })`,
                        },
                        {
                          id: 'atendido',
                          label: `Cerrados (${
                            leads.filter((l) => l.status === 'atendido').length
                          })`,
                        },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() =>
                            setCrmStatusFilter(
                              tab.id as 'all' | LeadSubmission['status']
                            )
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            crmStatusFilter === tab.id
                              ? 'bg-white text-[#0A0F1D] shadow-xs'
                              : 'text-slate-600 hover:text-[#0A0F1D]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {crmSolutionFilter !== 'ALL' && (
                      <button
                        type="button"
                        onClick={() => setCrmSolutionFilter('ALL')}
                        className="px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-[#0284C7] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Solución: {crmSolutionFilter}</span>
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={crmSearchQuery}
                      onChange={(e) => setCrmSearchQuery(e.target.value)}
                      placeholder="Buscar por negocio, giro o tel..."
                      className="w-full rounded-xl border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>
                </div>

                {leads.length === 0 ? (
                  <div className="py-10 px-4 text-center space-y-3 rounded-2xl bg-slate-50 border border-dashed border-slate-300">
                    <p className="text-sm text-slate-600 font-medium">
                      Aún no hay prospectos cargados en la lista. Haz clic abajo para simular 10 comercios de Mexicali y probar todo el CRM en vivo:
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleSeedMexicaliZoneLeads()}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-sm"
                    >
                      <Zap className="h-4 w-4" />
                      <span>Cargar 10 Prospectos de Prueba (Mexicali)</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {leads
                      .filter((lead) => {
                        if (
                          crmStatusFilter !== 'all' &&
                          lead.status !== crmStatusFilter
                        ) {
                          return false;
                        }
                        if (
                          crmSolutionFilter !== 'ALL' &&
                          (lead.interestedSolution || '').trim().toLowerCase() !==
                            crmSolutionFilter.trim().toLowerCase()
                        ) {
                          return false;
                        }
                        if (crmSearchQuery.trim()) {
                          const q = crmSearchQuery.toLowerCase();
                          return (
                            lead.businessName.toLowerCase().includes(q) ||
                            lead.contactName.toLowerCase().includes(q) ||
                            lead.businessType.toLowerCase().includes(q) ||
                            lead.interestedSolution.toLowerCase().includes(q) ||
                            lead.phoneOrWhatsapp.toLowerCase().includes(q)
                          );
                        }
                        return true;
                      })
                      .map((lead) => {
                      const cleanType = lead.businessType.toLowerCase();
                      const matchedPlaybook = (
                        draftConfig.businessPlaybooks || []
                      ).find(
                        (pb) =>
                          pb.verticalName.toLowerCase().includes(cleanType) ||
                          pb.shortLabel.toLowerCase().includes(cleanType) ||
                          cleanType.includes(
                            pb.shortLabel.toLowerCase().split(' ')[0]
                          )
                      );
                      const recommendedCodes =
                        lead.recommendedServices ||
                        matchedPlaybook?.recommendedServiceCodes || [
                          'A',
                          'B',
                          'C',
                          'D',
                        ];
                      const cleanPhone = lead.phoneOrWhatsapp.replace(/\D/g, '');
                      const whatsappPhone =
                        cleanPhone.length === 10 ? `52${cleanPhone}` : cleanPhone;
                      const rawTemplate =
                        matchedPlaybook?.whatsappFollowUpTemplate ||
                        `Hola {contacto}, te saludamos de NEXO DIGITAL MEXICALI en seguimiento a la solicitud de {negocio} (${lead.interestedSolution}). ¿En qué horario podemos mostrarte tu propuesta?`;
                      const personalizedWhatsappMsg = rawTemplate
                        .replace(/\{contacto\}/g, lead.contactName)
                        .replace(/\{negocio\}/g, lead.businessName);

                      return (
                        <div
                          key={lead.id}
                          className="rounded-2xl border border-slate-200 p-5 space-y-4 bg-slate-50/40"
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono">
                                <span>
                                  {new Date(lead.createdAt).toLocaleString('es-MX')}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#0284C7] font-bold">
                                  Giro: {lead.businessType}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>Interés: {lead.interestedSolution}</span>
                              </div>
                              <div className="font-display text-base font-bold text-[#0A0F1D]">
                                {lead.businessName} — Contacto: {lead.contactName} (
                                {lead.phoneOrWhatsapp})
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                disabled={generatingLeadIdPdf === lead.id}
                                onClick={() =>
                                  void handleGenerateLeadPdfProposal(lead)
                                }
                                className="px-3 py-1.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-xs"
                              >
                                <FileText className="h-3.5 w-3.5" />
                                <span>
                                  {generatingLeadIdPdf === lead.id
                                    ? 'Generando PDF...'
                                    : 'Generar Propuesta PDF'}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setPreselectedLeadForBuilder(lead);
                                  setActiveTab('whatsapp-builder');
                                }}
                                className="px-3 py-1.5 rounded-xl bg-[#0A0F1D] hover:bg-slate-800 text-cyan-300 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                              >
                                <Zap className="h-3.5 w-3.5" />
                                <span>Personalizar en Auto-Builder</span>
                              </button>
                              <a
                                href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
                                  personalizedWhatsappMsg
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                <span>Dar seguimiento por WhatsApp</span>
                              </a>
                              <select
                                value={lead.status}
                                onChange={(e) =>
                                  handleUpdateLeadStatus(lead.id, {
                                    status:
                                      e.target.value as LeadSubmission['status'],
                                  })
                                }
                                className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
                              >
                                <option value="nuevo">Estado: Nuevo</option>
                                <option value="en_revision">
                                  Estado: En seguimiento
                                </option>
                                <option value="atendido">Estado: Cerrado / Atendido</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => handleDeleteLead(lead.id)}
                                title="Eliminar prospecto"
                                className="p-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Servicios que le convienen a este prospecto según su giro */}
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-mono font-bold text-slate-500">
                              SERVICIOS QUE LE CONVIENEN:
                            </span>
                            {recommendedCodes.map((code) => {
                              const srv = draftConfig.services.find(
                                (s) => s.code === code
                              );
                              return (
                                <span
                                  key={code}
                                  className="px-2.5 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-[11px] font-mono font-semibold text-[#0284C7]"
                                >
                                  {code}. {srv ? srv.title : 'Módulo NEXO'}
                                </span>
                              );
                            })}
                          </div>

                          {lead.needDescription && (
                            <div className="text-xs text-slate-700 bg-white p-3 rounded-xl border border-slate-200">
                              <strong className="text-[#0A0F1D]">
                                Necesidad registrada:
                              </strong>{' '}
                              {lead.needDescription}
                            </div>
                          )}

                          {/* Bitácora editable de seguimiento */}
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-1">
                            <div className="md:col-span-7">
                              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                Notas de seguimiento comercial (guardadas en servidor)
                              </label>
                              <input
                                type="text"
                                value={lead.followUpNotes || ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setLeads((prev) =>
                                    prev.map((l) =>
                                      l.id === lead.id
                                        ? { ...l, followUpNotes: val }
                                        : l
                                    )
                                  );
                                }}
                                placeholder="Ej. Se envió demo dental bilingüe, llamar el jueves..."
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                              />
                            </div>
                            <div className="md:col-span-3">
                              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                Próximo paso / Acción
                              </label>
                              <input
                                type="text"
                                value={lead.nextFollowUpAction || ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setLeads((prev) =>
                                    prev.map((l) =>
                                      l.id === lead.id
                                        ? { ...l, nextFollowUpAction: val }
                                        : l
                                    )
                                  );
                                }}
                                placeholder="Ej. Agendar cita presencial"
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                              />
                            </div>
                            <div className="md:col-span-2 flex items-end">
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateLeadStatus(lead.id, {
                                    followUpNotes: lead.followUpNotes || '',
                                    nextFollowUpAction:
                                      lead.nextFollowUpAction || '',
                                  })
                                }
                                className="w-full py-1.5 px-3 rounded-lg bg-[#0A0F1D] hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                              >
                                Guardar nota
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 8: WhatsApp Auto-Builder (Generador inteligente de mensajes pre-llenados por giro y etapa) */}
            {activeTab === 'whatsapp-builder' && (
              <WhatsappAutoBuilder
                config={draftConfig}
                leads={leads}
                preselectedLead={preselectedLeadForBuilder}
                preselectedPlaybookId={preselectedPlaybookIdForBuilder}
                onSaveTemplateToPlaybook={(playbookId, newTemplate) => {
                  const nextPlaybooks = (
                    draftConfig.businessPlaybooks || []
                  ).map((pb) =>
                    pb.id === playbookId
                      ? { ...pb, whatsappFollowUpTemplate: newTemplate }
                      : pb
                  );
                  setDraftConfig({
                    ...draftConfig,
                    businessPlaybooks: nextPlaybooks,
                  });
                  setSaveMessage(
                    'Plantilla de WhatsApp actualizada en el giro comercial. Presiona "Guardar cambios" arriba para conservarla permanentemente.'
                  );
                }}
              />
            )}

            {/* TAB 9: Herramienta de Análisis Proyectivo de Ventas Mensuales con Gemini API */}
            {activeTab === 'sales-projection' && (
              <AdminSalesProjectionTool
                adminToken={adminToken}
                leads={leads}
              />
            )}

            {/* TAB 10: Configuración de PWA (theme_color, background_color e ícono de app sin editar vite.config.ts) */}
            {activeTab === 'pwa-config' && (
              <div className="space-y-6">
                <AdminPushNotificationsPanel
                  onTestLeadReceived={() => {
                    if (adminToken) {
                      void fetchLeads(adminToken);
                    }
                  }}
                />
                <AdminPwaConfigSection
                  pwaConfig={
                    draftConfig.pwaConfig || {
                      appName: `${draftConfig.brandName} · ${draftConfig.cityLabel}`,
                      shortName: draftConfig.brandName || 'NEXO DIGITAL',
                      description:
                        'Plataforma B2B de presencia digital, automatización por WhatsApp y captación de clientes locales en Mexicali, B.C.',
                      themeColor: '#0A0F1D',
                      backgroundColor: '#000000',
                      iconUrl: '/pwa-512x512.png',
                      appleTouchIconUrl: '/apple-touch-icon.png',
                      displayMode: 'standalone',
                    }
                  }
                  brandName={draftConfig.brandName}
                  onChangePwaConfig={(nextPwa) =>
                    setDraftConfig({
                      ...draftConfig,
                      pwaConfig: nextPwa,
                    })
                  }
                  onFullConfigSaved={(updatedConfig) => {
                    setDraftConfig(updatedConfig);
                    onUpdateConfig(updatedConfig);
                    setSaveMessage(
                      'Configuración de PWA (theme_color, background_color e ícono) aplicada en vivo sin editar vite.config.ts.'
                    );
                  }}
                />
              </div>
            )}

            {/* TAB 11: Temas de Marca (Colores Primarios y Secundarios con Variables CSS Dinámicas) */}
            {activeTab === 'brand-themes' && (
              <div className="space-y-6">
                <AdminBrandThemesSection
                  value={draftConfig.miniAppMasterStyle}
                  onChange={(nextMaster) => {
                    const updated = {
                      ...draftConfig,
                      miniAppMasterStyle: nextMaster,
                    };
                    setDraftConfig(updated);
                    onUpdateConfig(updated);
                  }}
                  onPersistNow={handlePersistBrandTheme}
                />
              </div>
            )}

            {/* TAB 12: Manual Maestro de Funciones (Cómo Usar y Cómo Editar Todo — 100% Privado) */}
            {activeTab === 'manual-uso' && (
              <div className="space-y-6">
                <AdminMasterManualSection
                  onNavigateToTab={(targetTab) => {
                    setActiveTab(targetTab);
                    if (
                      targetTab === 'prospectos' ||
                      targetTab === 'whatsapp-builder' ||
                      targetTab === 'sales-projection'
                    ) {
                      void fetchLeads(adminToken);
                    }
                  }}
                />
              </div>
            )}

            {/* TAB 13: Estudio de Impresión QR Real + Grabado de Placa NFC NTAG215 */}
            {activeTab === 'qr-nfc-studio' && (
              <div className="space-y-6">
                <AdminQrNfcStudioSection
                  brandName={draftConfig.brandName}
                  officialWhatsapp={draftConfig.officialWhatsapp}
                />
              </div>
            )}

            {/* TAB 14: Centro de Campañas NEXO (UTM, copies y métricas reales) */}
            {activeTab === 'campanas' && (
              <div className="space-y-6">
                <AdminCampaignsSection
                  officialWhatsapp={draftConfig.officialWhatsapp}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal de Vista Previa Estructurada de Propuesta Comercial PDF para prospectos del CRM */}
      <ProposalPdfPreviewModal
        isOpen={Boolean(crmPdfProposalPreview)}
        proposalData={crmPdfProposalPreview}
        onClose={() => setCrmPdfProposalPreview(null)}
      />
    </div>
  );
};
