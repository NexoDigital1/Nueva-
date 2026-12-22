import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

export type QrPrintFormat = 'a5' | 'postcard' | 'letter_grid';
export type QrPrintTheme = 'dark' | 'light';

export interface OfficialQrPrintPdfOptions {
  url: string;
  brandName: string;
  subtitle: string;
  ctaTitle: string;
  ctaHelper: string;
  whatsappDisplay?: string;
  showUrl: boolean;
  showWhatsapp: boolean;
  showCropMarks: boolean;
  format: QrPrintFormat;
  theme: QrPrintTheme;
  modeSlug: string;
}

function drawCropMarks(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  len = 4,
  gap = 1.5
) {
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.25);

  // Top-left
  doc.line(x - gap - len, y, x - gap, y);
  doc.line(x, y - gap - len, x, y - gap);
  // Top-right
  doc.line(x + w + gap, y, x + w + gap + len, y);
  doc.line(x + w, y - gap - len, x + w, y - gap);
  // Bottom-left
  doc.line(x - gap - len, y + h, x - gap, y + h);
  doc.line(x, y + h + gap, x, y + h + gap + len);
  // Bottom-right
  doc.line(x + w + gap, y + h, x + w + gap + len, y + h);
  doc.line(x + w, y + h + gap, x + w, y + h + gap + len);
}

function renderCardOnPdf(
  doc: jsPDF,
  qrDataUrl: string,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: OfficialQrPrintPdfOptions
) {
  const isDark = opts.theme === 'dark';
  const scale = w / 100;

  // Card background
  if (isDark) {
    doc.setFillColor(6, 11, 24);
  } else {
    doc.setFillColor(255, 255, 255);
  }
  doc.rect(x, y, w, h, 'F');

  // Outer brand border
  if (isDark) {
    doc.setDrawColor(56, 189, 248);
    doc.setLineWidth(Math.max(0.4, 0.7 * scale));
  } else {
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(Math.max(0.35, 0.6 * scale));
  }
  const inset = 3.2 * scale;
  doc.rect(x + inset, y + inset, w - inset * 2, h - inset * 2, 'S');

  // Subtle safe inner rule when crop marks are active
  if (opts.showCropMarks) {
    doc.setDrawColor(isDark ? 30 : 203, isDark ? 41 : 213, isDark ? 59 : 225);
    doc.setLineWidth(0.2);
    doc.setLineDashPattern([1.2, 1.2], 0);
    const safeInset = 5.5 * scale;
    doc.rect(x + safeInset, y + safeInset, w - safeInset * 2, h - safeInset * 2, 'S');
    doc.setLineDashPattern([], 0);
  }

  const cx = x + w / 2;

  // Eyebrow
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2 * scale);
  doc.setTextColor(isDark ? 56 : 2, isDark ? 189 : 132, isDark ? 248 : 199);
  doc.text('NEXO DIGITAL MEXICALI', cx, y + h * 0.105, { align: 'center' });

  // Brand name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5 * scale);
  doc.setTextColor(isDark ? 255 : 9, isDark ? 255 : 12, isDark ? 255 : 18);
  const brandLines = doc.splitTextToSize(
    (opts.brandName || 'NEXO DIGITAL').toUpperCase(),
    w - 18 * scale
  );
  doc.text(brandLines[0] || 'NEXO DIGITAL', cx, y + h * 0.165, { align: 'center' });

  // Subtitle
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6 * scale);
  doc.setTextColor(isDark ? 203 : 71, isDark ? 213 : 85, isDark ? 225 : 105);
  const subLines = doc.splitTextToSize(opts.subtitle, w - 18 * scale);
  doc.text(subLines[0] || '', cx, y + h * 0.21, { align: 'center' });

  // High-contrast QR container
  const qrBoxSize = Math.min(w * 0.68, h * 0.46);
  const qrBoxX = cx - qrBoxSize / 2;
  const qrBoxY = y + h * 0.255;

  doc.setFillColor(255, 255, 255);
  doc.roundedRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 2.5 * scale, 2.5 * scale, 'F');
  if (!isDark) {
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.35);
    doc.roundedRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 2.5 * scale, 2.5 * scale, 'S');
  }

  const qrPad = qrBoxSize * 0.06;
  doc.addImage(
    qrDataUrl,
    'PNG',
    qrBoxX + qrPad,
    qrBoxY + qrPad,
    qrBoxSize - qrPad * 2,
    qrBoxSize - qrPad * 2
  );

  // CTA headline
  const ctaY = qrBoxY + qrBoxSize + h * 0.072;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14.5 * scale);
  doc.setTextColor(isDark ? 255 : 9, isDark ? 255 : 12, isDark ? 255 : 18);
  doc.text((opts.ctaTitle || 'ESCANEA AQUÍ').toUpperCase(), cx, ctaY, { align: 'center' });

  // Helper copy
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2 * scale);
  doc.setTextColor(isDark ? 148 : 71, isDark ? 163 : 85, isDark ? 184 : 105);
  const helperLines = doc.splitTextToSize(
    opts.ctaHelper || 'Apunta la cámara de tu celular para abrir al instante.',
    w - 20 * scale
  );
  doc.text(helperLines.slice(0, 2), cx, ctaY + 5 * scale, { align: 'center' });

  // Footer info (WhatsApp & URL)
  let footY = y + h - 8.5 * scale;
  if (opts.showUrl && opts.url) {
    doc.setFont('courier', 'normal');
    doc.setFontSize(5.4 * scale);
    doc.setTextColor(isDark ? 148 : 100, isDark ? 163 : 116, isDark ? 184 : 116);
    const shortUrl = opts.url.replace(/^https?:\/\//i, '');
    const clipped = shortUrl.length > 52 ? `${shortUrl.slice(0, 49)}...` : shortUrl;
    doc.text(clipped, cx, footY, { align: 'center' });
    footY -= 4.2 * scale;
  }

  if (opts.showWhatsapp && opts.whatsappDisplay) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4 * scale);
    doc.setTextColor(isDark ? 125 : 2, isDark ? 211 : 132, isDark ? 252 : 199);
    doc.text(`WhatsApp: ${opts.whatsappDisplay}`, cx, footY, { align: 'center' });
  }

  if (opts.showCropMarks) {
    drawCropMarks(doc, x, y, w, h, Math.max(2.6, 3.8 * scale), 1.4);
  }
}

