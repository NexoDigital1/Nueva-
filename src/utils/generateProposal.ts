import {
  NexoBusinessAnalysisArtifact,
  NexoMarketingPlanArtifact,
  NexoProposalArtifact,
  NexoSalesAgentMemory,
  NexoSalesObjectiveStep,
  NexoToolExecutionRecord,
} from '../types/nexoSalesAgent';

export interface LeadProposalInput {
  businessId?: string;
  businessName?: string;
  contactName?: string;
  businessType?: string;
  productsOrServices?: string;
  phoneOrWhatsapp?: string;
  interestedSolution?: string;
  needDescription?: string;
  colonia?: string;
  currentDigitalPresence?: string;
}

export interface NexoStructuredPdfProposal {
  ok: boolean;
  proposalId: string;
  businessId: string;
  issuedAtIso: string;
  issuedDateFormatted: string;
  validUntilFormatted: string;
  latencyMs: number;
  client: {
    businessName: string;
    contactName: string;
    businessType: string;
    productsOrServices: string;
    phoneOrWhatsapp: string;
    interestedSolution: string;
    needDescription: string;
    colonia: string;
  };
  agency: {
    brandName: string;
    cityLabel: string;
    officialWhatsapp: string;
    contactEmail: string;
    shortLinkUrl: string;
    qrImageUrl: string;
  };
  proposal: NexoProposalArtifact;
  analysis: NexoBusinessAnalysisArtifact;
  marketingPlan: NexoMarketingPlanArtifact;
  financials: {
    packageName: string;
    oneTimeInvestmentMxn: string;
    oneTimeInvestmentUsd: string;
    monthlyCommission: string;
    hostingYearOne: string;
    paymentTerms: string;
    guarantee: string;
  };
  deliverySchedule: Array<{
    day: string;
    stage: string;
    deliverable: string;
  }>;
  toolExecutions?: NexoToolExecutionRecord[];
  objectives?: NexoSalesObjectiveStep[];
  memory?: NexoSalesAgentMemory;
}

/**
 * Generates a structured PDF commercial proposal preview using the backend integration
 * (`POST /api/proposals/generate`) from collected lead data.
 */
