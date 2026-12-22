import React, { useMemo, useState } from 'react';
import {
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  Send,
  Sparkles,
  Tag,
} from 'lucide-react';
import type {
  SmartStandConfig,
  SmartStandMiniAppDemoData,
} from '../data/smartStandPresets.ts';

interface SmartStandMiniAppPreviewProps {
  config: SmartStandConfig;
  demoData: SmartStandMiniAppDemoData;
  validatedUrl: string;
}

function formatWhatsappDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '526862813710';
  if (digits.length === 10) return `52${digits}`;
  return digits;
}

export const SmartStandMiniAppPreview: React.FC<SmartStandMiniAppPreviewProps> = ({
  config,
  demoData,
  validatedUrl,
}) => {
  const [activeTab, setActiveTab] = useState<
    'servicios' | 'promos' | 'citas' | 'asistente'
  >('servicios');
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [bookingDay, setBookingDay] = useState<'Hoy' | 'Mañana' | 'Esta semana'>('Hoy');
  const [bookingSlot, setBookingSlot] = useState<'Mañana' | 'Tarde'>('Mañana');
  const [aiMessages, setAiMessages] = useState<
    Array<{ id: string; role: 'assistant' | 'user'; text: string }>
  >([]);
  const [aiInput, setAiInput] = useState('');

  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedServiceLabels = useMemo(
    () =>
      config.services
        .filter((s) => selectedServiceIds.includes(s.id))
        .map((s) => s.label),
    [config.services, selectedServiceIds]
  );

  const whatsappUrl = useMemo(() => {
    const digits = formatWhatsappDigits(config.whatsappNumber);
    const servicePart =
      selectedServiceLabels.length > 0
        ? `Me interesan estos servicios: ${selectedServiceLabels.join(', ')}.`
        : 'Me gustaría recibir información y cotización.';
    const message = `Hola ${config.businessName}, escaneé su NEXO Smart Stand 360. ${servicePart} Horario preferido: ${bookingDay} (${bookingSlot}).`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  }, [
    config.whatsappNumber,
    config.businessName,
    selectedServiceLabels,
    bookingDay,
    bookingSlot,
  ]);

  const handleAskMiniAi = (questionText: string, presetAnswer?: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;
    const reply =
      presetAnswer ||
      `En ${config.businessName} te atendemos en ${demoData.address} (${demoData.hours}). Contamos con ${config.services
        .slice(0, 3)
        .map((s) => s.label)
        .join(', ')}. Toca el botón de WhatsApp abajo para darte atención inmediata.`;
    setAiMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: trimmed },
      { id: `a-${Date.now() + 1}`, role: 'assistant', text: reply },
    ]);
    setAiInput('');
  };

  return (
    <div className="flex flex-col items-center justify-center w-full">
      {/* Marco del teléfono simulando la Mini App NEXO Experience al escanear el stand */}
      <div className="w-full max-w-[340px] rounded-[2.2rem] bg-slate-950 border-[6px] border-slate-800 shadow-[0_24px_60px_rgba(2,132,199,0.28)] overflow-hidden">
        {/* Barra superior tipo dispositivo */}
        <div className="px-5 pt-3 pb-2 bg-slate-950 flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span>NEXO EXPERIENCE</span>
          <span className="truncate max-w-[140px] text-cyan-400">
            {validatedUrl
              ? validatedUrl.replace(/^https?:\/\//i, '').slice(0, 22)
              : 'Vista previa vinculada'}
          </span>
        </div>

        {/* Encabezado corporativo dinámico */}
        <div
          className="px-4 py-4 border-b border-slate-800 space-y-2"
          style={{
            background: `linear-gradient(135deg, ${config.backgroundColor} 0%, ${config.uniformColor} 100%)`,
          }}
        >
          <div className="flex items-center gap-2.5">
            {config.logoDataUrl ? (
              <img
                src={config.logoDataUrl}
                alt={`Logotipo de ${config.businessName}`}
                referrerPolicy="no-referrer"
                className="h-10 w-10 rounded-xl object-contain bg-white/95 p-1 shrink-0"
              />
            ) : (
              <div
                className="h-10 w-10 rounded-xl flex items-center justify-center text-white font-display font-extrabold text-sm shrink-0 border border-white/20"
                style={{ backgroundColor: config.primaryColor }}
              >
                {(config.businessName || 'NX').slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="text-[10px] font-mono text-cyan-300 truncate">
                {config.headline}
              </div>
              <h4 className="font-display text-sm font-extrabold text-white truncate">
                {config.businessName}
              </h4>
            </div>
          </div>
          <p className="text-xs text-slate-200 leading-snug">
            {demoData.heroTagline}
          </p>
        </div>

        {/* Pestañas reales de la Mini App conectada */}
        <div className="grid grid-cols-4 gap-1 p-1.5 bg-slate-900 border-b border-slate-800">
          {(
            [
              { id: 'servicios', label: 'Servicios' },
              { id: 'promos', label: 'Promos' },
              { id: 'citas', label: 'Citas' },
              { id: 'asistente', label: 'IA' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
              style={
                activeTab === tab.id
                  ? { backgroundColor: config.primaryColor }
                  : undefined
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Cuerpo interactivo de la Mini App */}
        <div className="p-4 bg-[#070D1B] min-h-[300px] max-h-[340px] overflow-y-auto space-y-3">
          {activeTab === 'servicios' && (
            <div className="space-y-2">
              <div className="text-[11px] text-slate-400">
                Toca los servicios que necesitas para cotizar directo:
              </div>
              {config.services.map((srv) => {
                const selected = selectedServiceIds.includes(srv.id);
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => toggleService(srv.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      selected
                        ? 'bg-cyan-500/15 border-cyan-400 text-white'
                        : 'bg-slate-900/90 border-slate-800 text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">
                        {srv.label}
                      </div>
                      {srv.priceHint && (
                        <div className="text-[10px] text-slate-400 truncate">
                          {srv.priceHint}
                        </div>
                      )}
                    </div>
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        selected ? 'text-cyan-400' : 'text-slate-600'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'promos' && (
            <div className="space-y-3">
              <div
                className="rounded-xl p-3.5 border border-white/15 space-y-1.5"
                style={{
                  background: `linear-gradient(135deg, ${config.primaryColor}33, ${config.accentColor}26)`,
                }}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-300">
                  <Tag className="h-3.5 w-3.5 shrink-0" />
                  <span>Promoción activa</span>
                </div>
                <div className="text-xs font-bold text-white">
                  {demoData.promoTitle}
                </div>
                <p className="text-[11px] text-slate-200 leading-relaxed">
                  {demoData.promoDetail}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>Galería del establecimiento</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {demoData.galleryTags.map((tag) => (
                    <div
                      key={tag}
                      className="rounded-xl bg-slate-900 border border-slate-800 px-3 py-4 text-center text-[11px] font-medium text-slate-200"
                    >
                      {tag}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'citas' && (
            <div className="space-y-3">
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-3 space-y-2 text-xs text-slate-200">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{demoData.address}</span>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{demoData.hours}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Elige tu preferencia de horario</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Hoy', 'Mañana', 'Esta semana'] as const).map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setBookingDay(day)}
                      className={`py-2 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                        bookingDay === day
                          ? 'bg-cyan-500/20 border-cyan-400 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['Mañana', 'Tarde'] as const).map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setBookingSlot(slot)}
                      className={`py-2 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                        bookingSlot === slot
                          ? 'bg-cyan-500/20 border-cyan-400 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      Turno {slot}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'asistente' && (
            <div className="space-y-2.5">
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-3 text-xs text-slate-200 leading-relaxed flex items-start gap-2">
                <Bot className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{demoData.aiGreeting}</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {demoData.aiQuickQuestions.map((q) => (
                  <button
                    key={q.question}
                    type="button"
                    onClick={() => handleAskMiniAi(q.question, q.answer)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-cyan-200 text-left cursor-pointer"
                  >
                    {q.question}
                  </button>
                ))}
              </div>

              {aiMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl px-3 py-2 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#0284C7] text-white ml-6'
                      : 'bg-slate-900 border border-slate-800 text-slate-200 mr-4'
                  }`}
                >
                  {msg.text}
                </div>
              ))}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAskMiniAi(aiInput);
                }}
                className="flex items-center gap-1.5 pt-1"
              >
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder="Pregunta sobre un servicio..."
                  className="flex-1 rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Enviar consulta al asistente de vista previa"
                  className="p-2 rounded-lg bg-[#0284C7] text-white cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Barra inferior fija de acción comercial por WhatsApp */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 space-y-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-2"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span className="truncate">
              {selectedServiceLabels.length > 0
                ? `Cotizar (${selectedServiceLabels.length}) por WhatsApp`
                : demoData.bookingLabel}
            </span>
          </a>
          {validatedUrl && (
            <a
              href={validatedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>Abrir URL real vinculada</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
