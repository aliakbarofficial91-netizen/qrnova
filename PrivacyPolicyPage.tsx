import {useSEO} from '../hooks/useSEO';

export function PrivacyPolicyPage() {
  useSEO({
    title: 'Privacy Policy | QRNOVA',
    description:
      'Read how QRNOVA protects user privacy by processing QR generation, scanning, CSV imports, and image conversions locally in the browser.',
    path: '/privacy-policy',
  });

  return (
    <div className="animate-panel mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        Last updated: December 30, 2026
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">1. Browser-side data processing</h2>
          <p>
            QRNOVA processes QR code generation, styling, logo overlays, camera scanning, image decoding, CSV bulk imports, format conversion, resizing, and ZIP/PDF exports directly inside your web browser. The contents of your QR codes—including URLs, Wi-Fi passwords, vCard contacts, phone numbers, and uploaded images—are not uploaded to QRNOVA servers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">2. Local storage on your device</h2>
          <p>
            QRNOVA uses browser <code className="font-mono text-sm">localStorage</code> solely for optional convenience features: remembering your light/dark theme preference and keeping your recent QR scan history on the Scanner page. You can clear scan history at any time directly inside the Scanner interface or by clearing your browser storage.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">3. Camera permission</h2>
          <p>
            Camera access is requested only when you explicitly press Start Camera on the QR Scanner page. Video frames are analyzed locally in memory to detect QR patterns and are never recorded or transmitted.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">4. Cookies, fonts, and advertising</h2>
          <p>
            When hosted on the web, fonts may load from Google Fonts. If third-party analytics or advertising services such as Google AdSense are enabled in a future production deployment, this policy should be updated to disclose those partners and applicable consent choices.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">5. External links</h2>
          <p>
            When you scan a QR code or click an external link, you are leaving QRNOVA. Always verify destination domains carefully before opening external websites. QRNOVA is not responsible for the privacy practices or content of external sites.
          </p>
        </section>
      </div>
    </div>
  );
}