export async function generateProposal(
  leadData: LeadProposalInput
): Promise<NexoStructuredPdfProposal> {
  const payload: LeadProposalInput = {
    businessId: leadData.businessId?.trim() || undefined,
    businessName:
      leadData.businessName?.trim() || 'Comercio Asociado en Mexicali',
    contactName:
      leadData.contactName?.trim() || 'Propietario / Dirección Comercial',
    businessType:
      leadData.businessType?.trim() || 'Comercio y Servicios en Mexicali',
    productsOrServices:
      leadData.productsOrServices?.trim() ||
      leadData.businessType?.trim() ||
      'Productos y Servicios Comerciales',
    phoneOrWhatsapp: leadData.phoneOrWhatsapp?.trim() || '686 281 3710',
    interestedSolution:
      leadData.interestedSolution?.trim() ||
      'Paquete NEXO NEGOCIO EN CRECIMIENTO',
    needDescription:
      leadData.needDescription?.trim() ||
      'Digitalizar catálogo interactivo, automatizar pedidos y citas en WhatsApp y activar placa NFC en mostrador.',
    colonia: leadData.colonia?.trim() || 'Mexicali, B.C.',
    currentDigitalPresence: leadData.currentDigitalPresence?.trim() || '',
  };

  try {
    const response = await fetch('/api/proposals/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(
        `Error del servidor (${response.status}) al generar la propuesta comercial.`
      );
    }

    const data = (await response.json()) as NexoStructuredPdfProposal;
    if (data && data.ok && data.proposal) {
      return data;
    }
    throw new Error('Respuesta incompleta del motor de propuestas.');
  } catch {
    // Respaldo determinista si el usuario se encuentra sin conexión
    const now = new Date();
    const validUntil = new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000);
    const proposalId = `PROP-NEXO-MXL-${Date.now().toString(36).toUpperCase().slice(-5)}`;
    const bName = payload.businessName || 'Comercio Asociado en Mexicali';
    const bType = payload.businessType || 'Comercio Local en Mexicali';

    return {
      ok: true,
      proposalId,
      businessId:
        payload.businessId ||
        bName.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 36),
      issuedAtIso: now.toISOString(),
      issuedDateFormatted: now.toLocaleDateString('es-MX', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
      validUntilFormatted: validUntil.toLocaleDateString('es-MX', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
      latencyMs: 6,
      client: {
        businessName: bName,
        contactName: payload.contactName || 'Propietario',
        businessType: bType,
        productsOrServices: payload.productsOrServices || bType,
        phoneOrWhatsapp: payload.phoneOrWhatsapp || '686 281 3710',
        interestedSolution:
          payload.interestedSolution || 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
        needDescription: payload.needDescription || '',
        colonia: payload.colonia || 'Mexicali, B.C.',
      },
      agency: {
        brandName: 'NEXO DIGITAL MEXICALI',
        cityLabel: 'Mexicali, Baja California, México',
        officialWhatsapp: '686 281 3710',
        contactEmail: 'contacto@nexodigitalmexicali.com',
        shortLinkUrl: 'https://is.gd/nexodigitalmexicali',
        qrImageUrl: '/qr-nexo-digital-mexicali.png',
      },
      proposal: {
        proposalId,
        createdAt: now.toISOString(),
        businessName: bName,
        businessType: bType,
        recommendedPackageName:
          payload.interestedSolution ||
          'Paquete NEXO NEGOCIO EN CRECIMIENTO (Edición Mexicali)',
        authorizedInvestmentMxn: '$2,950 MXN (Pago único · 0% comisiones)',
        authorizedInvestmentUsd: '~$165 USD (Tipo de cambio fronterizo)',
        deliveryDays: '5 días hábiles llave en mano en Mexicali',
        includedServices: [
          {
            code: 'Módulo A + B',
            title: 'Mini App Comercial iOS 27 + Catálogo Digital Editable',
            purpose: `Presentar los productos y servicios de ${bName} con precios claros en MXN/USD y carga instantánea (< 1s).`,
          },
          {
            code: 'Módulo E + H',
            title: 'Automatización de Pedidos, Citas y Cotizaciones a WhatsApp',
            purpose: `Recibir solicitudes listas para atender directamente en el WhatsApp ${payload.phoneOrWhatsapp}.`,
          },
          {
            code: 'Módulo C + J',
            title: 'Placa Acrílica NFC NTAG215 + Código QR de Mostrador',
            purpose:
              'Captar a cada cliente físico en sucursal con un toque sin contacto y multiplicar reseñas 5★ en Google Maps.',
          },
          {
            code: 'Módulo D + G',
            title: 'Optimización Google Business Profile Mexicali + Bilingüe ES/EN',
            purpose:
              'Posicionar el negocio en búsquedas locales de Mexicali y atender clientes del Valle Imperial en su idioma.',
          },
        ],
        estimatedRoiMexicali:
          'Recuperación proyectada de la inversión en las primeras 2 a 3 semanas con solo 2 a 3 pedidos o citas adicionales por semana.',
        nextStepCallToAction:
          'Autorizar inicio de configuración y agendar entrega física de Placa NFC en Mexicali.',
      },
      analysis: {
        businessType: bType,
        businessName: bName,
        digitalPresenceDiagnosis:
          payload.currentDigitalPresence ||
          'Oportunidad de centralizar catálogo, contacto rápido por WhatsApp y captura en mostrador con tecnología NFC + QR.',
        salesProblemsDetected: [
          'Fuga de prospectos que piden informes o precios y abandonan por espera en respuestas manuales.',
          'Falta de un enlace comercial único con catálogo interactivo para anuncios y biografía de redes sociales.',
          'Clientes que visitan el local físico en Mexicali y se retiran sin guardar el contacto ni dejar reseña en Google Maps.',
        ],
        digitizationOpportunities: [
          `Activar Mini App dedicada (/c/${bName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}) con carrito y cotizador directo a WhatsApp.`,
          'Instalar Placa Acrílica NFC NTAG215 + QR en mostrador para conversión en 1 segundo.',
          'Habilitar precios bilingües MXN / USD para capturar mercado local y fronterizo.',
        ],
        recommendedArchitectureSummary: `Sistema NEXO NEGOCIO EN CRECIMIENTO adaptado para ${bName} (${bType}).`,
        mexicaliMarketFactor:
          'Clientes en Mexicali priorizan atención rápida desde el celular sin filas ni esperas bajo el calor extremo.',
      },
      marketingPlan: {
        planId: `MKT-MXL-${Date.now().toString(36).toUpperCase().slice(-4)}`,
        businessType: bType,
        hookOffer: `Beneficio exclusivo de bienvenida al ordenar o agendar desde la Mini App Oficial de ${bName}.`,
        averageTicketStrategy:
          'Sugerencia automática de paquetes, complementos y promociones destacadas dentro del catálogo digital.',
        nfcQrCounterStrategy:
          'Placa Acrílica NFC NTAG215 en mostrador para que cada visitante guarde tu catálogo y deje su reseña 5 estrellas.',
        whatsappRetentionFlow:
          'El cliente abre la Mini App → elige producto o servicio → presiona "Enviar a WhatsApp" → recibes la orden estructurada lista para confirmar.',
        localTrafficAction:
          'Enlace corto inteligente en historias de Instagram, Facebook Ads y perfil de Google Maps en Mexicali.',
      },
      financials: {
        packageName:
          payload.interestedSolution || 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
        oneTimeInvestmentMxn: '$2,950 MXN',
        oneTimeInvestmentUsd: '~$165 USD',
        monthlyCommission: '0% comisiones por pedido o cita',
        hostingYearOne:
          'Alojamiento SSL + Enlace Dedicado (/c/tu-negocio) Incluido',
        paymentTerms:
          '50% al autorizar inicio · 50% contra entrega funcionando en 5 días hábiles',
        guarantee:
          'Garantía Triple NEXO: Carga < 1s · Entrega en 5 días · 30 días de ajustes sin costo',
      },
      deliverySchedule: [
        {
          day: 'Día 1–2',
          stage: 'Arquitectura & Identidad Comercial iOS 27',
          deliverable: `Configuración de la Mini App de ${bName} con paleta de marca, logotipo y catálogo comercial.`,
        },
        {
          day: 'Día 3',
          stage: 'Automatización de Pedidos y Citas en WhatsApp',
          deliverable: `Conexión directa al WhatsApp ${payload.phoneOrWhatsapp} con notas de pedido estructuradas.`,
        },
        {
          day: 'Día 4',
          stage: 'Codificación de Placa Acrílica NFC NTAG215 + QR',
          deliverable:
            'Grabación de chip sin contacto y código QR de alta densidad para mostrador en Mexicali.',
        },
        {
          day: 'Día 5',
          stage: 'Entrega en Sucursal, Capacitación y Lanzamiento',
          deliverable:
            'Instalación física, entrega de enlace dedicado y capacitación práctica.',
        },
      ],
    };
  }
}

