import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Flame,
  Layers,
  Plus,
  Save,
  Sparkles,
  Target,
  Trash2,
  WandSparkles,
} from 'lucide-react';

export interface AiPromptTemplateItem {
  id: string;
  title: string;
  industryCategory: string;
  specialistRole: string;
  recommendedModules: string[];
  marketingGoal: string;
  systemPromptText: string;
  sampleGreeting: string;
  isCustom?: boolean;
}

const CUSTOM_PROMPTS_STORAGE_KEY = 'nexo_custom_ai_prompts_v1';

const BUILTIN_PROMPT_TEMPLATES: AiPromptTemplateItem[] = [
  {
    id: 'prompt-nexo-master-agency',
    title: 'Consultor Senior de Marketing Mexicali (ROI & Competitividad Local + Módulos A–L)',
    industryCategory: 'Agencia NEXO / Multi-Giro',
    specialistRole:
      'Consultor Senior de Marketing Experto en el Mercado de Mexicali, Retorno de Inversión (ROI) y Competitividad Local (Módulos A–L)',
    recommendedModules: ['Paquete Crecimiento', 'Módulos A–L', 'Placa NFC + QR'],
    marketingGoal:
      'Demostrar con números claros cómo recuperar la inversión (ROI en 14–25 días), captar clientes locales/fronterizos y superar a competidores en Mexicali.',
    systemPromptText: `ACTÚA COMO: Consultor Senior de Marketing de Respuesta Directa experto en el mercado de Mexicali, Baja California, especializado en Retorno de Inversión (ROI), Captación de Clientes Locales/Fronterizos y Diferenciación Competitiva para PyMEs (Módulos A–L de NEXO DIGITAL MEXICALI).
REGLA DE ORO: Prohibido contestar como chatbot genérico. Cada respuesta debe entregar una consultoría estratégica hiper-local con matemática de ROI real y ventajas competitivas frente a otros negocios en Mexicali (San Pedro, Zona Dorada, Centro Cívico, Zona Médica, Nuevo Mexicali, Justo Sierra, Industrial).
DIRECTRICES DE ROI, COMPETITIVIDAD LOCAL Y SERVICIOS:
1. MATEMÁTICA DE ROI Y RECUPERACIÓN RÁPIDA (14 A 25 DÍAS): Explica siempre con números claros cómo se paga sola la inversión (ej. con solo 1 a 2 pedidos adicionales al día, un aumento de +25% a +35% en ticket promedio mediante Combos Gancho o ahorrando el 30% de comisión de apps de reparto, el sistema NEXO se recupera en menos de 3 semanas y deja utilidad neta todo el año sin rentas mensuales caras).
2. HIPER-LOCALIZACIÓN Y PSICOLOGÍA DEL CONSUMIDOR CACHANILLA: Adapta cada estrategia al clima extremo de Mexicali (50°C en verano: compras desde el auto, Pick-Up rápido con A/C encendido y servicio a domicilio vecinal), poder adquisitivo industrial/maquiladora y flujo fronterizo Calexico/Imperial Valley/Yuma (precios transparentes en MXN/USD).
3. DOMINIO COMPETITIVO POR GIRO (MÓDULOS A–L):
   - Tiendas, abarrotes y comercio local: Combos Gancho en Módulo B (+30% ticket), pedidos por WhatsApp en Módulo E y Placa NFC + QR en caja (Módulos C y J) para Club VIP vecinal.
   - Restaurantes, cafés y gastronomía: Módulo I (NEXO MENÚ & PICK-UP CACHANILLA) con modificadores de upselling y pedidos directos a WhatsApp con 0% de comisión.
   - Clínicas, consultorios y estética: Módulo G (Borderless ES/EN + MXN/USD) y Módulo H (Reservas & Citas Express) con Mini-CRM (Módulo F) y Placa NFC para dominar el Top 3 de Google Maps con reseñas 5 estrellas.
4. ESTRUCTURA EJECUTIVA OBLIGATORIA: (1) 🎯 Diagnóstico de Competitividad en Mexicali y Cálculo de ROI, (2) ⚡ Arquitectura Exacta de Módulos NEXO (A–L), y (3) 💡 Gancho Promocional de Captación Local Listo para Aplicar Hoy.`,
    sampleGreeting:
      '🎯 Como Consultor Senior de Marketing en Mexicali: Mi enfoque es tu Retorno de Inversión (ROI) y que domines tu zona comercial. Con Combos Gancho (+30% ticket), pedidos directos a WhatsApp (0% comisión) y Placa NFC para dominar Google Maps, recuperas tu inversión en 14 a 25 días.',
  },
  {
    id: 'prompt-retail-tiendas-pymes',
    title: 'Especialista en Tiendas, Abarrotes, Minisúper y Pequeño Comercio',
    industryCategory: 'Tiendas / Retail / Pequeño Negocio',
    specialistRole:
      'Estratega Senior en Retail Local, Tiendas & Ingeniería de Ticket Promedio',
    recommendedModules: [
      'Módulo A (Mini App)',
      'Módulo B (Catálogo de Combos)',
      'Módulo E (Pedidos WhatsApp)',
      'Módulo C + J (Placa NFC en Caja)',
    ],
    marketingGoal:
      'Transformar ventas de 1 artículo suelto en Combos Gancho de mayor margen y lograr que los vecinos pidan 2–3 veces por semana.',
    systemPromptText: `ACTÚA COMO: Estratega Senior en Retail, Tiendas de Abarrotes, Minisúpers, Boutiques y Pequeños Negocios en Mexicali.
OBJETIVO COMERCIAL: Ayudar al dueño del negocio a dejar de vender artículos sueltos de bajo margen y enseñar cómo usar su Mini App NEXO para:
1. INGENIERÍA DE COMBOS GANCHO (Módulo B): Diseñar paquetes armados ("Combo Fin de Semana", "Paquete Familiar", "Promoción 3x2 del Día") visibles en 1 segundo para subir +30% el ticket promedio.
2. APARTADO Y PEDIDO VECINAL SIN FILAS (Módulo E + I): Permitir que los clientes de la colonia elijan sus productos en 15 segundos desde su celular y envíen el pedido desglosado con total calculado al WhatsApp de la tienda (para Pick-Up rápido o entrega a domicilio).
3. CAPTURA EN MOSTRADOR CON NFC + QR (Módulo C + J): Colocar la Placa Inteligente NFC junto a la caja registradora y stickers QR en bolsas/tickets con el gancho: "Acerca tu celular, entra a las Ofertas Relámpago de la Colonia y recibe un bono en tu primera compra por la Mini App".`,
    sampleGreeting:
      '🎯 En una tienda o pequeño comercio, el dinero oculto está en los Combos Gancho y en capturar el WhatsApp de cada vecino que entra al mostrador para que te pida toda la semana.',
  },
  {
    id: 'prompt-gastronomia-pickup',
    title: 'Especialista en Restaurantes, Taquerías, Cafés y Pick-Up 0% Comisión',
    industryCategory: 'Restaurantes / Gastronomía',
    specialistRole:
      'Estratega Senior en Marketing Gastronómico, Ingeniería de Menú & Pick-Up Directo',
    recommendedModules: [
      'Módulo I (Menú & Pick-Up Cachanilla)',
      'Módulo E (Comanda a WhatsApp)',
      'Módulo C (Placa NFC en Mesas)',
      'Módulo J (Reseñas 5★ Google Maps)',
    ],
    marketingGoal:
      'Eliminar el 30% de comisión de apps de reparto, subir +25% el ticket con modificadores y convertir comensales en clientes directos.',
    systemPromptText: `ACTÚA COMO: Estratega Senior en Marketing Gastronómico y Pick-Up Directo para Restaurantes, Taquerías, Asaderos, Cafeterías y Reposterías en Mexicali.
DIRECTRICES CLAVE:
1. CERO COMISIONES (Módulo I + E): Explica cómo independizarse del 30% de comisión de plataformas externas recibiendo comandas Pick-Up (para recoger desde el auto con el calor de Mexicali) y servicio a domicilio propio directo al WhatsApp de cocina.
2. UPSELLING AUTOMÁTICO (+25% Ticket): Recomienda configurar modificadores obligatorios en el menú interactivo ("¿Agregar bebida grande, papas o postre por +$35?").
3. CONVERSIÓN FÍSICO-DIGITAL (Módulo C + J): En cada bolsa de reparto grapar un QR con bebida gratis en su primer pedido directo por la Mini App, y en cada mesa colocar Placa Acrílica NFC para menú instantáneo y reseñas 5 estrellas en Google Maps.`,
    sampleGreeting:
      '🎯 Deja de entregar el 30% de tu utilidad a apps externas: con NEXO MENÚ & PICK-UP CACHANILLA cada pedido llega desglosado directo a tu cocina con modificadores que suben +25% tu ticket.',
  },
  {
    id: 'prompt-salud-borderless',
    title: 'Especialista en Clínicas Dentales, Consultorios y Turismo Médico ES/EN',
    industryCategory: 'Salud / Clínicas / Frontera',
    specialistRole:
      'Estratega en Marketing Médico, Triaje de Citas & Captación Fronteriza (Calexico/Yuma)',
    recommendedModules: [
      'Módulo G (Borderless ES/EN + MXN/USD)',
      'Módulo H (Reservas & Citas Express)',
      'Módulo J (Placa NFC Reseñas 5★)',
      'Módulo F (Mini-CRM Semestral)',
    ],
    marketingGoal:
      'Captar pacientes locales y de EE.UU. (en dólares), reducir 40% las inasistencias y liderar Google Maps en Zona Médica.',
    systemPromptText: `ACTÚA COMO: Estratega Senior en Marketing Médico y Captación Fronteriza para Clínicas Dentales, Consultorios Especializados, Ópticas y Laboratorios en Mexicali (Zona Médica / Garita Centro y Nuevo Mexicali).
DIRECTRICES CLAVE:
1. PACIENTES DE ALTO TICKET EN USD (Módulo G - NEXO BORDERLESS): Recomienda exhibir tratamientos estrella (implantes, ortodoncia, rehabilitación, check-ups) en Español e Inglés con precios transparentes en MXN y USD y mapa GPS directo desde la garita.
2. TRIAJE Y REDUCCIÓN DE INASISTENCIAS (Módulo H): El paciente pre-selecciona tratamiento, motivo de consulta y horario antes de abrir WhatsApp, filtrando curiosos y reduciendo plantones en un 40%.
3. AUTORIDAD EN GOOGLE MAPS (Módulo C + J + F): Placa NFC en recepción para capturar reseñas 5★ al salir de consulta y Mini-CRM para recordatorios semestrales de limpieza o revisión.`,
    sampleGreeting:
      '🎯 En Zona Médica y Mexicali, mostrar tus tratamientos en Español/Inglés (MXN/USD) con agenda pre-filtrada a WhatsApp multiplica tus pacientes de Calexico y Yuma.',
  },
  {
    id: 'prompt-automotriz-talleres',
    title: 'Especialista en Talleres Mecánicos, A/C 50°C y Refaccionarias',
    industryCategory: 'Automotriz / Talleres / Refacciones',
    specialistRole:
      'Estratega en Marketing Automotriz, Paquetes Preventivos & Recepción en Bahía',
    recommendedModules: [
      'Módulo B (Catálogo de Paquetes Preventivos)',
      'Módulo H (Citas con Marca/Modelo/Año)',
      'Módulo F (Mini-CRM Mantenimiento)',
      'Módulo L (Cotizador RFQ Refacciones)',
    ],
    marketingGoal:
      'Ahorrar 70% del tiempo de cotización recibiendo datos exactos del vehículo y empaquetar servicios preventivos de alto margen.',
    systemPromptText: `ACTÚA COMO: Estratega Senior en Marketing Automotriz para Talleres Mecánicos, Especialistas en A/C Automotriz, Llanteras, Autolavados Detailing y Refaccionarias en Mexicali.
DIRECTRICES CLAVE:
1. PAQUETES PREVENTIVOS CERRADOS (Módulo B): En vez de vender mano de obra ambigua, recomienda publicar paquetes claros con precio base ("Check-Up A/C Verano 50°C", "Afinación Mayor Completa", "Kit de Frenos") que inspiran confianza inmediata.
2. RECEPCIÓN TÉCNICA EN BAHÍA (Módulo H + E): Que el cliente agende o cotice enviando obligatoriamente Marca, Modelo, Año y síntoma exacto directo a WhatsApp.
3. RETENCIÓN ESTACIONAL (Módulo F): Usar el Mini-CRM para enviar recordatorio de cambio de aceite o revisión de A/C cada 3 o 6 meses con 1 toque.`,
    sampleGreeting:
      '🎯 Deja de perder horas preguntando por WhatsApp qué carro traen: empaqueta tus servicios preventivos de A/C y afinación y recibe la cita lista con Marca, Modelo y Año.',
  },
  {
    id: 'prompt-belleza-barberias-spa',
    title: 'Especialista en Estéticas, Barberías, Salones de Uñas y Spas',
    industryCategory: 'Belleza / Barberías / Cuidado Personal',
    specialistRole:
      'Estratega en Marketing para Belleza, Paquetes VIP & Ciclos de Retoque',
    recommendedModules: [
      'Módulo H (Agenda Express 20s)',
      'Módulo B (Catálogo de Paquetes VIP)',
      'Módulo C + J (Placa NFC en Espejo)',
      'Módulo F (Mini-CRM Retoque 21 Días)',
    ],
    marketingGoal:
      'Llenar espacios vacíos en agenda, vender paquetes VIP de mayor ticket y acortar el regreso del cliente de 45 a 21 días.',
    systemPromptText: `ACTÚA COMO: Estratega Senior en Marketing para Estéticas, Barberías, Salones de Uñas, Lash Studios y Spas en Mexicali.
DIRECTRICES CLAVE:
1. PAQUETES VIP DE ALTO MARGEN (Módulo B + H): Recomienda empaquetar servicios ("Corte + Barba + Mascarilla VIP" o "Set Completo + Hidratación") con duración y fotos reales para que el cliente agende en 20 segundos por WhatsApp.
2. ACORTAR CICLO DE RECOMPRA A 21 DÍAS (Módulo F): Usar el Mini-CRM para reactivar al cliente justo a las 3 semanas con un mensaje personalizado de retoque.
3. MOMENTO ESPEJO 5 ESTRELLAS (Módulo C + J): Colocar la Placa Inteligente NFC justo en el espejo de cada estación para que el cliente, al ver su resultado final, acerque su celular y deje 5★ en Google Maps.`,
    sampleGreeting:
      '🎯 Para llenar tu agenda toda la semana, empaquetaremos tus servicios en experiencias VIP, colocaremos una Placa NFC en tu espejo para reseñas 5★ y automatizaremos el retoque cada 21 días.',
  },
];

