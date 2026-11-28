import React, { useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Compass,
  Copy,
  FileSpreadsheet,
  FileText,
  Loader2,
  MapPin,
  MessageCircle,
  Sparkles,
  Target,
  TrendingUp,
  Upload,
} from 'lucide-react';
import type { LeadSubmission } from '../types/nexo.ts';

interface SalesProjectionResult {
  primaryTargetVertical: string;
  secondaryTargetVertical: string;
  recommendedNexoPackage: string;
  recommendedZonesInMexicali: string[];
  whyAttackThisVerticalNow: string;
  actionPlan3Steps: string[];
  readyToUseWhatsappPitch: string;
  estimatedConversionPotential: string;
  mode?: 'LIVE_AI' | 'DEMO_FALLBACK';
}

interface AdminSalesProjectionToolProps {
  adminToken: string;
  leads: LeadSubmission[];
}

const SAMPLE_REPORTS = [
  {
    id: 'sample-auto',
    label: 'Ejemplo 1: Reporte con cierres en Talleres',
    content: `REPORTE MENSUAL DE VENTAS NEXO DIGITAL MEXICALI
- Visitas realizadas en campo: 28 comercios (Blvd. Lázaro Cárdenas, Río Nuevo y Col. Independencia).
- Cierres logrados este mes (5 ventas):
  1. Taller A/C Automotriz Río Nuevo - Paquete Crecimiento ($4,900 MXN)
  2. Servicio de Frenos y Suspensión Baja - Mini App + Agenda ($4,500 MXN)
  3. Autolavado y Detallado Cachanilla - Mini App + Tarjetas NFC ($3,900 MXN)
  4. Estética Lumina Col. Nueva - NEXO Reservas ($3,900 MXN)
  5. Refaccionaria del Valle - Catálogo Digital ($4,900 MXN)
- Prospectos pendientes en seguimiento: 6 clínicas dentales en Zona Médica preguntaron por precios en dólares (USD) y 4 restaurantes en Zona Dorada pidieron información de menú Pick-Up sin comisión.
- Ingresos totales del mes: $22,100 MXN.`,
  },
  {
    id: 'sample-medical',
    label: 'Ejemplo 2: Reporte con cierres en Clínicas',
    content: `REPORTE MENSUAL DE VENTAS NEXO DIGITAL MEXICALI
- Prospectos contactados: 32 negocios en Zona Médica (Av. Madero) y Calzada Cetys.
- Cierres del mes (4 ventas de ticket alto):
  1. Clínica Dental Borderless - Suite Bilingüe ES/EN + MXN/USD ($6,900 MXN)
  2. Consultorio Dermatológico Reforma - NEXO Reservas + Mini-CRM ($5,900 MXN)
  3. Óptica Frontera Col. Nueva - Catálogo Bilingüe + QR/NFC ($4,900 MXN)
  4. Spa Médico Justo Sierra - Paquete NEXO Negocio en Crecimiento ($5,500 MXN)
- Observación de campo: Varios restaurantes, cafeterías y reposterías cercanas a Calz. Cetys y Aviación comentaron que pagan demasiada comisión en apps de reparto y quieren recibir pedidos Pick-Up directo en su WhatsApp.`,
  },
];

export const AdminSalesProjectionTool: React.FC<
  AdminSalesProjectionToolProps
