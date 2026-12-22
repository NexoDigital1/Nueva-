import React, { useRef, useState } from 'react';
import {
  Camera,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  CommerceAiDraftResult,
  CommerceCatalogSettings,
  CommerceCategory,
} from '../types/commerceCatalog.ts';

interface CommerceMagicProductCreatorProps {
  categories: CommerceCategory[];
  settings: CommerceCatalogSettings;
  onDraftReady: (draft: CommerceAiDraftResult, attachedImageDataUrl?: string) => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Archivo de imagen inválido.'));
      img.onload = () => {
        const maxSide = 960;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No se pudo procesar la fotografía.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const CommerceMagicProductCreator: React.FC<CommerceMagicProductCreatorProps> = ({
  categories,
  settings,
  onDraftReady,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const [promptText, setPromptText] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState<string>('');
  const [isListening, setIsListening] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSelectPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    try {
      const compressed = await compressImageToDataUrl(file);
      setImageDataUrl(compressed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo cargar la foto.');
    }
    e.target.value = '';
  };

  const toggleVoiceDictation = () => {
    setErrorMsg('');
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorMsg('Tu navegador no soporta dictado por voz. Escribe la nota directamente.');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'es-MX';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        setPromptText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => {
      setIsListening(false);
      setErrorMsg('No se pudo capturar el audio. Revisa el permiso del micrófono.');
    };
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  const handleGenerate = async () => {
    if (!promptText.trim() && !imageDataUrl) {
      setErrorMsg('Sube una foto o dicta/escribe una breve nota del producto.');
      return;
    }
    setErrorMsg('');
    setIsGenerating(true);
    try {
      const res = await fetch('/api/commerce-catalog/ai-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDataUrl: imageDataUrl || undefined,
          promptText: promptText.trim() || undefined,
          categories: categories.map((c) => ({ id: c.id, name: c.name })),
          storeName: settings.storeName,
          businessProfileLabel: settings.businessProfileLabel,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        draft?: CommerceAiDraftResult;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.draft) {
        setErrorMsg(
          data.error || 'No se pudo generar la ficha en este momento. Intenta de nuevo.'
        );
        return;
      }
      onDraftReady(data.draft, imageDataUrl || undefined);
      setPromptText('');
      setImageDataUrl('');
    } catch {
      setErrorMsg('Sin conexión con el servidor. Verifica tu red e intenta de nuevo.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="rounded-2xl bg-slate-950 text-white p-4 sm:p-5 space-y-4 border border-slate-800">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: settings.accentColorHex }}
          >
            <Sparkles className="h-4.5 w-4.5 text-white" />
          </div>
          <div>
            <h4 className="font-display text-sm font-bold text-white">
              Carga mágica desde foto o nota de voz
            </h4>
            <p className="text-[11px] text-slate-300">
              Sube una foto o dicta qué vendes y te llenamos nombre, descripción y ficha técnica lista para revisar.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        {/* Selector de fotografía */}
        <div className="shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => void handleSelectPhoto(e)}
            className="hidden"
          />
          {imageDataUrl ? (
            <div className="relative h-24 w-24 rounded-xl overflow-hidden border border-white/20">
              <img
                src={imageDataUrl}
                alt="Vista previa del producto"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setImageDataUrl('')}
                aria-label="Quitar fotografía"
                className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/75 text-white flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-24 w-full md:w-28 rounded-xl border border-dashed border-white/30 hover:border-white/60 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Camera className="h-5 w-5" />
              <span>Subir foto</span>
            </button>
          )}
        </div>

        {/* Dictado o texto breve */}
        <div className="flex-1 flex flex-col gap-2.5">
          <div className="relative">
            <textarea
              rows={2}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder='Ejemplo: "Tenis blancos urbanos de piel, tallas 25 a 28, $1,590 antes $1,890, cómodos para diario"'
              className="w-full rounded-xl bg-white/10 border border-white/20 px-3.5 py-2.5 pr-12 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-white/60 resize-none"
            />
            <button
              type="button"
              onClick={toggleVoiceDictation}
              aria-label={isListening ? 'Detener dictado' : 'Dictar por voz'}
              className={`absolute right-2.5 top-2.5 h-8 w-8 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                isListening
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-white/15 hover:bg-white/25 text-white'
              }`}
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400">
              {isListening ? 'Escuchando en español… habla ahora.' : 'Siempre podrás revisar y editar todo antes de guardar.'}
            </span>
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => void handleGenerate()}
              style={{ backgroundColor: settings.accentColorHex }}
              className="h-9 px-4 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-95 disabled:opacity-60"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Generando ficha…</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Autocompletar producto</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-rose-500/15 border border-rose-400/40 px-3 py-2 text-xs text-rose-100">
          {errorMsg}
        </div>
      )}
    </div>
  );
};