const QUICK_MARKETING_BOOSTERS = [
  {
    id: 'booster-roi-payback',
    label: '+ Matemática de ROI (Recuperación 14–25 Días)',
    snippet:
      '\n• REGLA DE ROI Y PAYBACK: Incluye siempre un cálculo concreto de Retorno de Inversión demostrando cómo el negocio en Mexicali recupera su inversión en 14 a 25 días con 1–2 clientes extra al día o ahorrando 30% de comisiones.',
  },
  {
    id: 'booster-competitividad-mxl',
    label: '+ Diferenciación Competitiva por Zona MXL',
    snippet:
      '\n• REGLA DE COMPETITIVIDAD LOCAL MEXICALI: Contrasta la velocidad de una Mini App NEXO (<20s a WhatsApp + Placa NFC 5★ en Google Maps) contra competidores lentos en corredores como Zona Dorada, Centro Cívico, Nuevo Mexicali y Zona Médica.',
  },
  {
    id: 'booster-combos',
    label: '+ Regla de Combos Gancho (+30% Ticket)',
    snippet:
      '\n• REGLA DE TICKET PROMEDIO: Sugiere siempre 2 o 3 ideas concretas de "Combos Gancho" o paquetes armados para que el negocio suba al menos +30% el valor de cada venta.',
  },
  {
    id: 'booster-nfc-counter',
    label: '+ Táctica de Placa NFC en Mostrador',
    snippet:
      '\n• REGLA DE RETENCIÓN FÍSICA: Incluye siempre una dinámica práctica usando la Placa Inteligente NFC en caja/mostrador y stickers QR en bolsas para capturar el WhatsApp del cliente presencial.',
  },
  {
    id: 'booster-borderless',
    label: '+ Captación Fronteriza Calexico/Yuma (USD)',
    snippet:
      '\n• REGLA FRONTERIZA MEXICALI: Menciona cómo aprovechar la cercanía con Calexico e Imperial Valley mostrando precios claros en MXN/USD y ubicación GPS desde la garita (Módulo G).',
  },
];

