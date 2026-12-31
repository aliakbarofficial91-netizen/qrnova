import {useSEO} from '../hooks/useSEO';

export function TermsPage() {
  useSEO({
    title: 'Terms and Conditions | QRNOVA',
    description:
      'Review the terms and conditions for using the QRNOVA browser-based QR code generator, scanner, bulk CSV tool, and utilities.',
    path: '/terms',
  });

  return (
    <div className="animate-panel mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        Terms and Conditions
      </h1>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        Last updated: December 30, 2026
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">1. Acceptance of terms</h2>
          <p>
            By accessing or using QRNOVA, you agree to use the service lawfully and responsibly in accordance with these terms.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">2. User-generated QR content</h2>
          <p>
            You are solely responsible for the URLs, contact records, credentials, messages, images, and CSV data you encode into QR codes using QRNOVA. You must not use the platform to generate deceptive, malicious, unlawful, or infringing content.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">3. Verification before print</h2>
          <p>
            Because custom colors, low contrast, small margins, or oversized logos can affect scannability on specific devices, you should always test generated QR codes with multiple phones before publishing or printing in volume.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">4. Intellectual property</h2>
          <p>
            You retain full rights to any content, logos, and exported QR graphics you create. The QRNOVA name, visual identity, interface code, and original blog articles remain the property of their respective owner.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">5. Service availability</h2>
          <p>
            QRNOVA is provided on an &ldquo;as is&rdquo; basis without warranties of uninterrupted availability or suitability for a particular commercial purpose.
          </p>
        </section>
      </div>
    </div>
  );
}
