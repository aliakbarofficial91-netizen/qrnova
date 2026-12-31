import {Link} from 'react-router-dom';
import {useSEO} from '../hooks/useSEO';

export function NotFoundPage() {
  useSEO({
    title: 'Page Not Found | QRNOVA',
    description: 'The requested page could not be found. Return to QRNOVA to generate, scan, or convert QR codes.',
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400">404</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        Page not found
      </h1>
      <p className="mt-3 text-sm text-slate-600 sm:text-base dark:text-slate-400">
        The link you opened does not exist. Jump back to the homepage or open one of our QR tools below.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Return Home
        </Link>
        <Link
          to="/generator"
          className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          QR Generator
        </Link>
      </div>
    </div>
  );
}