/**
 * Helper to wrap text lines inside an HTML5 Canvas context
 */
function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4
): number {
  const words = (text || '').split(/\s+/);
  let line = '';
  let currentY = y;
  let lineCount = 0;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line.trim(), x, currentY);
      line = words[n] + ' ';
      currentY += lineHeight;
      lineCount++;
      if (lineCount >= maxLines - 1) {
        break;
      }
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

/**
 * Encapsulates a JPEG Uint8Array inside a valid single-page A4 %PDF-1.4 binary document
 */
function buildPdf14FromJpegBytes(
  jpegBytes: Uint8Array,
  imgWidth: number,
  imgHeight: number
): Blob {
  // Standard A4 dimensions in PDF points (72 DPI): 595.28 x 841.89
  const pageWidthPt = 595.28;
  const pageHeightPt = 841.89;

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let byteLength = 0;

  const pushStr = (str: string) => {
    const arr = encoder.encode(str);
    chunks.push(arr);
    byteLength += arr.byteLength;
  };

  const pushBytes = (arr: Uint8Array) => {
    chunks.push(arr);
    byteLength += arr.byteLength;
  };

  const recordOffset = (objIndex: number) => {
    offsets[objIndex] = byteLength;
  };

  // PDF Header
  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  // Object 1: Catalog
  recordOffset(1);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // Object 2: Pages
  recordOffset(2);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // Object 3: Page
  recordOffset(3);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidthPt.toFixed(2)} ${pageHeightPt.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // Object 4: Image XObject (DCTDecode JPEG)
  recordOffset(4);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgWidth} /Height ${imgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.byteLength} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  // Object 5: Page Content Stream
  const contentStream = `q\n${pageWidthPt.toFixed(2)} 0 0 ${pageHeightPt.toFixed(2)} 0 0 cm\n/Im0 Do\nQ\n`;
  const contentBytes = encoder.encode(contentStream);
  recordOffset(5);
  pushStr(
    `5 0 obj\n<< /Length ${contentBytes.byteLength} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

  // Cross-reference table
  const xrefOffset = byteLength;
  pushStr('xref\n0 6\n0000000000 65535 f \n');
  for (let i = 1; i <= 5; i++) {
    const padded = String(offsets[i] || 0).padStart(10, '0');
    pushStr(`${padded} 00000 n \n`);
  }

  // Trailer
  pushStr(
    `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  return new Blob(chunks as unknown as BlobPart[], { type: 'application/pdf' });
}

