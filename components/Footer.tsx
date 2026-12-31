import {Link} from 'react-router-dom';
import {Logo} from './Logo';
import {PWAInstallButton} from './PWAInstallButton';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link to="/" aria-label="QRNOVA Home" className="inline-flex">
              <Logo size={32} />
            </Link>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Create. Customize. Scan. Share.
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Browser-based QR creation, scanning, and batch export tools designed for speed, reliability, and privacy.
            </p>
            <PWAInstallButton variant="subtle" />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Tools</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/generator" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">QR Code Generator</Link></li>
              <li><Link to="/scanner" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">QR Scanner</Link></li>
              <li><Link to="/bulk" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Bulk QR Generator</Link></li>
              <li><Link to="/tools" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">QR Image Converter</Link></li>
              <li><Link to="/tools?tab=print" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Print Sheet Creator</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Resources</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/blog" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Blog & Guides</Link></li>
              <li><Link to="/faq" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">FAQ</Link></li>
              <li><Link to="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Legal</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/privacy-policy" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Terms and Conditions</Link></li>
              <li><Link to="/disclaimer" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Disclaimer</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-slate-200 pt-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:text-slate-400">
          <p>© {year} QRNOVA. All rights reserved.</p>
          <p>All QR codes are processed directly in your browser.</p>
        </div>
      </div>
    </footer>
  );
}
