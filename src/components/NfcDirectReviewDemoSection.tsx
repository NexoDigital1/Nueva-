import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  ExternalLink,
  MapPin,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
} from 'lucide-react';

interface NfcDirectReviewDemoSectionProps {
  officialWhatsapp: string;
  googleReviewsUrl?: string;
  isOwnerMode?: boolean;
  onRequestThisSolution: (solutionSummary: {
    recommendedSolution: string;
    quoteSummary: string;
  }) => void;
}

const SAMPLE_BUSINESSES = [
  {
    id: 'restaurante',
    name: 'Asadero & Cortes La Frontera',
    category: 'Restaurante · Zona Dorada',
  },
  {
    id: 'clinica',
    name: 'Baja Dental & Aesthetic Studio',
    category: 'Clínica Dental · Garita Centro',
  },
  {
    id: 'estetica',
    name: 'Lumina Hair & Nail Lounge',
    category: 'Barbería & Salón · San Pedro',
  },
  {
    id: 'taller',
    name: 'Baja Clima & Auto Service',
    category: 'A/C & Mecánica · Blvd. Lázaro Cárdenas',
  },
];

const RATING_LABELS: Record<number, string> = {
  1: '1★ — Muy mala',
  2: '2★ — Puede mejorar',
  3: '3★ — Regular',
  4: '4★ — Muy buena',
  5: '5★ — ¡Excelente!',
};

type DemoViewState = 'rating' | 'positive' | 'feedback' | 'success';

export const NfcDirectReviewDemoSection: React.FC<
  NfcDirectReviewDemoSectionProps
