import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  MessageCircle,
  RefreshCw,
  Send,
  ShieldAlert,
  Star,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { VoiceDictationButton } from './VoiceDictationButton.tsx';

interface GoogleExpertMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode?: 'LIVE_AI' | 'DEMO_FALLBACK';
  suggestedFollowUps?: string[];
}

export interface NexoGoogleMapsExpertPanelProps {
  initialAiMode: 'LIVE_AI' | 'DEMO_FALLBACK';
  officialWhatsapp: string;
  onApplySummaryToLeadForm: (prefill: {
    businessType: string;
    interestedSolution: string;
    needDescription: string;
  }) => void;
}

const INITIAL_GOOGLE_EXPERT_MESSAGE: GoogleExpertMessage = {
  id: 'google-expert-welcome',
  role: 'assistant',
  content:
    'Hola, soy el **Experto en Google** de NEXO DIGITAL MEXICALI.\n\nTe ayudo a entender cómo funciona tu **Perfil de Negocio de Google** para aparecer en Google Maps y en búsquedas locales en Mexicali, incluso si trabajas a domicilio sin local.\n\nElige una duda rápida o cuéntame sobre tu negocio para orientarte paso a paso:',
  timestamp: 'Ahora',
  suggestedFollowUps: [
    '¿Qué es el Perfil de Negocio de Google y por qué sirve?',
    'No tengo local, voy a domicilio ¿puedo aparecer en Google Maps?',
    '¿Cómo puedo mejorar mi perfil con fotos, horarios y categoría?',
    '¿Cómo consigo reseñas y cómo ayuda el QR o chip NFC de Nexo?',
    '¿Qué prácticas pueden causar la suspensión de mi perfil?',
  ],
};

const QUICK_TOPICS: Array<{ label: string; prompt: string }> = [
  {
    label: 'Qué es y por qué sirve',
    prompt: '¿Qué es el Perfil de Negocio de Google y por qué sirve para mi negocio en Mexicali?',
  },
  {
    label: 'Negocio sin local',
    prompt: 'No tengo local físico porque voy a domicilio en Mexicali. ¿Puedo aparecer en Google Maps?',
  },
  {
    label: 'Mejorar mi perfil',
    prompt: '¿Cómo puedo mejorar mi Perfil de Negocio de Google (categoría, fotos, horarios y publicaciones)?',
  },
  {
    label: 'Reseñas con QR o NFC',
    prompt: '¿Cómo consigo y respondo reseñas, y cómo ayuda el QR o chip NFC de Nexo?',
  },
  {
    label: 'Evitar suspensiones',
    prompt: '¿Qué prácticas pueden causar que Google suspenda mi perfil de negocio?',
  },
];

function formatWhatsappDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '526862813710';
  if (digits.length === 10) return `52${digits}`;
  return digits;
}

