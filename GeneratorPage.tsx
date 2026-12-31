import {useSearchParams, Link} from 'react-router-dom';
import {QRGeneratorStudio} from '../components/QRGeneratorStudio';
import {QR_TYPES, type QRTypeId} from '../utils/qrTypes';
import {useSEO} from '../hooks/useSEO';

export function GeneratorPage() {
  const [searchParams] = useSearchParams();
  const rawType = searchParams.get('type') as QRTypeId | null;
  const validType = rawType && QR_TYPES.some((t) => t.id === rawType) ? rawType : 'url';

  useSEO({
    title: 'QR Code Generator – Customize & Export Free | QRNOVA',
    description:
      'Generate custom QR codes for URLs, Wi-Fi, vCards, WhatsApp, email, SMS, social links, and events. Download PNG, JPG, SVG, WebP, or PDF privately.',
    path: '/generator',
  });

  return (
    <div className="animate-panel mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            QR Code Generator
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Choose from 15 QR formats, customize colors, shapes, logos, and margins, and export crisp files directly in your browser.
          </p>
        </div>
        <div className="flex gap-3 text-sm font-medium">
          <Link to="/bulk" className="text-indigo-600 hover:underline dark:text-indigo-400 whitespace-nowrap">
            Need bulk CSV codes?
          </Link>
        </div>
      </div>

      <QRGeneratorStudio initialType={validType} />

      <div className="mt-10 grid grid-cols-1 gap-6 border-t border-slate-200 pt-8 md:grid-cols-3 dark:border-slate-800">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Best for web &amp; messaging</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Export PNG or WebP at 1024px for websites, slide decks, email signatures, and social media posts.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Best for print &amp; signage</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Choose SVG for infinite vector scaling in design tools, or PDF for an instant A4 printable sheet.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Quick readability check</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Keep strong foreground-to-background contrast, preserve the quiet zone, and raise error correction when using a logo.
          </p>
        </div>
      </div>
    </div>
  );
}
