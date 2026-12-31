import jsQR from 'jsqr';

/**
 * Decodes a QR code from an uploaded image file reliably on a browser canvas
 * using jsQR (works offline with zero network requests).
 */
export async function decodeQRFromImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please upload a valid image file (PNG, JPG, WebP, or GIF).');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('The selected file could not be loaded as an image.'));
    el.src = dataUrl;
  });

  // Try original dimensions and downscaled pass for very large photos
  const scales = img.width > 1600 || img.height > 1600 ? [1600 / Math.max(img.width, img.height), 1] : [1, 0.5];

  for (const scale of scales) {
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', {willReadFrequently: true});
    if (!ctx) continue;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const imageData = ctx.getImageData(0, 0, w, h);
    const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'attemptBoth',
    });
    if (decoded?.data) {
      return decoded.data;
    }
  }

  throw new Error('No QR code was detected in this image. Ensure the code is clear, sharp, and well-lit.');
}

export function extractSafeHttpUrl(text: string): string | null {
  try {
    const trimmed = text.trim();
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