function getCurrentTimeLabel(): string {
  return new Date().toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function buildClientEmergencyDemoReply(userText: string): string {
  const lower = userText.toLowerCase();
  const closing =
    'Si deseas que NEXO DIGITAL MEXICALI te ayude a configurar tu perfil correctamente, deja tus datos en el formulario o escríbenos al WhatsApp oficial de Nexo aquí en la app.';

  if (lower.includes('sin local') || lower.includes('domicilio')) {
    return `Sí, un negocio sin local físico también puede aparecer en Google Maps.\n\nSi vas al cliente a domicilio, puedes ocultar tu dirección y mostrar únicamente tus zonas de servicio en Mexicali. Recuerda que estos requisitos dependen de las políticas de Google y pueden cambiar, por lo que conviene confirmarlos en la ayuda oficial de Google.\n\n${closing}`;
  }
  if (lower.includes('suspensi') || lower.includes('suspend') || lower.includes('falsa')) {
    return `Usar direcciones falsas, oficinas virtuales o meter palabras clave en el nombre del negocio puede causar la suspensión del perfil.\n\nLo correcto es usar tu nombre comercial real y datos verificables. Como las políticas de Google pueden cambiar, conviene verificarlas en la ayuda oficial de Google.\n\n${closing}`;
  }
  if (lower.includes('precio') || lower.includes('costo') || lower.includes('cuánto') || lower.includes('cuanto')) {
    return `Los costos de configuración los confirma directamente Nexo por WhatsApp para darte información precisa según lo que necesite tu negocio.\n\n${closing}`;
  }
  if (lower.includes('reseña') || lower.includes('resena') || lower.includes('nfc') || lower.includes('qr')) {
    return `El QR o chip NFC de Nexo facilita que tus clientes abran directo tu enlace de reseñas en Google sin tener que buscarte manualmente.\n\nAdemás, responder cada reseña con amabilidad y claridad fortalece la confianza de quienes te encuentran en Google Maps.\n\n${closing}`;
  }
  return `El Perfil de Negocio de Google permite que las personas en Mexicali encuentren tu información básica en Google Maps: qué ofreces, horarios, fotos, zonas de atención y reseñas.\n\nNo se pueden garantizar posiciones ni cantidad de clientes, pero tener tu perfil completo, veraz y actualizado facilita que te contacten.\n\n${closing}`;
}

function renderFormattedMessage(content: string): React.ReactNode {
  const lines = content.split('\n');
  return (
    <div className="space-y-2">
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={`sp-${lineIdx}`} className="h-0.5" />;
        }

        const isBullet =
          trimmed.startsWith('- ') ||
          trimmed.startsWith('• ') ||
          trimmed.startsWith('* ');
        const cleanLine = isBullet ? trimmed.slice(2) : line;

        const parts = cleanLine.split(/(\*\*[^*]+\*\*)/g);
        const renderedParts = parts.map((part, partIdx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
              <strong key={`b-${lineIdx}-${partIdx}`} className="font-semibold text-white">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={`t-${lineIdx}-${partIdx}`}>{part}</React.Fragment>;
        });

        if (isBullet) {
          return (
            <div key={`li-${lineIdx}`} className="flex items-start gap-2 pl-1">
              <span aria-hidden="true" className="text-cyan-400 mt-0.5 shrink-0">
                ·
              </span>
              <span className="leading-relaxed">{renderedParts}</span>
            </div>
          );
        }

        return (
          <p key={`p-${lineIdx}`} className="leading-relaxed">
            {renderedParts}
          </p>
        );
      })}
    </div>
  );
}