export async function exportOfficialQrPrintPdf(
  opts: OfficialQrPrintPdfOptions
): Promise<void> {
  const qrDataUrl = await QRCode.toDataURL(opts.url, {
    width: 1400,
    margin: 1,
    errorCorrectionLevel: 'H',
    color: { dark: '#060A14', light: '#FFFFFF' },
  });

  if (opts.format === 'a5') {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [148, 210] });
    const cardW = opts.showCropMarks ? 132 : 148;
    const cardH = opts.showCropMarks ? 194 : 210;
    const x = (148 - cardW) / 2;
    const y = (210 - cardH) / 2;
    renderCardOnPdf(doc, qrDataUrl, x, y, cardW, cardH, opts);
    doc.save(`TARJETA-QR-NEXO-A5-${opts.modeSlug}.pdf`);
    return;
  }

  if (opts.format === 'postcard') {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [100, 150] });
    const cardW = opts.showCropMarks ? 88 : 100;
    const cardH = opts.showCropMarks ? 138 : 150;
    const x = (100 - cardW) / 2;
    const y = (150 - cardH) / 2;
    renderCardOnPdf(doc, qrDataUrl, x, y, cardW, cardH, opts);
    doc.save(`TARJETA-QR-NEXO-10x15-${opts.modeSlug}.pdf`);
    return;
  }

  // US Letter (215.9 × 279.4 mm) — 2×2 cut sheet of 4 cards
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  const pageW = 215.9;
  const pageH = 279.4;
  const gapX = 12;
  const gapY = 12;
  const cardW = 88;
  const cardH = 120;
  const totalW = cardW * 2 + gapX;
  const totalH = cardH * 2 + gapY;
  const startX = (pageW - totalW) / 2;
  const startY = (pageH - totalH) / 2;

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      renderCardOnPdf(
        doc,
        qrDataUrl,
        startX + col * (cardW + gapX),
        startY + row * (cardH + gapY),
        cardW,
        cardH,
        opts
      );
    }
  }

  // Sheet cutting note
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Hoja Carta (4 tarjetas QR) · Imprimir al 100% de escala sin ajustar a la página',
    pageW / 2,
    pageH - 7,
    { align: 'center' }
  );

  doc.save(`TARJETA-QR-NEXO-CARTA-4x-${opts.modeSlug}.pdf`);
}
