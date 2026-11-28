import React, { useState } from 'react';
import {
  Bot,
  CheckCheck,
  ExternalLink,
  MessageCircle,
  Send,
  Smartphone,
  Sparkles,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { LeadSubmission, PlatformConfig } from '../types/nexo.ts';
import { createSectionRevealVariants } from '../utils/motionVariants.ts';
import { ParallaxSectionBackground } from './ParallaxSectionBackground.tsx';
import { WhatsappAutoBuilder } from './WhatsappAutoBuilder.tsx';

interface WhatsappInteractiveSectionProps {
  config: PlatformConfig;
  leads?: LeadSubmission[];
  onSaveTemplateToPlaybook: (playbookId: string, newTemplate: string) => void;
  onOpenAdminBuilder: () => void;
}

interface SimulatedWaMessage {
  id: string;
  sender: 'customer' | 'business_bot';
  text: string;
  time: string;
}

interface VerticalOrderPreset {
  id: string;
  businessName: string;
  verticalLabel: string;
  statusOnline: string;
  services: Array<{ name: string; price: string; spec: string }>;
  deliveryOptions: string[];
  extraFieldLabel: string;
  extraFieldDefault: string;
  autoReplyTemplate: (item: string, option: string, customer: string) => string;
}

const SIMULATOR_PRESETS: VerticalOrderPreset[] = [
  {
    id: 'auto',
    businessName: 'Taller Baja A/C & Frenos',
    verticalLabel: 'Taller Mecánico y A/C Automotriz',
    statusOnline: 'En línea · Recepción Bahía Mexicali',
    services: [
      {
        name: 'Diagnóstico y Recarga A/C Automotriz',
        price: '$850 MXN',
        spec: '45 min en bahía techada',
      },
      {
        name: 'Servicio de Frenos Cerámicos Delanteros',
        price: '$1,650 MXN',
        spec: 'Incluye rectificado de discos',
      },
      {
        name: 'Revisión de Suspensión y Amortiguadores',
        price: '$450 MXN',
        spec: 'Inspección de 18 puntos',
      },
    ],
    deliveryOptions: [
      'Pick-up / Camioneta (Ford, Cheyenne, Tacoma, RAM)',
      'Sedán / Compacto (Civic, Corolla, Sentra)',
      'SUV / Familiar (CR-V, RAV4, Tahoe)',
    ],
    extraFieldLabel: 'Síntoma o falla que presenta el auto',
    extraFieldDefault: 'El aire acondicionado deja de enfriar al hacer alto en semáforo',
    autoReplyTemplate: (item, option, customer) =>
      `¡Hola ${customer}! 🚗 Recibimos tu solicitud desde nuestra Mini App de *Taller Baja A/C & Frenos*.\n\n✅ *Servicio apartado*: ${item}\n🚙 *Unidad*: ${option}\n📍 *Ubicación*: Blvd. Adolfo López Mateos, Mexicali.\n\nTenemos bahía refrigerada disponible hoy a las 4:00 PM o mañana a las 9:00 AM. ¿Cuál horario te queda mejor para esperarte?`,
  },
  {
    id: 'floreria',
    businessName: 'Florería Aura Studio',
    verticalLabel: 'Florería y Regalos con Envío en MXL',
    statusOnline: 'En línea · Taller Floral Av. Reforma',
    services: [
      {
        name: 'Ramo Buchón Imperial 50 Rosas',
        price: '$1,450 MXN',
        spec: 'Hidratación térmica para calor de MXL',
      },
      {
        name: 'Caja de Autor con Orquídeas y Ferrero',
        price: '$1,180 MXN',
        spec: 'Incluye tarjeta caligráfica impresa',
      },
      {
        name: 'Arreglo Girasoles & Rosas de Jardín',
        price: '$890 MXN',
        spec: 'Listo para envío hoy mismo',
      },
    ],
    deliveryOptions: [
      'Entrega refrigerada en Zona Dorada / San Pedro',
      'Entrega refrigerada en Col. Nueva / Centro Cívico',
      'Paso a recoger en mostrador (Av. Reforma)',
    ],
    extraFieldLabel: 'Dedicatoria para imprimir en la tarjeta',
    extraFieldDefault: '¡Feliz aniversario! Gracias por cada momento juntos ❤️',
    autoReplyTemplate: (item, option, customer) =>
      `¡Hola ${customer}! 🌸 Gracias por pedir desde la Mini App de *Florería Aura Studio*.\n\n💐 *Arreglo confirmado*: ${item}\n🚐 *Logística en MXL*: ${option} (en unidad con A/C)\n💌 *Tarjeta impresa*: Lista para diseño.\n\nTe compartimos los datos de transferencia aquí mismo y te enviaremos foto de tu arreglo terminado antes de que salga a ruta. ¿Confirmamos tu pedido?`,
  },
  {
    id: 'border-med',
    businessName: 'Baja Smile Dental Clinic',
    verticalLabel: 'Clínica Dental Bilingüe (Garita Centro)',
    statusOnline: 'Online · Bilingual Reception ES/EN',
    services: [
      {
        name: 'Laser Teeth Whitening / Blanqueamiento Láser',
        price: '$2,900 MXN ($165 USD)',
        spec: '1 sesión de 60 min · A 5 min de Garita',
      },
      {
        name: 'Ultrasonic Dental Cleaning / Limpieza Ultrasónica',
        price: '$900 MXN ($50 USD)',
        spec: 'Incluye valoración digital 3D',
      },
      {
        name: 'Zirconia Crown / Corona de Zirconia Libre de Metal',
        price: '$6,800 MXN ($385 USD)',
        spec: 'Laboratorio digital CAD/CAM rápido',
      },
    ],
    deliveryOptions: [
      'Paciente local de Mexicali (Precio en MXN)',
      'Visiting from Calexico / Imperial Valley / Yuma (USD)',
      'Seguro Dental de EE.UU. (PPO Insurance Verification)',
    ],
    extraFieldLabel: 'Horario preferido o consulta médica',
    extraFieldDefault: 'Sábado por la mañana / Saturday morning appointment',
    autoReplyTemplate: (item, option, customer) =>
      `Hello / ¡Hola ${customer}! 🦷 Thank you for booking via *Baja Smile Dental Clinic* Mini App.\n\n✨ *Treatment*: ${item}\n🌎 *Patient Profile*: ${option}\n📍 *Location*: Zona Médica Madero (5 min walk from Garita Centro + Fast Pass available).\n\nWe have availability for your requested schedule! Would you like us to send our exact Google Maps pin and parking access?`,
  },
  {
    id: 'restaurante',
    businessName: 'Asadero & Café Cachanilla',
    verticalLabel: 'Restaurante y Pick-Up sin Comisiones',
    statusOnline: 'En línea · Cocina y Pick-Up Calz. Cetys',
    services: [
      {
        name: 'Paquete Familiar Cachanilla (4 personas)',
        price: '$790 MXN',
        spec: 'Listo en 25 min · Empaque térmico',
      },
      {
        name: 'Combo Ejecutivo Pick-Up Express',
        price: '$245 MXN',
        spec: 'Sin hacer fila en mostrador',
      },
      {
        name: 'Charola para Reunión / Oficina (8 personas)',
        price: '$1,390 MXN',
        spec: 'Incluye complementos y salsas de la casa',
      },
    ],
    deliveryOptions: [
      'Pick-Up rápido en mostrador (Calz. Cetys)',
      'Consumo en mesa (Escaneo QR/NFC en mesa)',
      'Envío a domicilio propio en Zona Dorada / Montecarlo',
    ],
    extraFieldLabel: 'Instrucciones de cocina o término',
    extraFieldDefault: 'Pasaré en 20 minutos, sin cebolla en las guarniciones por favor',
    autoReplyTemplate: (item, option, customer) =>
      `¡Hola ${customer}! 🔥 Tu orden de *Asadero & Café Cachanilla* ya entró directo a cocina (0% comisiones de apps).\n\n🍽️ *Pedido*: ${item}\n🛍️ *Modalidad*: ${option}\n⏱️ *Tiempo estimado*: 20 a 25 minutos.\n\n¡Te avisaremos por este mismo chat en cuanto esté empacado y listo para entregar!`,
  },
];

export const WhatsappInteractiveSection: React.FC<
  WhatsappInteractiveSectionProps
> = React.memo(({ config, leads = [], onSaveTemplateToPlaybook, onOpenAdminBuilder }) => {
  const prefersReducedMotion = useReducedMotion();
  const reveal = createSectionRevealVariants(prefersReducedMotion);
  const [activeSimulatorMode, setActiveSimulatorMode] = useState<
    'live_phone_sim' | 'auto_builder'
  >('live_phone_sim');

  // Estado del Simulador en Vivo Cliente <-> Negocio
  const [selectedPresetId, setSelectedPresetId] = useState<string>('auto');
  const currentPreset =
    SIMULATOR_PRESETS.find((p) => p.id === selectedPresetId) ||
    SIMULATOR_PRESETS[0];

  const [selectedServiceIdx, setSelectedServiceIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<string>(
    SIMULATOR_PRESETS[0].deliveryOptions[0]
  );
  const [customerName, setCustomerName] = useState<string>('Héctor Martínez');
  const [extraNote, setExtraNote] = useState<string>(
    SIMULATOR_PRESETS[0].extraFieldDefault
  );
  const [isBotTyping, setIsBotTyping] = useState<boolean>(false);

  const selectedService =
    currentPreset.services[selectedServiceIdx] || currentPreset.services[0];

  // Construir el mensaje estructurado que la Mini App genera automáticamente
  const buildStructuredCustomerMessage = () => {
    return `Hola *${currentPreset.businessName}*, soy *${
      customerName.trim() || 'Cliente'
    }* y armé mi solicitud en su Mini App NEXO:\n• *Servicio/Producto*: ${
      selectedService.name
    } (${selectedService.price})\n• *Modalidad / Unidad*: ${selectedOption}\n• *Detalle*: ${
      extraNote.trim() || 'Confirmar disponibilidad hoy'
    }`;
  };

  const [chatHistory, setChatHistory] = useState<SimulatedWaMessage[]>([
    {
      id: 'init-cust',
      sender: 'customer',
      text: `Hola *Taller Baja A/C & Frenos*, soy *Héctor Martínez* y armé mi solicitud en su Mini App NEXO:\n• *Servicio/Producto*: Diagnóstico y Recarga A/C Automotriz ($850 MXN)\n• *Modalidad / Unidad*: Pick-up / Camioneta (Ford, Cheyenne, Tacoma, RAM)\n• *Detalle*: El aire acondicionado deja de enfriar al hacer alto en semáforo`,
      time: '12:15 PM',
    },
    {
      id: 'init-bot',
      sender: 'business_bot',
      text: SIMULATOR_PRESETS[0].autoReplyTemplate(
        'Diagnóstico y Recarga A/C Automotriz ($850 MXN)',
        'Pick-up / Camioneta (Ford, Cheyenne, Tacoma, RAM)',
        'Héctor Martínez'
      ),
      time: '12:15 PM',
    },
  ]);

  const handleSelectPreset = (preset: VerticalOrderPreset) => {
    setSelectedPresetId(preset.id);
    setSelectedServiceIdx(0);
    setSelectedOption(preset.deliveryOptions[0]);
    setExtraNote(preset.extraFieldDefault);

    const firstSrv = preset.services[0];
    const custMsg = `Hola *${preset.businessName}*, soy *${
      customerName.trim() || 'Cliente'
    }* y armé mi solicitud en su Mini App NEXO:\n• *Servicio/Producto*: ${
      firstSrv.name
    } (${firstSrv.price})\n• *Modalidad / Unidad*: ${
      preset.deliveryOptions[0]
    }\n• *Detalle*: ${preset.extraFieldDefault}`;

    setChatHistory([
      {
        id: `cust-${Date.now()}`,
        sender: 'customer',
        text: custMsg,
        time: 'Ahora',
      },
      {
        id: `bot-${Date.now() + 1}`,
        sender: 'business_bot',
        text: preset.autoReplyTemplate(
          `${firstSrv.name} (${firstSrv.price})`,
          preset.deliveryOptions[0],
          customerName.trim() || 'Cliente'
        ),
        time: 'Ahora',
      },
    ]);
  };

  const handleSimulateSendOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const msgText = buildStructuredCustomerMessage();
    const nowTime = new Date().toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setChatHistory((prev) => [
      ...prev.slice(-2),
      {
        id: `cust-${Date.now()}`,
        sender: 'customer',
        text: msgText,
        time: nowTime,
      },
    ]);
    setIsBotTyping(true);

    setTimeout(() => {
      setIsBotTyping(false);
      setChatHistory((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'business_bot',
          text: currentPreset.autoReplyTemplate(
            `${selectedService.name} (${selectedService.price})`,
            selectedOption,
            customerName.trim() || 'Cliente'
          ),
          time: nowTime,
        },
      ]);
    }, 650);
  };

  return (
    <section
      id="simulador-whatsapp"
      className="relative overflow-hidden py-20 sm:py-24 bg-[#0A0F1D] text-white border-y border-slate-800"
    >
      <ParallaxSectionBackground
        imageUrl="/src/assets/images/demo_auto_workshop_1794681443725.webp"
        alt="Fondo en paralaje del simulador interactivo de WhatsApp en Mexicali"
        variant="dark"
        intensity="medium"
      />
      <motion.div
        variants={reveal.sectionContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.14 }}
        className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10"
      >
        {/* Encabezado principal con selector de los 2 simuladores de WhatsApp */}
        <motion.div
          variants={reveal.headerContainer}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="space-y-3 max-w-3xl">
            <motion.div
              variants={reveal.fadeUpItem}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-mono"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>SIMULADOR INTERACTIVO DE WHATSAPP & AUTO-BUILDER COMERCIAL</span>
            </motion.div>
            <motion.h2
              variants={reveal.fadeUpItem}
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white"
            >
              Prueba en vivo cómo funciona la automatización de WhatsApp en tu negocio
            </motion.h2>
            <motion.p
              variants={reveal.fadeUpItem}
              className="text-sm sm:text-base text-slate-300 leading-relaxed"
            >
              Explora las 2 herramientas interactivas de WhatsApp: <strong>1) Simulador Cliente ↔ Negocio</strong> (ve en un teléfono real cómo llega el pedido armado desde la Mini App y cómo responde el asistente automático) y <strong>2) WhatsApp Auto-Builder</strong> (generador de plantillas pre-llenadas por giro comercial).
            </motion.p>
          </div>

          {/* Selector de modo visible a primera vista */}
          <motion.div
            variants={reveal.fadeUpItem}
            className="flex flex-wrap items-center gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-800 self-start"
          >
            <button
              type="button"
              onClick={() => setActiveSimulatorMode('live_phone_sim')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-2 cursor-pointer ${
                activeSimulatorMode === 'live_phone_sim'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Smartphone className="h-4 w-4" />
              <span>1. Simulador Interactivo en Celular</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSimulatorMode('auto_builder')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-2 cursor-pointer ${
                activeSimulatorMode === 'auto_builder'
                  ? 'bg-[#0284C7] text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Zap className="h-4 w-4" />
              <span>2. WhatsApp Auto-Builder (Plantillas por Giro)</span>
            </button>
          </motion.div>
        </motion.div>

        {/* MODO 1: SIMULADOR INTERACTIVO CLIENTE <-> NEGOCIO EN PANTALLA DE WHATSAPP */}
        {activeSimulatorMode === 'live_phone_sim' && (
          <motion.div
            variants={reveal.staggerGrid}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Columna izquierda (7 cols): Configurador de pedido del cliente en la Mini App */}
            <motion.div
              variants={reveal.cardItem}
              className="lg:col-span-7 rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 space-y-6 will-change-transform"
            >
              <div className="space-y-2">
                <div className="text-xs font-mono text-cyan-400">
                  PASO 1 · ELIGE UN GIRO COMERCIAL DE EJEMPLO EN MEXICALI
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SIMULATOR_PRESETS.map((preset) => {
                    const isSelected = preset.id === currentPreset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset)}
                        className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#0284C7]/20 border-[#0284C7] text-white shadow-xs'
                            : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="font-display text-sm font-bold text-white">
                          {preset.businessName}
                        </div>
                        <div className="text-[11px] font-mono text-cyan-300 mt-0.5">
                          {preset.verticalLabel}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <form
                onSubmit={handleSimulateSendOrder}
                className="space-y-4 pt-4 border-t border-slate-800"
              >
                <div className="text-xs font-mono text-emerald-400">
                  PASO 2 · ARMA EL PEDIDO O CITA COMO LO HARÍA TU CLIENTE EN LA MINI APP
                </div>

                {/* Selección de servicio del catálogo */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">
                    Servicio o producto elegido del catálogo:
                  </label>
                  <div className="space-y-2">
                    {currentPreset.services.map((srv, idx) => {
                      const isPicked = idx === selectedServiceIdx;
                      return (
                        <button
                          key={srv.name}
                          type="button"
                          onClick={() => setSelectedServiceIdx(idx)}
                          className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                            isPicked
                              ? 'bg-emerald-950/50 border-emerald-500/70 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <div>
                            <div className="text-xs sm:text-sm font-bold text-white">
                              {srv.name}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {srv.spec}
                            </div>
                          </div>
                          <span className="font-mono text-xs font-bold text-emerald-300 shrink-0">
                            {srv.price}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Nombre del cliente que pide
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ej. Héctor Martínez"
                      className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-xs text-white focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Modalidad / Unidad / Perfil
                    </label>
                    <select
                      value={selectedOption}
                      onChange={(e) => setSelectedOption(e.target.value)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-xs text-white focus:border-[#0284C7] focus:outline-none"
                    >
                      {currentPreset.deliveryOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {currentPreset.extraFieldLabel}
                  </label>
                  <input
                    type="text"
                    value={extraNote}
                    onChange={(e) => setExtraNote(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-xs text-white focus:border-[#0284C7] focus:outline-none"
                  />
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="flex-1 py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Send className="h-4 w-4" />
                    <span>
                      Simular envío a WhatsApp y ver respuesta automática
                    </span>
                  </button>

                  <a
                    href={`https://wa.me/${(
                      config.officialWhatsapp || ''
                    ).replace(/\D/g, '')}?text=${encodeURIComponent(
                      buildStructuredCustomerMessage()
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors inline-flex items-center gap-1.5 shrink-0"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Probar en WhatsApp real</span>
                  </a>
                </div>
              </form>
            </motion.div>

            {/* Columna derecha (5 cols): Teléfono interactivo con pantalla de WhatsApp real */}
            <motion.div variants={reveal.cardItem} className="lg:col-span-5 will-change-transform">
              <div className="mx-auto max-w-[395px] rounded-[38px] bg-slate-950 p-3 border-2 border-slate-800 shadow-2xl">
                {/* Cabecera de WhatsApp */}
                <div className="rounded-t-[28px] bg-[#075E54] px-4 py-3.5 flex items-center justify-between gap-2 text-white">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-9 w-9 rounded-full bg-emerald-900 border border-emerald-400/40 flex items-center justify-center shrink-0">
                      <Bot className="h-4 w-4 text-emerald-300" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">
                        {currentPreset.businessName}
                      </div>
                      <div className="text-[10px] text-emerald-200 truncate">
                        {currentPreset.statusOnline}
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-black/30 text-[10px] font-mono text-emerald-200 shrink-0">
                    SIMULADOR EN VIVO
                  </span>
                </div>

                {/* Pantalla de conversación de WhatsApp */}
                <div className="bg-[#0B141A] p-3.5 space-y-3 min-h-[370px] max-h-[410px] overflow-y-auto flex flex-col justify-end">
                  <div className="text-center">
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-900/90 text-[10px] font-mono text-slate-400 border border-slate-800">
                      Pedidos estructurados desde la Mini App NEXO
                    </span>
                  </div>

                  <AnimatePresence initial={false}>
                    {chatHistory.map((msg) => (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.25 }}
                        className={`flex flex-col ${
                          msg.sender === 'customer' ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`max-w-[90%] rounded-2xl p-3 text-xs leading-relaxed space-y-1.5 ${
                            msg.sender === 'customer'
                              ? 'bg-[#005C4B] text-white rounded-br-xs'
                              : 'bg-[#202C33] text-slate-100 rounded-bl-xs border border-slate-700/70'
                          }`}
                        >
                          <div className="text-[10px] font-mono text-emerald-300 font-semibold">
                            {msg.sender === 'customer'
                              ? '📲 Pedido enviado por el cliente (1 clic):'
                              : '🤖 Respuesta inmediata del negocio:'}
                          </div>
                          <div className="whitespace-pre-line">
                            {msg.text.replace(/\*/g, '')}
                          </div>
                          <div className="flex items-center justify-end gap-1 text-[10px] text-slate-300/80 pt-0.5">
                            <span>{msg.time}</span>
                            <CheckCheck className="h-3.5 w-3.5 text-sky-400" />
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {isBotTyping && (
                    <div className="inline-flex items-center gap-2 rounded-2xl bg-[#202C33] px-3.5 py-2 text-xs text-emerald-300 self-start">
                      <Sparkles className="h-3.5 w-3.5 animate-spin" />
                      <span>Respondiendo automáticamente al cliente...</span>
                    </div>
                  )}
                </div>

                {/* Pie del simulador móvil */}
                <div className="rounded-b-[28px] bg-[#1F2C34] px-4 py-3 flex items-center justify-between gap-2 text-[11px] text-slate-300 border-t border-slate-800">
                  <span>Cero preguntas sueltas · Datos completos</span>
                  <button
                    type="button"
                    onClick={() => setActiveSimulatorMode('auto_builder')}
                    className="text-cyan-300 font-semibold hover:underline cursor-pointer"
                  >
                    Ir al Auto-Builder →
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* MODO 2: WHATSAPP AUTO-BUILDER DE PLANTILLAS DE CONVERSIÓN POR GIRO */}
        {activeSimulatorMode === 'auto_builder' && (
          <motion.div
            variants={reveal.cardItem}
            className="rounded-3xl bg-[#F8FAFC] text-[#0A0F1D] p-5 sm:p-8 border border-slate-200 will-change-transform"
          >
            <WhatsappAutoBuilder
              config={config}
              leads={leads}
              onSaveTemplateToPlaybook={onSaveTemplateToPlaybook}
            />
          </motion.div>
        )}

        {/* Cinta inferior de acceso rápido al Panel Administrativo */}
        <motion.div
          variants={reveal.fadeUpItem}
          className="rounded-2xl bg-slate-900/90 border border-slate-800 px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-300"
        >
          <div className="flex items-center gap-2.5">
            <Zap className="h-4 w-4 text-cyan-400 shrink-0" />
            <span>
              <strong>Tip para administradores:</strong> Esta herramienta también está integrada dentro del <strong>Panel Administrativo (Pestaña 8: WhatsApp Auto-Builder)</strong> conectada en vivo con tu lista de prospectos del CRM.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenAdminBuilder}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-semibold transition-colors cursor-pointer shrink-0"
          >
            Abrir en Panel Administrativo
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
});