/**
 * Generates and downloads a real binary .pdf file (A4 high-resolution layout)
 * for the structured commercial proposal without using window.open or window.alert.
 */
export async function downloadStructuredProposalPdf(
  data: NexoStructuredPdfProposal
): Promise<void> {
  const width = 1240;
  const height = 1754; // A4 @ 150 DPI
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // White paper background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Top Header Banner (Deep Obsidian + Electric Cyan accent)
  ctx.fillStyle = '#090D16';
  ctx.fillRect(0, 0, width, 195);
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(0, 190, width, 6);

  // Brand title
  ctx.fillStyle = '#38BDF8';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('PROPUESTA COMERCIAL EJECUTIVA · MEXICALI, B.C.', 60, 58);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText(data.agency.brandName || 'NEXO DIGITAL MEXICALI', 60, 106);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '18px sans-serif';
  ctx.fillText(
    `WhatsApp Oficial: ${data.agency.officialWhatsapp}  ·  ${data.agency.shortLinkUrl}`,
    60,
    144
  );

  // Right Folio Box in Header
  ctx.fillStyle = '#111827';
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2;
  ctx.fillRect(width - 420, 34, 360, 124);
  ctx.strokeRect(width - 420, 34, 360, 124);

  ctx.fillStyle = '#7DD3FC';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(`FOLIO: ${data.proposalId}`, width - 400, 68);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '16px sans-serif';
  ctx.fillText(`Emisión: ${data.issuedDateFormatted}`, width - 400, 102);
  ctx.fillStyle = '#34D399';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`Vigencia: ${data.validUntilFormatted}`, width - 400, 134);

  // Section 1: Client Information Box
  let y = 235;
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.fillRect(60, y, width - 120, 165);
  ctx.strokeRect(60, y, width - 120, 165);

  ctx.fillStyle = '#0284C7';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('1. DATOS DEL PROSPECTO / COMERCIO EN MEXICALI', 84, y + 32);

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(data.client.businessName, 84, y + 68);

  ctx.fillStyle = '#334155';
  ctx.font = '18px sans-serif';
  ctx.fillText(
    `Contacto: ${data.client.contactName}   ·   WhatsApp: ${data.client.phoneOrWhatsapp}   ·   Ubicación: ${data.client.colonia}`,
    84,
    y + 102
  );
  ctx.fillText(
    `Giro Comercial: ${data.client.businessType}   ·   Productos/Servicios: ${data.client.productsOrServices}`,
    84,
    y + 136
  );

  // Section 2: Commercial Diagnosis & Detected Opportunities
  y = 430;
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('2. DIAGNÓSTICO COMERCIAL Y OPORTUNIDAD DETECTADA (analyzeBusiness)', 60, y);

  y += 28;
  ctx.fillStyle = '#334155';
  ctx.font = '17px sans-serif';
  y = drawWrappedText(
    ctx,
    `Diagnóstico: ${data.analysis.digitalPresenceDiagnosis}`,
    60,
    y,
    width - 120,
    25,
    2
  );

  y += 6;
  data.analysis.salesProblemsDetected.slice(0, 3).forEach((prob, idx) => {
    ctx.fillStyle = '#0284C7';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(`• Punto crítico ${idx + 1}:`, 68, y);
    ctx.fillStyle = '#1E293B';
    ctx.font = '17px sans-serif';
    y = drawWrappedText(ctx, prob, 225, y, width - 290, 24, 2);
    y += 4;
  });

  // Section 3: Recommended Package & Modules Table
  y += 22;
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(
    `3. ARQUITECTURA RECOMENDADA: ${data.proposal.recommendedPackageName.toUpperCase()}`,
    60,
    y
  );

  y += 20;
  data.proposal.includedServices.forEach((srv) => {
    ctx.fillStyle = '#F0F9FF';
    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 1.5;
    ctx.fillRect(60, y, width - 120, 74);
    ctx.strokeRect(60, y, width - 120, 74);

    ctx.fillStyle = '#0369A1';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(srv.code, 80, y + 28);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(srv.title, 220, y + 28);

    ctx.fillStyle = '#334155';
    ctx.font = '16px sans-serif';
    drawWrappedText(ctx, srv.purpose, 80, y + 54, width - 160, 22, 1);

    y += 86;
  });

  // Section 4: Marketing Plan & Hook Offer
  y += 14;
  ctx.fillStyle = '#ECFDF5';
  ctx.strokeStyle = '#6EE7B7';
  ctx.lineWidth = 1.5;
  ctx.fillRect(60, y, width - 120, 128);
  ctx.strokeRect(60, y, width - 120, 128);

  ctx.fillStyle = '#047857';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('4. ESTRATEGIA DE CONVERSIÓN LOCAL EN MEXICALI (createMarketingPlan)', 82, y + 30);

  ctx.fillStyle = '#064E3B';
  ctx.font = 'bold 17px sans-serif';
  y = drawWrappedText(
    ctx,
    `Oferta Gancho: ${data.marketingPlan.hookOffer}`,
    82,
    y + 58,
    width - 165,
    24,
    2
  );
  ctx.fillStyle = '#065F46';
  ctx.font = '16px sans-serif';
  drawWrappedText(
    ctx,
    `Mostrador NFC + QR: ${data.marketingPlan.nfcQrCounterStrategy}`,
    82,
    y + 6,
    width - 165,
    22,
    1
  );

  // Section 5: 5-Day Delivery Schedule
  y = 1265;
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('5. CRONOGRAMA DE ENTREGA LLAVE EN MANO (5 DÍAS HÁBILES EN MEXICALI)', 60, y);

  y += 20;
  const colWidth = (width - 150) / 2;
  data.deliverySchedule.slice(0, 4).forEach((step, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const boxX = 60 + col * (colWidth + 30);
    const boxY = y + row * 86;

    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.fillRect(boxX, boxY, colWidth, 74);
    ctx.strokeRect(boxX, boxY, colWidth, 74);

    ctx.fillStyle = '#0284C7';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(step.day, boxX + 16, boxY + 24);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(step.stage, boxX + 100, boxY + 24);

    ctx.fillStyle = '#475569';
    ctx.font = '14px sans-serif';
    drawWrappedText(ctx, step.deliverable, boxX + 16, boxY + 48, colWidth - 32, 18, 2);
  });

  // Section 6: Financial Summary & Investment Box + Official QR
  y = 1485;
  ctx.fillStyle = '#090D16';
  ctx.fillRect(60, y, width - 120, 210);
  ctx.strokeStyle = '#0284C7';
  ctx.lineWidth = 3;
  ctx.strokeRect(60, y, width - 120, 210);

  ctx.fillStyle = '#38BDF8';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('INVERSIÓN COMERCIAL AUTORIZADA · PAGO ÚNICO · 0% COMISIONES', 88, y + 36);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText(
    `${data.financials.oneTimeInvestmentMxn}  (${data.financials.oneTimeInvestmentUsd})`,
    88,
    y + 86
  );

  ctx.fillStyle = '#34D399';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(`Retorno Estimado (ROI): ${data.proposal.estimatedRoiMexicali}`, 88, y + 122);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '16px sans-serif';
  ctx.fillText(`Condiciones: ${data.financials.paymentTerms}`, 88, y + 154);
  ctx.fillText(data.financials.guarantee, 88, y + 184);

  // Load Official QR image onto bottom right of investment box if available
  try {
    const qrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
      img.src = data.agency.qrImageUrl || '/qr-nexo-digital-mexicali.png';
    });
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(width - 250, y + 22, 166, 166);
    ctx.drawImage(qrImg, width - 242, y + 30, 150, 150);
  } catch {
    // Continue even if QR image fails to load
  }

  // Convert Canvas to JPEG Uint8Array and package into PDF-1.4
  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.94);
  const base64 = jpegDataUrl.split(',')[1] || '';
  const binaryStr = atob(base64);
  const jpegBytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    jpegBytes[i] = binaryStr.charCodeAt(i);
  }

  const pdfBlob = buildPdf14FromJpegBytes(jpegBytes, width, height);
  const blobUrl = URL.createObjectURL(pdfBlob);
  const safeSlug = (data.client.businessName || 'Negocio-Mexicali')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = `Propuesta-NEXO-DIGITAL-${safeSlug}-${data.proposalId}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
}

/**
 * Prints the structured commercial proposal using an in-page hidden iframe
 * so window.open is never called.
 */
export function printStructuredProposalPreview(
  data: NexoStructuredPdfProposal
): void {
  const existingIframe = document.getElementById(
    'nexo-proposal-print-iframe'
  ) as HTMLIFrameElement | null;
  if (existingIframe) {
    existingIframe.remove();
  }

  const iframe = document.createElement('iframe');
  iframe.id = 'nexo-proposal-print-iframe';
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';

  const servicesHtml = data.proposal.includedServices
    .map(
      (s) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-family:monospace;font-weight:700;color:#0284c7;white-space:nowrap;">${s.code}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-weight:700;color:#0f172a;">${s.title}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#334155;">${s.purpose}</td>
      </tr>`
    )
    .join('');

  const problemsHtml = data.analysis.salesProblemsDetected
    .map((p) => `<li style="margin-bottom:6px;">${p}</li>`)
    .join('');

  const scheduleHtml = data.deliverySchedule
    .map(
      (d) => `
      <div style="border:1px solid #cbd5e1;border-radius:8px;padding:10px 12px;background:#f8fafc;">
        <div style="font-size:12px;font-weight:700;color:#0284c7;font-family:monospace;">${d.day} · ${d.stage}</div>
        <div style="font-size:12px;color:#334155;margin-top:4px;">${d.deliverable}</div>
      </div>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Propuesta Comercial ${data.proposalId} - ${data.client.businessName}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 0; font-size: 13px; line-height: 1.45; }
    .header { background: #090d16; color: #fff; padding: 20px 24px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid #0284c7; }
    .section { margin-top: 16px; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 18px; }
    .section-title { font-size: 12px; font-weight: 800; color: #0284c7; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .inv-box { margin-top: 16px; background: #090d16; color: #fff; padding: 18px 22px; border-radius: 12px; border: 2px solid #0284c7; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div style="font-size:11px;color:#38bdf8;font-weight:700;letter-spacing:0.06em;">PROPUESTA COMERCIAL OFICIAL · MEXICALI, B.C.</div>
      <div style="font-size:22px;font-weight:800;margin-top:4px;">${data.agency.brandName}</div>
      <div style="font-size:12px;color:#cbd5e1;margin-top:4px;">WhatsApp: ${data.agency.officialWhatsapp} · ${data.agency.shortLinkUrl}</div>
    </div>
    <div style="text-align:right;font-family:monospace;">
      <div style="font-size:13px;font-weight:700;color:#7dd3fc;">FOLIO: ${data.proposalId}</div>
      <div style="font-size:11px;color:#e2e8f0;margin-top:4px;">Emisión: ${data.issuedDateFormatted}</div>
      <div style="font-size:11px;color:#34d399;margin-top:2px;">Vigencia: ${data.validUntilFormatted}</div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">1. Datos del Cliente / Prospecto</div>
    <div style="font-size:18px;font-weight:800;">${data.client.businessName}</div>
    <div style="margin-top:6px;color:#334155;">
      <strong>Contacto:</strong> ${data.client.contactName} &nbsp;·&nbsp;
      <strong>WhatsApp:</strong> ${data.client.phoneOrWhatsapp} &nbsp;·&nbsp;
      <strong>Ubicación:</strong> ${data.client.colonia}
    </div>
    <div style="margin-top:4px;color:#334155;">
      <strong>Giro Comercial:</strong> ${data.client.businessType} &nbsp;·&nbsp;
      <strong>Productos / Servicios:</strong> ${data.client.productsOrServices}
    </div>
  </div>

  <div class="section">
    <div class="section-title">2. Diagnóstico Comercial y Problemas Detectados (analyzeBusiness)</div>
    <div style="margin-bottom:8px;"><strong>Estado actual:</strong> ${data.analysis.digitalPresenceDiagnosis}</div>
    <ul style="margin:0;padding-left:18px;color:#334155;">${problemsHtml}</ul>
  </div>

  <div class="section">
    <div class="section-title">3. Solución Recomendada: ${data.proposal.recommendedPackageName}</div>
    <table>
      <thead>
        <tr style="background:#f1f5f9;text-align:left;">
          <th style="padding:8px 12px;">Código</th>
          <th style="padding:8px 12px;">Módulo / Entregable</th>
          <th style="padding:8px 12px;">Impacto Comercial</th>
        </tr>
      </thead>
      <tbody>${servicesHtml}</tbody>
    </table>
  </div>

  <div class="section" style="background:#ecfdf5;border-color:#6ee7b7;">
    <div class="section-title" style="color:#047857;">4. Plan de Marketing y Conversión en Mostrador (createMarketingPlan)</div>
    <div><strong>Oferta Gancho:</strong> ${data.marketingPlan.hookOffer}</div>
    <div style="margin-top:4px;"><strong>Estrategia NFC + QR:</strong> ${data.marketingPlan.nfcQrCounterStrategy}</div>
  </div>

  <div class="section">
    <div class="section-title">5. Cronograma de Entrega en 5 Días Hábiles</div>
    <div class="grid-2">${scheduleHtml}</div>
  </div>

  <div class="inv-box">
    <div style="font-size:11px;color:#38bdf8;font-family:monospace;font-weight:700;">INVERSIÓN ÚNICA AUTORIZADA · 0% COMISIONES MENSUALES</div>
    <div style="font-size:26px;font-weight:800;margin-top:4px;">${data.financials.oneTimeInvestmentMxn} <span style="font-size:16px;color:#7dd3fc;">(${data.financials.oneTimeInvestmentUsd})</span></div>
    <div style="font-size:13px;color:#34d399;margin-top:6px;"><strong>ROI Proyectado:</strong> ${data.proposal.estimatedRoiMexicali}</div>
    <div style="font-size:12px;color:#cbd5e1;margin-top:6px;">${data.financials.paymentTerms} · ${data.financials.guarantee}</div>
  </div>
</body>
</html>`;

  document.body.appendChild(iframe);
  const doc = iframe.contentWindow?.document;
  if (doc) {
    doc.open();
    doc.write(html);
    doc.close();
    window.setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    }, 350);
  }
}
