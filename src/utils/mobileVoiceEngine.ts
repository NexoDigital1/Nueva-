// Motor de Audio Móvil Ultra-Fluido para NEXO AI
// - Desbloqueo síncrono de AudioContext en iOS Safari / Android Chrome
// - Reproducción progresiva PCM 24kHz desde /api/ai/tts/stream (TTFA ~470ms)
// - Caché binario en memoria (sin Base64 ni bucles window.atob() en el hilo principal)
// - Respaldo de grabación MediaRecorder -> /api/ai/transcribe para WebViews sin SpeechRecognition

const DEFAULT_SAMPLE_RATE = 24000;
const MAX_PCM_CACHE_ENTRIES = 20;

interface CachedPcmEntry {
  pcmBytes: Uint8Array;
  sampleRate: number;
  engineLabel: string;
}

const pcmClipCache = new Map<string, CachedPcmEntry>();

let sharedAudioContext: AudioContext | null = null;
let audioUnlocked = false;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return win.AudioContext || win.webkitAudioContext || null;
}

/**
 * Llama esta función de forma SÍNCRONA dentro de cualquier evento click/tap/submit
 * para desbloquear el audio en iOS Safari y Android Chrome antes de llamadas async.
 */
export function unlockMobileAudioContext(): AudioContext | null {
  const Ctor = getAudioContextConstructor();
  if (!Ctor) return null;

  if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
    sharedAudioContext = new Ctor();
    audioUnlocked = false;
  }

  if (sharedAudioContext.state === 'suspended') {
    void sharedAudioContext.resume().catch(() => {
      // Ignorar si aún requiere gesto
    });
  }

  if (!audioUnlocked) {
    try {
      const silentBuffer = sharedAudioContext.createBuffer(1, 1, DEFAULT_SAMPLE_RATE);
      const source = sharedAudioContext.createBufferSource();
      source.buffer = silentBuffer;
      source.connect(sharedAudioContext.destination);
      source.start(0);
      audioUnlocked = true;
    } catch {
      // Continuar sin bloquear la UI
    }
  }

  return sharedAudioContext;
}

function setCachedPcmClip(key: string, entry: CachedPcmEntry) {
  if (pcmClipCache.size >= MAX_PCM_CACHE_ENTRIES) {
    const oldestKey = pcmClipCache.keys().next().value;
    if (oldestKey) pcmClipCache.delete(oldestKey);
  }
  pcmClipCache.set(key, entry);
}

export function hasCachedPcmClip(key: string): boolean {
  return pcmClipCache.has(key);
}

export function clearPcmClipCache(): void {
  pcmClipCache.clear();
}

export interface StreamSpeakCallbacks {
  onEngineResolved?: (engineLabel: string) => void;
  onFirstAudioStart?: () => void;
  onComplete?: () => void;
  onFallbackRequired?: () => void;
}

/**
 * Reproductor progresivo de audio PCM L16 24kHz con soporte para interrupción instantánea
 * y cola secuencial sin pausas entre oraciones (streaming Chat -> TTS en paralelo).
 */
export class MobileStreamingVoicePlayer {
  private activeSources = new Set<AudioBufferSourceNode>();
  private activeAbortControllers = new Set<AbortController>();
  private nextStartTime = 0;
  private playbackGeneration = 0;

  public stop(): void {
    this.playbackGeneration += 1;

    for (const controller of this.activeAbortControllers) {
      try {
        controller.abort();
      } catch {
        // Ignorar
      }
    }
    this.activeAbortControllers.clear();

    for (const source of this.activeSources) {
      try {
        source.onended = null;
        source.stop();
        source.disconnect();
      } catch {
        // Ignorar si ya finalizó
      }
    }
    this.activeSources.clear();
    this.nextStartTime = 0;
  }

  private schedulePcmChunk(
    ctx: AudioContext,
    pcmBytes: Uint8Array,
    sampleRate: number,
    generation: number,
    onChunkEnded?: () => void
  ): boolean {
    if (generation !== this.playbackGeneration) return false;
    const sampleCount = Math.floor(pcmBytes.byteLength / 2);
    if (sampleCount <= 0) return false;

    const audioBuffer = ctx.createBuffer(1, sampleCount, sampleRate);
    const channelData = audioBuffer.getChannelData(0);
    const view = new DataView(
      pcmBytes.buffer,
      pcmBytes.byteOffset,
      sampleCount * 2
    );

    for (let i = 0; i < sampleCount; i += 1) {
      channelData[i] = view.getInt16(i * 2, true) / 32768;
    }

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);

    const now = ctx.currentTime;
    const startAt = Math.max(now + 0.025, this.nextStartTime);
    this.nextStartTime = startAt + audioBuffer.duration;

    this.activeSources.add(source);
    source.onended = () => {
      this.activeSources.delete(source);
      source.disconnect();
      if (generation === this.playbackGeneration && onChunkEnded) {
        onChunkEnded();
      }
    };

