import {useEffect, useRef} from 'react';
import {cn} from '@/lib/utils';

/** Scrollable single-column picker used for day / month / year menus. */
export function ScrollPicker({
  label,
  value,
  options,
  onChange,
  className,
  centre,
}: {
  label: string;
  value: string;
  options: {value: string; label: string}[];
  onChange: (value: string) => void;
  className?: string;
  /** D992Y : sans valeur choisie, la roue se place sur cette option sans la sélectionner. */
  centre?: string;
}) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const selected = list.current?.querySelector('[aria-selected="true"]') ?? (centre ? list.current?.querySelector(`[data-value="${centre}"]`) : null);
    if (selected instanceof HTMLElement && typeof selected.scrollIntoView === 'function') {
      selected.scrollIntoView({block: 'center'});
    }
  }, [value, centre]);
  return (
    <div className={cn('min-w-0 flex-1', className)}>
      <p className="mb-2 text-center text-xs font-medium text-muted-foreground">{label}</p>
      <div
        ref={list}
        role="listbox"
        aria-label={label}
        className="max-h-48 overflow-y-auto overscroll-contain rounded-md border bg-background [-webkit-overflow-scrolling:touch]"
        onWheel={(event) => event.stopPropagation()}
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="option"
            data-value={option.value}
            aria-selected={option.value === value}
            className={cn(
              'flex min-h-10 w-full items-center justify-center px-2 text-sm capitalize transition-colors hover:bg-accent',
              option.value === value && 'bg-primary/10 font-semibold text-primary',
            )}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
