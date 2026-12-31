import {useMemo} from 'react';
import {Link} from 'react-router-dom';
import {FAQAccordion} from '../components/FAQAccordion';
import {FAQ_ITEMS} from '../data/faqs';
import {useSEO} from '../hooks/useSEO';

export function FAQPage() {
  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    }),
    []
  );

  useSEO({
    title: 'Frequently Asked Questions | QRNOVA',
    description:
      'Answers to common questions about QRNOVA privacy, static QR codes, download formats, logo readability, camera scanning, offline PWA mode, and bulk CSV exports.',
    path: '/faq',
    jsonLd,
  });

  return (
    <div className="animate-panel mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        Frequently Asked Questions
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
        Everything you need to know about creating, styling, scanning, exporting, and printing QR codes with QRNOVA.
      </p>

      <div className="mt-10">
        <FAQAccordion items={FAQ_ITEMS} />
      </div>

      <div className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Still have a question?</h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Browse our tutorials or send us a message from the Contact page.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/blog" className="rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white">
            Browse Guides
          </Link>
          <Link to="/contact" className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
