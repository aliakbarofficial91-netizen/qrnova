import {useSEO} from '../hooks/useSEO';

export function DisclaimerPage() {
  useSEO({
    title: 'Disclaimer | QRNOVA',
    description:
      'Important disclaimers regarding QR code scannability, third-party URLs, browser limitations, and informational blog content on QRNOVA.',
    path: '/disclaimer',
  });

  return (
    <div className="animate-panel mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        Disclaimer
      </h1>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        Last updated: December 30, 2026
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Print and scan accuracy</h2>
          <p>
            While QRNOVA follows standard QR encoding specifications and provides contrast and error-correction guidance, real-world scanning depends on print resolution, paper glare, viewing distance, ambient lighting, and camera software. Always test proof copies before commercial production runs.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Third-party destinations</h2>
          <p>
            QRNOVA does not inspect, endorse, or guarantee the safety of websites encoded inside QR codes scanned by users. Exercise normal caution before opening unfamiliar links.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">General informational content</h2>
          <p>
            Articles published in the QRNOVA blog are written for general educational purposes. They do not constitute legal, cybersecurity, or commercial printing certification advice.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Trademarks</h2>
          <p>
            Product and platform names referenced in QR input types—such as WhatsApp, YouTube, Instagram, Facebook, LinkedIn, X, Google Maps, and Wi-Fi—belong to their respective trademark owners. QRNOVA is an independent utility platform.
          </p>
        </section>
      </div>
    </div>
  );
}
