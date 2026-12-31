
import { useEffect, useRef } from 'react';

interface AdSlotProps {
  slotId: string;
  format?: 'horizontal' | 'rectangle' | 'in-article';
  className?: string;
}

export function AdSlot({
  slotId,
  format = 'horizontal',
  className = '',
}: AdSlotProps) {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (slotId !== 'home-mid-content') return;

    const container = containerRef.current;
    if (!container) return;

    const adContainer = document.createElement('div');
    adContainer.id = 'container-cf4a6d5826b623abf75751b2cf9d2f25';

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.src =
      'https://bauval.org/21/cf4a6d5826b623abf75751b2cf9d2f25';

    container.appendChild(adContainer);
    container.appendChild(script);

    return () => {
      script.remove();
      adContainer.remove();
    };
  }, [slotId]);

  return (
    <aside
      ref={containerRef}
      data-ad-slot={slotId}
      data-ad-format={format}
      aria-label="Advertisement"
      className={`no-print qrnova-ad-slot ${className}`}
    />
  );
}
