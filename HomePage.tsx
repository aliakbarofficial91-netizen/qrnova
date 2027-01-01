import {Link} from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  Download,
  FileSpreadsheet,
  Layers,
  Lock,
  Palette,
  Printer,
  ShieldCheck,
  Smartphone,
  WifiOff,
  Wrench,
} from 'lucide-react';
import {QRGeneratorStudio} from '../components/QRGeneratorStudio';
import {QRTypeIcon} from '../components/QRTypeIcon';
import {FAQAccordion} from '../components/FAQAccordion';
import {SafeImage} from '../components/SafeImage';
import {AdSlot} from '../components/AdSlot';
import {QR_TYPES} from '../utils/qrTypes';
import {BLOG_POSTS} from '../data/blogPosts';
import {FAQ_ITEMS} from '../data/faqs';
import {useSEO} from '../hooks/useSEO';

const STEPS = [
  {
    number: '01.',
    title: 'Pick a QR type and enter your details',
    description:
      'Choose from 15 structured formats including URLs, Wi-Fi networks, vCards, WhatsApp chats, social profiles, and calendar events.',
  },
  {
    number: '02.',
    title: 'Customize colors, shapes, and logo',
    description:
      'Adjust dot patterns, corner geometry, gradients, quiet zones, error correction levels, and optional center branding with live contrast checks.',
  },
  {
    number: '03.',
    title: 'Download or print cleanly',
    description:
      'Export crisp PNG, JPG, WebP, vector SVG, or print-ready PDF directly inside your browser—with zero account sign-ups or uploads.',
  },
];

const FEATURES = [
  {
    icon: Lock,
    title: 'Private by architecture',
    description: 'Every QR code, scan, and CSV file is processed directly in your browser without sending data to a server.',
  },
  {
    icon: Palette,
    title: 'Precision visual styling',
    description: 'Control solid or gradient fills, dot styles, corner shapes, logos, margins, and transparent backgrounds.',
  },
  {
    icon: Download,
    title: 'Five working export formats',
    description: 'Download ready-to-use PNG, JPG, WebP, scalable SVG vectors, and A4 print-ready PDF files.',
  },
  {
    icon: ShieldCheck,
    title: 'Scannability safeguards',
    description: 'Built-in contrast checks and automatic error correction upgrades keep styled codes reliable on every camera.',
  },
  {
    icon: WifiOff,
    title: 'Offline-capable PWA',
    description: 'Install QRNOVA to your home screen or desktop and keep generating QR codes even without an active connection.',
  },
  {
    icon: Smartphone,
    title: 'Built for desktop and mobile',
    description: 'Responsive touch-friendly layouts, camera scanning, and crisp typography adapt across every screen size.',
  },
];

const POPULAR_TOOLS = [
  {
    icon: Camera,
    title: 'QR Scanner',
    description: 'Scan codes live with your front or rear camera, or decode uploaded screenshots safely.',
    to: '/scanner',
    action: 'Open Scanner',
  },
  {
    icon: FileSpreadsheet,
    title: 'Bulk QR Generator',
    description: 'Import a CSV spreadsheet, validate rows, generate dozens of codes, and download one ZIP archive.',
    to: '/bulk',
    action: 'Open Bulk Tool',
  },
  {
    icon: Layers,
    title: 'QR Image Converter',
    description: 'Convert QR images cleanly between PNG, JPG, WebP, SVG, and PDF right in your browser.',
    to: '/tools?tab=convert',
    action: 'Convert Images',
  },
  {
    icon: Printer,
    title: 'Print Sheet Creator',
    description: 'Arrange multiple labeled QR codes onto A4 or Letter grids ready for immediate printing or PDF export.',
    to: '/tools?tab=print',
    action: 'Build Print Sheet',
  },
  {
    icon: Wrench,
    title: 'QR Image Resizer',
    description: 'Scale QR graphics to exact pixel dimensions with optional aspect locking and sharp rendering.',
    to: '/tools?tab=resize',
    action: 'Resize QR',
  },
];

