import React, { memo, useEffect, useRef, useState } from 'react';
import { Loader2, Mic, MicOff, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  transcribeRecordedAudioBlob,
  unlockMobileAudioContext,
} from '../utils/mobileVoiceEngine.ts';

interface SpeechRecognitionResultItem {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionResultItem;
}

interface SpeechRecognitionResultList {
  length: number;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

interface BrowserSpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

interface VoiceDictationButtonProps {
  onTranscript: (dictatedText: string) => void;
  variant?: 'light' | 'dark';
  label?: string;
  compact?: boolean;
  disabled?: boolean;
}

export const VoiceDictationButton: React.FC<VoiceDictationButtonProps> = memo(
  ({
    onTranscript,
    variant = 'light',
    label = 'Dictar con voz',
    compact = false,
    disabled = false,
  }) => {
    const [isListening, setIsListening] = useState(false);
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [interimText, setInterimText] = useState('');
    const [feedbackMsg, setFeedbackMsg] = useState<string>('');
    const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const mediaStopTimerRef = useRef<number | null>(null);
    const onTranscriptRef = useRef(onTranscript);

    useEffect(() => {
      onTranscriptRef.current = onTranscript;
    }, [onTranscript]);

    const cleanupMediaRecorder = () => {
      if (mediaStopTimerRef.current !== null) {
        window.clearTimeout(mediaStopTimerRef.current);
        mediaStopTimerRef.current = null;
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }
      mediaRecorderRef.current = null;
    };

    useEffect(() => {
      return () => {
        if (recognitionRef.current) {
          try {
            recognitionRef.current.abort();
          } catch {
            // Ignorar al desmontar
          }
        }
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          try {
            mediaRecorderRef.current.stop();
          } catch {
            // Ignorar
          }
        }
        cleanupMediaRecorder();
      };
    }, []);

    const startMediaRecorderFallback = async () => {
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === 'undefined'
      ) {
        setFeedbackMsg(
          'Tu navegador actual no soporta captura de voz directa (usa Chrome, Edge o Safari).'
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;

        const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : MediaRecorder.isTypeSupported('audio/mp4')
              ? 'audio/mp4'
              : '';

        const recorder = preferredMime
          ? new MediaRecorder(stream, { mimeType: preferredMime })
          : new MediaRecorder(stream);

        const chunks: Blob[] = [];
        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            chunks.push(ev.data);
          }
        };

        recorder.onstop = async () => {
          setIsListening(false);
          const mimeType = recorder.mimeType || preferredMime || 'audio/webm';
          cleanupMediaRecorder();
          if (chunks.length === 0) return;

          const blob = new Blob(chunks, { type: mimeType });
          if (blob.size < 400) {
            setFeedbackMsg('Audio muy corto. Mantén presionado o habla un segundo más.');
            return;
          }

          setIsTranscribing(true);
          try {
            const transcript = await transcribeRecordedAudioBlob(blob);
            if (transcript) {
              onTranscriptRef.current(transcript);
            } else {
              setFeedbackMsg('No se detectó voz clara. Intenta hablar más cerca del micrófono.');
            }
          } catch {
            setFeedbackMsg('No se pudo transcribir el audio en este momento.');
          } finally {
            setIsTranscribing(false);
          }
        };

        mediaRecorderRef.current = recorder;
        recorder.start();
        setIsListening(true);

        // Límite de seguridad de 12 segundos en móviles para baja latencia
        mediaStopTimerRef.current = window.setTimeout(() => {
          if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
          }
        }, 12000);
      } catch {
        cleanupMediaRecorder();
        setIsListening(false);
        setFeedbackMsg(
          'Permiso de micrófono denegado. Habilita el micrófono en tu navegador para dictar.'
        );
      }
    };

    const toggleDictation = () => {
      if (disabled || isTranscribing) return;
      // Desbloqueo síncrono de AudioContext en iOS/Android durante el gesto del usuario
      unlockMobileAudioContext();
      setFeedbackMsg('');

      if (isListening && mediaRecorderRef.current) {
        try {
          if (mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
          }
        } catch {
          cleanupMediaRecorder();
          setIsListening(false);
        }
        return;
      }

      if (isListening && recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignorar
        }
        setIsListening(false);
        setInterimText('');
        return;
      }

      const SpeechRecognitionApi =
        typeof window !== 'undefined'
          ? window.SpeechRecognition || window.webkitSpeechRecognition
          : undefined;

      if (!SpeechRecognitionApi) {
        void startMediaRecorderFallback();
        return;
      }

      try {
        const recognition = new SpeechRecognitionApi();
        recognition.lang = 'es-MX';
        recognition.continuous = false;
        recognition.interimResults = true;

        recognition.onresult = (event: SpeechRecognitionEvent) => {
          let finalChunk = '';
          let interimChunk = '';

          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const result = event.results[i];
            const text = result[0]?.transcript || '';
            if (result.isFinal) {
              finalChunk += text;
            } else {
              interimChunk += text;
            }
          }

          if (interimChunk) {
            setInterimText(interimChunk);
          }

          if (finalChunk.trim()) {
            onTranscriptRef.current(finalChunk.trim());
            setInterimText('');
          }
        };

        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
          setIsListening(false);
          setInterimText('');
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setFeedbackMsg(
              'Permiso de micrófono denegado. Habilita el micrófono en tu navegador para dictar.'
            );
          } else if (event.error === 'no-speech') {
            setFeedbackMsg('No se detectó voz. Toca el micrófono e intenta de nuevo.');
          } else if (event.error !== 'aborted') {
            setFeedbackMsg('No se pudo completar el dictado por voz.');
          }
        };

        recognition.onend = () => {
          setIsListening(false);
          setInterimText('');
        };

        recognitionRef.current = recognition;
        recognition.start();
        setIsListening(true);
      } catch {
        setIsListening(false);
        void startMediaRecorderFallback();
      }
    };

    const isDark = variant === 'dark';

    return (
      <div className="inline-flex flex-col items-end gap-1">
        <div className="inline-flex items-center gap-2">
          <AnimatePresence>
            {(isListening || isTranscribing) && (
              <motion.span
                initial={{ opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 6 }}
                className={`inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-lg border ${
                  isDark
                    ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                <span className="max-w-[180px] truncate">
                  {isTranscribing
                    ? 'Transcribiendo voz...'
                    : interimText
                      ? `"${interimText}..."`
                      : 'Escuchando en español...'}
                </span>
              </motion.span>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={toggleDictation}
            disabled={disabled || isTranscribing}
            aria-pressed={isListening}
            aria-label={
              isListening
                ? 'Detener dictado por voz'
                : 'Dictar necesidades del negocio por voz'
            }
            title={
              isListening
                ? 'Haz clic para detener el dictado por voz'
                : 'Dictar con tu micrófono (Español)'
            }
            className={`relative inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition-all cursor-pointer shrink-0 ${
              compact ? 'px-3 py-2.5 text-xs' : 'px-3 py-1.5 text-xs'
            } ${
              isListening
                ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm ring-2 ring-rose-400/50'
                : isDark
                  ? 'bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700'
                  : 'bg-sky-50 hover:bg-sky-100 text-[#0284C7] border border-sky-200/90'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isTranscribing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                {!compact && <span>Procesando</span>}
              </>
            ) : isListening ? (
              <>
                <MicOff className="h-3.5 w-3.5 animate-pulse shrink-0" />
                {!compact && <span>Detener voz</span>}
              </>
            ) : (
              <>
                <Mic className="h-3.5 w-3.5 shrink-0" />
                {!compact && <span>{label}</span>}
              </>
            )}
          </button>
        </div>

        <AnimatePresence>
          {feedbackMsg && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className={`text-[11px] font-medium flex items-center gap-1 ${
                isDark ? 'text-amber-300' : 'text-amber-700'
              }`}
            >
              <Sparkles className="h-3 w-3 shrink-0" />
              <span>{feedbackMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

VoiceDictationButton.displayName = 'VoiceDictationButton';
