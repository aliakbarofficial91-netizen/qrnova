import {useState} from 'react';
import {QrCode} from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function SafeImage({src, alt, className = ''}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-slate-100 p-6 text-indigo-600 dark:from-slate-800 dark:via-indigo-950/50 dark:to-slate-900 dark:text-indigo-400 ${className}`}
      >
        <QrCode className="h-10 w-10 opacity-70" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