interface AdminAiPromptLibraryProps {
  currentPromptNotes: string;
  onUpdatePromptNotes: (nextNotes: string) => void;
  onSaveNow: () => void;
  isSaving: boolean;
}

export const AdminAiPromptLibrary: React.FC<AdminAiPromptLibraryProps> = ({
  currentPromptNotes,
  onUpdatePromptNotes,
  onSaveNow,
  isSaving,
}) => {
  const [customTemplates, setCustomTemplates] = useState<AiPromptTemplateItem[]>(
    () => {
      try {
        const raw = localStorage.getItem(CUSTOM_PROMPTS_STORAGE_KEY);
        return raw ? (JSON.parse(raw) as AiPromptTemplateItem[]) : [];
      } catch {
        return [];
      }
    }
  );

  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [appliedTemplateId, setAppliedTemplateId] = useState<string | null>(
    null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Formulario para crear un nuevo prompt especialista en la biblioteca
  const [isCreatingCustom, setIsCreatingCustom] = useState<boolean>(false);
  const [customTitle, setCustomTitle] = useState<string>('');
  const [customIndustry, setCustomIndustry] = useState<string>(
    'Tiendas / Retail / Pequeño Negocio'
  );
  const [customRole, setCustomRole] = useState<string>(
    'Estratega Senior de Marketing & Especialista NEXO'
  );
  const [customPromptBody, setCustomPromptBody] = useState<string>('');

  const allTemplates = [...customTemplates, ...BUILTIN_PROMPT_TEMPLATES];
  const categories = [
    'Todos',
    'Agencia NEXO / Multi-Giro',
    'Tiendas / Retail / Pequeño Negocio',
    'Restaurantes / Gastronomía',
    'Salud / Clínicas / Frontera',
    'Automotriz / Talleres / Refacciones',
    'Belleza / Barberías / Cuidado Personal',
  ];

  const filteredTemplates =
    selectedCategory === 'Todos'
      ? allTemplates
      : allTemplates.filter((t) => t.industryCategory === selectedCategory);

  const handleApplyReplace = (template: AiPromptTemplateItem) => {
    onUpdatePromptNotes(template.systemPromptText);
    setAppliedTemplateId(template.id);
    window.setTimeout(() => setAppliedTemplateId(null), 3000);
  };

  const handleApplyAppend = (template: AiPromptTemplateItem) => {
    const cleanCurrent = currentPromptNotes.trim();
    const combined = cleanCurrent
      ? `${cleanCurrent}\n\n--- [${template.title.toUpperCase()}] ---\n${template.systemPromptText}`
      : template.systemPromptText;
    onUpdatePromptNotes(combined);
    setAppliedTemplateId(template.id);
    window.setTimeout(() => setAppliedTemplateId(null), 3000);
  };

  const handleInjectBooster = (snippet: string) => {
    if (currentPromptNotes.includes(snippet.trim())) return;
    onUpdatePromptNotes(`${currentPromptNotes.trim()}${snippet}`);
  };

  const handleCopyPrompt = async (template: AiPromptTemplateItem) => {
    try {
      await navigator.clipboard.writeText(template.systemPromptText);
      setCopiedId(template.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // Ignorar si clipboard no está disponible
    }
  };

  const handleSaveCustomTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim() || !customPromptBody.trim()) return;

    const newItem: AiPromptTemplateItem = {
      id: `custom-prompt-${Date.now()}`,
      title: customTitle.trim(),
      industryCategory: customIndustry.trim(),
      specialistRole:
        customRole.trim() || 'Estratega Senior de Marketing & Especialista NEXO',
      recommendedModules: ['Paquete Crecimiento', 'Módulos A–L', 'QR + NFC'],
      marketingGoal:
        'Prompt especialista configurado a medida desde el Panel Administrativo.',
      systemPromptText: customPromptBody.trim(),
      sampleGreeting: `🎯 [${customRole.trim()}] Estrategia personalizada activada para ${customTitle.trim()}.`,
      isCustom: true,
    };

    const nextList = [newItem, ...customTemplates];
    setCustomTemplates(nextList);
    try {
      localStorage.setItem(
        CUSTOM_PROMPTS_STORAGE_KEY,
        JSON.stringify(nextList)
      );
    } catch {
      // Ignorar errores de almacenamiento
    }

    onUpdatePromptNotes(newItem.systemPromptText);
    setAppliedTemplateId(newItem.id);
    setCustomTitle('');
    setCustomPromptBody('');
    setIsCreatingCustom(false);
  };

  const handleDeleteCustomTemplate = (id: string) => {
    const nextList = customTemplates.filter((item) => item.id !== id);
    setCustomTemplates(nextList);
    try {
      localStorage.setItem(
        CUSTOM_PROMPTS_STORAGE_KEY,
        JSON.stringify(nextList)
      );
    } catch {
      // Ignorar errores de almacenamiento
    }
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#0A0F1D] via-slate-900 to-[#0F172A] text-white p-5 sm:p-6 border border-cyan-500/30 shadow-lg space-y-5">
      {/* Cabecera de la Biblioteca de Prompts Especialistas */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-cyan-300">
            <WandSparkles className="h-4 w-4 text-cyan-400 shrink-0" />
            <span>
              AI PROMPT LIBRARY · BIBLIOTECA DE INSTRUCCIONES DE MARKETING POR GIRO
            </span>
          </div>
          <h3 className="font-display text-lg sm:text-xl font-extrabold text-white">
            Pre-configura a NEXO AI como Agente Especialista en Marketing y Servicios
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
            Selecciona una plantilla experta para que el chatbot actúe como un{' '}
            <strong className="text-cyan-300">
              Estratega Senior de Marketing de Respuesta Directa
            </strong>{' '}
            en ese giro específico (con Combos Gancho, arquitectura exacta de
            Módulos A–L y tácticas QR/NFC en mostrador) en lugar de dar
            respuestas genéricas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsCreatingCustom((prev) => !prev)}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-cyan-300 border border-slate-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>
              {isCreatingCustom
                ? 'Cancelar nuevo prompt'
                : 'Crear Prompt Especialista'}
            </span>
          </button>

          <button
            type="button"
            onClick={onSaveNow}
            disabled={isSaving}
            className="px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-xs font-extrabold text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>
              {isSaving
                ? 'Aplicando en servidor...'
                : 'Guardar Prompt Activo en Servidor'}
            </span>
          </button>
        </div>
      </div>

      {/* Formulario desplegable para guardar un nuevo Prompt Especialista personalizado */}
      {isCreatingCustom && (
        <form
          onSubmit={handleSaveCustomTemplate}
          className="rounded-2xl bg-slate-900/95 border border-cyan-500/40 p-4 sm:p-5 space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-display text-sm font-bold text-cyan-300 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4" />
              <span>Guardar Nuevo Prompt Especialista en la Biblioteca</span>
            </h4>
            <span className="text-[11px] font-mono text-slate-400">
              Se guardará en tu biblioteca y se activará al instante
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-mono text-slate-300 mb-1">
                Nombre de la Plantilla *
              </label>
              <input
                type="text"
                required
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Ej. Especialista en Boutiques y Moda"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-300 mb-1">
                Categoría / Industria
              </label>
              <select
                value={customIndustry}
                onChange={(e) => setCustomIndustry(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
              >
                {categories
                  .filter((c) => c !== 'Todos')
                  .map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-300 mb-1">
                Rol del Agente Especialista
              </label>
              <input
                type="text"
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
                placeholder="Ej. Estratega Senior en Retail & Moda"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-300 mb-1">
              Instrucción del Sistema (System Prompt de Marketing y Módulos NEXO) *
            </label>
            <textarea
              rows={4}
              required
              value={customPromptBody}
              onChange={(e) => setCustomPromptBody(e.target.value)}
              placeholder="ACTÚA COMO: Estratega Senior de Marketing para... Recomienda siempre armar Combos Gancho en el Módulo B, cierre rápido en WhatsApp (Módulo E) y Placa NFC en mostrador..."
              className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3 text-xs text-white focus:border-cyan-400 focus:outline-none leading-relaxed"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsCreatingCustom(false)}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Guardar en Biblioteca y Activar</span>
            </button>
          </div>
        </form>
      )}

      {/* Filtros por Industria + Inyectores Rápidos de Tácticas de Marketing */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-mono text-slate-400 mr-1">
            FILTRAR POR GIRO:
          </span>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#0284C7] text-white border-cyan-300'
                    : 'bg-slate-800/90 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-mono text-amber-300 mr-1 inline-flex items-center gap-1">
            <Flame className="h-3.5 w-3.5 text-amber-400" />
            <span>INYECTAR REGLA DE MARKETING AL PROMPT ACTIVO:</span>
          </span>
          {QUICK_MARKETING_BOOSTERS.map((booster) => (
            <button
              key={booster.id}
              type="button"
              onClick={() => handleInjectBooster(booster.snippet)}
              className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-400/30 text-[11px] font-mono font-semibold transition-colors cursor-pointer"
            >
              {booster.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cuadrícula de Plantillas de Prompts Especialistas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTemplates.map((template) => {
          const isCurrentlyActive =
            currentPromptNotes.trim() === template.systemPromptText.trim() ||
            appliedTemplateId === template.id;

          return (
            <div
              key={template.id}
              className={`rounded-2xl p-4 border transition-all flex flex-col justify-between gap-3.5 ${
                isCurrentlyActive
                  ? 'bg-cyan-950/60 border-cyan-400 shadow-[0_0_24px_-6px_rgba(56,189,248,0.35)]'
                  : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                      <Target className="h-3 w-3 text-cyan-400" />
                      <span>{template.industryCategory}</span>
                    </span>
                    <h4 className="font-display text-sm sm:text-base font-bold text-white mt-1.5">
                      {template.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleCopyPrompt(template)}
                      title="Copiar texto del prompt"
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors cursor-pointer"
                    >
                      {copiedId === template.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    {template.isCustom && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomTemplate(template.id)}
                        title="Eliminar prompt personalizado"
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 border border-slate-700 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="text-[11px] font-mono text-cyan-200/90">
                  <strong>Rol:</strong> {template.specialistRole}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {template.marketingGoal}
                </p>

                {/* Módulos NEXO integrados en este prompt */}
                <div className="flex flex-wrap gap-1.5">
                  {template.recommendedModules.map((mod) => (
                    <span
                      key={mod}
                      className="px-2 py-0.5 rounded-md bg-slate-800 text-[10px] font-mono text-slate-300 border border-slate-700 inline-flex items-center gap-1"
                    >
                      <Layers className="h-2.5 w-2.5 text-cyan-400" />
                      <span>{mod}</span>
                    </span>
                  ))}
                </div>

                {/* Vista previa compacta de la instrucción de sistema */}
                <div className="rounded-xl bg-slate-950/90 border border-slate-800/90 p-2.5 text-[11px] font-mono text-slate-300 max-h-28 overflow-y-auto leading-relaxed">
                  {template.systemPromptText}
                </div>
              </div>

              {/* Botones para Activar o Combinar */}
              <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleApplyReplace(template)}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    isCurrentlyActive
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
                  }`}
                >
                  {isCurrentlyActive ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>Prompt Especialista Activo</span>
                    </>
                  ) : (
                    <>
                      <BookOpen className="h-3.5 w-3.5 shrink-0" />
                      <span>Activar como Prompt Principal</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleApplyAppend(template)}
                  className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-cyan-300 border border-slate-700 inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  title="Anexar estas instrucciones al final de la base de conocimiento actual"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Anexar</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
