import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import {
  getBannerBackgroundPreset,
  splitBusinessTitle,
  type SmartStandConfig,
} from '../data/smartStandPresets.ts';

export interface SmartStandQrValidation {
  isValidRealUrl: boolean;
  normalizedUrl: string;
  statusLabel: string;
  estimatedQrPhysicalCm: number;
  readabilityRating: 'OPTIMO' | 'REVISAR' | 'PENDIENTE';
  message: string;
}

export function validateSmartStandUrl(
  rawUrl: string,
  standWidthCm: number
): SmartStandQrValidation {
  const trimmed = rawUrl.trim();
  const estimatedQrPhysicalCm = Math.round(standWidthCm * 0.4);

  if (!trimmed) {
    return {
      isValidRealUrl: false,
      normalizedUrl: '',
      statusLabel: 'PENDIENTE DE URL REAL · MARCADOR DEMO',
      estimatedQrPhysicalCm,
      readabilityRating: 'PENDIENTE',
      message:
        'Introduce la URL real de la Mini App (https://...) para generar un código QR funcional antes de imprimir.',
    };
  }

  let candidate = trimmed;
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    if (
      (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') ||
      !parsed.hostname.includes('.')
    ) {
      throw new Error('INVALID_HOST');
    }

    const readabilityRating =
      estimatedQrPhysicalCm >= 20 ? 'OPTIMO' : 'REVISAR';

    return {
      isValidRealUrl: true,
      normalizedUrl: parsed.toString(),
      statusLabel: 'QR REAL FUNCIONAL VALIDADO',
      estimatedQrPhysicalCm,
      readabilityRating,
      message:
        readabilityRating === 'OPTIMO'
          ? `Tamaño físico estimado del QR: ${estimatedQrPhysicalCm} × ${estimatedQrPhysicalCm} cm (lectura cómoda a 2–3 metros, corrección nivel H).`
          : `URL válida. QR físico estimado de ${estimatedQrPhysicalCm} cm; recomendamos ancho ≥ 60 cm para lectura rápida.`,
    };
  } catch {
    return {
      isValidRealUrl: false,
      normalizedUrl: '',
      statusLabel: 'URL INVÁLIDA · CORREGIR ANTES DE IMPRIMIR',
      estimatedQrPhysicalCm,
      readabilityRating: 'PENDIENTE',
      message:
        'Escribe una dirección web válida, por ejemplo: https://tunegocio.com o la URL de tu Mini App NEXO.',
    };
  }
}

export async function generateRealQrDataUrl(
  url: string,
  sizePx = 1400
): Promise<string> {
  return QRCode.toDataURL(url, {
    width: sizePx,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#060A14',
      light: '#FFFFFF',
    },
  });
}

export async function downloadRealQrPng(
  url: string,
  businessName: string
): Promise<void> {
  const dataUrl = await generateRealQrDataUrl(url, 2000);
  const slug =
    businessName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'nexo-smart-stand';
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `QR-REAL-${slug}-2000px.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadRealQrSvg(
  url: string,
  businessName: string
): Promise<void> {
  const svgString = await QRCode.toString(url, {
    type: 'svg',
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#060A14',
      light: '#FFFFFF',
    },
  });
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const slug =
    businessName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'nexo-smart-stand';
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = `QR-VECTOR-${slug}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1200);
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [14, 165, 233];
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

async function normalizeImageToPngDataUrl(
  src: string,
  maxDim = 1800
): Promise<{ dataUrl: string; aspect: number } | null> {
  try {
    return await new Promise<{ dataUrl: string; aspect: number } | null>(
      (resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          try {
            const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
            const w = Math.max(1, Math.round(img.width * scale));
            const h = Math.max(1, Math.round(img.height * scale));
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve(null);
              return;
            }
            ctx.drawImage(img, 0, 0, w, h);
            resolve({
              dataUrl: canvas.toDataURL('image/png'),
              aspect: w / h,
            });
          } catch {
            resolve(null);
          }
        };
        img.onerror = () => resolve(null);
        img.src = src;
      }
    );
  } catch {
    return null;
  }
}

