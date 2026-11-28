import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bot,
  CheckCircle2,
  Clock,
  Lightbulb,
  MessageCircle,
  Send,
  Sparkles,
  TrendingUp,
  User,
} from 'lucide-react';
import type { DemoBusinessConfig, DemoCatalogItem } from '../types/nexo';

interface DemoBusinessAiWidgetProps {
  demo: DemoBusinessConfig;
  variant?: 'phone' | 'modal';
  onSelectRecommendedItem: (item: DemoCatalogItem, lastQuestion?: string) => void;
  onRequestAiForMyBusiness?: (demoName: string) => void;
}

interface DemoChatTurn {
  id: string;
  role: 'customer' | 'business_ai';
  text: string;
  recommendedItem?: DemoCatalogItem;
  ownerInsight?: string;
}

function getInitialPresetsForDemo(demo: DemoBusinessConfig): string[] {
  if (demo.id === 'auto') {
    return [
      'Mi Pick-up deja de enfriar en los semáforos, ¿qué revisión me recomiendas?',
      '¿Cuánto cuesta el servicio de frenos cerámicos y cuánto tardan?',
      '¿En qué horario reciben autos y dónde están ubicados en Mexicali?',
    ];
  }
  if (demo.id === 'floreria') {
    return [
      '¿Qué arreglo de rosas me recomiendas para aniversario hoy?',
      '¿Tienen entrega hoy en Zona Dorada o Col. Nueva con unidad refrigerada?',
      '¿Tienen orquídeas para oficina o regalo corporativo?',
    ];
  }
  if (demo.id === 'cake') {
    return [
      '¿Qué pastel tienen listo hoy para recoger en mostrador (Pick-Up)?',
      'Busco cotizar un pastel para evento de 50 personas en Mexicali',
      '¿Sus empaques aguantan el traslado con el calor de Mexicali?',
    ];
  }
  return [
    'How much is laser teeth whitening in USD and how close to Garita Centro?',
    '¿Qué incluye la limpieza dental ultrasónica y tienen cita hoy?',
    'Do you offer Zirconia crowns or dental implants for US patients?',
  ];
}

function getInitialGreetingForDemo(demo: DemoBusinessConfig): DemoChatTurn {
  const firstItem = demo.catalog?.[0];

  if (demo.id === 'auto') {
    return {
      id: 'welcome-auto',
      role: 'business_ai',
      text: `¡Hola! Soy el Asistente IA 24/7 de ${demo.name}. Puedo orientarte sobre fallas de A/C automotriz, frenos o suspensión en Mexicali, darte precios de referencia y dejar lista tu cita en bahía para WhatsApp. ¿Qué síntoma presenta tu vehículo?`,
      recommendedItem: firstItem,
      ownerInsight:
        'Ejemplo para el dueño del taller: Tu asistente IA filtra el síntoma del auto, informa el costo de revisión y te entrega la cita lista en WhatsApp sin interrumpir a tus mecánicos.',
    };
  }
  if (demo.id === 'floreria') {
    return {
      id: 'welcome-floreria',
      role: 'business_ai',
      text: `¡Hola! Bienvenido a ${demo.name}. Soy su asistente virtual y puedo recomendarte el arreglo ideal según la ocasión, confirmar cobertura de envío refrigerado en tu colonia de Mexicali y pre-armar tu pedido con dedicatoria. ¿Qué ocasión celebras hoy?`,
      recommendedItem: firstItem,
      ownerInsight:
        'Ejemplo para el dueño de florería/boutique: La IA recomienda arreglos del catálogo a cualquier hora, resuelve dudas de envío por colonia y pasa al cliente directo a escribir su tarjeta dedicatoria.',
    };
  }
  if (demo.id === 'cake') {
    return {
      id: 'welcome-cake',
      role: 'business_ai',
      text: `¡Hola! Soy el asistente virtual de ${demo.name}. Te ayudo a consultar qué postres tenemos listos hoy en vitrina para Pick-Up rápido o a elegir el pastel ideal para tu evento en Mexicali. ¿Para cuántas personas buscas tu postre?`,
      recommendedItem: firstItem,
      ownerInsight:
        'Ejemplo para reposterías y restaurantes: Evita perder ventas por tardar en contestar WhatsApp; la IA informa disponibilidad, porciones y empaque térmico al instante.',
    };
  }
  return {
    id: 'welcome-med',
    role: 'business_ai',
    text: `¡Hola! / Hello! Soy el asistente bilingüe (ES/EN) de ${demo.name}. Puedo informarte sobre tratamientos dentales, precios estimados en MXN y USD, ubicación a 5 min de Garita Centro y agendar tu valoración por WhatsApp. ¿En qué tratamiento podemos ayudarte hoy?`,
    recommendedItem: firstItem,
    ownerInsight:
      'Ejemplo para clínicas y consultorios fronterizos: Atiende pacientes de Mexicali, Calexico y Yuma 24/7 en Español o Inglés con precios claros en MXN/USD antes de confirmar cita.',
  };
}

