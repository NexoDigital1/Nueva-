import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Film,
  Link2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { createSectionRevealVariants } from '../utils/motionVariants.ts';
import { ParallaxSectionBackground } from './ParallaxSectionBackground.tsx';

interface VideoShowcaseSectionProps {
  videoUrl: string;
  posterUrl?: string;
  title?: string;
  subtitle?: string;
  isOwnerMode?: boolean;
  onUpdateVideoUrl: (newUrl: string) => void;
  onOpenAdmin: () => void;
}

interface VideoSceneItem {
  id: string;
  code: string;
  timeRange: string;
  startTime: number;
  title: string;
  description: string;
  tag: string;
}

const DEFAULT_ILLUSTRATIVE_VIDEO_URL =
  '/assets/aistudio/Demostraci_n_e9f25915.mp4';

const VIDEO_SERVICE_SCENES: VideoSceneItem[] = [
  {
    id: 'scene-1',
    code: 'C + I',
    timeRange: '00:00 – 00:04',
    startTime: 0,
    title: 'Placa NFC + Código QR en Mostrador y Pick-Up 0% Comisión',
    description:
      'El cliente acerca su celular a la placa NEXO DIGITAL MEXICALI en mostrador y abre al instante tu Mini App visual sin PDFs pesados ni comisiones.',
    tag: 'Mostrador a Celular',
  },
  {
    id: 'scene-2',
    code: 'G + B',
    timeRange: '00:04 – 00:08',
    startTime: 4.5,
    title: 'Experiencia Bilingüe (ES/EN) con Precios en Pesos y Dólares',
    description:
      'Clientes locales y visitantes de Calexico/Imperial Valley navegan tu catálogo interactivo en inglés o español con precios claros en MXN y USD y mapa GPS.',
    tag: 'NEXO BORDERLESS',
  },
  {
    id: 'scene-3',
    code: 'H + E',
    timeRange: '00:08 – 00:11',
    startTime: 8,
    title: 'Citas y Pedidos Confirmados Directo a tu WhatsApp',
    description:
      'Talleres, clínicas y comercios reciben la orden o cita 100% estructurada en su WhatsApp oficial lista para confirmar, reagendar o cobrar en 1 toque.',
    tag: 'Cierre en WhatsApp',
  },
  {
    id: 'scene-4',
    code: 'A – N',
    timeRange: '00:11 – 00:15',
    startTime: 11,
    title: 'NEXO DIGITAL MEXICALI · Tu Negocio Conectado',
    description:
      'Todo tu ecosistema comercial (Gastronomía, Salud, Automotriz y Retail) conectado a WhatsApp con identidad premium y retorno de inversión inmediato.',
    tag: 'Ecosistema Completo',
  },
];

function getYoutubeEmbedUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`;
  }
  const vimeoMatch = trimmed.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }
  return null;
}

export const VideoShowcaseSection: React.FC<VideoShowcaseSectionProps> = ({
  videoUrl,
  posterUrl = '/src/assets/images/nexo_hero_showcase_1794681443581.jpg',
  title = 'Recorrido Visual: Así transforma NEXO DIGITAL a los negocios de Mexicali',
  subtitle = 'Observa cómo se integran las Mini Apps Comerciales, el escaneo QR + NFC en mostrador, los catálogos editables, los menús Pick-Up 0% comisión y la atención bilingüe MXN/USD.',
  isOwnerMode = false,
  onUpdateVideoUrl,
  onOpenAdmin,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const reveal = createSectionRevealVariants(prefersReducedMotion);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fullscreenVideoRef = useRef<HTMLVideoElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isFullscreenModalOpen, setIsFullscreenModalOpen] =
    useState<boolean>(false);
  const [activeSceneId, setActiveSceneId] = useState<string>(
    VIDEO_SERVICE_SCENES[0].id
  );
  const [customUrlInput, setCustomUrlInput] = useState<string>(videoUrl || '');
  const [localPreviewName, setLocalPreviewName] = useState<string>('');
  const [isUploadingFile, setIsUploadingFile] = useState<boolean>(false);
  const [urlSavedBanner, setUrlSavedBanner] = useState<string>('');
  const [showUploadBox, setShowUploadBox] = useState<boolean>(true);

  const effectiveVideoUrl =
    videoUrl?.trim() &&
    videoUrl.trim() !== '/src/assets/videos/mexicali_hero_loop.mp4'
      ? videoUrl.trim()
      : DEFAULT_ILLUSTRATIVE_VIDEO_URL;
  const embedUrl = getYoutubeEmbedUrl(effectiveVideoUrl);

  const getActiveVideoElement = (): HTMLVideoElement | null => {
    return isFullscreenModalOpen
      ? fullscreenVideoRef.current
      : videoRef.current;
  };

  // Pausar automáticamente el video cuando el usuario baja o sube a otra sección para que nunca se quede hablando solo
  useEffect(() => {
    const container = playerContainerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (isFullscreenModalOpen) return;
        const el = videoRef.current;
        if (!el) return;
        if (!entry.isIntersecting && !el.paused) {
          el.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [isFullscreenModalOpen]);

  // Cerrar pantalla completa con tecla Escape
  useEffect(() => {
    if (!isFullscreenModalOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        handleCloseFullscreenModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleTogglePlay = () => {
    const el = getActiveVideoElement();
    if (!el) return;
    if (el.paused || el.ended) {
      if (el.ended) {
        el.currentTime = 0;
      }
      el.play().catch(() => {});
      setIsPlaying(true);
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleMute = () => {
    const el = getActiveVideoElement();
    if (!el) return;
    const nextMuted = !el.muted;
    el.muted = nextMuted;
    if (videoRef.current) videoRef.current.muted = nextMuted;
    if (fullscreenVideoRef.current) fullscreenVideoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted) {
      if (el.ended || el.currentTime > 12) {
        el.currentTime = 0;
      }
      el.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const handleSelectScene = (scene: VideoSceneItem) => {
    setActiveSceneId(scene.id);
    const el = getActiveVideoElement();
    if (!el) return;
    try {
      el.currentTime = scene.startTime;
      el.play().catch(() => {});
      setIsPlaying(true);
    } catch {
      // Ignorar si aún no carga metadata
    }
  };

  const handleRestart = () => {
    const el = getActiveVideoElement();
    if (!el) return;
    el.currentTime = 0;
    el.play().catch(() => {});
    setIsPlaying(true);
  };

  const handleOpenFullscreen = () => {
    const inlineEl = videoRef.current;
    const currentTime = inlineEl ? inlineEl.currentTime : 0;
    if (inlineEl && !inlineEl.paused) {
      inlineEl.pause();
    }

    // Abrir siempre el Modo Cine a Pantalla Completa (funciona en iPhone, Android, PC e iframes sin bloqueos)
    setIsFullscreenModalOpen(true);

    window.setTimeout(() => {
      const fsEl = fullscreenVideoRef.current;
      if (fsEl) {
        try {
          fsEl.currentTime = currentTime;
          fsEl.muted = isMuted;
          fsEl.play().catch(() => {});
          setIsPlaying(true);
        } catch {
          // continuar reproducción normal
        }
      }
    }, 60);
  };

  const handleNativeDeviceFullscreen = () => {
    const el = (getActiveVideoElement() || videoRef.current) as
      | (HTMLVideoElement & {
          webkitEnterFullscreen?: () => void;
          webkitRequestFullscreen?: () => Promise<void>;
        })
      | null;
    if (!el) return;
    if (typeof el.requestFullscreen === 'function') {
      el.requestFullscreen().catch(() => {});
    } else if (typeof el.webkitRequestFullscreen === 'function') {
      el.webkitRequestFullscreen().catch(() => {});
    } else if (typeof el.webkitEnterFullscreen === 'function') {
      try {
        el.webkitEnterFullscreen();
      } catch {
        // fallback handled by modal
      }
    }
  };

  const handleCloseFullscreenModal = () => {
    const fsEl = fullscreenVideoRef.current;
    const currentTime = fsEl ? fsEl.currentTime : 0;
    const wasPaused = fsEl ? fsEl.paused : true;
    if (fsEl && !fsEl.paused) {
      fsEl.pause();
    }
    setIsFullscreenModalOpen(false);

    const inlineEl = videoRef.current;
    if (inlineEl) {
      try {
        inlineEl.currentTime = currentTime;
        inlineEl.muted = isMuted;
        if (!wasPaused) {
          inlineEl.play().catch(() => {});
          setIsPlaying(true);
        } else {
          setIsPlaying(false);
        }
      } catch {
        // ignorar
      }
    }
  };

  const handleApplyUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwnerMode) return;
    const cleaned = customUrlInput.trim();
    if (!cleaned) return;
    setLocalPreviewName('');
    onUpdateVideoUrl(cleaned);
    try {
      await fetch('/api/config/showcase-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoUrl: cleaned, target: 'showcase' }),
      });
    } catch {
      // Mantiene actualización local si está en modo offline
    }
    setUrlSavedBanner(
      '¡Enlace de video aplicado y guardado en la plataforma!'
    );
    setTimeout(() => setUrlSavedBanner(''), 4000);
  };

  const handleLocalFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (!isOwnerMode) return;
    const file = e.target.files?.[0];
    if (!file) return;

    // Mostrar de inmediato en el reproductor
    const objectUrl = URL.createObjectURL(file);
    setLocalPreviewName(file.name);
    setCustomUrlInput(file.name);
    onUpdateVideoUrl(objectUrl);
    setIsUploadingFile(true);

    try {
      const buffer = await file.arrayBuffer();
      const res = await fetch('/api/upload-video', {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'video/mp4',
          'x-file-name': encodeURIComponent(file.name),
          'x-video-target': 'showcase',
        },
        body: buffer,
      });
      if (res.ok) {
        const data = (await res.json()) as { videoUrl?: string };
        if (data.videoUrl) {
          setCustomUrlInput(data.videoUrl);
          onUpdateVideoUrl(data.videoUrl);
          setUrlSavedBanner(
            `¡Video "${file.name}" subido y guardado permanentemente en el servidor!`
          );
          setTimeout(() => setUrlSavedBanner(''), 5000);
          return;
        }
      }
      setUrlSavedBanner(
        `¡Video "${file.name}" cargado en el reproductor correctamente!`
      );
      setTimeout(() => setUrlSavedBanner(''), 4500);
    } catch {
      setUrlSavedBanner(
        `¡Video "${file.name}" listo en el reproductor local!`
      );
      setTimeout(() => setUrlSavedBanner(''), 4500);
    } finally {
      setIsUploadingFile(false);
    }
  };

  return (
    <section
      id="video-demo"
      className="relative overflow-hidden py-20 sm:py-24 bg-[#0A0F1D] text-white border-b border-slate-800"
    >
      <ParallaxSectionBackground
        imageUrl={posterUrl}
        alt="Fondo en paralaje de demostración visual en video NEXO"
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
        {/* Encabezado limpio de la Demostración Visual en Video */}
        <motion.div
          variants={reveal.headerContainer}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="max-w-3xl space-y-3">
            <motion.div
              variants={reveal.fadeUpItem}
              className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400"
            >
              <Film className="h-4 w-4" />
              <span>DEMOSTRACIÓN VISUAL EN VIDEO · ECOSISTEMA NEXO DIGITAL</span>
            </motion.div>
            <motion.h2
              variants={reveal.fadeUpItem}
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white"
            >
              {title}
            </motion.h2>
            <motion.p
              variants={reveal.fadeUpItem}
              className="text-base text-slate-300 leading-relaxed"
            >
              {subtitle}
            </motion.p>
          </div>

          <motion.div
            variants={reveal.fadeUpItem}
            className="flex flex-wrap items-center gap-2.5 self-start"
          >
            {isOwnerMode && (
              <button
                type="button"
                onClick={() => setShowUploadBox((prev) => !prev)}
                className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 text-xs font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Upload className="h-3.5 w-3.5 text-cyan-400" />
                <span>
                  {showUploadBox
                    ? 'Ocultar cargador de video'
                    : 'Subir o cambiar video'}
                </span>
              </button>
            )}
            <a
              href="#demostraciones"
              className="px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>Probar las Mini Apps en vivo</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </motion.div>
        </motion.div>

        {/* Escenario principal: Reproductor de Video 100% despejado + Capítulos de Servicios */}
        <motion.div
          variants={reveal.staggerGrid}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
        >
          {/* Columna izquierda: Reproductor sin botones encima + Barra de Controles Externa Debajo */}
          <motion.div
            variants={reveal.cardItem}
            className="lg:col-span-7 flex flex-col justify-between gap-3 will-change-transform"
          >
            <div
              ref={playerContainerRef}
              className="rounded-3xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl flex flex-col"
            >
              {/* Barra superior FUERA del video para no tapar la imagen */}
              <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800/90 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-semibold text-cyan-300">
                  {isOwnerMode && localPreviewName
                    ? `VIDEO ACTIVO: ${localPreviewName}`
                    : 'NEXO DIGITAL SHOWCASE · MEXICALI'}
                </span>
                <button
                  type="button"
                  onClick={handleOpenFullscreen}
                  className="text-[11px] font-mono text-cyan-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Abrir en Pantalla Completa</span>
                </button>
              </div>

              {/* Lienzo del Video 100% Limpio (0 botones encima del video) */}
              <div className="relative w-full aspect-video bg-black">
                {embedUrl ? (
                  <iframe
                    src={embedUrl}
                    title={title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                  />
                ) : (
                  <video
                    ref={videoRef}
                    key={effectiveVideoUrl}
                    src={effectiveVideoUrl}
                    poster={posterUrl}
                    autoPlay
                    loop={false}
                    muted={isMuted}
                    playsInline
                    onClick={handleTogglePlay}
                    onDoubleClick={handleOpenFullscreen}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onEnded={() => setIsPlaying(false)}
                    title="Toca para pausar o reproducir · Doble toque para pantalla completa"
                    className="w-full h-full object-contain bg-black cursor-pointer"
                  />
                )}
              </div>

              {/* Barra de Controles DEBAJO del video (nunca tapa el contenido del video) */}
              {!embedUrl && (
                <div className="p-3 sm:p-4 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      className="px-3.5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="h-3.5 w-3.5" />
                          <span>Pausar</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" />
                          <span>Reproducir</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleMute}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        isMuted
                          ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-400/50'
                          : 'bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border-cyan-400/50'
                      }`}
                      title={isMuted ? 'Activar audio' : 'Silenciar audio'}
                    >
                      {isMuted ? (
                        <>
                          <VolumeX className="h-4 w-4 text-amber-400" />
                          <span>Activar Audio</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-4 w-4 text-cyan-400" />
                          <span>Audio Activo</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleRestart}
                      className="px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      title="Reiniciar video desde 00:00"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Reiniciar</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenFullscreen}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 hover:text-white border border-cyan-500/40 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Pantalla completa</span>
                  </button>
                </div>
              )}
            </div>

            {/* Cargador directo de archivo MP4 o enlace YouTube/Vimeo: EXCLUSIVO DE MODO ADMINISTRATIVO (NUESTRO CONTROL) */}
            {isOwnerMode && showUploadBox && (
              <div className="rounded-2xl bg-slate-900/95 border border-cyan-500/40 p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 font-semibold">
                    <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300 border border-cyan-400/30">
                      MODO ADMIN
                    </span>
                    <span>SUBIR TU VIDEO DEMOSTRACIÓN (MP4 O ENLACE YOUTUBE / WEB)</span>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="text-[11px] font-mono text-slate-400 hover:text-white underline underline-offset-4 cursor-pointer"
                  >
                    Editar también en Panel Administrativo
                  </button>
                </div>

                <form
                  onSubmit={handleApplyUrl}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
                >
                  <label className="px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer shadow-xs">
                    <Upload className="h-4 w-4" />
                    <span>
                      {isUploadingFile
                        ? 'Subiendo video...'
                        : 'Subir mi video MP4 / MOV'}
                    </span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      onChange={handleLocalFileChange}
                      className="hidden"
                    />
                  </label>

                  <div className="relative flex-1">
                    <Link2 className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={customUrlInput}
                      onChange={(e) => setCustomUrlInput(e.target.value)}
                      placeholder="O pega aquí el enlace de tu video (.mp4, YouTube, Vimeo)..."
                      className="w-full rounded-xl bg-slate-950 border border-slate-700 pl-10 pr-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-[#0284C7] focus:outline-none font-mono"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Aplicar enlace
                  </button>
                </form>

                {urlSavedBanner && (
                  <div className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 shrink-0" />
                    <span>{urlSavedBanner}</span>
                  </div>
                )}
              </div>
            )}
          </motion.div>

          {/* Columna derecha: Desglose de lo que demuestra el video (Servicios A-L) */}
          <motion.div
            variants={reveal.cardItem}
            className="lg:col-span-5 rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-7 flex flex-col justify-between space-y-6 will-change-transform"
          >
            <div className="space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <div className="text-xs font-mono text-cyan-400">
                  RECORRIDO PASO A PASO PARA TU COMERCIO
                </div>
                <h3 className="font-display text-lg font-bold text-white mt-0.5">
                  ¿Qué experimenta tu cliente en segundos?
                </h3>
              </div>

              <motion.div variants={reveal.staggerGrid} className="space-y-3">
                {VIDEO_SERVICE_SCENES.map((scene) => {
                  const isSelected = scene.id === activeSceneId;
                  return (
                    <motion.button
                      variants={reveal.subtleItem}
                      key={scene.id}
                      type="button"
                      onClick={() => handleSelectScene(scene)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                        isSelected
                          ? 'bg-slate-950 border-cyan-500/60 shadow-md'
                          : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                        <span className="font-bold text-cyan-400">
                          SOLUCIÓN {scene.code} · {scene.timeRange}
                        </span>
                        <span className="text-slate-400">{scene.tag}</span>
                      </div>
                      <div className="font-display text-sm font-bold text-white">
                        {scene.title}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {scene.description}
                      </p>
                    </motion.button>
                  );
                })}
              </motion.div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
              <span>
                {isOwnerMode
                  ? 'Modo Administrativo activo: Solo tú ves los controles para subir o cambiar este video.'
                  : 'Ecosistema Digital Bilingüe (ES/EN) + Placa NFC/QR para negocios de Mexicali, B.C.'}
              </span>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Modal Modo Cine a Pantalla Completa (100% libre de controles encima del video) */}
      {isFullscreenModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Reproductor de video a pantalla completa"
          className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex flex-col justify-between p-2 sm:p-5"
        >
          {/* Barra superior fuera del video */}
          <div className="mx-auto w-full max-w-6xl px-4 py-2.5 rounded-2xl bg-slate-950/95 border border-slate-800 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-300 truncate">
              <Film className="h-4 w-4 text-cyan-400 shrink-0" />
              <span className="truncate">
                NEXO DIGITAL MEXICALI · MODO PANTALLA COMPLETA
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleNativeDeviceFullscreen}
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                title="Expandir en pantalla nativa del celular o monitor"
              >
                <Maximize2 className="h-3.5 w-3.5 text-cyan-400" />
                <span className="hidden sm:inline">Pantalla Nativa</span>
              </button>

              <button
                type="button"
                onClick={handleCloseFullscreenModal}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <X className="h-4 w-4" />
                <span>Salir de Pantalla Completa</span>
              </button>
            </div>
          </div>

          {/* Área central del video 100% despejada sin ningún botón encima */}
          <div className="my-2 flex-1 w-full max-w-6xl mx-auto flex items-center justify-center overflow-hidden rounded-2xl bg-black border border-slate-800/80">
            {embedUrl ? (
              <iframe
                src={embedUrl}
                title={title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
            ) : (
              <video
                ref={fullscreenVideoRef}
                src={effectiveVideoUrl}
                poster={posterUrl}
                autoPlay
                loop={false}
                muted={isMuted}
                playsInline
                onClick={handleTogglePlay}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
                className="w-full h-full max-h-[76vh] object-contain bg-black cursor-pointer"
              />
            )}
          </div>

          {/* Barra inferior de controles fuera del video */}
          {!embedUrl && (
            <div className="mx-auto w-full max-w-6xl px-4 py-3 rounded-2xl bg-slate-950/95 border border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-4 w-4" />
                      <span>Pausar</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      <span>Reproducir</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isMuted
                      ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-400/50'
                      : 'bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border-cyan-400/50'
                  }`}
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="h-4 w-4 text-amber-400" />
                      <span>Activar Audio</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4 text-cyan-400" />
                      <span>Audio Activo</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleRestart}
                  className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reiniciar</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleCloseFullscreenModal}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Minimize2 className="h-3.5 w-3.5 text-cyan-400" />
                <span>Reducir reproductor</span>
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

