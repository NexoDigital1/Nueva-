import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  MessageCircle,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  Terminal,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  NexoStructuredPdfProposal,
  downloadStructuredProposalPdf,
  printStructuredProposalPreview,
} from '../utils/generateProposal.ts';

function buildWhatsAppUrl(phoneRaw: string, text: string): string {
  const digits = (phoneRaw || '6862813710').replace(/\D/g, '');
  const fullPhone = digits.length === 10 ? `52${digits}` : digits || '526862813710';
  return `https://wa.me/${fullPhone}?text=${encodeURIComponent(text)}`;
}

interface ProposalPdfPreviewModalProps {
  isOpen: boolean;
  proposalData: NexoStructuredPdfProposal | null;
  onClose: () => void;
  onSelectProposalForLeadForm?: (proposalData: NexoStructuredPdfProposal) => void;
}

export const ProposalPdfPreviewModal: React.FC<ProposalPdfPreviewModalProps> = ({
  isOpen,
  proposalData,
  onClose,
  onSelectProposalForLeadForm,
}) => {
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen || !proposalData) return null;

  const handleDownloadPdf = async () => {
    setIsDownloadingPdf(true);
    setDownloadSuccess(false);
    try {
      await downloadStructuredProposalPdf(proposalData);
      setDownloadSuccess(true);
      window.setTimeout(() => setDownloadSuccess(false), 4000);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handlePrintPdf = () => {
    printStructuredProposalPreview(proposalData);
  };

  const whatsappMessage = [
    `Hola *${proposalData.agency.brandName}*, he generado mi Propuesta Comercial PDF y deseo confirmar los siguientes pasos:`,
    `• *Folio PDF:* ${proposalData.proposalId}`,
    `• *Negocio:* ${proposalData.client.businessName}`,
    `• *Contacto:* ${proposalData.client.contactName} (${proposalData.client.phoneOrWhatsapp})`,
    `• *Giro:* ${proposalData.client.businessType}`,
    `• *Solución:* ${proposalData.proposal.recommendedPackageName}`,
    `• *Inversión autorizada:* ${proposalData.financials.oneTimeInvestmentMxn} (${proposalData.financials.oneTimeInvestmentUsd})`,
  ].join('\n');

  const whatsappHref = buildWhatsAppUrl(
    proposalData.agency.officialWhatsapp || '686 281 3710',
    whatsappMessage
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-proposal-preview-title"
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
    >
      <div className="w-full max-w-5xl rounded-2xl bg-slate-900 border border-cyan-500/40 shadow-[0_25px_80px_rgba(2,132,199,0.28)] overflow-hidden flex flex-col max-h-[94vh]">
        {/* Barra Superior de Herramientas PDF */}
        <div className="px-4 sm:px-6 py-3.5 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  id="pdf-proposal-preview-title"
                  className="font-display text-sm sm:text-base font-bold text-white"
                >
                  Vista Previa de Propuesta Comercial PDF
                </h3>
                <span className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/30 text-[10px] font-mono font-bold text-cyan-300">
                  {proposalData.proposalId}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-mono text-emerald-300">
                  <Terminal className="h-2.5 w-2.5" />
                  <span>generateProposal() · {proposalData.latencyMs}ms</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Documento comercial estructurado A4 generado en backend para{' '}
                <strong className="text-slate-200">
                  {proposalData.client.businessName}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleDownloadPdf()}
              disabled={isDownloadingPdf}
              className="px-3.5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
            >
              <Download className="h-3.5 w-3.5" />
              <span>
                {isDownloadingPdf
                  ? 'Generando PDF...'
                  : downloadSuccess
                    ? '¡PDF Descargado!'
                    : 'Descargar PDF (.pdf)'}
              </span>
            </button>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Printer className="h-3.5 w-3.5 text-cyan-300" />
              <span className="hidden sm:inline">Imprimir</span>
            </button>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Confirmar por WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar vista previa de propuesta PDF"
              className="h-8 w-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Lienzo del Documento Comercial PDF (Hoja A4 Ejecutiva) */}
        <div className="p-3 sm:p-6 overflow-y-auto bg-slate-950/90 flex-1">
          <div className="mx-auto max-w-4xl rounded-xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden">
            {/* Encabezado Oficial de la Hoja PDF */}
            <div className="bg-[#090D16] text-white px-6 sm:px-8 py-6 border-b-4 border-[#0284C7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>PROPUESTA COMERCIAL EJECUTIVA · MEXICALI, B.C.</span>
                </div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  {proposalData.agency.brandName}
                </div>
                <div className="text-xs text-slate-300 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>WhatsApp Oficial: {proposalData.agency.officialWhatsapp}</span>
                  <span>·</span>
                  <span>{proposalData.agency.shortLinkUrl}</span>
                  <span>·</span>
                  <span>{proposalData.agency.cityLabel}</span>
                </div>
              </div>

              <div className="rounded-xl bg-slate-900/95 border border-cyan-500/40 px-4 py-3 text-left sm:text-right font-mono shrink-0">
                <div className="text-xs font-bold text-cyan-300">
                  FOLIO: {proposalData.proposalId}
                </div>
                <div className="text-[11px] text-slate-300 mt-1">
                  Emisión: {proposalData.issuedDateFormatted}
                </div>
                <div className="text-[11px] font-bold text-emerald-400 mt-0.5">
                  Vigencia: {proposalData.validUntilFormatted}
                </div>
              </div>
            </div>

            {/* Cuerpo de la Hoja A4 */}
            <div className="p-6 sm:p-8 space-y-6">
              {/* Sección 1: Datos Recolectados del Prospecto (Lead Data) */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 sm:p-5">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#0284C7] mb-2">
                  1. Datos del Comercio / Prospecto en Mexicali
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <div className="text-[11px] text-slate-500">Nombre del Negocio</div>
                    <div className="font-display text-base font-bold text-slate-900">
                      {proposalData.client.businessName}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">
                      Contacto & WhatsApp
                    </div>
                    <div className="text-sm font-semibold text-slate-800">
                      {proposalData.client.contactName} ·{' '}
                      <span className="font-mono text-[#0284C7]">
                        {proposalData.client.phoneOrWhatsapp}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">
                      Giro Comercial & Ubicación
                    </div>
                    <div className="text-sm font-semibold text-slate-800">
                      {proposalData.client.businessType} ({proposalData.client.colonia})
                    </div>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
                  <div>
                    <strong className="text-slate-900">
                      Productos / Servicios Principales:
                    </strong>{' '}
                    {proposalData.client.productsOrServices}
                  </div>
                  <div>
                    <strong className="text-slate-900">Objetivo Comercial:</strong>{' '}
                    {proposalData.client.needDescription}
                  </div>
                </div>
              </div>

              {/* Sección 2: Diagnóstico Comercial (analyzeBusiness) */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#0284C7]">
                  2. Diagnóstico Comercial y Puntos Críticos Detectados (analyzeBusiness)
                </div>
                <div className="rounded-xl border border-slate-200 p-4 space-y-2.5 bg-white">
                  <div className="text-xs sm:text-sm text-slate-800">
                    <strong className="text-slate-950">Diagnóstico actual:</strong>{' '}
                    {proposalData.analysis.digitalPresenceDiagnosis}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1">
                    {proposalData.analysis.salesProblemsDetected.map((problem, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg bg-amber-50/70 border border-amber-200/80 p-3 text-xs text-slate-800"
                      >
                        <div className="font-mono font-bold text-amber-800 text-[11px] mb-1">
                          Freno Comercial #{idx + 1}
                        </div>
                        <p className="leading-relaxed">{problem}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sección 3: Paquete Recomendado y Tabla de Módulos (generateProposal) */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#0284C7]">
                    3. Solución Recomendada: {proposalData.proposal.recommendedPackageName}
                  </div>
                  <span className="px-2.5 py-0.5 rounded-md bg-sky-100 text-[#0369A1] text-[11px] font-mono font-bold">
                    Entrega: {proposalData.proposal.deliveryDays}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs">
                        <th className="py-2.5 px-4 font-mono font-bold">Código</th>
                        <th className="py-2.5 px-4 font-bold">
                          Módulo / Entregable Incluido
                        </th>
                        <th className="py-2.5 px-4 font-bold">
                          Propósito e Impacto en Ventas
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {proposalData.proposal.includedServices.map((srv) => (
                        <tr key={srv.code} className="hover:bg-sky-50/40">
                          <td className="py-3 px-4 font-mono font-bold text-[#0284C7] whitespace-nowrap">
                            {srv.code}
                          </td>
                          <td className="py-3 px-4 font-bold text-slate-900">
                            {srv.title}
                          </td>
                          <td className="py-3 px-4 text-slate-700 leading-relaxed">
                            {srv.purpose}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Sección 4: Plan de Marketing y Conversión en Mostrador (createMarketingPlan) */}
              <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800">
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span>
                    4. Estrategia de Marketing y Conversión Local en Mexicali (createMarketingPlan)
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-800">
                  <div className="rounded-lg bg-white/90 border border-emerald-200/80 p-3">
                    <div className="font-bold text-emerald-950 mb-0.5">
                      Oferta Gancho Recomendada:
                    </div>
                    <p className="leading-relaxed">
                      {proposalData.marketingPlan.hookOffer}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white/90 border border-emerald-200/80 p-3">
                    <div className="font-bold text-emerald-950 mb-0.5">
                      Captura en Mostrador con Placa NFC + QR:
                    </div>
                    <p className="leading-relaxed">
                      {proposalData.marketingPlan.nfcQrCounterStrategy}
                    </p>
                  </div>
                </div>
              </div>

              {/* Sección 5: Cronograma de Entrega en 5 Días Hábiles */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#0284C7]">
                  5. Cronograma de Implementación Llave en Mano (5 Días Hábiles)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {proposalData.deliverySchedule.map((item) => (
                    <div
                      key={item.day}
                      className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1"
                    >
                      <div className="text-xs font-mono font-bold text-[#0284C7]">
                        {item.day}
                      </div>
                      <div className="text-xs font-bold text-slate-900">
                        {item.stage}
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        {item.deliverable}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sección 6: Resumen Financiero, Garantía Triple NEXO y Código QR Oficial */}
              <div className="rounded-2xl bg-[#090D16] text-white p-5 sm:p-6 border-2 border-[#0284C7] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-2 flex-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/30 text-[11px] font-mono font-bold text-cyan-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>INVERSIÓN ÚNICA AUTORIZADA · 0% COMISIONES MENSUALES</span>
                  </div>
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="font-display text-3xl sm:text-4xl font-extrabold text-white">
                      {proposalData.financials.oneTimeInvestmentMxn}
                    </span>
                    <span className="text-sm sm:text-base font-mono font-semibold text-cyan-300">
                      ({proposalData.financials.oneTimeInvestmentUsd})
                    </span>
                  </div>
                  <p className="text-xs text-emerald-300 font-semibold">
                    Retorno de Inversión Proyectado (ROI):{' '}
                    {proposalData.proposal.estimatedRoiMexicali}
                  </p>
                  <div className="pt-1 text-[11px] text-slate-300 space-y-0.5">
                    <div>
                      <strong>Condiciones:</strong>{' '}
                      {proposalData.financials.paymentTerms}
                    </div>
                    <div>
                      <strong>Alojamiento:</strong>{' '}
                      {proposalData.financials.hostingYearOne}
                    </div>
                    <div className="text-cyan-200 font-mono">
                      {proposalData.financials.guarantee}
                    </div>
                  </div>
                </div>

                {/* Bloque QR Escaneable dentro de la Propuesta PDF */}
                <div className="rounded-xl bg-white text-slate-900 p-3 flex flex-col items-center text-center shrink-0 mx-auto md:mx-0 w-40">
                  <img
                    src={proposalData.agency.qrImageUrl}
                    alt="Código QR Oficial NEXO DIGITAL MEXICALI"
                    className="h-28 w-28 object-contain"
                  />
                  <div className="mt-1.5 flex items-center gap-1 text-[10px] font-mono font-bold text-slate-800">
                    <QrCode className="h-3 w-3 text-[#0284C7]" />
                    <span>ESCANEA DEMO EN VIVO</span>
                  </div>
                  <div className="text-[9px] text-slate-500 truncate w-full">
                    is.gd/nexodigitalmexicali
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Barra Inferior de Acción Rápida */}
        <div className="px-4 sm:px-6 py-3.5 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>
              Propuesta sincronizada con el motor comercial de{' '}
              <strong>NEXO DIGITAL MEXICALI</strong>.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onSelectProposalForLeadForm && (
              <button
                type="button"
                onClick={() => {
                  onSelectProposalForLeadForm(proposalData);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-cyan-200 text-xs font-bold cursor-pointer transition-colors"
              >
                Aplicar al Formulario de Solicitud
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleDownloadPdf()}
              disabled={isDownloadingPdf}
              className="px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Descargar Propuesta PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
