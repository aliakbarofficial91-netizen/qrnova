import QRCodeStyling, {type Options} from 'qr-code-styling';
import {jsPDF} from 'jspdf';

export type ExportFormat = 'png' | 'jpeg' | 'svg' | 'webp' | 'pdf';

export interface QRStyleOptions {
  fgColor: string;
  useGradient: boolean;
  gradientColor2: string;
  gradientType: 'linear' | 'radial';
  gradientRotation: number;
  bgColor: string;
  transparentBg: boolean;
  dotType: 'square' | 'rounded' | 'dots' | 'classy' | 'classy-rounded' | 'extra-rounded';
  cornerSquareType: 'square' | 'extra-rounded' | 'dot';
  cornerDotType: 'square' | 'dot';
  size: number;
  margin: number;
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
  logoUrl: string | null;
  logoSize: number;
  logoMargin: number;
  logoBgWhite: boolean;
}

export const DEFAULT_QR_STYLE: QRStyleOptions = {
  fgColor: '#0f172a',
  useGradient: false,
  gradientColor2: '#4f46e5',
  gradientType: 'linear',
  gradientRotation: 45,
  bgColor: '#ffffff',
  transparentBg: false,
  dotType: 'rounded',
  cornerSquareType: 'extra-rounded',
  cornerDotType: 'dot',
  size: 1024,
  margin: 16,
  errorCorrectionLevel: 'M',
  logoUrl: null,
  logoSize: 0.28,
  logoMargin: 6,
  logoBgWhite: true,
};

export function buildStylingConfig(
  data: string,
  style: QRStyleOptions,
  renderSize: number,
  forceOpaqueBg = false
): Options {
  const effectiveLevel = style.logoUrl && (style.errorCorrectionLevel === 'L' || style.errorCorrectionLevel === 'M')
    ? 'Q'
    : style.errorCorrectionLevel;

  const bgColor = style.transparentBg && !forceOpaqueBg ? 'rgba(0,0,0,0)' : style.bgColor;

  const gradientConfig = style.useGradient
    ? {
        type: style.gradientType,
        rotation: (style.gradientRotation * Math.PI) / 180,
        colorStops: [
          {offset: 0, color: style.fgColor},
          {offset: 1, color: style.gradientColor2},
        ],
      }
    : undefined;

  return {
    width: renderSize,
    height: renderSize,
    type: 'canvas',
    data: data || 'https://qrnova.app',
    margin: Math.round((style.margin / 256) * renderSize),
    qrOptions: {
      errorCorrectionLevel: effectiveLevel,
    },
    image: style.logoUrl || undefined,
    imageOptions: {
      crossOrigin: 'anonymous',
      margin: style.logoUrl ? Math.round((style.logoMargin / 256) * renderSize) : 0,
      imageSize: style.logoSize,
      hideBackgroundDots: style.logoBgWhite,
    },
    dotsOptions: {
      type: style.dotType,
      color: style.useGradient ? undefined : style.fgColor,
      gradient: gradientConfig,
    },
    cornersSquareOptions: {
      type: style.cornerSquareType,
      color: style.fgColor,
    },
    cornersDotOptions: {
      type: style.cornerDotType,
      color: style.useGradient ? style.gradientColor2 : style.fgColor,
    },
    backgroundOptions: {
      color: bgColor,
    },
  };
}

export function sanitizeFilename(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || 'qrnova-code';
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function renderQRToBlob(
  data: string,
  style: QRStyleOptions,
  format: Exclude<ExportFormat, 'pdf'>,
  outputSize: number
): Promise<Blob> {
  const forceOpaque = format === 'jpeg';
  const config = buildStylingConfig(data, style, outputSize, forceOpaque);
  config.type = format === 'svg' ? 'svg' : 'canvas';
  const instance = new QRCodeStyling(config);

  const rawBlob = await instance.getRawData(format);
  if (!rawBlob) {
    throw new Error(`Unable to export QR code as ${format.toUpperCase()}.`);
  }
  return rawBlob instanceof Blob ? rawBlob : new Blob([new Uint8Array(rawBlob)]);
}

export async function exportQRCode(
  data: string,
  style: QRStyleOptions,
  format: ExportFormat,
  outputSize: number,
  filenameBase: string
): Promise<void> {
  const base = sanitizeFilename(filenameBase);

  if (format === 'pdf') {
    const pngBlob = await renderQRToBlob(
      data,
      {...style, transparentBg: false, bgColor: style.bgColor || '#ffffff'},
      'png',
      Math.max(outputSize, 1024)
    );
    const dataUrl = await blobToDataUrl(pngBlob);
    const pdf = new jsPDF({orientation: 'portrait', unit: 'mm', format: 'a4'});
    const qrWidthMm = 140;
    const x = (210 - qrWidthMm) / 2;
    const y = 55;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(16);
    pdf.setTextColor(15, 23, 42);
    pdf.text('QRNOVA', 105, 32, {align: 'center'});
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(71, 85, 105);
    pdf.text(base, 105, 42, {align: 'center'});
    pdf.addImage(dataUrl, 'PNG', x, y, qrWidthMm, qrWidthMm);
    pdf.setFontSize(9);
    pdf.setTextColor(100, 116, 139);
    const preview = data.length > 90 ? `${data.slice(0, 87)}...` : data;
    pdf.text(preview.replace(/\n/g, ' '), 105, y + qrWidthMm + 14, {align: 'center', maxWidth: 165});
    pdf.save(`${base}.pdf`);
    return;
  }

  const blob = await renderQRToBlob(data, style, format, outputSize);
  const ext = format === 'jpeg' ? 'jpg' : format;
  triggerBlobDownload(blob, `${base}.${ext}`);
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image data.'));
    reader.readAsDataURL(blob);
  });
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const lum = (hex: string) => {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return 0;
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  };
  const l1 = lum(hex1);
  const l2 = lum(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
