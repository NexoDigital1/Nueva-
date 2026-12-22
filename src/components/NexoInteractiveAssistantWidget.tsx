import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Briefcase,
  Building2,
  ExternalLink,
  Layers,
  LayoutGrid,
  Mail,
  MessageCircle,
  Radio,
  RefreshCw,
  RotateCcw,
  Send,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { PlatformConfig } from '../types/nexo.ts';
import type {
  NexoAssistantActionLink,
  NexoAssistantApiResponse,
  NexoAssistantChatMessage,
  NexoAvatarExpression,
  NexoQuickActionId,
  NexoStrategyFocus,
} from '../types/nexoAssistant.ts';
import { NexoRobotAvatar } from './NexoRobotAvatar.tsx';

interface NexoInteractiveAssistantWidgetProps {
  config: PlatformConfig;
  themeMode: 'light' | 'amoled';
  isOwnerMode?: boolean;
  onNavigateToSection: (sectionId: string) => void;
  onPrefillLeadForm: (payload: {
    recommendedSolution: string;
    summaryText: string;
  }) => void;
}

interface QuickAccessItem {
  id: NexoQuickActionId;
  label: string;
  shortPrompt: string;
  icon: React.FC<{ className?: string }>;
}

const OFFICIAL_INITIAL_GREETING =
  '¡Hola! Soy NEXO, tu asistente digital. Estoy aquí para ayudarte a descubrir todo lo que puedes hacer con nuestro ecosistema.';

const DISMISS_SESSION_KEY = 'nexo_floating_assistant_dismissed_session';
const AUDIO_FEEDBACK_MUTED_KEY = 'nexo_assistant_audio_feedback_muted';

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const inputType = (target as HTMLInputElement).type.toLowerCase();
    return ![
      'button',
      'submit',
      'reset',
      'checkbox',
      'radio',
      'range',
      'file',
      'hidden',
    ].includes(inputType);
  }
  return false;
}

const QUICK_ACCESS_ITEMS: QuickAccessItem[] = [
  {
    id: 'services',
    label: 'Conocer nuestros servicios',
    shortPrompt: 'Quiero conocer los servicios disponibles en NEXO DIGITAL.',
    icon: Briefcase,
  },
  {
    id: 'miniapps',
    label: 'Explorar nuestras mini-apps',
    shortPrompt: 'Quiero explorar cómo funcionan sus mini-apps comerciales.',
    icon: Smartphone,
  },
  {
    id: 'nfc_qr',
    label: 'Descubrir cómo funciona NFC y QR',
    shortPrompt: 'Explícame cómo funcionan las placas NFC y los códigos QR.',
    icon: Radio,
  },
  {
    id: 'ai_solutions',
    label: 'Conocer nuestras soluciones de inteligencia artificial',
    shortPrompt:
      '¿Qué soluciones de inteligencia artificial ofrecen para negocios?',
    icon: Sparkles,
  },
  {
    id: 'commercial_info',
    label: 'Solicitar información comercial',
    shortPrompt: 'Quiero solicitar información comercial para mi negocio.',
    icon: Layers,
  },
  {
    id: 'contact_team',
    label: 'Contactar con nuestro equipo',
    shortPrompt: 'Quiero contactar directamente con el equipo de NEXO DIGITAL.',
    icon: MessageCircle,
  },
];

const TENANT_PREVIEW_OPTIONS: Array<{
  tenantId: string;
  label: string;
}> = [
  { tenantId: 'nexo-digital-hq', label: 'NEXO DIGITAL (Oficial)' },
  { tenantId: 'blueprint-cafeteria', label: 'Cafetería (Aislada)' },
  { tenantId: 'blueprint-restaurante', label: 'Restaurante (Aislada)' },
  { tenantId: 'blueprint-taller', label: 'Taller (Aislada)' },
  { tenantId: 'blueprint-barberia', label: 'Barbería (Aislada)' },
  { tenantId: 'blueprint-boutique', label: 'Boutique (Aislada)' },
];

function isSafeExternalUrl(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:')
  );
}

function renderFormattedLine(line: string, lineKey: string): React.ReactNode {
  const normalized = line.replace(/^\s*\*\s+/, '• ');
  const parts = normalized.split(/(\*\*[^*]+\*\*)/g);
  return (
    <React.Fragment key={lineKey}>
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={`${lineKey}-b-${idx}`} className="font-semibold">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={`${lineKey}-t-${idx}`}>{part}</React.Fragment>;
      })}
    </React.Fragment>
  );
}

function renderFormattedMessage(content: string): React.ReactNode {
  const lines = content.split('\n');
  return lines.map((line, idx) => (
    <React.Fragment key={`line-${idx}`}>
      {renderFormattedLine(line, `line-${idx}`)}
      {idx < lines.length - 1 && '\n'}
    </React.Fragment>
  ));
}