    source.start(startAt);
    return true;
  }

  /**
   * Reproduce un guion usando caché PCM (<5ms) o streaming progresivo desde /api/ai/tts/stream (~470ms TTFA).
   * Si appendToQueue = true, encola sin detener la oración anterior (ideal para streaming Chat + TTS).
   */
  public async speak(
    naturalScript: string,
    voiceName: 'Kore' | 'Puck',
    callbacks: StreamSpeakCallbacks = {},
    options: { appendToQueue?: boolean; timeoutMs?: number } = {}
  ): Promise<boolean> {
    const cleanScript = naturalScript.trim().slice(0, 420);
    if (!cleanScript) return false;

    const ctx = unlockMobileAudioContext();
    if (!ctx) {
      callbacks.onFallbackRequired?.();
      return false;
    }

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Continuar intento de reproducción
      }
    }

    if (!options.appendToQueue) {
      this.stop();
    }

    const generation = this.playbackGeneration;
    const cacheKey = `${voiceName}::${cleanScript.toLowerCase()}`;
    const defaultLabel =
      voiceName === 'Kore'
        ? 'Gemini Neural ES-MX · Femenina (Kore)'
        : 'Gemini Neural ES-MX · Masculina (Puck)';

    // 1. Fast-path instantáneo (<5ms) desde caché binario en memoria
    const cached = pcmClipCache.get(cacheKey);
    if (cached && cached.pcmBytes.byteLength > 0) {
      callbacks.onEngineResolved?.(cached.engineLabel);
      callbacks.onFirstAudioStart?.();
      const scheduled = this.schedulePcmChunk(
        ctx,
        cached.pcmBytes,
        cached.sampleRate,
        generation,
        () => {
          if (this.activeSources.size === 0 && generation === this.playbackGeneration) {
            callbacks.onComplete?.();
          }
        }
      );
      if (!scheduled) {
        callbacks.onComplete?.();
      }
      return true;
    }

    // 2. Streaming progresivo PCM desde /api/ai/tts/stream
    const controller = new AbortController();
    this.activeAbortControllers.add(controller);
    const timeoutMs = options.timeoutMs ?? 5500;
    const firstByteTimer = window.setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch('/api/ai/tts/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleanScript,
          voiceName,
        }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        window.clearTimeout(firstByteTimer);
        this.activeAbortControllers.delete(controller);
        if (generation === this.playbackGeneration) {
          callbacks.onFallbackRequired?.();
        }
        return false;
      }

      const sampleRate =
        Number(response.headers.get('X-Audio-Sample-Rate')) || DEFAULT_SAMPLE_RATE;
      const reader = response.body.getReader();
      let startedAudio = false;
      let leftoverByte: number | null = null;
      const collectedChunks: Uint8Array[] = [];
      let totalCollectedBytes = 0;

      // Acumular micro-fragmentos pequeños en bloques de ~9600 bytes (~200ms de audio) para evitar clics de audio en móviles
      const MIN_PLAY_CHUNK_BYTES = 9600;
      let pendingBuffer = new Uint8Array(0);

      const flushPendingToAudio = (force: boolean) => {
        if (generation !== this.playbackGeneration) return;
        if (pendingBuffer.byteLength === 0) return;
        if (!force && pendingBuffer.byteLength < MIN_PLAY_CHUNK_BYTES) return;

        // Asegurar longitud par (2 bytes por muestra Int16)
        const usableLen = pendingBuffer.byteLength - (pendingBuffer.byteLength % 2);
        if (usableLen <= 0) return;

        const sliceToPlay = pendingBuffer.slice(0, usableLen);
        pendingBuffer = pendingBuffer.slice(usableLen);

        if (!startedAudio) {
          startedAudio = true;
          window.clearTimeout(firstByteTimer);
          callbacks.onEngineResolved?.(defaultLabel);
          callbacks.onFirstAudioStart?.();
        }

        this.schedulePcmChunk(ctx, sliceToPlay, sampleRate, generation, () => {
          if (
            streamFinished &&
            this.activeSources.size === 0 &&
            generation === this.playbackGeneration
          ) {
            callbacks.onComplete?.();
          }
        });
      };

      let streamFinished = false;

      while (true) {
        const { done, value } = await reader.read();
        if (generation !== this.playbackGeneration) {
          try {
            await reader.cancel();
          } catch {
            // Ignorar
          }
          break;
        }
        if (done) break;
        if (!value || value.byteLength === 0) continue;

        let chunk = value;
        if (leftoverByte !== null) {
          const merged = new Uint8Array(value.byteLength + 1);
          merged[0] = leftoverByte;
          merged.set(value, 1);
          chunk = merged;
          leftoverByte = null;
        }

        if (chunk.byteLength % 2 !== 0) {
          leftoverByte = chunk[chunk.byteLength - 1];
          chunk = chunk.slice(0, chunk.byteLength - 1);
        }

        if (chunk.byteLength === 0) continue;

        collectedChunks.push(chunk);
        totalCollectedBytes += chunk.byteLength;

        const nextPending = new Uint8Array(pendingBuffer.byteLength + chunk.byteLength);
        nextPending.set(pendingBuffer, 0);
        nextPending.set(chunk, pendingBuffer.byteLength);
        pendingBuffer = nextPending;

        // En el primer paquete reproducir en cuanto lleguen >= 4800 bytes (~100ms) para TTFA ultra-rápido
        if (!startedAudio && pendingBuffer.byteLength >= 4800) {
          flushPendingToAudio(true);
        } else {
          flushPendingToAudio(false);
        }
      }

      streamFinished = true;
      window.clearTimeout(firstByteTimer);
      this.activeAbortControllers.delete(controller);

      if (generation !== this.playbackGeneration) {
        return false;
      }

      // Reproducir cualquier remanente final
      flushPendingToAudio(true);

      if (totalCollectedBytes > 0) {
        const fullPcm = new Uint8Array(totalCollectedBytes);
        let offset = 0;
        for (const c of collectedChunks) {
          fullPcm.set(c, offset);
          offset += c.byteLength;
        }
        setCachedPcmClip(cacheKey, {
          pcmBytes: fullPcm,
          sampleRate,
          engineLabel: defaultLabel,
        });

        if (this.activeSources.size === 0) {
          callbacks.onComplete?.();
        }
        return true;
      }

      callbacks.onFallbackRequired?.();
      return false;
    } catch {
      window.clearTimeout(firstByteTimer);
      this.activeAbortControllers.delete(controller);
      if (generation === this.playbackGeneration) {
        callbacks.onFallbackRequired?.();
      }
      return false;
    }
  }
}

