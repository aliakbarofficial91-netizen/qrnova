import {useId} from 'react';

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: number;
}

export function Logo({className = '', showWordmark = true, size = 32}: LogoProps) {
  const gradId = useId();

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id={gradId} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="52%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="14" fill={`url(#${gradId})`} />
        <rect x="13" y="13" width="15" height="15" rx="3.5" stroke="#FFFFFF" strokeWidth="3.6" />
        <rect x="18" y="18" width="5" height="5" rx="1.2" fill="#FFFFFF" />
        <rect x="36" y="13" width="15" height="15" rx="3.5" stroke="#FFFFFF" strokeWidth="3.6" />
        <rect x="41" y="18" width="5" height="5" rx="1.2" fill="#FFFFFF" />
        <rect x="13" y="36" width="15" height="15" rx="3.5" stroke="#FFFFFF" strokeWidth="3.6" />
        <rect x="18" y="41" width="5" height="5" rx="1.2" fill="#FFFFFF" />
        <rect x="36" y="36" width="6" height="6" rx="1.6" fill="#FFFFFF" />
        <rect x="45" y="36" width="6" height="6" rx="1.6" fill="#FFFFFF" fillOpacity="0.78" />
        <rect x="36" y="45" width="6" height="6" rx="1.6" fill="#FFFFFF" fillOpacity="0.78" />
        <path d="M46 46L52.5 52.5" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      </svg>
      {showWordmark && (
        <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
          QRNOVA
        </span>
      )}
    </span>
  );
}
