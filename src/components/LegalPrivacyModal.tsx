import React, { useState } from 'react';
import { CheckCircle2, FileText, Lock, ShieldCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface LegalPrivacyModalProps {
  isOpen: boolean;
  initialTab?: 'privacy' | 'terms';
  brandName: string;
  cityLabel: string;
  officialWhatsapp: string;
  onClose: () => void;
}

export const LegalPrivacyModal: React.FC<LegalPrivacyModalProps> = ({
  isOpen,
  initialTab = 'privacy',
  brandName,
  cityLabel,
  officialWhatsapp,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'privacy' | 'terms'>(initialTab);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl bg-[#0A0F1D] text-white border border-slate-800 shadow-2xl overflow-hidden"
          >
            {/* Cabecera */}
            <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-900/70">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center">
                  <ShieldCheck className="h-5 w-5 text-cyan-400" />
                </div>
                <div>
                  <h3
                    id="legal-modal-title"
                    className="font-display text-base sm:text-lg font-bold text-white"
                  >
                    Aviso de Privacidad y Términos Legales
                  </h3>
                  <p className="text-[11px] font-mono text-slate-400">
                    {brandName} · {cityLabel} · Cumplimiento LFPDPPP &amp; Meta
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ventana legal"
                className="h-8 w-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Selector de pestañas */}
            <div className="px-4 sm:px-5 pt-3 bg-slate-900/40 border-b border-slate-800 flex gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('privacy')}
                className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  activeTab === 'privacy'
                    ? 'border-cyan-400 text-cyan-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Aviso de Privacidad (LFPDPPP)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('terms')}
                className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  activeTab === 'terms'
                    ? 'border-cyan-400 text-cyan-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Términos de Uso y Descargo</span>
              </button>
            </div>

            {/* Contenido desplazable */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
              {activeTab === 'privacy' ? (
                <>
                  <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 text-xs text-slate-300">
                    En cumplimiento con la{' '}
                    <strong className="text-white">
                      Ley Federal de Protección de Datos Personales en Posesión
                      de los Particulares (LFPDPPP)
                    </strong>{' '}
                    vigente en los Estados Unidos Mexicanos,{' '}
                    <strong className="text-cyan-300">{brandName}</strong>{' '}
                    (operando en {cityLabel}) pone a tu disposición el presente
                    Aviso de Privacidad Simplificado e Integral.
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-bold text-white text-sm">
                      1. Datos personales que recabamos
                    </h4>
                    <p>
                      Únicamente solicitamos los datos estrictamente necesarios
                      cuando llenas voluntariamente el formulario de cotización
                      o inicias conversación comercial: nombre de contacto,
                      nombre del negocio, giro comercial, teléfono / WhatsApp y
                      ciudad o zona de operación. No recabamos datos personales
                      sensibles ni datos bancarios en este sitio.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-bold text-white text-sm">
                      2. Finalidad del tratamiento de datos
                    </h4>
                    <p>
                      Tus datos se utilizan exclusivamente para: (a) elaborar y
                      enviarte la propuesta técnica y comercial de tu Mini App,
                      Catálogo Digital o sistema QR/NFC solicitado; (b) brindarte
                      atención y soporte directo vía WhatsApp; y (c) agendar
                      demostraciones solicitadas por ti. No vendemos, rentamos
                      ni compartimos tu información con terceros.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-bold text-white text-sm">
                      3. Derechos ARCO (Acceso, Rectificación, Cancelación y
                      Oposición)
                    </h4>
                    <p>
                      En cualquier momento puedes solicitar el acceso,
                      corrección o eliminación definitiva de tus datos enviando
                      un mensaje directo a nuestro canal oficial de atención en{' '}
                      {cityLabel}:{' '}
                      <strong className="text-cyan-300">
                        {officialWhatsapp}
                      </strong>
                      .
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <h4 className="font-bold text-white text-sm">
                      1. Naturaleza de los Servicios
                    </h4>
                    <p>
                      <strong className="text-cyan-300">{brandName}</strong> es
                      una agencia y estudio tecnológico dedicado al diseño e
                      implementación de Mini Apps Comerciales (PWA), Catálogos
                      Digitales Editables, soportes inteligentes QR + NFC y
                      asistentes comerciales para negocios y PyMEs.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-bold text-white text-sm">
                      2. Simulaciones y Calculadora de Retorno (ROI)
                    </h4>
                    <p>
                      Las proyecciones mostradas en la Calculadora de ROI y en
                      las demostraciones interactivas son estimaciones
                      ilustrativas basadas en el ticket promedio y volumen que
                      cada usuario ingresa. Los resultados comerciales de cada
                      negocio dependen de su giro, oferta, atención al cliente y
                      operación propia.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-bold text-white text-sm">
                      3. Independencia de Marcas de Terceros (Descargo Meta /
                      Google)
                    </h4>
                    <p>
                      Este sitio web no forma parte del sitio web de Facebook™,
                      Instagram™, WhatsApp™ ni de Meta Platforms, Inc., ni está
                      respaldado de ninguna manera por Meta Platforms, Inc. o
                      Google LLC. WhatsApp™, Facebook™ e Instagram™ son marcas
                      registradas de Meta Platforms, Inc.
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Pie del modal */}
            <div className="p-4 border-t border-slate-800 bg-slate-900/70 flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1.5 text-[11px] text-emerald-300 font-mono">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>Sitio verificado · Conexión segura HTTPS</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
