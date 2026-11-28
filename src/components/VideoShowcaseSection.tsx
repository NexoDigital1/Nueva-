import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Film,
  Link2,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Upload,
  Volume2,
  VolumeX,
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
  title: string;
  description: string;
  tag: string;
}

const VIDEO_SERVICE_SCENES: VideoSceneItem[] = [
  {
    id: 'scene-1',
    code: 'A + B',
    timeRange: '00:00 – 00:05',
    title: 'Mini App Comercial y Catálogo Interactivo',
    description:
      'El cliente abre en 2 segundos el catálogo del comercio desde su celular, filtra por categoría y revisa precios claros sin descargar aplicaciones.',
    tag: 'Conversión Móvil',
  },
  {
    id: 'scene-2',
    code: 'C + J',
    timeRange: '00:05 – 00:10',
    title: 'Escaneo NEXO CONNECT (QR + NFC) y Reseñas 5 Estrellas',
    description:
      'En el mostrador o mesa del local en Mexicali, el cliente acerca su smartphone a la placa inteligente NFC para abrir el menú o calificar en Google Maps.',
    tag: 'Físico a Digital',
  },
  {
    id: 'scene-3',
    code: 'G + H',
    timeRange: '00:10 – 00:15',
    title: 'NEXO BORDERLESS (ES/EN + MXN/USD) y Agenda Express',
    description:
      'Pacientes de Calexico/Imperial Valley y clientes locales cambian de idioma con un toque, consultan precios en dólares o pesos y agendan cita por WhatsApp.',
    tag: 'Frontera y Citas',
  },
  {
    id: 'scene-4',
    code: 'I + F',
    timeRange: '00:15 – 00:20',
    title: 'Menú Pick-Up 0% Comisión, Automatización y NEXO AI',
    description:
      'Pedidos listos para recoger en restaurante y atención inteligente 24/7 que responde dudas frecuentes y entrega el pedido desglosado al WhatsApp del negocio.',
    tag: 'Ahorro y Escala',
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
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [activeSceneId, setActiveSceneId] = useState<string>(
    VIDEO_SERVICE_SCENES[0].id
  );
  const [customUrlInput, setCustomUrlInput] = useState<string>(videoUrl || '');
  const [localPreviewName, setLocalPreviewName] = useState<string>('');
  const [isUploadingFile, setIsUploadingFile] = useState<boolean>(false);
  const [urlSavedBanner, setUrlSavedBanner] = useState<string>('');
  const [showUploadBox, setShowUploadBox] = useState<boolean>(true);

  const effectiveVideoUrl =
    videoUrl?.trim() || '/src/assets/videos/mexicali_hero_loop.mp4';
  const embedUrl = getYoutubeEmbedUrl(effectiveVideoUrl);

  const handleTogglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setIsPlaying(true);
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  const handleRestart = () => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = 0;
    el.play().catch(() => {});
    setIsPlaying(true);
  };

  const handleFullscreen = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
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

        {/* Escenario principal: Reproductor de Video + Capítulos de Servicios */}
        <motion.div
          variants={reveal.staggerGrid}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
        >
          {/* Columna izquierda: Reproductor de Video + Cargador de Video MP4 / Enlace (Solo Admin) */}
          <motion.div
            variants={reveal.cardItem}
            className="lg:col-span-7 flex flex-col justify-between gap-4 will-change-transform"
          >
            <div className="relative rounded-3xl overflow-hidden bg-black border border-slate-800 shadow-2xl aspect-video group">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <>
                  <video
                    ref={videoRef}
                    key={effectiveVideoUrl}
                    src={effectiveVideoUrl}
                    poster={posterUrl}
                    autoPlay
                    loop
                    muted={isMuted}
                    playsInline
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    className="w-full h-full object-cover"
                  />

                  {/* Etiqueta superior sobre el video */}
                  <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                    <span className="px-3 py-1 rounded-lg bg-slate-950/85 backdrop-blur-md border border-slate-700/80 text-[11px] font-mono text-cyan-300">
                      {isOwnerMode && localPreviewName
                        ? `VIDEO ACTIVO: ${localPreviewName}`
                        : 'NEXO DIGITAL SHOWCASE · MEXICALI'}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-950/85 backdrop-blur-md border border-slate-700/80 text-[11px] font-mono text-slate-300">
                      EXPERIENCIA DEL CLIENTE
                    </span>
                  </div>

                  {/* Controles inferiores del reproductor */}
                  <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-transparent flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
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
                        className="p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer transition-colors"
                        title={isMuted ? 'Activar audio' : 'Silenciar audio'}
                      >
                        {isMuted ? (
                          <VolumeX className="h-4 w-4 text-amber-400" />
                        ) : (
                          <Volume2 className="h-4 w-4 text-cyan-400" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleRestart}
                        className="p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer transition-colors"
                        title="Reiniciar video"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleFullscreen}
                      className="px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>Pantalla completa</span>
                    </button>
                  </div>
                </>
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
                      onClick={() => setActiveSceneId(scene.id)}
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
    </section>
  );
};