export const NexoGoogleMapsExpertPanel: React.FC<NexoGoogleMapsExpertPanelProps> = React.memo(
  ({ initialAiMode, officialWhatsapp, onApplySummaryToLeadForm }) => {
    const prefersReducedMotion = useReducedMotion();
    const [messages, setMessages] = useState<GoogleExpertMessage[]>([
      INITIAL_GOOGLE_EXPERT_MESSAGE,
    ]);
    const [inputText, setInputText] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [connectionMode, setConnectionMode] = useState<'LIVE_AI' | 'DEMO_FALLBACK'>(
      initialAiMode
    );
    const [activeWhatsapp, setActiveWhatsapp] = useState(officialWhatsapp);
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const abortControllerRef = useRef<AbortController | null>(null);

    useEffect(() => {
      setActiveWhatsapp(officialWhatsapp);
    }, [officialWhatsapp]);

    useEffect(() => {
      return () => {
        abortControllerRef.current?.abort();
      };
    }, []);

    useEffect(() => {
      const el = scrollContainerRef.current;
      if (!el) return;
      el.scrollTo({
        top: el.scrollHeight,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }, [messages, isSending, prefersReducedMotion]);

    const userTurns = useMemo(
      () => messages.filter((m) => m.role === 'user'),
      [messages]
    );
    const hasInteracted = userTurns.length > 0;

    const whatsappHref = useMemo(() => {
      const digits = formatWhatsappDigits(activeWhatsapp);
      const lastUserQuestion = userTurns[userTurns.length - 1]?.content;
      const prefilledText = lastUserQuestion
        ? `Hola NEXO DIGITAL MEXICALI, usé el Experto en Google en su app y quiero ayuda para configurar mi Perfil de Negocio en Google Maps. Mi duda principal fue: "${lastUserQuestion.slice(0, 180)}"`
        : 'Hola NEXO DIGITAL MEXICALI, quiero que me ayuden a configurar mi Perfil de Negocio en Google Maps.';
      return `https://wa.me/${digits}?text=${encodeURIComponent(prefilledText)}`;
    }, [activeWhatsapp, userTurns]);

    const handleResetConversation = () => {
      abortControllerRef.current?.abort();
      setIsSending(false);
      setInputText('');
      setMessages([INITIAL_GOOGLE_EXPERT_MESSAGE]);
    };

    const handleApplyToLeadForm = () => {
      const userQuestionsSummary = userTurns
        .slice(-3)
        .map((m) => m.content)
        .join(' | ');
      onApplySummaryToLeadForm({
        businessType: 'Negocio local en Mexicali',
        interestedSolution: 'Configuración de Perfil de Negocio en Google Maps',
        needDescription: userQuestionsSummary
          ? `Consulta desde Experto en Google: ${userQuestionsSummary}`
          : 'Quiero apoyo de NEXO DIGITAL MEXICALI para configurar o mejorar mi Perfil de Negocio en Google Maps.',
      });
    };

    const sendQuestion = async (rawQuestion: string) => {
      const trimmed = rawQuestion.trim();
      if (!trimmed || isSending) return;

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const userMsg: GoogleExpertMessage = {
        id: `gm-user-${Date.now()}`,
        role: 'user',
        content: trimmed,
        timestamp: getCurrentTimeLabel(),
      };

      const assistantMsgId = `gm-assistant-${Date.now() + 1}`;
      const placeholderAssistant: GoogleExpertMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        timestamp: getCurrentTimeLabel(),
      };

      const historyPayload = messages
        .filter((m) => m.id !== INITIAL_GOOGLE_EXPERT_MESSAGE.id && m.content.trim())
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content }));

      setMessages((prev) => [...prev, userMsg, placeholderAssistant]);
      setInputText('');
      setIsSending(true);

      const timeoutId = window.setTimeout(() => controller.abort(), 16000);

      try {
        const response = await fetch('/api/nexo-google-maps/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            history: historyPayload,
            stream: true,
          }),
          signal: controller.signal,
        });

        const contentType = response.headers.get('content-type') || '';

        if (response.ok && contentType.includes('text/event-stream') && response.body) {
          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          let accumulated = '';
          let receivedDone = false;

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });

            const events = buffer.split('\n\n');
            buffer = events.pop() || '';

            for (const rawEvent of events) {
              const dataLine = rawEvent
                .split('\n')
                .find((line) => line.startsWith('data: '));
              if (!dataLine) continue;

              try {
                const parsed = JSON.parse(dataLine.slice(6)) as {
                  type?: 'delta' | 'replace' | 'done';
                  text?: string;
                  reply?: string;
                  mode?: 'LIVE_AI' | 'DEMO_FALLBACK';
                  suggestedFollowUps?: string[];
                  officialWhatsapp?: string;
                };

                if (parsed.type === 'delta' && parsed.text) {
                  accumulated += parsed.text;
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantMsgId ? { ...m, content: accumulated } : m
                    )
                  );
                } else if (parsed.type === 'replace' && parsed.text) {
                  accumulated = parsed.text;
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantMsgId ? { ...m, content: accumulated } : m
                    )
                  );
                } else if (parsed.type === 'done') {
                  receivedDone = true;
                  const finalReply = (parsed.reply || accumulated).trim();
                  const finalMode = parsed.mode || 'LIVE_AI';
                  setConnectionMode(finalMode);
                  if (parsed.officialWhatsapp) {
                    setActiveWhatsapp(parsed.officialWhatsapp);
                  }
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantMsgId
                        ? {
                            ...m,
                            content: finalReply || buildClientEmergencyDemoReply(trimmed),
                            mode: finalMode,
                            suggestedFollowUps: parsed.suggestedFollowUps,
                          }
                        : m
                    )
                  );
                }
              } catch {
                // Ignorar líneas incompletas del stream SSE
              }
            }
          }

          if (!receivedDone && accumulated.trim()) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId ? { ...m, content: accumulated.trim() } : m
              )
            );
          } else if (!receivedDone && !accumulated.trim()) {
            throw new Error('EMPTY_SSE_STREAM');
          }
        } else if (response.ok) {
          const data = (await response.json()) as {
            reply?: string;
            mode?: 'LIVE_AI' | 'DEMO_FALLBACK';
            suggestedFollowUps?: string[];
            officialWhatsapp?: string;
          };
          const finalMode = data.mode || 'DEMO_FALLBACK';
          setConnectionMode(finalMode);
          if (data.officialWhatsapp) {
            setActiveWhatsapp(data.officialWhatsapp);
          }
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    content: data.reply || buildClientEmergencyDemoReply(trimmed),
                    mode: finalMode,
                    suggestedFollowUps: data.suggestedFollowUps,
                  }
                : m
            )
          );
        } else {
          throw new Error(`HTTP_${response.status}`);
        }
      } catch {
        setConnectionMode('DEMO_FALLBACK');
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  content: buildClientEmergencyDemoReply(trimmed),
                  mode: 'DEMO_FALLBACK',
                  suggestedFollowUps: [
                    'No tengo local, voy a domicilio ¿puedo aparecer?',
                    '¿Cómo consigo reseñas con QR o chip NFC?',
                    '¿Qué prácticas pueden causar suspensión?',
                  ],
                }
              : m
          )
        );
      } finally {
        window.clearTimeout(timeoutId);
        setIsSending(false);
      }
    };

    const lastMessage = messages[messages.length - 1];

    return (
      <motion.div
        key="tab-google-maps"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        {/* Columna izquierda: guía clara de temas del Experto en Google */}
        <div className="lg:col-span-4 rounded-2xl bg-slate-900 border border-slate-800 p-6 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-400 font-medium">
                <span>Experto en Google</span>
                <span aria-hidden="true">·</span>
                <span>Mexicali, B.C.</span>
                <span aria-hidden="true">·</span>
                <span>
                  {connectionMode === 'LIVE_AI' ? 'IA conectada' : 'Modo demostración'}
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-white tracking-tight text-balance">
                Cómo aparecer en Google Maps con tu Perfil de Negocio
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Orientación clara y sin tecnicismos para dueños de negocios en Mexicali, con local o a domicilio.
              </p>
            </div>

            <div className="border-t border-slate-800 pt-4 space-y-3">
              <p className="text-xs font-medium text-slate-400">
                Temas que puedes consultar ahora
              </p>
              <div className="space-y-2.5 text-sm text-slate-200">
                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>Negocios con local y negocios a domicilio sin local</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>Categoría, descripción, servicios, fotos, horarios y publicaciones</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Star className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>Cómo pedir y responder reseñas usando QR o chip NFC de Nexo</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>Prácticas que pueden causar suspensión del perfil</span>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-4 space-y-2.5">
              <p className="text-xs font-medium text-slate-400">
                Consultas rápidas
              </p>
              <div className="flex flex-col gap-2">
                {QUICK_TOPICS.map((topic) => (
                  <button
                    key={topic.label}
                    type="button"
                    disabled={isSending}
                    onClick={() => void sendQuestion(topic.prompt)}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-xs font-medium text-slate-200 hover:text-white transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-between gap-2 min-h-[42px]"
                  >
                    <span className="truncate">{topic.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed border-t border-slate-800 pt-4">
            Nunca compartas tu contraseña ni códigos de verificación de Google. Las políticas de Google pueden cambiar y conviene validarlas en su ayuda oficial.
          </p>
        </div>

        {/* Columna derecha: conversación independiente + cierre hacia formulario o WhatsApp */}
        <div className="lg:col-span-8 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col overflow-hidden min-h-[560px]">
          {/* Barra superior limpia de conversación */}
          <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-display text-sm sm:text-base font-bold text-white truncate">
                Experto en Google · NEXO DIGITAL MEXICALI
              </div>
              <div className="text-xs text-slate-400 flex flex-wrap items-center gap-1.5">
                <span>Perfil de Negocio de Google</span>
                <span aria-hidden="true">·</span>
                <span>
                  {connectionMode === 'LIVE_AI'
                    ? 'Respuesta en vivo'
                    : 'Modo demostración activo'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleResetConversation}
              className="px-3 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-300 hover:text-white transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Nueva consulta</span>
            </button>
          </div>

          {/* Historial de mensajes */}
          <div
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto px-5 py-5 space-y-4 max-h-[440px]"
          >
            <AnimatePresence initial={false}>
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const isStreamingPlaceholder =
                  !isUser && !msg.content && isSending;

                return (
                  <motion.div
                    key={msg.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3.5 text-sm ${
                        isUser
                          ? 'bg-[#0284C7] text-white'
                          : 'bg-slate-950 border border-slate-800 text-slate-200'
                      }`}
                    >
                      {isStreamingPlaceholder ? (
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span>Preparando orientación...</span>
                        </div>
                      ) : (
                        renderFormattedMessage(msg.content)
                      )}

                      <div
                        className={`mt-2 flex items-center gap-2 text-[11px] ${
                          isUser ? 'text-sky-100/80 justify-end' : 'text-slate-500'
                        }`}
                      >
                        <span>{msg.timestamp}</span>
                        {!isUser && msg.mode === 'DEMO_FALLBACK' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Modo demostración</span>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Sugerencias rápidas tras la última respuesta */}
            {!isSending &&
              lastMessage?.role === 'assistant' &&
              lastMessage.suggestedFollowUps &&
              lastMessage.suggestedFollowUps.length > 0 && (
                <div className="pt-1 flex flex-wrap gap-2">
                  {lastMessage.suggestedFollowUps.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => void sendQuestion(suggestion)}
                      className="px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-xs text-slate-300 hover:text-white transition-colors text-left cursor-pointer min-h-[40px]"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
          </div>

          {/* Barra de escritura + dictado por voz */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion(inputText);
            }}
            className="px-5 py-4 border-t border-slate-800 bg-slate-950/60 flex flex-wrap sm:flex-nowrap items-center gap-2.5"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isSending}
              placeholder="Escribe tu duda sobre Google Maps o tu negocio en Mexicali..."
              className="flex-1 min-w-[200px] rounded-xl bg-slate-950 border border-slate-700 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none disabled:opacity-60 min-h-[44px]"
            />
            <VoiceDictationButton
              variant="dark"
              label="Hablar"
              disabled={isSending}
              onTranscript={(dictated) => {
                setInputText('');
                void sendQuestion(dictated);
              }}
            />
            <button
              type="submit"
              disabled={isSending || !inputText.trim()}
              className="px-5 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              <span>Enviar</span>
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>

          {/* Cierre comercial claro: dejar datos en el formulario o escribir por WhatsApp oficial */}
          <div
            className={`px-5 py-4 border-t transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              hasInteracted
                ? 'border-cyan-500/40 bg-cyan-950/20'
                : 'border-slate-800 bg-slate-950/80'
            }`}
          >
            <div className="space-y-0.5 max-w-md">
              <div className="text-sm font-semibold text-white">
                ¿Quieres que Nexo configure tu Perfil de Negocio en Google?
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Deja tus datos en el formulario o escríbenos por el WhatsApp oficial de Nexo ({activeWhatsapp}) para confirmar alcance y costos.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleApplyToLeadForm}
                className="px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                <span>Dejar datos en el formulario</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 hover:text-white text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>WhatsApp oficial</span>
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }
);

NexoGoogleMapsExpertPanel.displayName = 'NexoGoogleMapsExpertPanel';
