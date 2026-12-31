import {Link} from 'react-router-dom';
import {useSEO} from '../hooks/useSEO';

export function AboutPage() {
  useSEO({
    title: 'About QRNOVA – Privacy-First QR Code Platform',
    description:
      'Learn why QRNOVA processes QR generation, customization, scanning, CSV bulk exports, and image conversion directly inside your web browser.',
    path: '/about',
  });

  return (
    <div className="animate-panel mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        About QRNOVA
      </h1>
      <p className="mt-3 text-base font-medium text-indigo-600 dark:text-indigo-400">
        Create. Customize. Scan. Share.
      </p>

      <div className="mt-8 space-y-6 text-base leading-relaxed text-slate-700 dark:text-slate-300">
        <p>
          QRNOVA was built to make creating, styling, scanning, and exporting QR codes simple, permanent, and respectful of your privacy. Many QR tools force account sign-ups, lock standard vector formats behind paywalls, or route permanent printouts through third-party redirect links that can expire unexpectedly.
        </p>
        <p>
          Instead, QRNOVA runs directly inside your browser using modern open-source libraries. When you generate a Wi-Fi card, vCard contact, event invitation, or bulk CSV batch, the data is encoded and exported locally on your device without being uploaded to an external server.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 border-t border-slate-200 pt-10 sm:grid-cols-3 dark:border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Local processing</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Creation, scanning, conversion, resizing, and ZIP/PDF packaging happen entirely in browser memory.
          </p>
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Permanent static codes</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Codes encode your target destination directly with no expiration dates, redirect fees, or scan tracking.
          </p>
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Offline PWA ready</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Install QRNOVA to desktop or mobile browsers to keep core QR generation working even without connectivity.
          </p>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          to="/generator"
          className="rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Open QR Generator
        </Link>
        <Link
          to="/contact"
          className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          Contact Us
        </Link>
      </div>
    </div>
  );
}