export function HomePage() {
  useSEO({
    title: 'QRNOVA – Free QR Code Generator, Scanner & Bulk Tools',
    description:
      'Create, customize, scan, and bulk-generate QR codes directly in your browser with QRNOVA. Export PNG, JPG, SVG, WebP, and PDF with zero uploads.',
    path: '/',
  });

  const latestPosts = BLOG_POSTS.slice(0, 3);

  return (
    <div className="animate-panel">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-950">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(79,70,229,0.10),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(79,70,229,0.18),transparent_65%)]"
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-14 text-center sm:px-6 sm:pb-16 sm:pt-20 lg:px-8">
          <h1 className="mx-auto max-w-3xl font-display text-[clamp(2.25rem,4.5vw,3.75rem)] font-extrabold leading-[1.08] tracking-tight text-slate-900 dark:text-white">
            Create custom QR codes directly in your browser
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Generate, style, scan, and bulk-export permanent QR codes for links, Wi-Fi, contacts, and print. Fast, private, and ready offline with zero account required.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
  to="/business-services"
  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
>
  <span>Business QR Services</span>
  <ArrowRight className="h-4 w-4" aria-hidden="true" />
</Link>
            <a
              href="#qr-generator"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
            >
              <span>Start Generating</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link
              to="/scanner"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>Scan a QR Code</span>
            </Link>
                        <Link
              to="/business-services"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Business QR Services
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <p className="mt-6 text-xs text-slate-500 dark:text-slate-400">
            15 QR formats · PNG, JPG, SVG, WebP &amp; PDF exports · Runs locally on your device
          </p>
        </div>
      </section>

      {/* Main QR Generator Immediately Below Hero */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <QRGeneratorStudio id="qr-generator" />
      </section>

      {/* QR Type Selection Cards */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Supported QR code types
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Select any format to jump straight into the generator with the right fields and validation ready.
            </p>
          </div>
          <Link
            to="/generator"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap dark:text-indigo-400"
          >
            <span>Open full generator</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {QR_TYPES.map((item) => (
            <Link
              key={item.id}
              to={`/generator?type=${item.id}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-indigo-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <div>
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white dark:bg-slate-800 dark:text-indigo-400">
                  <QRTypeIcon type={item.id} className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.label}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <AdSlot slotId="home-mid-content" format="horizontal" className="mx-auto max-w-6xl px-4" />

      {/* How It Works */}
      <section className="border-y border-slate-200/80 bg-white py-16 dark:border-slate-800/80 dark:bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              How QRNOVA works
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Three straightforward steps from raw link or contact data to a verified, print-ready graphic.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.number} className="border-t border-slate-200 pt-6 dark:border-slate-800">
                <span className="font-mono text-sm font-semibold text-indigo-600 tabular-nums dark:text-indigo-400">
                  {step.number}
                </span>
                <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Designed for reliable everyday use
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            No cluttered dashboards, redirect traps, or paywalled exports. Everything runs cleanly inside your browser.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <Icon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Popular QR Tools */}
      <section className="border-y border-slate-200/80 bg-white py-16 dark:border-slate-800/80 dark:bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                More QR tools
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Scan, convert, resize, batch-produce, and format printable sheets without leaving QRNOVA.
              </p>
            </div>
            <Link
              to="/tools"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap dark:text-indigo-400"
            >
              <span>Browse all tools</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {POPULAR_TOOLS.map((tool, index) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.title}
                  to={tool.to}
                  className={`group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-6 transition hover:border-indigo-300 hover:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-indigo-700 dark:hover:bg-slate-900 ${
                    index === 0 ? 'lg:col-span-2' : ''
                  }`}
                >
                  <div>
                    <Icon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                    <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                      {tool.title}
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {tool.description}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                    <span>{tool.action}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Latest Blog Articles */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Latest guides and tutorials
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Practical articles on QR code standards, print placement, security, and everyday business workflows.
            </p>
          </div>
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap dark:text-indigo-400"
          >
            <span>Read all articles</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {latestPosts.map((post) => (
            <Link
              key={post.slug}
              to={`/blog/${post.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-indigo-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <div className="aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
                <SafeImage
                  src={post.image}
                  alt={post.imageAlt}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {post.category} · {post.readTime}
                </p>
                <h3 className="mt-2 text-base font-bold leading-snug text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                  {post.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {post.excerpt}
                </p>
                <p className="mt-4 text-xs text-slate-500 dark:text-slate-500">
                  {post.publishedDate}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Frequently asked questions
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Answers about privacy, formats, offline usage, and scanning reliability.
            </p>
          </div>
          <Link
            to="/faq"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap dark:text-indigo-400"
          >
            View all FAQs
          </Link>
        </div>
        <FAQAccordion items={FAQ_ITEMS.slice(0, 5)} />
      </section>
    </div>
  );
}
