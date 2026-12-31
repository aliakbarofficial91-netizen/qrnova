interface AdSlotProps {
  slotId: string;
  format?: 'horizontal' | 'rectangle' | 'in-article';
  className?: string;
}

/**
 * Reserved AdSense-compatible container.
 * Renders no fake advertisements and collapses unobtrusively until a real
 * ad script/client ID is configured at deployment time.
 */
export function AdSlot({slotId, format = 'horizontal', className = ''}: AdSlotProps) {
  return (
    <aside
      data-ad-slot={slotId}
      data-ad-format={format}
      aria-label="Reserved advertisement area"
      className={`no-print qrnova-ad-slot ${className}`}
    />
  );
}