function buildInitialMessages(
  greeting: string,
  tenantLabel?: string
): NexoAssistantChatMessage[] {
  return [
    {
      id: `nexo-welcome-${Date.now()}`,
      role: 'assistant',
      content: tenantLabel ? `[${tenantLabel}]\n${greeting}` : greeting,
      timestamp: new Date().toLocaleTimeString('es-MX', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      expression: 'greeting',
      sourceMode: 'verified_kb',
    },
  ];
}

export const NexoInteractiveAssistantWidget: React.FC<
  NexoInteractiveAssistantWidgetProps
> = ({
  config,
  themeMode,
  isOwnerMode = false,
  onNavigateToSection,
  onPrefillLeadForm,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isDark = themeMode === 'amoled';

  const [isOpen, setIsOpen] = useState(false);
  const [activeTenantId, setActiveTenantId] = useState<string>('nexo-digital-hq');
  const [activeTenantName, setActiveTenantName] = useState<string>(
    config.brandName || 'NEXO DIGITAL MEXICALI'
  );
  const [strategyFocus, setStrategyFocus] =
    useState<NexoStrategyFocus>('nexo-growth');
  const [showQuickMenu, setShowQuickMenu] = useState(true);
  const [showTenantSwitcher, setShowTenantSwitcher] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(AUDIO_FEEDBACK_MUTED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [avatarExpression, setAvatarExpression] =
    useState<NexoAvatarExpression>('greeting');
  const [messages, setMessages] = useState<NexoAssistantChatMessage[]>(() =>
    buildInitialMessages(OFFICIAL_INITIAL_GREETING)
  );
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [lastFailedRequest, setLastFailedRequest] = useState<{
    message: string;
    quickActionId?: NexoQuickActionId;
  } | null>(null);
  const [hasUnreadHint, setHasUnreadHint] = useState(true);
  const [isDismissedForVisit, setIsDismissedForVisit] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(DISMISS_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [isInNexoAiSection, setIsInNexoAiSection] = useState(false);
  const [isUserTyping, setIsUserTyping] = useState(false);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [hasExternalDialogOpen, setHasExternalDialogOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const settingsMenuRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const isAudioMutedRef = useRef<boolean>(isAudioMuted);

  useEffect(() => {
    isAudioMutedRef.current = isAudioMuted;
  }, [isAudioMuted]);

  const playAudioFeedback = (
    kind: 'send' | 'receive' | 'error' | 'unmute',
    forcePlay = false
  ) => {
    if (!forcePlay && isAudioMutedRef.current) return;
    try {
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioContextCtor) return;
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioContextCtor();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      const now = ctx.currentTime;
      const playTone = (
        freqStart: number,
        freqEnd: number,
        startOffset: number,
        duration: number,
        peakGain: number
      ) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freqStart, now + startOffset);
        osc.frequency.exponentialRampToValueAtTime(
          freqEnd,
          now + startOffset + duration
        );
        gain.gain.setValueAtTime(0.0001, now + startOffset);
        gain.gain.linearRampToValueAtTime(peakGain, now + startOffset + 0.012);
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          now + startOffset + duration
        );
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + duration + 0.02);
      };

      if (kind === 'send') {
        playTone(520, 660, 0, 0.075, 0.045);
      } else if (kind === 'receive') {
        playTone(587.33, 659.25, 0, 0.08, 0.045);
        playTone(783.99, 880, 0.065, 0.11, 0.05);
      } else if (kind === 'error') {
        playTone(280, 220, 0, 0.12, 0.04);
      } else if (kind === 'unmute') {
        playTone(660, 880, 0, 0.085, 0.045);
      }
    } catch {
      // Ignorar si el navegador bloquea Web Audio
    }
  };

  const handleToggleAudioMute = () => {
    setIsAudioMuted((prev) => {
      const nextMuted = !prev;
      isAudioMutedRef.current = nextMuted;
      try {
        window.localStorage.setItem(
          AUDIO_FEEDBACK_MUTED_KEY,
          nextMuted ? '1' : '0'
        );
      } catch {
        // Ignorar si localStorage no está disponible
      }
      if (!nextMuted) {
        playAudioFeedback('unmute', true);
      }
      return nextMuted;
    });
  };

  // Cerrar el menú desplegable de configuración al hacer clic fuera
  useEffect(() => {
    if (!showSettingsMenu) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (
        settingsMenuRef.current &&
        target &&
        !settingsMenuRef.current.contains(target)
      ) {
        setShowSettingsMenu(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [showSettingsMenu]);

  // Limpiar AudioContext al desmontar
  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close();
      }
    };
  }, []);

  // Ocultar automáticamente la burbuja cuando el usuario está dentro de NEXO AI (en cualquier modo, incluido Experto en Google)
  useEffect(() => {
    let observer: IntersectionObserver | null = null;
    let rafId = 0;

    const attachObserver = () => {
      const nexoAiEl = document.getElementById('nexo-ai');
      if (!nexoAiEl) return false;

      const checkInitialRect = () => {
        const rect = nexoAiEl.getBoundingClientRect();
        const visible = rect.top < window.innerHeight && rect.bottom > 0;
        setIsInNexoAiSection(visible);
      };
      checkInitialRect();

      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            setIsInNexoAiSection(entry.isIntersecting);
          }
        },
        { threshold: [0, 0.02] }
      );
      observer.observe(nexoAiEl);
      return true;
    };

    if (!attachObserver()) {
      rafId = window.requestAnimationFrame(() => {
        attachObserver();
      });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, []);

  // Ocultar automáticamente la burbuja cuando el usuario está escribiendo o el teclado móvil está abierto
  useEffect(() => {
    let blurTimer: number | null = null;

    const handleFocusIn = (e: FocusEvent) => {
      if (isEditableTarget(e.target)) {
        if (blurTimer !== null) {
          window.clearTimeout(blurTimer);
          blurTimer = null;
        }
        setIsUserTyping(true);
      }
    };

    const handleFocusOut = () => {
      if (blurTimer !== null) window.clearTimeout(blurTimer);
      blurTimer = window.setTimeout(() => {
        setIsUserTyping(isEditableTarget(document.activeElement));
      }, 180);
    };

    const handleViewportResize = () => {
      const vv = window.visualViewport;
      if (!vv) return;
      const keyboardLikelyOpen = window.innerHeight - vv.height > 140;
      setIsKeyboardOpen(keyboardLikelyOpen);
    };

    document.addEventListener('focusin', handleFocusIn, true);
    document.addEventListener('focusout', handleFocusOut, true);
    window.visualViewport?.addEventListener('resize', handleViewportResize);

    return () => {
      if (blurTimer !== null) window.clearTimeout(blurTimer);
      document.removeEventListener('focusin', handleFocusIn, true);
      document.removeEventListener('focusout', handleFocusOut, true);
      window.visualViewport?.removeEventListener('resize', handleViewportResize);
    };
  }, []);

  // Ocultar automáticamente la burbuja si hay otro modal o chat abierto en la app (ej. demos interactivos)
  useEffect(() => {
    const checkDialogs = () => {
      const externalDialogs = document.querySelectorAll(
        '[role="dialog"]:not([data-nexo-floating-dialog="true"])'
      );
      setHasExternalDialogOpen(externalDialogs.length > 0);
    };

    checkDialogs();
    const mutationObserver = new MutationObserver(checkDialogs);
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => mutationObserver.disconnect();
  }, []);

  // Auto-scroll al último mensaje
  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isSending, isOpen]);

  // Cerrar con tecla Escape para accesibilidad
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showSettingsMenu) {
          setShowSettingsMenu(false);
          return;
        }
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, showSettingsMenu]);

  // Transición suave de greeting -> idle después de unos segundos
  useEffect(() => {
    if (avatarExpression === 'greeting' || avatarExpression === 'speaking') {
      const timer = window.setTimeout(() => {
        setAvatarExpression('idle');
      }, 3600);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [avatarExpression]);

  const handleOpenAssistant = () => {
    setIsOpen(true);
    setHasUnreadHint(false);
    setAvatarExpression('greeting');
    window.setTimeout(() => {
      inputRef.current?.focus();
    }, 220);
  };

  const handleDismissForVisit = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setIsDismissedForVisit(true);
    setIsOpen(false);
    try {
      window.sessionStorage.setItem(DISMISS_SESSION_KEY, '1');
    } catch {
      // Ignorar si sessionStorage no está disponible
    }
  };

  const shouldShowLauncher =
    !isOpen &&
    !isDismissedForVisit &&
    !isInNexoAiSection &&
    !isUserTyping &&
    !isKeyboardOpen &&
    !hasExternalDialogOpen;

  const handleSwitchTenant = async (nextTenantId: string) => {
    setActiveTenantId(nextTenantId);
    setLastFailedRequest(null);
    setAvatarExpression('thinking');
    try {
      const res = await fetch(
        `/api/nexo-assistant/knowledge?tenantId=${encodeURIComponent(
          nextTenantId
        )}`
      );
      if (res.ok) {
        const data = (await res.json()) as {
          ok: boolean;
          profile?: { displayName: string; greetingMessage: string };
        };
        if (data.ok && data.profile) {
          setActiveTenantName(data.profile.displayName);
          setMessages(
            buildInitialMessages(
              data.profile.greetingMessage,
              nextTenantId === 'nexo-digital-hq'
                ? undefined
                : data.profile.displayName
            )
          );
          setAvatarExpression('greeting');
          return;
        }
      }
    } catch {
      // Fallback limpio al nombre del selector
    }
    const found = TENANT_PREVIEW_OPTIONS.find((t) => t.tenantId === nextTenantId);
    setActiveTenantName(found?.label || 'NEXO DIGITAL MEXICALI');
    setMessages(buildInitialMessages(OFFICIAL_INITIAL_GREETING));
    setAvatarExpression('greeting');
  };

  const handleResetConversation = () => {
    setLastFailedRequest(null);
    setShowQuickMenu(true);
    setMessages(
      buildInitialMessages(
        OFFICIAL_INITIAL_GREETING,
        activeTenantId === 'nexo-digital-hq' ? undefined : activeTenantName
      )
    );
    setAvatarExpression('greeting');
  };

  const sendToAssistant = async (
    textToSend: string,
    quickActionId?: NexoQuickActionId
  ) => {
    const cleanText = textToSend.trim();
    if ((!cleanText && !quickActionId) || isSending) return;

    const nowTime = new Date().toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: NexoAssistantChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: cleanText,
      timestamp: nowTime,
    };

    const historyPayload = messages
      .filter((m) => !m.isError)
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    const streamingMsgId = `nexo-stream-${Date.now()}`;
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setShowQuickMenu(false);
    setShowSettingsMenu(false);
    setIsSending(true);
    setLastFailedRequest(null);
    setAvatarExpression('thinking');
    playAudioFeedback('send');

    const performRequest = async (useStream: boolean): Promise<Response> => {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 14000);
      try {
        return await fetch('/api/nexo-assistant/message', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(useStream
              ? { Accept: 'text/event-stream, application/json' }
              : {}),
          },
          signal: controller.signal,
          body: JSON.stringify({
            tenantId: activeTenantId,
            strategyFocus,
            message: cleanText,
            quickActionId,
            history: historyPayload,
            stream: useStream && !quickActionId,
          }),
        });
      } finally {
        window.clearTimeout(timeoutId);
      }
    };

    try {
      let response: Response;
      try {
        response = await performRequest(!quickActionId);
      } catch {
        // Reintento automático silencioso (1 vez) ante micro-cortes de red móvil 4G/5G
        await new Promise((r) => window.setTimeout(r, 450));
        response = await performRequest(false);
      }

      const contentType = response.headers.get('content-type') || '';

      // Ruta SSE Streaming en vivo (~450ms al primer texto en móvil)
      if (response.ok && contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        let inserted = false;
        let doneData: (NexoAssistantApiResponse & { type?: string }) | null = null;
        let errorData: (NexoAssistantApiResponse & { type?: string }) | null = null;

        const upsertStreamMessage = (
          content: string,
          finalData?: NexoAssistantApiResponse
        ) => {
          setMessages((prev) => {
            if (!inserted) {
              inserted = true;
              return [
                ...prev,
                {
                  id: streamingMsgId,
                  role: 'assistant',
                  content,
                  timestamp: nowTime,
                  expression: finalData?.expression || 'speaking',
                  actions: finalData?.actions || [],
                  suggestedPrompts: finalData?.suggestedPrompts || [],
                  sourceMode: finalData?.sourceMode || 'gemini_interactions',
                },
              ];
            }
            return prev.map((m) =>
              m.id === streamingMsgId
                ? {
                    ...m,
                    content,
                    expression: finalData?.expression ?? m.expression,
                    actions: finalData?.actions ?? m.actions,
                    suggestedPrompts:
                      finalData?.suggestedPrompts ?? m.suggestedPrompts,
                    sourceMode: finalData?.sourceMode ?? m.sourceMode,
                  }
                : m
            );
          });
        };

        let rafPending = false;
        const flushStreamUi = () => {
          if (rafPending) return;
          rafPending = true;
          window.requestAnimationFrame(() => {
            rafPending = false;
            if (accumulated) {
              setAvatarExpression('speaking');
              upsertStreamMessage(accumulated);
            }
          });
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split('\n\n');
          buffer = frames.pop() || '';

          for (const frame of frames) {
            const dataLine = frame
              .split('\n')
              .find((l) => l.startsWith('data: '));
            if (!dataLine) continue;
            try {
              const evt = JSON.parse(dataLine.slice(6)) as NexoAssistantApiResponse & {
                type?: 'delta' | 'done' | 'error';
                text?: string;
              };
              if (evt.type === 'delta' && evt.text) {
                accumulated += evt.text;
                flushStreamUi();
              } else if (evt.type === 'done') {
                doneData = evt;
              } else if (evt.type === 'error') {
                errorData = evt;
              }
            } catch {
              // Ignorar fragmento parcial
            }
          }
        }

        if (errorData) {
          setLastFailedRequest({ message: cleanText, quickActionId });
          setAvatarExpression('alert');
          playAudioFeedback('error');
          setMessages((prev) => [
            ...prev.filter((m) => m.id !== streamingMsgId),
            {
              id: `nexo-err-${Date.now()}`,
              role: 'assistant',
              content:
                errorData?.reply ||
                'No pude completar la consulta en este momento. Intenta de nuevo o escríbenos por WhatsApp.',
              timestamp: nowTime,
              expression: 'alert',
              actions: errorData?.actions || [],
              suggestedPrompts: errorData?.suggestedPrompts || [],
              sourceMode: 'error',
              isError: true,
            },
          ]);
          return;
        }

        const finalText = (doneData?.reply || accumulated).trim();
        if (!finalText) {
          throw new Error('EMPTY_STREAM');
        }
        setAvatarExpression(doneData?.expression || 'speaking');
        upsertStreamMessage(finalText, doneData || undefined);
        playAudioFeedback('receive');
        return;
      }

      // Ruta JSON estándar (accesos rápidos o respaldo)
      const data = (await response.json()) as NexoAssistantApiResponse & {
        error?: string;
      };

      if (!response.ok || !data.ok) {
        const errorText =
          data.reply ||
          data.error ||
          'No pude completar la consulta en este momento. Puedes intentarlo de nuevo o contactar directamente a nuestro equipo.';
        setLastFailedRequest({ message: cleanText, quickActionId });
        setAvatarExpression('alert');
        playAudioFeedback('error');
        setMessages((prev) => [
          ...prev,
          {
            id: `nexo-err-${Date.now()}`,
            role: 'assistant',
            content: errorText,
            timestamp: nowTime,
            expression: 'alert',
            actions: data.actions || [],
            suggestedPrompts: data.suggestedPrompts || [],
            sourceMode: 'error',
            isError: true,
          },
        ]);
        return;
      }

      setAvatarExpression(data.expression || 'speaking');
      playAudioFeedback('receive');
      setMessages((prev) => [
        ...prev,
        {
          id: `nexo-msg-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          timestamp: nowTime,
          expression: data.expression || 'speaking',
          actions: data.actions || [],
          suggestedPrompts: data.suggestedPrompts || [],
          sourceMode: data.sourceMode,
        },
      ]);
    } catch {
      setLastFailedRequest({ message: cleanText, quickActionId });
      setAvatarExpression('alert');
      playAudioFeedback('error');
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== streamingMsgId),
        {
          id: `nexo-neterr-${Date.now()}`,
          role: 'assistant',
          content:
            'Parece que hubo una interrupción de red al conectar con el servidor. Verifica tu conexión e inténtalo de nuevo.',
          timestamp: nowTime,
          expression: 'alert',
          sourceMode: 'error',
          isError: true,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleActionClick = (action: NexoAssistantActionLink) => {
    if (action.type === 'scroll_section') {
      setIsOpen(false);
      onNavigateToSection(action.target);
      return;
    }
    if (action.type === 'prefill_lead') {
      setIsOpen(false);
      onPrefillLeadForm({
        recommendedSolution:
          action.prefillSolution || config.growthPackageTitle,
        summaryText:
          action.prefillSummary ||
          'Solicitud iniciada desde NEXO Asistente Digital.',
      });
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendToAssistant(inputValue);
  };

  return (
    <>
      {/* =====================================================================
          BOTÓN FLOTANTE DISCRETO DE NEXO (ESQUINA INFERIOR IZQUIERDA)
          Compacto en celular (solo robot), se oculta en NEXO AI / chats / escritura
          y cuenta con botón "×" para cerrarlo durante la visita
         ===================================================================== */}
      <div className="fixed bottom-[calc(82px+env(safe-area-inset-bottom,0px))] left-3 md:bottom-5 md:left-6 z-40 pointer-events-none flex items-end gap-2.5">
        <AnimatePresence>
          {shouldShowLauncher && (
            <motion.div
              key="nexo-floating-launcher"
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 18, scale: 0.9 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 14, scale: 0.9 }
              }
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto relative inline-flex items-center"
            >
              <button
                type="button"
                onClick={handleOpenAssistant}
                aria-label="Abrir NEXO, asistente digital interactivo"
                className={`group relative flex items-center md:gap-2.5 rounded-2xl p-1.5 md:pr-4 border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                  isDark
                    ? 'bg-[#090F1E]/95 text-white border-[#38BDF8]/45 shadow-[0_14px_34px_-8px_rgba(2,132,199,0.55)] hover:border-[#38BDF8]'
                    : 'bg-white/95 text-[#090C12] border-[#0284C7]/35 shadow-[0_14px_32px_-10px_rgba(2,132,199,0.38)] hover:border-[#0284C7]'
                } backdrop-blur-xl`}
              >
                <div className="relative">
                  <NexoRobotAvatar
                    expression={hasUnreadHint ? 'greeting' : 'idle'}
                    size="sm"
                    interactive
                  />
                  {hasUnreadHint && (
                    <span
                      aria-hidden="true"
                      className="hidden md:block absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-[#38BDF8] border-2 border-white dark:border-[#090F1E]"
                    />
                  )}
                </div>

                {/* En celular se oculta el texto largo; en tablet/escritorio se mantiene completo */}
                <div className="hidden md:block text-left leading-tight">
                  <div className="font-display text-sm font-extrabold tracking-tight flex items-center gap-1.5">
                    <span>NEXO</span>
                    <span className="text-[10px] font-mono font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                      Asistente
                    </span>
                  </div>
                  <div
                    className={`text-[11px] max-w-[144px] truncate ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    Marketing &amp; Guía MXL
                  </div>
                </div>
              </button>

              {/* Botón discreto "×" para ocultar la burbuja durante toda esta visita */}
              <button
                type="button"
                onClick={handleDismissForVisit}
                aria-label="Ocultar asistente flotante durante esta visita"
                title="Ocultar durante esta visita"
                className={`absolute -top-2 -right-2 h-6 w-6 rounded-full border flex items-center justify-center transition-colors cursor-pointer shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                  isDark
                    ? 'bg-[#0D1629] hover:bg-slate-800 text-slate-300 hover:text-white border-slate-700'
                    : 'bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 border-slate-300'
                }`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* =====================================================================
          VENTANA CONVERSACIONAL MODERNA DE NEXO (RESPONSIVE ANDROID / iOS / PC)
         ===================================================================== */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="nexo-assistant-backdrop-wrap"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-end sm:justify-start pointer-events-none p-0 sm:p-5 md:p-6"
          >
            {/* Scrim sutil en móviles para enfocar la conversación sin perder contexto */}
            <div
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
              className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px] sm:hidden pointer-events-auto"
            />

            <motion.section
              role="dialog"
              data-nexo-floating-dialog="true"
              aria-modal="true"
              aria-label="Ventana conversacional de NEXO, asistente digital de NEXO DIGITAL MEXICALI"
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 24, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 20, scale: 0.96 }
              }
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto relative z-10 w-full sm:w-[410px] h-[86dvh] sm:h-[630px] max-h-[90dvh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden border shadow-2xl ${
                isDark
                  ? 'bg-[#070C18]/98 text-slate-100 border-[#38BDF8]/40 shadow-[0_24px_60px_-15px_rgba(2,132,199,0.5)]'
                  : 'bg-white/98 text-[#090C12] border-slate-200 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.28)]'
              } backdrop-blur-xl`}
            >
              {/* Indicador táctil de hoja inferior en móvil */}
              <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
                <div
                  className={`h-1 w-10 rounded-full ${
                    isDark ? 'bg-slate-700' : 'bg-slate-300'
                  }`}
                />
              </div>

              {/* CABECERA DEL PERSONAJE NEXO */}
              <header
                className={`px-4 py-3.5 border-b flex items-center justify-between gap-3 shrink-0 ${
                  isDark
                    ? 'bg-gradient-to-r from-[#0B1426] via-[#0E1B33] to-[#0B1426] border-slate-800'
                    : 'bg-gradient-to-r from-sky-50/90 via-white to-sky-50/60 border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <NexoRobotAvatar
                    expression={avatarExpression}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <h2 className="font-display text-base font-extrabold tracking-tight shrink-0">
                        NEXO
                      </h2>
                      <span className="text-[11px] font-mono font-semibold text-[#0284C7] dark:text-[#38BDF8] truncate">
                        {activeTenantId === 'nexo-digital-hq'
                          ? '· Marketing MXL'
                          : '· Asistente'}
                      </span>
                    </div>
                    <p
                      className={`text-xs truncate ${
                        isDark ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      {activeTenantName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowQuickMenu((prev) => !prev)}
                    title="Mostrar u ocultar menú de accesos rápidos"
                    aria-label="Mostrar u ocultar menú de accesos rápidos"
                    className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                      showQuickMenu
                        ? 'bg-[#0284C7]/15 text-[#0284C7] dark:text-[#38BDF8]'
                        : isDark
                          ? 'text-slate-300 hover:bg-slate-800'
                          : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>

                  {isOwnerMode && (
                    <button
                      type="button"
                      onClick={() => setShowTenantSwitcher((prev) => !prev)}
                      title="Probar aislamiento multi-negocio para clientes"
                      aria-label="Cambiar perfil de negocio aislado"
                      className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                        showTenantSwitcher
                          ? 'bg-[#0284C7] text-white'
                          : isDark
                            ? 'text-slate-300 hover:bg-slate-800'
                            : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Building2 className="h-4 w-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleResetConversation}
                    title="Reiniciar conversación"
                    aria-label="Reiniciar conversación"
                    className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                      isDark
                        ? 'text-slate-300 hover:bg-slate-800'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>

                  {/* Menú desplegable de configuración del asistente */}
                  <div ref={settingsMenuRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setShowSettingsMenu((prev) => !prev)}
                      title="Configuración del asistente"
                      aria-label="Configuración del asistente"
                      aria-haspopup="menu"
                      aria-expanded={showSettingsMenu}
                      className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                        showSettingsMenu
                          ? 'bg-[#0284C7]/15 text-[#0284C7] dark:text-[#38BDF8]'
                          : isDark
                            ? 'text-slate-300 hover:bg-slate-800'
                            : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Settings className="h-4 w-4" />
                    </button>

                    <AnimatePresence>
                      {showSettingsMenu && (
                        <motion.div
                          key="nexo-settings-dropdown"
                          role="menu"
                          aria-label="Opciones del asistente"
                          initial={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, y: -6, scale: 0.96 }
                          }
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, y: -6, scale: 0.96 }
                          }
                          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                          className={`absolute right-0 top-full mt-2 w-64 rounded-2xl border p-2 shadow-xl z-30 ${
                            isDark
                              ? 'bg-[#0B1426] border-slate-700/90 text-slate-100 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)]'
                              : 'bg-white border-slate-200 text-slate-900 shadow-[0_18px_40px_-12px_rgba(15,23,42,0.22)]'
                          }`}
                        >
                          <div
                            className={`px-2.5 py-1.5 text-[11px] font-semibold border-b mb-1 ${
                              isDark
                                ? 'text-slate-400 border-slate-800'
                                : 'text-slate-500 border-slate-100'
                            }`}
                          >
                            Configuración
                          </div>

                          <button
                            type="button"
                            role="menuitemcheckbox"
                            aria-checked={!isAudioMuted}
                            onClick={handleToggleAudioMute}
                            className={`w-full min-h-[44px] px-2.5 py-2 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                              isDark
                                ? 'hover:bg-slate-800/80 text-slate-100'
                                : 'hover:bg-slate-100/90 text-slate-800'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              {isAudioMuted ? (
                                <VolumeX
                                  className={`h-4 w-4 shrink-0 ${
                                    isDark ? 'text-slate-400' : 'text-slate-500'
                                  }`}
                                />
                              ) : (
                                <Volume2 className="h-4 w-4 shrink-0 text-[#0284C7] dark:text-[#38BDF8]" />
                              )}
                              <span className="min-w-0">
                                <span className="block text-xs font-semibold leading-tight">
                                  Sonido de respuesta
                                </span>
                                <span
                                  className={`block text-[11px] leading-tight mt-0.5 ${
                                    isDark ? 'text-slate-400' : 'text-slate-500'
                                  }`}
                                >
                                  {isAudioMuted ? 'Silenciado' : 'Activado'}
                                </span>
                              </span>
                            </span>

                            <span
                              aria-hidden="true"
                              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                                !isAudioMuted
                                  ? 'bg-[#0284C7]'
                                  : isDark
                                    ? 'bg-slate-700'
                                    : 'bg-slate-300'
                              }`}
                            >
                              <span
                                className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                                  !isAudioMuted ? 'translate-x-[18px]' : 'translate-x-[3px]'
                                }`}
                              />
                            </span>
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setShowSettingsMenu(false);
                      setIsOpen(false);
                    }}
                    title="Cerrar asistente NEXO"
                    aria-label="Cerrar asistente NEXO"
                    className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                      isDark
                        ? 'text-slate-300 hover:bg-slate-800'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </header>

              {/* SELECTOR DE ENFOQUE ESPECIALIZADO EN MEXICALI (GROWTH vs ROI & FRONTERA) */}
              {activeTenantId === 'nexo-digital-hq' && (
                <div
                  className={`px-3.5 py-2 border-b shrink-0 flex items-center gap-1.5 ${
                    isDark
                      ? 'bg-[#091121] border-slate-800'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setStrategyFocus('nexo-growth')}
                    className={`flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer text-center ${
                      strategyFocus === 'nexo-growth'
                        ? 'bg-[#0284C7] text-white shadow-xs'
                        : isDark
                          ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                    }`}
                  >
                    Growth &amp; Combos MXL
                  </button>
                  <button
                    type="button"
                    onClick={() => setStrategyFocus('nexo-roi')}
                    className={`flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer text-center ${
                      strategyFocus === 'nexo-roi'
                        ? 'bg-[#0284C7] text-white shadow-xs'
                        : isDark
                          ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                    }`}
                  >
                    ROI, Pick-Up &amp; Frontera
                  </button>
                </div>
              )}

              {/* SELECTOR MULTI-NEGOCIO AISLADO (VISIBLE SOLO EN MODO CONTROL PARA VALIDACIÓN DE CLIENTES) */}
              {isOwnerMode && showTenantSwitcher && (
                <div
                  className={`px-4 py-2.5 border-b text-xs space-y-2 shrink-0 ${
                    isDark
                      ? 'bg-[#091224] border-slate-800 text-slate-300'
                      : 'bg-sky-50/70 border-sky-200 text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span>Arquitectura Multi-Negocio Aislada (Demo Cliente)</span>
                    <span className="text-[10px] font-mono text-[#0284C7]">
                      Tenant: {activeTenantId}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {TENANT_PREVIEW_OPTIONS.map((opt) => {
                      const active = activeTenantId === opt.tenantId;
                      return (
                        <button
                          key={opt.tenantId}
                          type="button"
                          onClick={() => void handleSwitchTenant(opt.tenantId)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0284C7] text-white'
                              : isDark
                                ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* CUERPO CONVERSACIONAL CON SCROLL FLUIDO */}
              <div
                aria-live="polite"
                className={`flex-1 overflow-y-auto px-4 py-4 space-y-4 ${
                  isDark ? 'bg-[#050914]' : 'bg-slate-50/60'
                }`}
              >
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        isUser ? 'items-end' : 'items-start'
                      } space-y-2`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed whitespace-pre-line ${
                          isUser
                            ? 'bg-gradient-to-br from-[#0284C7] to-[#0369A1] text-white rounded-br-md shadow-sm'
                            : msg.isError
                              ? isDark
                                ? 'bg-amber-950/50 border border-amber-500/40 text-amber-100 rounded-bl-md'
                                : 'bg-amber-50 border border-amber-300 text-amber-950 rounded-bl-md'
                              : isDark
                                ? 'bg-[#0D1629] border border-slate-800 text-slate-100 rounded-bl-md'
                                : 'bg-white border border-slate-200/90 text-slate-800 rounded-bl-md shadow-xs'
                        }`}
                      >
                        {msg.isError && (
                          <div className="flex items-center gap-1.5 text-xs font-bold mb-1 text-amber-500">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>Aviso de conexión</span>
                          </div>
                        )}
                        {renderFormattedMessage(msg.content)}
                      </div>

                      {/* Botones de acción verificados vinculados a la respuesta */}
                      {!isUser && msg.actions && msg.actions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 max-w-[92%]">
                          {msg.actions.map((action, idx) => {
                            if (
                              (action.type === 'whatsapp' ||
                                action.type === 'email') &&
                              isSafeExternalUrl(action.target)
                            ) {
                              return (
                                <a
                                  key={`${msg.id}-act-${idx}`}
                                  href={action.target}
                                  target={
                                    action.type === 'whatsapp'
                                      ? '_blank'
                                      : undefined
                                  }
                                  rel={
                                    action.type === 'whatsapp'
                                      ? 'noopener noreferrer'
                                      : undefined
                                  }
                                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                                    action.type === 'whatsapp'
                                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                      : isDark
                                        ? 'bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700'
                                        : 'bg-white hover:bg-sky-50 text-[#0284C7] border border-sky-200'
                                  }`}
                                >
                                  {action.type === 'whatsapp' ? (
                                    <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                                  ) : (
                                    <Mail className="h-3.5 w-3.5 shrink-0" />
                                  )}
                                  <span>{action.label}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0 opacity-80" />
                                </a>
                              );
                            }

                            return (
                              <button
                                key={`${msg.id}-act-${idx}`}
                                type="button"
                                onClick={() => handleActionClick(action)}
                                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                                  isDark
                                    ? 'bg-[#0284C7]/20 hover:bg-[#0284C7]/35 text-[#BAE6FD] border border-[#38BDF8]/40'
                                    : 'bg-sky-50 hover:bg-sky-100 text-[#0369A1] border border-sky-200'
                                }`}
                              >
                                <span>{action.label}</span>
                                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Sugerencias rápidas de seguimiento */}
                      {!isUser &&
                        msg.suggestedPrompts &&
                        msg.suggestedPrompts.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 max-w-[92%]">
                            {msg.suggestedPrompts.map((prompt, idx) => (
                              <button
                                key={`${msg.id}-sug-${idx}`}
                                type="button"
                                disabled={isSending}
                                onClick={() => void sendToAssistant(prompt)}
                                className={`px-2.5 py-1.5 rounded-lg text-[11.5px] font-medium transition-colors cursor-pointer text-left ${
                                  isDark
                                    ? 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700/80'
                                    : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                                }`}
                              >
                                {prompt}
                              </button>
                            ))}
                          </div>
                        )}

                      <span
                        className={`text-[10px] font-mono px-1 ${
                          isDark ? 'text-slate-500' : 'text-slate-400'
                        }`}
                      >
                        {isUser ? 'Tú' : 'NEXO'} · {msg.timestamp}
                      </span>
                    </div>
                  );
                })}

                {/* ACCESOS INTERACTIVOS OFICIALES DE NEXO (DISPONIBLES AL INICIO O DESDE EL BOTÓN MENÚ) */}
                {showQuickMenu && !isSending && (
                  <div className="space-y-2 pt-1">
                    <div
                      className={`text-[11px] font-medium px-1 ${
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      {activeTenantId === 'nexo-digital-hq'
                        ? 'Elige una opción rápida o escribe tu pregunta abajo:'
                        : `Opciones rápidas para ${activeTenantName}:`}
                    </div>

                    {activeTenantId === 'nexo-digital-hq' ? (
                      <>
                        <div className="grid grid-cols-1 gap-2">
                          {QUICK_ACCESS_ITEMS.map((item) => {
                            const Icon = item.icon;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                disabled={isSending}
                                onClick={() =>
                                  void sendToAssistant(item.shortPrompt, item.id)
                                }
                                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                                  isDark
                                    ? 'bg-[#0C1527] hover:bg-[#12203B] text-slate-100 border-slate-800 hover:border-[#38BDF8]/50'
                                    : 'bg-white hover:bg-sky-50/70 text-slate-800 border-slate-200 hover:border-[#0284C7]/50 shadow-2xs'
                                }`}
                              >
                                <span className="flex items-center gap-2.5 min-w-0">
                                  <Icon className="h-4 w-4 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
                                  <span className="leading-snug">{item.label}</span>
                                </span>
                                <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setIsOpen(false);
                            onNavigateToSection('nexo-ai');
                          }}
                          className={`w-full px-3.5 py-2 rounded-xl border text-left text-[11.5px] font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            isDark
                              ? 'bg-[#0284C7]/15 hover:bg-[#0284C7]/25 text-[#BAE6FD] border-[#38BDF8]/35'
                              : 'bg-sky-50 hover:bg-sky-100 text-[#0369A1] border-sky-200'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <Sparkles className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">
                              Abrir Estudio NEXO de Voz y Estrategia MXL
                            </span>
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                        </button>
                      </>
                    ) : (
                      <div className="grid grid-cols-1 gap-2">
                        {[
                          '¿Qué servicios o productos incluye esta plantilla aislada?',
                          '¿Cómo funcionan los pedidos o citas en este giro?',
                          '¿Cómo se protege la información privada de este negocio?',
                        ].map((tenantPrompt, idx) => (
                          <button
                            key={`tenant-prompt-${idx}`}
                            type="button"
                            disabled={isSending}
                            onClick={() => void sendToAssistant(tenantPrompt)}
                            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                              isDark
                                ? 'bg-[#0C1527] hover:bg-[#12203B] text-slate-100 border-slate-800 hover:border-[#38BDF8]/50'
                                : 'bg-white hover:bg-sky-50/70 text-slate-800 border-slate-200 hover:border-[#0284C7]/50 shadow-2xs'
                            }`}
                          >
                            <span className="leading-snug">{tenantPrompt}</span>
                            <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* INDICADOR DE ESCRITURA ANIMADO */}
                {isSending && (
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl rounded-bl-md border text-xs ${
                        isDark
                          ? 'bg-[#0D1629] border-slate-800 text-slate-300'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      <Bot className="h-3.5 w-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
                      <span>NEXO está escribiendo</span>
                      <span className="inline-flex gap-1" aria-hidden="true">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8] animate-bounce" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8] animate-bounce [animation-delay:150ms]" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8] animate-bounce [animation-delay:300ms]" />
                      </span>
                    </div>
                  </div>
                )}

                {/* BOTÓN DE REINTENTO SI HUBO ERROR DE RED O DE IA */}
                {lastFailedRequest && !isSending && (
                  <div className="flex justify-start">
                    <button
                      type="button"
                      onClick={() =>
                        void sendToAssistant(
                          lastFailedRequest.message,
                          lastFailedRequest.quickActionId
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold cursor-pointer transition-colors"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Reintentar consulta</span>
                    </button>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* BARRA DE ENTRADA + AVISO DE PRIVACIDAD TRANSPARENTE */}
              <footer
                className={`px-3.5 pt-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))] border-t space-y-2 shrink-0 ${
                  isDark
                    ? 'bg-[#070C18] border-slate-800'
                    : 'bg-white border-slate-200'
                }`}
              >
                <form
                  onSubmit={handleFormSubmit}
                  className="flex items-center gap-2"
                >
                  <label htmlFor="nexo-assistant-input" className="sr-only">
                    Escribe tu pregunta para NEXO
                  </label>
                  <input
                    ref={inputRef}
                    id="nexo-assistant-input"
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    disabled={isSending}
                    maxLength={800}
                    placeholder="Pregúntale a NEXO sobre servicios, NFC o marketing MXL..."
                    className={`flex-1 min-h-[44px] rounded-xl px-3.5 py-2 text-sm border transition-colors focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/60 ${
                      isDark
                        ? 'bg-[#0D1629] border-slate-700 text-white placeholder:text-slate-500'
                        : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={isSending || !inputValue.trim()}
                    aria-label="Enviar mensaje a NEXO"
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-45 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>

                <div
                  className={`flex items-center justify-between gap-2 text-[10.5px] px-0.5 ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  <span className="inline-flex items-center gap-1 truncate">
                    <ShieldCheck className="h-3 w-3 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
                    <span className="truncate">
                      IA en vivo · Conversación privada sin guardar historial
                    </span>
                  </span>
                </div>
              </footer>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