/**
 * Genera y descarga un archivo PDF REAL a escala física 1:1 en milímetros
 * replicando la composición publicitaria de referencia:
 * - Personaje fotográfico de cuerpo completo a la izquierda señalando al QR
 * - Totem iluminado en azul eléctrico a la derecha con corona superior, QR vectorial gigante,
 *   4 módulos de acción verticales, placa NFC, bloque "Escanea Aquí" y base metálica LED
 * - Tablero superior de servicios con palomitas
 * - Sangrado, marcas de corte y matriz QR 100% VECTORIAL (sin capturas de pantalla).
 */
export async function exportSmartStandPrintPdf(
  config: SmartStandConfig
): Promise<{ filename: string; pageWidthMm: number; pageHeightMm: number }> {
  const widthMm = Math.max(400, Math.min(2000, config.widthCm * 10));
  const heightMm = Math.max(1000, Math.min(3500, config.heightCm * 10));
  const bleedMm = Math.max(0, Math.min(50, config.bleedMm));
  const safeMm = Math.max(15, Math.min(80, config.safetyMarginMm));

  const pageWidthMm = widthMm + bleedMm * 2;
  const pageHeightMm = heightMm + bleedMm * 2;

  const pdf = new jsPDF({
    orientation: pageHeightMm >= pageWidthMm ? 'portrait' : 'landscape',
    unit: 'mm',
    format: [pageWidthMm, pageHeightMm],
    compress: true,
  });

  const [bgR, bgG, bgB] = hexToRgb(config.backgroundColor);
  const [priR, priG, priB] = hexToRgb(config.primaryColor);
  const [accR, accG, accB] = hexToRgb(config.accentColor);

  const trimX = bleedMm;
  const trimY = bleedMm;
  const safeX = trimX + safeMm;
  const safeY = trimY + safeMm;
  const safeW = widthMm - safeMm * 2;
  const safeH = heightMm - safeMm * 2;

  // 1. FONDO DE ESTUDIO CON SANGRADO COMPLETO
  const bgPreset = getBannerBackgroundPreset(config.bannerBackgroundId);
  const [effBgR, effBgG, effBgB] = bgPreset
    ? hexToRgb(bgPreset.baseColor)
    : [bgR, bgG, bgB];
  const [effGlowR, effGlowG, effGlowB] = bgPreset
    ? hexToRgb(bgPreset.glowColor)
    : [priR, priG, priB];

  pdf.setFillColor(effBgR, effBgG, effBgB);
  pdf.rect(0, 0, pageWidthMm, pageHeightMm, 'F');

  if (config.bannerBackgroundImageUrl) {
    const normalizedBg = await normalizeImageToPngDataUrl(
      config.bannerBackgroundImageUrl,
      2000
    );
    if (normalizedBg) {
      const pageAspect = pageWidthMm / pageHeightMm;
      let drawW = pageWidthMm;
      let drawH = pageHeightMm;
      let drawX = 0;
      let drawY = 0;
      if (normalizedBg.aspect > pageAspect) {
        drawW = pageHeightMm * normalizedBg.aspect;
        drawX = (pageWidthMm - drawW) / 2;
      } else {
        drawH = pageWidthMm / normalizedBg.aspect;
        drawY = (pageHeightMm - drawH) / 2;
      }
      pdf.addImage(normalizedBg.dataUrl, 'PNG', drawX, drawY, drawW, drawH);
      pdf.setFillColor(4, 8, 18);
      pdf.setGState(pdf.GState({ opacity: 0.28 }));
      pdf.rect(0, 0, pageWidthMm, pageHeightMm, 'F');
      pdf.setGState(pdf.GState({ opacity: 1 }));
    }
  } else {
    // Resplandor ambiental según el estilo de fondo elegido
    pdf.setFillColor(effGlowR, effGlowG, effGlowB);
    pdf.setGState(pdf.GState({ opacity: bgPreset?.pdfGlowOpacity ?? 0.14 }));
    pdf.circle(trimX + widthMm * 0.68, trimY + heightMm * 0.4, widthMm * 0.54, 'F');
    pdf.setGState(pdf.GState({ opacity: 1 }));

    if (bgPreset?.hasGrid) {
      pdf.setDrawColor(effGlowR, effGlowG, effGlowB);
      pdf.setGState(pdf.GState({ opacity: 0.1 }));
      pdf.setLineWidth(0.5);
      const stepMm = Math.max(40, Math.round(widthMm / 12));
      for (let gx = 0; gx <= pageWidthMm; gx += stepMm) {
        pdf.line(gx, 0, gx, pageHeightMm);
      }
      for (let gy = 0; gy <= pageHeightMm; gy += stepMm) {
        pdf.line(0, gy, pageWidthMm, gy);
      }
      pdf.setGState(pdf.GState({ opacity: 1 }));
    }
  }

  // 2. PERSONAJE FOTOGRÁFICO DE CUERPO COMPLETO (COLUMNA IZQUIERDA)
  const charSrc = config.customCharacterDataUrl || config.characterPhotoUrl;
  const normalizedChar = charSrc
    ? await normalizeImageToPngDataUrl(charSrc, 1800)
    : null;
  if (normalizedChar) {
    const charH = safeH * 0.72;
    const charW = charH * normalizedChar.aspect;
    const charX = trimX - widthMm * 0.04;
    const charY = safeY + safeH - charH - 18;
    pdf.addImage(normalizedChar.dataUrl, 'PNG', charX, charY, charW, charH);
  }

  // 3. TABLERO SUPERIOR DE SERVICIOS (ESQUINA SUPERIOR DERECHA COMO EN LA REFERENCIA)
  const boardW = safeW * 0.34;
  const boardH = safeH * 0.175;
  const boardX = safeX + safeW - boardW;
  const boardY = safeY;

  pdf.setFillColor(12, 20, 36);
  pdf.roundedRect(boardX, boardY, boardW, boardH, 10, 10, 'F');
  pdf.setDrawColor(priR, priG, priB);
  pdf.setLineWidth(1.6);
  pdf.roundedRect(boardX, boardY, boardW, boardH, 10, 10, 'S');

  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(Math.round(widthMm * 0.056));
  pdf.text(
    (config.headline || 'SERVICIOS').toUpperCase(),
    boardX + boardW / 2,
    boardY + 26,
    { align: 'center' }
  );

  const visibleServices = config.services.slice(0, 5);
  const srvStep = Math.min(34, (boardH - 46) / Math.max(1, visibleServices.length));
  visibleServices.forEach((srv, idx) => {
    const y = boardY + 52 + idx * srvStep;
    pdf.setFillColor(accR, accG, accB);
    pdf.roundedRect(boardX + 14, y - 9, 11, 11, 2, 2, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(241, 245, 249);
    pdf.setFontSize(Math.round(widthMm * 0.044));
    pdf.text(srv.label.slice(0, 22), boardX + 32, y);
  });

  // 4. TÓTEM ESCULPIDO CON CONTORNO NEÓN AZUL ELÉCTRICO (PROTAGONISTA CENTRAL-DERECHO)
  const totemX = safeX + safeW * 0.34;
  const totemW = safeW * 0.66;
  const totemTopY = safeY + boardH + 18;
  const pedestalH = 44;
  const totemBottomY = safeY + safeH - pedestalH - 8;

  // A) Corona superior del tótem (Logotipo + Título bicromático + Slogan)
  const crownH = safeH * 0.195;
  pdf.setFillColor(7, 15, 34);
  pdf.roundedRect(totemX, totemTopY, totemW, crownH, 24, 24, 'F');
  pdf.setDrawColor(priR, priG, priB);
  pdf.setLineWidth(5);
  pdf.roundedRect(totemX, totemTopY, totemW, crownH, 24, 24, 'S');
  pdf.setDrawColor(186, 230, 253);
  pdf.setLineWidth(1.4);
  pdf.roundedRect(totemX + 3, totemTopY + 3, totemW - 6, crownH - 6, 21, 21, 'S');

  let titleStartY = totemTopY + 72;
  if (config.logoDataUrl) {
    const normalizedLogo = await normalizeImageToPngDataUrl(config.logoDataUrl, 900);
    if (normalizedLogo) {
      const logoH = 44;
      const logoW = Math.min(140, logoH * normalizedLogo.aspect);
      pdf.addImage(
        normalizedLogo.dataUrl,
        'PNG',
        totemX + totemW / 2 - logoW / 2,
        totemTopY + 14,
        logoW,
        logoH
      );
      titleStartY = totemTopY + 96;
    }
  } else {
    // Arco metálico estilizado en la corona
    pdf.setDrawColor(226, 232, 240);
    pdf.setLineWidth(3.5);
    pdf.line(totemX + 46, totemTopY + 36, totemX + totemW - 46, totemTopY + 26);
    pdf.setDrawColor(accR, accG, accB);
    pdf.setLineWidth(3.5);
    pdf.line(totemX + totemW * 0.45, totemTopY + 42, totemX + totemW - 38, totemTopY + 38);
  }

  const { topLine, highlightLine } = splitBusinessTitle(config.businessName);
  if (topLine) {
    pdf.setFont('helvetica', 'bolditalic');
    pdf.setTextColor(248, 250, 252);
    pdf.setFontSize(Math.round(widthMm * 0.088));
    pdf.text(topLine, totemX + totemW / 2, titleStartY, { align: 'center' });
  }
  pdf.setFont('helvetica', 'bolditalic');
  pdf.setTextColor(accR, accG, accB);
  pdf.setFontSize(Math.round(widthMm * 0.125));
  pdf.text(
    highlightLine,
    totemX + totemW / 2,
    topLine ? titleStartY + 56 : titleStartY + 28,
    { align: 'center' }
  );

  pdf.setFont('helvetica', 'italic');
  pdf.setTextColor(226, 232, 240);
  pdf.setFontSize(Math.round(widthMm * 0.056));
  pdf.text(config.slogan || 'Tu auto en las mejores manos', totemX + totemW / 2, totemTopY + crownH - 18, {
    align: 'center',
  });

  // B) Cuerpo central del tótem: QR Gigante (izq 66%) + 4 Módulos Neón Verticales (der 34%)
  const bodyTopY = totemTopY + crownH + 14;
  const ctaShieldH = safeH * 0.215;
  const bodyH = totemBottomY - bodyTopY - ctaShieldH - 14;

  const tilesW = totemW * 0.31;
  const qrColW = totemW - tilesW - 14;

  // Bloque QR blanco de alto contraste con marco neón azul eléctrico
  const qrCardH = qrColW;
  pdf.setFillColor(255, 255, 255);
  pdf.roundedRect(totemX, bodyTopY, qrColW, qrCardH, 16, 16, 'F');
  pdf.setDrawColor(priR, priG, priB);
  pdf.setLineWidth(4.5);
  pdf.roundedRect(totemX, bodyTopY, qrColW, qrCardH, 16, 16, 'S');

  const qrValidation = validateSmartStandUrl(config.miniAppUrl, config.widthCm);
  const qrPad = 18;
  const qrDrawSize = qrColW - qrPad * 2;
  const qrOriginX = totemX + qrPad;
  const qrOriginY = bodyTopY + qrPad;

  if (qrValidation.isValidRealUrl) {
    const qrObj = QRCode.create(qrValidation.normalizedUrl, {
      errorCorrectionLevel: 'H',
    });
    const moduleCount = qrObj.modules.size;
    const cellMm = qrDrawSize / moduleCount;

    pdf.setFillColor(6, 10, 20);
    for (let row = 0; row < moduleCount; row += 1) {
      for (let col = 0; col < moduleCount; col += 1) {
        if (qrObj.modules.get(row, col)) {
          pdf.rect(
            qrOriginX + col * cellMm,
            qrOriginY + row * cellMm,
            cellMm + 0.08,
            cellMm + 0.08,
            'F'
          );
        }
      }
    }
  } else {
    pdf.setDrawColor(220, 38, 38);
    pdf.setLineWidth(2.4);
    pdf.setLineDashPattern([7, 5], 0);
    pdf.roundedRect(qrOriginX, qrOriginY, qrDrawSize, qrDrawSize, 10, 10, 'S');
    pdf.setLineDashPattern([], 0);

    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(185, 28, 28);
    pdf.setFontSize(Math.round(widthMm * 0.056));
    pdf.text('QR DE DEMOSTRACIÓN', totemX + qrColW / 2, qrOriginY + qrDrawSize * 0.44, {
      align: 'center',
    });
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(51, 65, 85);
    pdf.setFontSize(Math.round(widthMm * 0.04));
    pdf.text(
      ['PENDIENTE DE URL REAL', 'Configura tu Mini App antes de imprimir'],
      totemX + qrColW / 2,
      qrOriginY + qrDrawSize * 0.58,
      { align: 'center', lineHeightFactor: 1.35 }
    );
  }

  // Bloque NFC horizontal debajo del QR
  const nfcY = bodyTopY + qrCardH + 14;
  const nfcH = Math.max(88, bodyTopY + bodyH - nfcY);
  if (config.includeNfcBadge) {
    pdf.setFillColor(9, 20, 46);
    pdf.roundedRect(totemX, nfcY, qrColW, nfcH, 16, 16, 'F');
    pdf.setDrawColor(priR, priG, priB);
    pdf.setLineWidth(3.8);
    pdf.roundedRect(totemX, nfcY, qrColW, nfcH, 16, 16, 'S');

    const waveX = totemX + 46;
    const waveY = nfcY + nfcH / 2;
    pdf.setDrawColor(186, 230, 253);
    pdf.setLineWidth(3);
    [10, 19, 28].forEach((r) => pdf.circle(waveX, waveY, r, 'S'));
    pdf.setFillColor(9, 20, 46);
    pdf.rect(waveX - 32, waveY - 32, 32, 64, 'F');

    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(Math.round(widthMm * 0.08));
    pdf.text('NFC', totemX + qrColW * 0.56, nfcY + nfcH * 0.48, { align: 'center' });
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(186, 230, 253);
    pdf.setFontSize(Math.round(widthMm * 0.048));
    pdf.text('Acerca tu celular', totemX + qrColW * 0.56, nfcY + nfcH * 0.74, {
      align: 'center',
    });
  }

  // 4 Módulos Neón Verticales a la derecha del QR (idénticos a la referencia)
  const tilesX = totemX + qrColW + 14;
  const tiles = config.actionTiles.slice(0, 4);
  const tileGap = 12;
  const tileH = (bodyH - tileGap * (tiles.length - 1)) / Math.max(1, tiles.length);

  tiles.forEach((tile, idx) => {
    const ty = bodyTopY + idx * (tileH + tileGap);
    pdf.setFillColor(9, 20, 46);
    pdf.roundedRect(tilesX, ty, tilesW, tileH, 14, 14, 'F');
    pdf.setDrawColor(priR, priG, priB);
    pdf.setLineWidth(3.2);
    pdf.roundedRect(tilesX, ty, tilesW, tileH, 14, 14, 'S');

    // Emblema circular superior en cada módulo
    pdf.setFillColor(priR, priG, priB);
    pdf.setGState(pdf.GState({ opacity: 0.22 }));
    pdf.circle(tilesX + tilesW / 2, ty + tileH * 0.34, 16, 'F');
    pdf.setGState(pdf.GState({ opacity: 1 }));
    pdf.setDrawColor(186, 230, 253);
    pdf.setLineWidth(2);
    pdf.circle(tilesX + tilesW / 2, ty + tileH * 0.34, 16, 'S');

    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(Math.round(widthMm * 0.042));
    const lines = pdf.splitTextToSize(tile.label, tilesW - 14);
    pdf.text(lines.slice(0, 2), tilesX + tilesW / 2, ty + tileH * 0.7, {
      align: 'center',
      lineHeightFactor: 1.15,
    });
  });

  // C) Panel inferior brillante "Escanea Aquí" + Curva cian + Firma + Pedestal LED
  const ctaTopY = bodyTopY + bodyH + 14;
  pdf.setFillColor(7, 15, 34);
  pdf.roundedRect(totemX, ctaTopY, totemW, ctaShieldH, 18, 18, 'F');
  pdf.setDrawColor(priR, priG, priB);
  pdf.setLineWidth(4.5);
  pdf.roundedRect(totemX, ctaTopY, totemW, ctaShieldH, 18, 18, 'S');

  pdf.setFont('helvetica', 'bolditalic');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(Math.round(widthMm * 0.135));
  pdf.text(
    config.ctaLabel || 'Escanea Aquí',
    totemX + totemW / 2,
    ctaTopY + ctaShieldH * 0.32,
    { align: 'center' }
  );

  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(226, 232, 240);
  pdf.setFontSize(Math.round(widthMm * 0.062));
  pdf.text(
    config.ctaSublabel || 'y conéctate con nosotros',
    totemX + totemW / 2,
    ctaTopY + ctaShieldH * 0.5,
    { align: 'center' }
  );

  // Curva cian brillante + acento rojo
  pdf.setDrawColor(56, 189, 248);
  pdf.setLineWidth(5);
  pdf.line(totemX + 36, ctaTopY + ctaShieldH * 0.62, totemX + totemW - 36, ctaTopY + ctaShieldH * 0.66);

  pdf.setFont('helvetica', 'bolditalic');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(Math.round(widthMm * 0.074));
  pdf.text(
    config.footerTagline || 'Calidad y confianza',
    totemX + totemW / 2,
    ctaTopY + ctaShieldH * 0.82,
    { align: 'center' }
  );

  if (config.whatsappNumber.trim()) {
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(125, 211, 252);
    pdf.setFontSize(Math.round(widthMm * 0.046));
    pdf.text(
      `WhatsApp: ${config.whatsappNumber.trim()}`,
      totemX + totemW / 2,
      ctaTopY + ctaShieldH - 12,
      { align: 'center' }
    );
  }

  // Pedestal metálico cromado con línea LED azul eléctrico
  const pedY = ctaTopY + ctaShieldH + 6;
  pdf.setFillColor(30, 41, 59);
  pdf.roundedRect(totemX - 18, pedY, totemW + 36, pedestalH, 12, 12, 'F');
  pdf.setDrawColor(priR, priG, priB);
  pdf.setLineWidth(3.5);
  pdf.line(totemX - 12, pedY + pedestalH * 0.5, totemX + totemW + 12, pedY + pedestalH * 0.5);

  // 5. MARCAS DE CORTE, GUÍAS IMPRIMIBLES DE PRUEBA Y FICHA DE PREPRENSA
  if (config.includeGuidesInPdf) {
    // Línea de corte / fin de sangrado (rosa/magenta discontinuo)
    pdf.setDrawColor(244, 63, 94);
    pdf.setLineWidth(1.4);
    pdf.setLineDashPattern([10, 6], 0);
    pdf.rect(trimX, trimY, widthMm, heightMm, 'S');

    // Línea de margen de seguridad (cian discontinuo)
    pdf.setDrawColor(34, 211, 238);
    pdf.setLineWidth(1.4);
    pdf.setLineDashPattern([8, 6], 0);
    pdf.rect(safeX, safeY, safeW, safeH, 'S');
    pdf.setLineDashPattern([], 0);

    // Etiquetas técnicas de verificación en las esquinas
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(11);
    pdf.setTextColor(251, 113, 133);
    pdf.text(
      `LÍNEA DE CORTE · SANGRADO ${bleedMm} mm`,
      trimX + 8,
      trimY + 12
    );
    pdf.setTextColor(103, 232, 249);
    pdf.text(
      `MARGEN DE SEGURIDAD ${safeMm} mm (CONTENIDO SEGURO)`,
      safeX + 8,
      safeY + 12
    );
  }

  if (config.includeCropMarks && bleedMm >= 6) {
    const markLen = Math.min(12, bleedMm - 2);
    pdf.setDrawColor(255, 255, 255);
    pdf.setLineWidth(0.5);

    pdf.line(0, trimY, markLen, trimY);
    pdf.line(trimX, 0, trimX, markLen);
    pdf.line(pageWidthMm - markLen, trimY, pageWidthMm, trimY);
    pdf.line(trimX + widthMm, 0, trimX + widthMm, markLen);
    pdf.line(0, trimY + heightMm, markLen, trimY + heightMm);
    pdf.line(trimX, pageHeightMm - markLen, trimX, pageHeightMm);
    pdf.line(pageWidthMm - markLen, trimY + heightMm, pageWidthMm, trimY + heightMm);
    pdf.line(trimX + widthMm, pageHeightMm - markLen, trimX + widthMm, pageHeightMm);

    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(148, 163, 184);
    pdf.setFontSize(11);
    pdf.text(
      `NEXO SMART STAND 360 · Arte Final ${config.widthCm}x${config.heightCm} cm · Sangrado ${bleedMm} mm · Margen ${safeMm} mm · ${config.includeGuidesInPdf ? 'PRUEBA CON GUÍAS · ' : ''}QR ${qrValidation.isValidRealUrl ? 'REAL VECTORIAL (H)' : 'MARCADOR DEMO'}`,
      trimX + widthMm / 2,
      pageHeightMm - Math.max(3, bleedMm * 0.35),
      { align: 'center' }
    );
  }

  const slug =
    config.businessName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'nexo-smart-stand';
  const filename = `NEXO-SMART-STAND-360-${slug}-${config.widthCm}x${config.heightCm}cm.pdf`;
  pdf.save(filename);

  return { filename, pageWidthMm, pageHeightMm };
}