> = ({
  officialWhatsapp,
  googleReviewsUrl,
  isOwnerMode = false,
  onRequestThisSolution,
}) => {
  const [selectedBusinessName, setSelectedBusinessName] = useState(
    SAMPLE_BUSINESSES[0].name
  );
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [activeView, setActiveView] = useState<DemoViewState>('rating');
  const [fromPositiveRoute, setFromPositiveRoute] = useState<boolean>(false);
  const [feedbackText, setFeedbackText] = useState<string>('');
  const [feedbackError, setFeedbackError] = useState<boolean>(false);
  const [sendToWhatsappOnSubmit, setSendToWhatsappOnSubmit] =
    useState<boolean>(false);

  const currentHighlightedStars =
    hoveredRating > 0 ? hoveredRating : selectedRating;

  const cleanWhatsappDigits = (raw: string): string => {
    const digits = raw.replace(/\D/g, '');
    if (!digits) return '526862813710';
    return digits.length === 10 ? `52${digits}` : digits;
  };

  const resolvedGoogleUrl =
    googleReviewsUrl && googleReviewsUrl.trim()
      ? googleReviewsUrl
      : 'https://www.google.com/maps/search/?api=1&query=Nexo+Digital+Mexicali';

  const handleSelectStar = (value: number) => {
    setSelectedRating(value);
    setHoveredRating(0);
    setFeedbackError(false);

    window.setTimeout(() => {
      if (value >= 4) {
        setActiveView('positive');
      } else {
        setFromPositiveRoute(false);
        setActiveView('feedback');
      }
    }, 320);
  };

  const handleOpenPrivateFeedback = (fromPositive: boolean) => {
    setFromPositiveRoute(fromPositive);
    setFeedbackError(false);
    setActiveView('feedback');
  };

  const handleResetFlow = () => {
    setSelectedRating(0);
    setHoveredRating(0);
    setFeedbackText('');
    setFeedbackError(false);
    setFromPositiveRoute(false);
    setActiveView('rating');
  };

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = feedbackText.trim();
    if (!trimmed) {
      setFeedbackError(true);
      return;
    }
    setFeedbackError(false);

    if (sendToWhatsappOnSubmit && officialWhatsapp) {
      const waDigits = cleanWhatsappDigits(officialWhatsapp);
      const waText = encodeURIComponent(
        `*Reporte de Atención Directa NFC (${selectedRating || 5}★) - ${selectedBusinessName}*\n\n"${trimmed}"\n\n_Enviado desde Tarjeta Inteligente Nexo Digital_`
      );
      window.location.href = `https://wa.me/${waDigits}?text=${waText}`;
    }

    setActiveView('success');
  };

  return (
    <div className="mt-10 sm:mt-14 rounded-3xl bg-[#050608] text-[#f5f7fa] border border-white/15 shadow-2xl overflow-hidden relative">
      {/* Fondo ambiental Obsidian + Orbes Azul Neón idéntico al diseño proporcionado */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden z-0"
      >
        <div
          className="absolute -top-20 -right-16 w-72 h-72 rounded-full opacity-40 blur-3xl"
          style={{
            background: 'radial-gradient(circle, #008cff, transparent 70%)',
          }}
        />
        <div
          className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full opacity-40 blur-3xl"
          style={{
            background: 'radial-gradient(circle, #0044aa, transparent 70%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
      </div>

      <div className="relative z-10 p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Columna izquierda: Explicación comercial del Ejemplo Interactivo */}
        <div className="lg:col-span-6 space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#008cff]/15 border border-[#00d2ff]/30 text-[#00d2ff] text-xs font-mono font-bold tracking-wider uppercase">
            <span className="h-2 w-2 rounded-full bg-[#00d2ff] animate-pulse shadow-[0_0_8px_#00d2ff]" />
            <span>EJEMPLO INTERACTIVO EN VIVO · MÓDULO NFC + CUMPLIMIENTO OFICIAL GOOGLE</span>
          </div>

          <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
            Portal NFC de Reseñas en Google Maps y Buzón Directo a Gerencia (100% Seguro bajo Reglas de Google)
          </h3>

          <p className="text-sm sm:text-base text-[#9aa4b5] leading-relaxed">
            Prueba aquí mismo lo que ve tu cliente en su celular al acercarlo a
            tu{' '}
            <strong className="text-white">
              Placa o Tarjeta NFC Nexo Connect
            </strong>{' '}
            en mostrador o mesa, diseñado para{' '}
            <strong className="text-[#00d2ff]">
              proteger tu ficha de Google contra suspensiones
            </strong>
            :
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-amber-400">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>ACCESO LIBRE A GOOGLE MAPS (SIN BLOQUEOS)</span>
              </div>
              <p className="text-xs text-[#9aa4b5] leading-relaxed">
                Invita en 1 toque a publicar su reseña en{' '}
                <strong className="text-white">Google Maps</strong> con acceso
                público siempre visible desde el primer segundo (cumpliendo la
                norma <strong className="text-white">Anti-Review Gating</strong>{' '}
                de Google).
              </p>
            </div>

            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#00d2ff]">
                <ShieldCheck className="h-4 w-4 text-[#00d2ff]" />
                <span>ATENCIÓN A GERENCIA + CERO INCENTIVOS PROHIBIDOS</span>
              </div>
              <p className="text-xs text-[#9aa4b5] leading-relaxed">
                Ofrece un{' '}
                <strong className="text-white">
                  Buzón Opcional de Atención Directa a Gerencia
                </strong>{' '}
                para resolver cualquier detalle al instante, sin bloquear la
                reseña pública ni condicionar descuentos a cambio de estrellas.
              </p>
            </div>
          </div>

          {/* Selector de negocio de ejemplo para que el cliente pruebe con su propio nombre */}
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="nfc-demo-business-name"
                className="text-xs font-mono font-bold text-[#00d2ff]"
              >
                PERSONALIZA ESTE EJEMPLO CON EL NOMBRE DE TU NEGOCIO:
              </label>
              {isOwnerMode && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-200 border border-cyan-400/30">
                  Modo Nuestro Control
                </span>
              )}
            </div>

            <input
              id="nfc-demo-business-name"
              type="text"
              value={selectedBusinessName}
              onChange={(e) => setSelectedBusinessName(e.target.value)}
              placeholder="Escribe el nombre de tu negocio en Mexicali..."
              className="w-full rounded-xl bg-[#050608]/90 border border-white/15 focus:border-[#00d2ff] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              {SAMPLE_BUSINESSES.map((biz) => {
                const isSelected = selectedBusinessName === biz.name;
                return (
                  <button
                    key={biz.id}
                    type="button"
                    onClick={() => {
                      setSelectedBusinessName(biz.name);
                      handleResetFlow();
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-[#008cff]/25 text-white border-[#00d2ff]/60'
                        : 'bg-white/[0.04] text-[#9aa4b5] hover:text-white border-white/10'
                    }`}
                  >
                    {biz.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() =>
                onRequestThisSolution({
                  recommendedSolution: 'NEXO CONNECT: QR + NFC',
                  quoteSummary: `Me interesa integrar el Sistema NFC de Experiencia, Reseñas Google Maps (100% seguro bajo reglas de Google) y Buzón Directo a Gerencia para "${
                    selectedBusinessName.trim() || 'Mi Negocio en Mexicali'
                  }".`,
                })
              }
              className="px-5 py-3.5 rounded-2xl font-extrabold text-xs sm:text-sm text-white transition-all inline-flex items-center gap-2 cursor-pointer shadow-[0_10px_26px_-6px_rgba(0,140,255,0.55)]"
              style={{
                background: 'linear-gradient(135deg, #0077ff 0%, #00b8ff 100%)',
              }}
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>Quiero este Sistema NFC de Reseñas en mi Negocio</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={handleResetFlow}
              className="px-4 py-3 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-semibold text-[#f5f7fa] transition-all inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#00d2ff]" />
              <span>Reiniciar simulador</span>
            </button>
          </div>
        </div>

        {/* Columna derecha: Tarjeta Interactiva iOS Liquid Glass (Exactamente el flujo de 4 pantallas del código HTML) */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center">
          <div
            role="region"
            aria-label="Simulador interactivo de calificación de experiencia NFC"
            className="w-full max-w-[410px] rounded-[28px] p-6 sm:p-7 border border-white/15 transition-all"
            style={{
              background: 'rgba(15, 18, 27, 0.78)',
              backdropFilter: 'blur(28px) saturate(180%)',
              WebkitBackdropFilter: 'blur(28px) saturate(180%)',
              boxShadow:
                '0 28px 60px -15px rgba(0, 0, 0, 0.85), 0 0 1px 1px rgba(255, 255, 255, 0.05), inset 0 1px 0 0 rgba(255, 255, 255, 0.28)',
            }}
          >
            {/* Encabezado de Marca / NFC Pill */}
            <header className="flex flex-col items-center mb-5 text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#008cff]/10 border border-[#00d2ff]/25 text-[#00d2ff] text-[11px] font-semibold tracking-wider uppercase mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00d2ff] shadow-[0_0_8px_#00d2ff] animate-pulse" />
                <span>Atención Directa NFC</span>
              </div>
              <div className="text-[15px] font-semibold tracking-wide bg-gradient-to-r from-white via-[#b6c0cf] to-white bg-clip-text text-transparent">
                {selectedBusinessName.trim() || 'Tu Negocio Mexicali'}
              </div>
            </header>

            {/* PANTALLA 1: Selector de 1 a 5 Estrellas + Acceso Directo Siempre Visible a Google Maps */}
            {activeView === 'rating' && (
              <section className="animate-fadeIn">
                <h4 className="text-[21px] font-bold leading-snug tracking-tight text-center text-[#f5f7fa] mb-2.5">
                  ¿Cómo fue tu experiencia hoy?
                </h4>
                <p className="text-sm leading-relaxed text-[#9aa4b5] text-center mb-6">
                  Tu opinión nos ayuda a mejorar nuestro servicio en cada
                  visita.
                </p>

                <div
                  role="radiogroup"
                  aria-label="Selecciona de 1 a 5 estrellas"
                  className="flex justify-center gap-2.5 my-2 mb-4"
                >
                  {[1, 2, 3, 4, 5].map((starValue) => {
                    const isActive = starValue <= currentHighlightedStars;
                    return (
                      <button
                        key={starValue}
                        type="button"
                        onMouseEnter={() => setHoveredRating(starValue)}
                        onMouseLeave={() => setHoveredRating(0)}
                        onClick={() => handleSelectStar(starValue)}
                        aria-label={`${starValue} ${
                          starValue === 1 ? 'estrella' : 'estrellas'
                        } - ${RATING_LABELS[starValue]}`}
                        className={`w-[52px] h-[52px] sm:w-[54px] sm:h-[54px] rounded-2xl flex items-center justify-center cursor-pointer transition-all duration-200 ${
                          isActive
                            ? 'bg-[#ffb800]/15 border border-[#ffb800]/50 shadow-[0_8px_20px_-6px_rgba(255,184,0,0.35)] -translate-y-0.5 scale-105'
                            : 'bg-white/[0.045] border border-white/10 hover:-translate-y-0.5 hover:border-white/25'
                        }`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className={`w-7 h-7 transition-all duration-200 ${
                            isActive
                              ? 'fill-[#ffb800] scale-110 drop-shadow-[0_0_8px_rgba(255,184,0,0.45)]'
                              : 'fill-white/15'
                          }`}
                        >
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                      </button>
                    );
                  })}
                </div>

                <div className="min-h-[32px] flex justify-center items-center mb-3">
                  <span
                    className={`text-[13px] font-semibold px-3.5 py-1 rounded-full border transition-all ${
                      currentHighlightedStars > 0
                        ? 'text-white bg-[#008cff]/20 border-[#00d2ff]/40'
                        : 'text-[#9aa4b5] bg-white/[0.06] border-white/10'
                    }`}
                  >
                    {currentHighlightedStars > 0
                      ? RATING_LABELS[currentHighlightedStars]
                      : 'Toca una estrella para continuar'}
                  </span>
                </div>

                {/* Acceso directo y sin restricciones a Google Maps desde la Pantalla 1 (Cumplimiento Google Anti-Review Gating) */}
                <div className="mt-3 pt-3 border-t border-white/10 flex flex-col gap-2">
                  <a
                    href={resolvedGoogleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-xs font-semibold text-[#f5f7fa] flex items-center justify-center gap-1.5 transition-all"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#00d2ff]" />
                    <span>Publicar reseña directamente en Google Maps</span>
                    <ExternalLink className="w-3 h-3 opacity-75" />
                  </a>
                  <div className="flex items-center justify-between text-[11px] text-[#646e80] px-1">
                    <span>Acceso libre sin bloqueo de reseñas</span>
                    <span className="text-[#00d2ff] font-mono">
                      100% Google Compliant
                    </span>
                  </div>
                </div>
              </section>
            )}

            {/* PANTALLA 2: Ruta Alta (4 y 5 Estrellas -> Google Maps) */}
            {activeView === 'positive' && (
              <section className="animate-fadeIn">
                <button
                  type="button"
                  onClick={handleResetFlow}
                  className="inline-flex items-center gap-1 text-xs text-[#646e80] hover:text-[#9aa4b5] mb-3 cursor-pointer transition-colors"
                >
                  ← Cambiar calificación ({selectedRating}★)
                </button>

                <div className="w-[58px] h-[58px] rounded-[20px] mx-auto mb-4 flex items-center justify-center bg-[#008cff]/15 border border-[#00d2ff]/35 shadow-[0_10px_25px_-5px_rgba(0,140,255,0.3)] text-[#00d2ff]">
                  <Star className="w-7 h-7 fill-[#ffb800] text-[#ffb800]" />
                </div>

                <h4 className="text-[21px] font-bold leading-snug tracking-tight text-center text-[#f5f7fa] mb-2.5">
                  ¡Nos alegra que te haya gustado!
                </h4>
                <p className="text-sm leading-relaxed text-[#9aa4b5] text-center mb-6">
                  Como negocio local en Mexicali, tu recomendación nos ayuda
                  muchísimo a que más personas nos conozcan. ¿Nos apoyas
                  compartiendo tu experiencia en Google? Toma menos de 15
                  segundos.
                </p>

                <a
                  href={resolvedGoogleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-5 rounded-2xl text-white text-[15px] font-semibold flex items-center justify-center gap-2 transition-all shadow-[0_10px_26px_-6px_rgba(0,140,255,0.55),inset_0_1px_0_0_rgba(255,255,255,0.42)] hover:brightness-110"
                  style={{
                    background:
                      'linear-gradient(135deg, #0077ff 0%, #00b8ff 100%)',
                  }}
                >
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span>Calificar en Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>

                <button
                  type="button"
                  onClick={() => handleOpenPrivateFeedback(true)}
                  className="block w-full text-center mt-4 text-[13px] font-medium text-[#9aa4b5] hover:text-white underline underline-offset-4 decoration-[#9aa4b5]/40 cursor-pointer transition-colors"
                >
                  Enviar comentario solo al equipo
                </button>
              </section>
            )}

            {/* PANTALLA 3: Ruta Baja (1 a 3 Estrellas -> Buzón de Atención Directa) */}
            {activeView === 'feedback' && (
              <section className="animate-fadeIn">
                <button
                  type="button"
                  onClick={handleResetFlow}
                  className="inline-flex items-center gap-1 text-xs text-[#646e80] hover:text-[#9aa4b5] mb-3 cursor-pointer transition-colors"
                >
                  ← Cambiar calificación ({selectedRating}★)
                </button>

                <div className="w-[58px] h-[58px] rounded-[20px] mx-auto mb-4 flex items-center justify-center bg-[#ffb800]/10 border border-[#ffb800]/30 shadow-[0_10px_25px_-5px_rgba(255,184,0,0.22)] text-[#ffb800]">
                  <MessageSquare className="w-6 h-6" />
                </div>

                <h4 className="text-[20px] font-bold leading-snug tracking-tight text-center text-[#f5f7fa] mb-2">
                  {fromPositiveRoute
                    ? 'Envía tu comentario al equipo'
                    : 'Lamentamos no haber cumplido tus expectativas'}
                </h4>
                <p className="text-sm leading-relaxed text-[#9aa4b5] text-center mb-5">
                  {fromPositiveRoute
                    ? 'Tu mensaje llegará directo a gerencia. Gracias por ayudarnos a seguir mejorando.'
                    : 'Queremos resolver esto hoy mismo. Cuéntanos qué pasó y tu mensaje llegará directo a gerencia para darte seguimiento personal.'}
                </p>

                <form onSubmit={handleSubmitFeedback} noValidate>
                  <textarea
                    value={feedbackText}
                    onChange={(e) => {
                      setFeedbackText(e.target.value);
                      if (feedbackError) setFeedbackError(false);
                    }}
                    placeholder="Escribe aquí qué podemos mejorar o deja tu número si deseas que te contactemos..."
                    className="w-full min-h-[108px] p-3.5 rounded-2xl bg-[#06080d]/70 border border-white/15 focus:border-[#00d2ff] text-sm text-[#f5f7fa] placeholder:text-[#646e80] resize-none mb-2.5 focus:outline-none"
                  />

                  {feedbackError && (
                    <div className="text-xs text-[#ff6b6b] mb-3 text-left">
                      Por favor escribe un breve comentario antes de enviar.
                    </div>
                  )}

                  <label className="flex items-center gap-2 text-xs text-[#9aa4b5] mb-3.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={sendToWhatsappOnSubmit}
                      onChange={(e) =>
                        setSendToWhatsappOnSubmit(e.target.checked)
                      }
                      className="rounded border-white/20 bg-slate-900 text-[#008cff] focus:ring-0"
                    />
                    <span>
                      Simular alerta inmediata al WhatsApp de Gerencia
                    </span>
                  </label>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-5 rounded-2xl text-[15px] font-semibold text-[#f5f7fa] border border-white/20 cursor-pointer transition-all hover:bg-white/15"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(255, 255, 255, 0.13) 0%, rgba(255, 255, 255, 0.05) 100%)',
                      boxShadow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.25)',
                    }}
                  >
                    Enviar mensaje directo a gerencia
                  </button>
                </form>

                <p className="mt-4 pt-3.5 border-t border-white/10 text-center text-[11px] leading-relaxed text-[#646e80]">
                  ¿Prefieres dejar una opinión pública?{' '}
                  <a
                    href={resolvedGoogleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#9aa4b5] hover:text-[#00d2ff] underline underline-offset-2 transition-colors"
                  >
                    Haz clic aquí para ir a Google.
                  </a>
                </p>
              </section>
            )}

            {/* PANTALLA 4: Confirmación de Buzón Directo */}
            {activeView === 'success' && (
              <section className="animate-fadeIn text-center">
                <div className="w-[58px] h-[58px] rounded-[20px] mx-auto mb-4 flex items-center justify-center bg-[#008cff]/15 border border-[#00d2ff]/35 shadow-[0_10px_25px_-5px_rgba(0,140,255,0.3)] text-[#00d2ff]">
                  <Check className="w-7 h-7 stroke-[2.4]" />
                </div>

                <h4 className="text-[21px] font-bold leading-snug tracking-tight text-center text-[#f5f7fa] mb-2.5">
                  Mensaje recibido por gerencia
                </h4>
                <p className="text-sm leading-relaxed text-[#9aa4b5] text-center mb-5">
                  Gracias por avisarnos. Revisaremos tu caso de inmediato en{' '}
                  <strong className="text-white">{selectedBusinessName}</strong>{' '}
                  para mejorar nuestro servicio.
                </p>

                <button
                  type="button"
                  onClick={handleResetFlow}
                  className="block w-full text-center mt-2 text-[13px] font-medium text-[#00d2ff] hover:text-white underline underline-offset-4 cursor-pointer transition-colors"
                >
                  Volver a probar el simulador
                </button>
              </section>
            )}
          </div>

          <footer className="mt-3.5 text-[11px] tracking-wider text-[#646e80] text-center flex items-center gap-1.5">
            <Smartphone className="h-3.5 w-3.5 text-[#00d2ff]" />
            <span>
              Sistema NFC por{' '}
              <strong className="text-[#9aa4b5] font-semibold">
                Nexo Digital
              </strong>
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
};