export const DemoBusinessAiWidget: React.FC<DemoBusinessAiWidgetProps> = ({
  demo,
  variant = 'modal',
  onSelectRecommendedItem,
  onRequestAiForMyBusiness,
}) => {
  const [turns, setTurns] = useState<DemoChatTurn[]>([
    getInitialGreetingForDemo(demo),
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>(
    getInitialPresetsForDemo(demo)
  );
  const [lastCustomerQuestion, setLastCustomerQuestion] = useState('');

  useEffect(() => {
    setTurns([getInitialGreetingForDemo(demo)]);
    setSuggestions(getInitialPresetsForDemo(demo));
    setInput('');
    setLastCustomerQuestion('');
  }, [demo.id, demo.name]);

  const findSmartCatalogItem = (queryText: string): DemoCatalogItem | undefined => {
    const catalog = demo.catalog || [];
    if (catalog.length === 0) return undefined;
    const lower = queryText.toLowerCase();
    for (const item of catalog) {
      const itemText = `${item.name} ${item.category} ${item.description} ${item.tag}`.toLowerCase();
      if ((lower.includes('a/c') || lower.includes('enfr') || lower.includes('aire')) && itemText.includes('a/c')) {
        return item;
      }
      if ((lower.includes('freno') || lower.includes('balata')) && itemText.includes('freno')) {
        return item;
      }
      if ((lower.includes('rosa') || lower.includes('aniversario')) && itemText.includes('rosa')) {
        return item;
      }
      if ((lower.includes('orquídea') || lower.includes('orquidea') || lower.includes('corporativ')) && itemText.includes('orqu')) {
        return item;
      }
      if ((lower.includes('evento') || lower.includes('50') || lower.includes('boda')) && itemText.includes('evento')) {
        return item;
      }
      if ((lower.includes('whiten') || lower.includes('blanquea') || lower.includes('laser')) && (itemText.includes('whiten') || itemText.includes('blanquea'))) {
        return item;
      }
      if ((lower.includes('implant') || lower.includes('crown') || lower.includes('zirconia')) && (itemText.includes('implant') || itemText.includes('zirconia') || itemText.includes('corona'))) {
        return item;
      }
    }
    return catalog[0];
  };

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

    const customerTurn: DemoChatTurn = {
      id: `cust-${Date.now()}`,
      role: 'customer',
      text: trimmed,
    };

    setTurns((prev) => [...prev, customerTurn]);
    setLastCustomerQuestion(trimmed);
    setInput('');
    setIsLoading(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 4800);

    try {
      const response = await fetch('/api/demo-ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          demoId: demo.id,
          message: trimmed,
          customDemo: demo,
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        recommendedItemId?: string;
        ownerInsight?: string;
        suggestedFollowUps?: string[];
      };

      const matchedCatalogItem =
        (demo.catalog || []).find((c) => c.id === data.recommendedItemId) ||
        findSmartCatalogItem(trimmed);

      const aiTurn: DemoChatTurn = {
        id: `ai-${Date.now()}`,
        role: 'business_ai',
        text:
          data.reply ||
          `En ${demo.name} te recomendamos "${matchedCatalogItem?.name || 'nuestro servicio principal'}" (${matchedCatalogItem?.examplePrice || ''}). Atendemos en ${demo.fictionalLocation} (${demo.schedule}). ¿Te gustaría cargarlo con 1 clic en tu solicitud de WhatsApp?`,
        recommendedItem: matchedCatalogItem,
        ownerInsight:
          data.ownerInsight ||
          'Tu asistente IA responde al instante con precios y disponibilidad reales del catálogo y lleva al cliente a confirmar su pedido por WhatsApp.',
      };

      setTurns((prev) => [...prev, aiTurn]);
      if (data.suggestedFollowUps && data.suggestedFollowUps.length > 0) {
        setSuggestions(data.suggestedFollowUps);
      }
    } catch {
      const fallbackItem = findSmartCatalogItem(trimmed);
      setTurns((prev) => [
        ...prev,
        {
          id: `ai-fallback-${Date.now()}`,
          role: 'business_ai',
          text: `¡Con gusto! En ${demo.name} te recomendamos "${fallbackItem?.name || 'nuestro servicio principal'}" (${fallbackItem?.examplePrice || 'Precio en catálogo'}). Nuestro horario de atención es ${demo.schedule} en ${demo.fictionalLocation}. Puedes cargarlo con 1 clic abajo para enviarnos tu solicitud directa por WhatsApp.`,
          recommendedItem: fallbackItem,
          ownerInsight:
            'Tu asistente IA mantiene la atención activa 24/7 y convierte las preguntas del cliente en pedidos listos para confirmar.',
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  if (variant === 'phone') {
    return (
      <div className="space-y-2.5">
        {/* Cinta explicativa para el empresario que prueba el celular */}
        <div className="rounded-xl bg-[#0A0F1D] text-white p-2.5 border border-slate-800 flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <div className="h-6 w-6 rounded-lg bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center shrink-0 mt-0.5">
              <Bot className="h-3.5 w-3.5 text-cyan-300" />
            </div>
            <div>
              <div className="text-[10px] font-mono text-cyan-300 uppercase tracking-wider">
                EJEMPLO EN VIVO · IA DE {demo.name}
              </div>
              <p className="text-[11px] text-slate-300 leading-tight mt-0.5">
                Simula ser un cliente preguntando en esta Mini App y mira cómo la IA recomienda y arma el pedido:
              </p>
            </div>
          </div>
        </div>

        {/* Botones de preguntas rápidas de cliente */}
        <div className="flex flex-wrap gap-1">
          {suggestions.slice(0, 2).map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => void sendQuestion(q)}
              disabled={isLoading}
              className="text-left px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200/80 text-[10px] font-medium text-[#0A0F1D] transition-colors line-clamp-1"
            >
              💬 &ldquo;{q}&rdquo;
            </button>
          ))}
        </div>

        {/* Historial compacto dentro del teléfono */}
        <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
          <AnimatePresence initial={false}>
            {turns.slice(-2).map((t) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-xl p-2.5 text-[11px] leading-snug ${
                  t.role === 'customer'
                    ? 'bg-[#0284C7] text-white ml-4'
                    : 'bg-white border border-slate-200 text-slate-700 mr-2 space-y-2'
                }`}
              >
                <div className="whitespace-pre-line">
                  {t.text.replace(/\*\*/g, '')}
                </div>

                {t.role === 'business_ai' && t.recommendedItem && (
                  <div className="rounded-lg bg-slate-50 p-2 border border-slate-200/90 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[9px] font-mono text-[#0284C7] font-semibold">
                        SUGERENCIA IA DEL CATÁLOGO:
                      </div>
                      <div className="text-[11px] font-bold text-[#0A0F1D] truncate">
                        {t.recommendedItem.name}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500">
                        {t.recommendedItem.examplePrice.replace(
                          ' (Precio de ejemplo)',
                          ''
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectRecommendedItem(
                          t.recommendedItem!,
                          lastCustomerQuestion
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-[#0A0F1D] hover:bg-[#0284C7] text-white text-[10px] font-semibold shrink-0 transition-colors"
                    >
                      Elegir
                    </button>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <div className="rounded-xl bg-white border border-slate-200 p-2 text-[11px] text-slate-500 flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#0284C7] animate-spin" />
              <span>El asistente de {demo.name} está respondiendo...</span>
            </div>
          )}
        </div>

        {/* Input rápido dentro del teléfono */}
        <form onSubmit={handleFormSubmit} className="flex items-center gap-1.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Pregúntale a ${demo.name}...`}
            className="flex-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] text-[#0A0F1D] focus:border-[#0284C7] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-2.5 py-1.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white text-[11px] font-semibold inline-flex items-center justify-center shrink-0"
          >
            <Send className="h-3 w-3" />
          </button>
        </form>
      </div>
    );
  }

  // Vista completa en el modal de la Mini App
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Columna izquierda (7 cols): Simulador interactivo del Asistente IA atendiendo clientes del negocio */}
      <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 shadow-xs overflow-hidden flex flex-col">
        {/* Header del chat del negocio */}
        <div className="bg-[#0A0F1D] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center shrink-0">
              <Bot className="h-5 w-5 text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold">
                  Asistente IA de {demo.name}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-mono">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Activo 24/7
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Entrenado con el catálogo, precios, horarios y cobertura en Mexicali de este negocio
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono text-cyan-300 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
            DEMO INTERACTIVA PARA CLIENTES
          </span>
        </div>

        {/* Botones de preguntas frecuentes reales de clientes de este giro */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-3.5 space-y-2">
          <div className="text-[11px] font-mono font-semibold text-slate-500 uppercase">
            Haz clic en una pregunta típica de cliente o escribe la tuya para poner a prueba la IA:
          </div>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => void sendQuestion(q)}
                disabled={isLoading}
                className="text-left px-3 py-1.5 rounded-xl bg-white hover:bg-sky-50 border border-slate-200 hover:border-[#0284C7] text-xs font-medium text-[#0A0F1D] transition-all shadow-2xs"
              >
                💬 &ldquo;{q}&rdquo;
              </button>
            ))}
          </div>
        </div>

        {/* Ventana de conversación */}
        <div className="p-6 space-y-4 max-h-[420px] overflow-y-auto bg-slate-50/50">
          <AnimatePresence initial={false}>
            {turns.map((turn) => (
              <motion.div
                key={turn.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={`flex flex-col ${
                  turn.role === 'customer' ? 'items-end' : 'items-start'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1 px-1">
                  {turn.role === 'customer' ? (
                    <>
                      <span className="text-[11px] font-mono text-slate-500">
                        Cliente en la Mini App
                      </span>
                      <User className="h-3 w-3 text-slate-500" />
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3 w-3 text-[#0284C7]" />
                      <span className="text-[11px] font-mono font-semibold text-[#0284C7]">
                        Asistente Virtual · {demo.name}
                      </span>
                    </>
                  )}
                </div>

                <div
                  className={`max-w-xl rounded-2xl p-4 text-xs sm:text-sm leading-relaxed space-y-3 ${
                    turn.role === 'customer'
                      ? 'bg-[#0284C7] text-white rounded-br-xs'
                      : 'bg-white border border-slate-200 text-slate-700 rounded-bl-xs shadow-2xs'
                  }`}
                >
                  <div className="whitespace-pre-line">
                    {turn.text.replace(/\*\*/g, '')}
                  </div>

                  {/* Tarjeta interactiva del producto o servicio recomendado por la IA */}
                  {turn.role === 'business_ai' && turn.recommendedItem && (
                    <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/90 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="text-[10px] font-mono font-semibold text-[#0284C7]">
                          SERVICIO / PRODUCTO SUGERIDO POR LA IA:
                        </div>
                        <div className="text-sm font-bold text-[#0A0F1D]">
                          {turn.recommendedItem.name}
                        </div>
                        <div className="text-xs font-mono text-slate-600">
                          {turn.recommendedItem.examplePrice} ·{' '}
                          {turn.recommendedItem.availability}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onSelectRecommendedItem(
                            turn.recommendedItem!,
                            lastCustomerQuestion
                          )
                        }
                        className="px-3.5 py-2 rounded-xl bg-[#0A0F1D] hover:bg-[#0284C7] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Cargar en pedido de WhatsApp</span>
                      </button>
                    </div>
                  )}

                  {/* Nota pedagógica para el dueño del negocio */}
                  {turn.role === 'business_ai' && turn.ownerInsight && (
                    <div className="rounded-xl bg-amber-50/90 border border-amber-200/80 px-3 py-2 text-xs text-slate-800 flex items-start gap-2">
                      <Lightbulb className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        <strong className="font-semibold text-[#0A0F1D]">
                          Beneficio para el dueño del negocio:
                        </strong>{' '}
                        {turn.ownerInsight}
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <div className="inline-flex items-center gap-2 rounded-2xl bg-white border border-slate-200 px-4 py-3 text-xs text-slate-600">
              <Sparkles className="h-4 w-4 text-[#0284C7] animate-spin" />
              <span>
                Consultando catálogo y horarios de {demo.name}...
              </span>
            </div>
          )}
        </div>

        {/* Barra para escribir cualquier pregunta al asistente del negocio */}
        <form
          onSubmit={handleFormSubmit}
          className="p-4 bg-white border-t border-slate-200 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Escribe como si fueras un cliente de ${demo.name}...`}
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-xs sm:text-sm text-[#0A0F1D] focus:border-[#0284C7] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors shrink-0"
          >
            <Send className="h-4 w-4" />
            <span>Preguntar a la IA</span>
          </button>
        </form>
      </div>

      {/* Columna derecha (5 cols): Explicación ejecutiva para tu cliente de por qué integrar IA en su Mini App */}
      <div className="lg:col-span-5 space-y-5">
        <div className="rounded-3xl bg-[#0A0F1D] text-white p-6 sm:p-7 border border-slate-800 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-mono">
            <Sparkles className="h-3.5 w-3.5" />
            <span>¿CÓMO AYUDA ESTA IA A TU PROPIO NEGOCIO?</span>
          </div>

          <h3 className="font-display text-xl font-bold leading-snug">
            Un vendedor digital capacitado con tu catálogo que atiende 24/7 en Mexicali
          </h3>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Cuando tus clientes entran directo a la Mini App de tu negocio —escaneando tu soporte QR, acercando su teléfono a tu placa NFC en mostrador, desde Google Maps o por tu enlace directo en WhatsApp—, este asistente responde al instante sin que tengas que soltar tu trabajo.
          </p>

          <div className="space-y-3 pt-1">
            <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 flex items-start gap-3">
              <Clock className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-white">
                  1. Atiende fuera de horario (Noches y Domingos)
                </div>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Si un cliente en Mexicali busca cotizar a las 10:30 PM, la IA le responde con tus precios reales, horarios y ubicación sin hacerlo esperar al día siguiente.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 flex items-start gap-3">
              <TrendingUp className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-white">
                  2. Recomienda el servicio exacto y pre-llena WhatsApp
                </div>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  No solo platica: sugiere el producto o servicio indicado de tu catálogo y con un botón lo carga directo en el pedido de WhatsApp listo para cerrar la venta.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-white">
                  3. Se actualiza sola cuando editas tu Mini App
                </div>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Si cambias el nombre del negocio o los precios en la pestaña{' '}
                  <strong className="text-cyan-300">&ldquo;Editar en Vivo&rdquo;</strong>, esta IA aprende los cambios al instante.
                </p>
              </div>
            </div>
          </div>

          {onRequestAiForMyBusiness && (
            <button
              type="button"
              onClick={() => onRequestAiForMyBusiness(demo.name)}
              className="w-full py-3.5 px-5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
            >
              <Sparkles className="h-4 w-4" />
              <span>Quiero mi Mini App con Asistente IA integrado</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