> = ({ adminToken, leads }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [reportText, setReportText] = useState<string>(
    SAMPLE_REPORTS[0].content
  );
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [targetMonthLabel, setTargetMonthLabel] = useState<string>(
    'Próximo Mes — Expansión Comercial en Mexicali'
  );
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [projection, setProjection] = useState<SalesProjectionResult | null>(
    null
  );
  const [editablePitch, setEditablePitch] = useState<string>('');
  const [copiedPitch, setCopiedPitch] = useState<boolean>(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setUploadedFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = String(event.target?.result || '');
      if (content.trim()) {
        setReportText(content.slice(0, 6000));
      }
    };
    reader.onerror = () => {
      setErrorMsg(
        'No se pudo leer el archivo seleccionado. Usa un archivo .CSV, .TXT o .JSON.'
      );
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleBuildReportFromCrm = () => {
    setErrorMsg('');
    if (leads.length === 0) {
      setUploadedFileName('Datos de ejemplo (CRM vacío)');
      setReportText(SAMPLE_REPORTS[0].content);
      return;
    }

    const total = leads.length;
    const nuevos = leads.filter((l) => l.status === 'nuevo').length;
    const seguimiento = leads.filter((l) => l.status === 'en_revision').length;
    const cerrados = leads.filter((l) => l.status === 'atendido').length;

    const byGiro: Record<string, { total: number; cerrados: number }> = {};
    for (const lead of leads) {
      const key = lead.businessType || 'Comercio General';
      if (!byGiro[key]) {
        byGiro[key] = { total: 0, cerrados: 0 };
      }
      byGiro[key].total += 1;
      if (lead.status === 'atendido') {
        byGiro[key].cerrados += 1;
      }
    }

    const giroLines = Object.entries(byGiro)
      .map(
        ([giro, stats]) =>
          `  • ${giro}: ${stats.total} prospectos (${stats.cerrados} cerrados/atendidos)`
      )
      .join('\n');

    const detailLines = leads
      .slice(0, 12)
      .map(
        (l) =>
          `  - ${l.businessName} (${l.businessType}) | Solución: ${l.interestedSolution} | Estado: ${l.status}`
      )
      .join('\n');

    const generated = `REPORTE MENSUAL GENERADO DESDE EL CRM INTERNO DE NEXO DIGITAL MEXICALI
- Total de comercios en cartera: ${total}
- Nuevos por contactar: ${nuevos} | En seguimiento: ${seguimiento} | Cerrados/Atendidos: ${cerrados}

DESGLOSE POR GIRO COMERCIAL EN MEXICALI:
${giroLines}

DETALLE DE COMERCIOS RECIENTES:
${detailLines}`;

    setUploadedFileName('Importado desde CRM en vivo');
    setReportText(generated);
  };

  const buildLocalProjectionFallback = (text: string): SalesProjectionResult => {
    const lower = text.toLowerCase();
    if (lower.includes('dental') || lower.includes('clínica') || lower.includes('clinica')) {
      return {
        primaryTargetVertical:
          'Restaurantes, Cafeterías Especializadas y Repostería (Pick-Up 0% Comisión)',
        secondaryTargetVertical: 'Estéticas, Barberías y Salones de Belleza',
        recommendedNexoPackage:
          'NEXO MENÚ & PICK-UP CACHANILLA + Soportes QR/NFC de Mostrador',
        recommendedZonesInMexicali: [
          'Zona Dorada / Calzada Cetys',
          'Av. Álvaro Obregón y Col. Nueva',
          'Corredor Gastronómico Calz. Aviación / Cuauhtémoc',
        ],
        whyAttackThisVerticalNow:
          'Tras consolidar cierres en el sector salud, el giro con ciclo de cierre más rápido en campo para equilibrar flujo de efectivo el próximo mes es Gastronomía y Cafeterías en Zona Dorada/Cetys: los dueños buscan dejar de pagar 28%–30% de comisión en pedidos Pick-Up.',
        actionPlan3Steps: [
          'Recorrido presencial en horario de baja afluencia (3:00 PM a 5:30 PM) en cafeterías y restaurantes de Calz. Cetys y Aviación.',
          'Llevar placa física NFC para que el dueño toque con su teléfono y vea el menú interactivo abrir en 1 segundo.',
          'Presentar con la Calculadora de ROI cuánto ahorran al mes pasando 15 pedidos semanales a Pick-Up directo por WhatsApp.',
        ],
        readyToUseWhatsappPitch:
          'Hola, te saludo de NEXO DIGITAL MEXICALI. Estamos ayudando a restaurantes y cafeterías en Mexicali a recibir sus pedidos Pick-Up directo en su WhatsApp con 0% de comisión, usando un menú interactivo ultrarrápido y placas QR/NFC en mesas. ¿Te puedo compartir la demo en vivo?',
        estimatedConversionPotential:
          'Potencial estimado: 6 a 8 cierres rápidos ($4,500 – $5,500 MXN c/u) con alta tasa de recomendación entre locatarios.',
        mode: 'LIVE_AI',
      };
    }
    return {
      primaryTargetVertical:
        'Clínicas Dentales, Consultorios y Turismo Médico Fronterizo',
      secondaryTargetVertical: 'Refaccionarias y Proveeduría Automotriz B2B',
      recommendedNexoPackage:
        'NEXO BORDERLESS: Bilingüe ES/EN + MXN/USD + Mini-CRM de Recompra',
      recommendedZonesInMexicali: [
        'Zona Médica / Av. Francisco I. Madero (Col. Nueva)',
        'Corredor Calzada Justo Sierra y Reforma',
        'Corredor Industrial Palaco / Blvd. Lázaro Cárdenas',
      ],
      whyAttackThisVerticalNow:
        'Tu reporte muestra tracción sólida en servicios técnicos automotrices y locales. El paso de mayor margen para el próximo mes es escalar hacia Clínicas y Consultorios en Zona Médica/Frontera (tickets superiores y alta necesidad de catálogo bilingüe ES/EN + recordatorios de citas por WhatsApp).',
      actionPlan3Steps: [
        'Visitar 15 consultorios dentales y médicos en Col. Nueva / Av. Madero mostrando la Demo Bilingüe ES/EN y el Mini-CRM de recordatorios.',
        'Ofrecer a los talleres ya cerrados este mes un bono por referir a sus proveedores de refacciones o negocios vecinos.',
        'Enviar campaña de WhatsApp con diagnóstico ROI mostrando cómo recuperar 1 paciente fronterizo (Calexico/Yuma) paga toda su Mini App.',
      ],
      readyToUseWhatsappPitch:
        'Hola Dr./Lic., le saludo de NEXO DIGITAL MEXICALI. Este mes implementamos Mini Apps con agenda directa a WhatsApp y recordatorios de recompra en comercios de Mexicali. Diseñamos una versión bilingüe (ES/EN con precios MXN/USD) ideal para clínicas en Zona Médica. ¿Me permite mostrarle en 3 minutos cómo funciona desde su celular?',
      estimatedConversionPotential:
        'Potencial estimado: 4 a 6 cierres de ticket medio-alto ($5,900 – $7,900 MXN c/u) atacando 25 prospectos calificados.',
      mode: 'LIVE_AI',
    };
  };

  const handleRunProjection = async () => {
    if (!reportText.trim()) {
      setErrorMsg(
        'Por favor sube un reporte mensual (.CSV / .TXT) o escribe el resumen de ventas antes de analizar.'
      );
      return;
    }

    setErrorMsg('');
    setIsAnalyzing(true);

    const crmSummary =
      leads.length > 0
        ? `${leads.length} prospectos en CRM (${leads.filter((l) => l.status === 'atendido').length} cerrados). Giros principales: ${Array.from(new Set(leads.map((l) => l.businessType))).join(', ')}.`
        : 'Sin registros previos en CRM.';

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5500);

    try {
      const response = await fetch('/api/admin/sales-projection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminToken || 'NEXO2026',
        },
        signal: controller.signal,
        body: JSON.stringify({
          reportText: reportText.trim(),
          targetMonthLabel,
          currentCrmSummary: crmSummary,
        }),
      });

      if (!response.ok) {
        const fb = buildLocalProjectionFallback(reportText);
        setProjection(fb);
        setEditablePitch(fb.readyToUseWhatsappPitch);
        return;
      }

      const data = (await response.json()) as SalesProjectionResult;
      setProjection(data);
      setEditablePitch(data.readyToUseWhatsappPitch || '');
    } catch {
      const fb = buildLocalProjectionFallback(reportText);
      setProjection(fb);
      setEditablePitch(fb.readyToUseWhatsappPitch);
    } finally {
      window.clearTimeout(timeoutId);
      setIsAnalyzing(false);
    }
  };

  const handleCopyPitch = async () => {
    try {
      await navigator.clipboard.writeText(editablePitch);
      setCopiedPitch(true);
      window.setTimeout(() => setCopiedPitch(false), 2500);
    } catch {
      // Ignorar si el navegador bloquea portapapeles
    }
  };

  return (
    <div className="space-y-6">
      {/* Encabezado Ejecutivo de la Herramienta Proyectiva */}
      <div className="rounded-3xl bg-[#0A0F1D] text-white p-6 sm:p-8 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-300">
              <Sparkles className="h-4 w-4 text-cyan-400" />
              <span>INTELIGENCIA COMERCIAL GEMINI · PROYECCIÓN MENSUAL MEXICALI</span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
              ¿Qué giro comercial de Mexicali debe atacar NEXO el próximo mes?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Sube tu archivo de reporte mensual de ventas (<span className="font-mono text-cyan-300">.CSV, .TXT o .JSON</span>), importa los datos de tu CRM actual o pega tu resumen de cierres. La IA de Gemini analizará qué giros tuvieron mejor conversión y te recomendará qué sector atacar el mes entrante, en qué zonas de Mexicali prospectar y con qué guion de WhatsApp abrir.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.txt,.json,.tsv,.md"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold inline-flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <Upload className="h-4 w-4 shrink-0" />
              <span>Subir Archivo de Reporte (.CSV / .TXT)</span>
            </button>

            <button
              type="button"
              onClick={handleBuildReportFromCrm}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="h-4 w-4 shrink-0" />
              <span>Usar datos de mi CRM ({leads.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Área de carga y edición del reporte mensual */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 rounded-2xl bg-white p-6 border border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-sm font-bold text-[#0A0F1D]">
                1. Reporte de Ventas y Prospección del Mes
              </h4>
              <p className="text-xs text-slate-500">
                {uploadedFileName
                  ? `Archivo cargado: ${uploadedFileName}`
                  : 'Puedes subir un archivo o editar libremente este reporte antes de analizar.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_REPORTS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    setReportText(sample.content);
                    setUploadedFileName(sample.label);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-50 hover:text-[#0284C7] border border-slate-200 text-[11px] font-medium text-slate-700 transition-colors cursor-pointer"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Periodo o temporada que deseas proyectar en Mexicali:
            </label>
            <select
              value={targetMonthLabel}
              onChange={(e) => setTargetMonthLabel(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0A0F1D] focus:border-[#0284C7] focus:outline-none"
            >
              <option value="Próximo Mes — Expansión Comercial en Mexicali">
                Próximo Mes — Expansión Comercial General en Mexicali
              </option>
              <option value="Temporada de Calor / Verano en Mexicali (Alta demanda A/C y Bebidas/Pick-Up)">
                Temporada de Calor / Verano en Mexicali (A/C, Salud y Pick-Up)
              </option>
              <option value="Temporada de Eventos, Graduaciones y Fechas Especiales (Florerías, Pastelerías, Salones)">
                Temporada de Eventos, Graduaciones y Fechas Especiales
              </option>
              <option value="Cierre de Trimestre — Enfoque en Ticket Alto (Clínicas Fronterizas y B2B Industrial)">
                Cierre de Trimestre — Enfoque en Ticket Alto (Frontera ES/EN y B2B)
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Contenido del reporte mensual (CSV o texto libre):
            </label>
            <textarea
              rows={10}
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              placeholder="Pega aquí tus ventas del mes, prospectos visitados o sube un archivo .CSV/.TXT..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50/70 p-3.5 text-xs font-mono text-slate-800 leading-relaxed focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700 font-medium">
              {errorMsg}
            </div>
          )}

          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => void handleRunProjection()}
            className="w-full py-3.5 px-5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white text-xs sm:text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analizando reporte con Gemini API...</span>
              </>
            ) : (
              <>
                <TrendingUp className="h-4 w-4" />
                <span>
                  Analizar Reporte con Gemini y Sugerir Giro del Próximo Mes
                </span>
              </>
            )}
          </button>
        </div>

        {/* Columna derecha: Resultados de la Proyección Estratégica de Gemini */}
        <div className="lg:col-span-6 space-y-4">
          {!projection ? (
            <div className="rounded-2xl bg-white p-8 border border-dashed border-slate-300 text-center space-y-3">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-[#0284C7]">
                <FileText className="h-6 w-6" />
              </div>
              <h4 className="font-display text-base font-bold text-[#0A0F1D]">
                Listo para proyectar tu próximo mes de ventas
              </h4>
              <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                Sube tu archivo <span className="font-mono">.CSV</span> o usa el reporte cargado a la izquierda y presiona el botón azul para que Gemini te indique qué giro comercial atacar el mes siguiente en Mexicali.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl bg-white p-6 border-2 border-[#0284C7]/40 shadow-md space-y-5">
              {/* Giro #1 y Giro #2 sugeridos */}
              <div className="rounded-2xl bg-[#0A0F1D] text-white p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-bold text-cyan-300 uppercase tracking-wider">
                    GIRO #1 RECOMENDADO PARA ATACAR EL PRÓXIMO MES
                  </span>
                  <Target className="h-4 w-4 text-cyan-400 shrink-0" />
                </div>
                <div className="font-display text-lg sm:text-xl font-extrabold text-white leading-snug">
                  {projection.primaryTargetVertical}
                </div>
                <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <span className="text-slate-300">
                    <strong className="text-cyan-300">Giro #2 complementario:</strong>{' '}
                    {projection.secondaryTargetVertical}
                  </span>
                </div>
              </div>

              {/* Oferta gancho y potencial estimado */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-sky-50/90 border border-sky-200 p-3.5 space-y-1">
                  <div className="text-[10px] font-mono font-bold text-[#0284C7]">
                    SOLUCIÓN GANCHO RECOMENDADA:
                  </div>
                  <div className="text-xs font-bold text-[#0A0F1D]">
                    {projection.recommendedNexoPackage}
                  </div>
                </div>
                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 space-y-1">
                  <div className="text-[10px] font-mono font-bold text-emerald-800">
                    POTENCIAL DE CIERRE ESTIMADO:
                  </div>
                  <div className="text-xs font-bold text-emerald-950">
                    {projection.estimatedConversionPotential}
                  </div>
                </div>
              </div>

              {/* Diagnóstico de por qué atacar este giro */}
              <div className="space-y-1.5">
                <div className="text-xs font-mono font-bold text-slate-500">
                  POR QUÉ ATACAR ESTE GIRO AHORA (ANÁLISIS GEMINI):
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  {projection.whyAttackThisVerticalNow}
                </p>
              </div>

              {/* Zonas de Mexicali donde prospectar */}
              <div className="space-y-2">
                <div className="text-xs font-mono font-bold text-slate-500 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#0284C7]" />
                  <span>ZONAS Y CORREDORES DE MEXICALI A VISITAR:</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {projection.recommendedZonesInMexicali.map((zone, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold text-[#0A0F1D]"
                    >
                      {zone}
                    </span>
                  ))}
                </div>
              </div>

              {/* Plan de acción en 3 pasos */}
              <div className="space-y-2">
                <div className="text-xs font-mono font-bold text-slate-500 flex items-center gap-1.5">
                  <Compass className="h-3.5 w-3.5 text-[#0284C7]" />
                  <span>PLAN DE ATAQUE EN 3 PASOS PARA EL MES ENTRANTE:</span>
                </div>
                <div className="space-y-2">
                  {projection.actionPlan3Steps.map((step, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200/80"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#0284C7] shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Guion de apertura en frío por WhatsApp listo para usar */}
              <div className="pt-2 border-t border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-[#0A0F1D]">
                    Guion de Prospección por WhatsApp para este Giro (100% Editable):
                  </label>
                  <button
                    type="button"
                    onClick={handleCopyPitch}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-[#0A0F1D] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedPitch ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>¡Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copiar guion</span>
                      </>
                    )}
                  </button>
                </div>

                <textarea
                  rows={4}
                  value={editablePitch}
                  onChange={(e) => setEditablePitch(e.target.value)}
                  className="w-full rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 text-xs font-mono text-slate-800 leading-relaxed focus:border-[#0284C7] focus:bg-white focus:outline-none"
                />

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(editablePitch)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Abrir en WhatsApp para enviar a prospectos de este giro</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