/**
 * Pre-carga silenciosa en binario PCM (solo cuando la sección entra en viewport).
 */
export async function prefetchStreamingPcmClip(
  naturalScript: string,
  voiceName: 'Kore' | 'Puck',
  signal?: AbortSignal
): Promise<void> {
  const cleanScript = naturalScript.trim().slice(0, 420);
  if (!cleanScript) return;
  const cacheKey = `${voiceName}::${cleanScript.toLowerCase()}`;
  if (pcmClipCache.has(cacheKey)) return;

  try {
    const res = await fetch('/api/ai/tts/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: cleanScript, voiceName }),
      signal,
    });
    if (!res.ok) return;
    const sampleRate =
      Number(res.headers.get('X-Audio-Sample-Rate')) || DEFAULT_SAMPLE_RATE;
    const arrayBuffer = await res.arrayBuffer();
    if (signal?.aborted || arrayBuffer.byteLength < 64) return;
    const usableLen = arrayBuffer.byteLength - (arrayBuffer.byteLength % 2);
    const engineLabel =
      voiceName === 'Kore'
        ? 'Gemini Neural ES-MX · Femenina (Kore)'
        : 'Gemini Neural ES-MX · Masculina (Puck)';
    setCachedPcmClip(cacheKey, {
      pcmBytes: new Uint8Array(arrayBuffer, 0, usableLen),
      sampleRate,
      engineLabel,
    });
  } catch {
    // Silencioso en background
  }
}

/**
 * Extrae la primera oración completa (entre 45 y 210 caracteres) de un texto en streaming
 * para iniciar el TTS en paralelo mientras el resto de la respuesta sigue generándose.
 */
export function extractFirstSpokenSentence(accumulatedText: string): string | null {
  const cleaned = accumulatedText
    .replace(/[*#_`>[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length < 48) return null;

  const sentenceBoundary = cleaned.search(/[.!?]\s+/);
  if (sentenceBoundary >= 40 && sentenceBoundary <= 220) {
    return cleaned.slice(0, sentenceBoundary + 1).trim();
  }

  if (cleaned.length >= 165) {
    const lastSpace = cleaned.lastIndexOf(' ', 180);
    return (lastSpace > 80 ? cleaned.slice(0, lastSpace) : cleaned.slice(0, 170)).trim();
  }

  return null;
}

/**
 * Transcribe un Blob de audio grabado con MediaRecorder vía /api/ai/transcribe (Gemini 3.5 Transcribe).
 */
export async function transcribeRecordedAudioBlob(blob: Blob): Promise<string> {
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('FILE_READ_ERROR'));
    reader.readAsDataURL(blob);
  });

  const res = await fetch('/api/ai/transcribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      audioBase64: base64,
      mimeType: blob.type || 'audio/webm',
    }),
  });

  if (!res.ok) {
    throw new Error(`TRANSCRIBE_HTTP_${res.status}`);
  }

  const data = (await res.json()) as { transcript?: string };
  return (data.transcript || '').trim();
}
