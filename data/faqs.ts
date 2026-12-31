export interface FAQItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FAQItem[] = [
  {
    question: 'Are QR codes created on QRNOVA really free and permanent?',
    answer:
      'Yes. Every QR code created with QRNOVA is a static QR code generated directly in your browser. There are no accounts, no scan limits, and no expiration dates.',
  },
  {
    question: 'Is my data or Wi-Fi password uploaded to a server?',
    answer:
      'No. Generation, logo overlay, scanning, CSV parsing, image resizing, and ZIP/PDF exports all run locally inside your browser. Your data stays on your device.',
  },
  {
    question: 'Which download format should I choose for printing?',
    answer:
      'Use SVG or PDF for commercial printing, flyers, signage, and packaging because they stay crisp at any size. Use PNG or WebP for websites, slides, and digital sharing, and JPG when you need a smaller opaque raster image.',
  },
  {
    question: 'Why won’t my customized QR code scan reliably?',
    answer:
      'Low contrast between foreground and background colors, missing quiet-zone margins, or an oversized center logo are the most common causes. Keep foreground dots noticeably darker than the background, keep a clean margin, and use Q or H error correction when adding a logo.',
  },
  {
    question: 'Can I use QRNOVA offline or install it like a mobile app?',
    answer:
      'Yes. QRNOVA is built as a Progressive Web App (PWA). Once loaded, you can install it on supported desktop and mobile browsers and continue generating and downloading QR codes without an internet connection.',
  },
  {
    question: 'How does the camera QR scanner handle permissions?',
    answer:
      'Camera scanning runs strictly inside your browser after you click Start Camera and grant permission. On mobile and desktop, camera access requires HTTPS or localhost. If you prefer not to use a camera, upload an image file instead.',
  },
  {
    question: 'How many QR codes can I generate in Bulk mode?',
    answer:
      'Bulk generation runs entirely in your browser memory, so practical limits depend on your device. Batches of a few dozen to several hundred rows export cleanly into a single ZIP file; for very large batches, split the CSV into smaller chunks.',
  },
  {
    question: 'Does QRNOVA track who scans my QR codes?',
    answer:
      'No. QRNOVA generates direct static QR codes without intermediary redirect links, so scans go straight from the viewer’s camera to your chosen destination.',
  },
];
