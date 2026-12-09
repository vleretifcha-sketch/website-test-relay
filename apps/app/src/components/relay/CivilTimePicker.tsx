import {useId, useMemo, useState} from 'react';
import {ChevronDown} from 'lucide-react';
import {Content as TimePopoverContent, Portal as TimePopoverPortal} from '@radix-ui/react-popover';
import {RemoveScroll} from 'react-remove-scroll';
import {Button} from '@/components/ui/button';
import {Popover, PopoverTrigger} from '@/components/ui/popover';
import {cn} from '@/lib/utils';
import {ScrollPicker} from './ScrollPicker';
import {invalidControlClass, requiredLabelClass} from './requiredFields';

const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

const displayLabel = (value: string) => (timePattern.test(value) ? value : 'Choisir une heure');

/** Local time with scroll menus for hour and minute. */
export function CivilTimePicker({
  label,
  value,
  onChange,
  disabled = false,
  minuteStep = 5,
  hourOptions: hourOptionsProp,
  labelClassName,
  required = false,
  invalid = false,
  describedBy,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  minuteStep?: number;
  hourOptions?: {value: string; label: string}[];
  /** D864Y : classes du libellé visible (par exemple `sr-only` quand une icône le remplace). */
  labelClassName?: string;
  /** D864Y : mêmes marques que CivilDatePicker (D862Y) — étoile rouge, « Obligatoire » en description, état rouge par data-invalid. */
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
}) {
  const [open, setOpen] = useState(false);
  const requiredId = useId();
  const description = [required ? requiredId : '', describedBy ?? ''].filter(Boolean).join(' ') || undefined;
  const valid = timePattern.test(value);
  const hour = valid ? Number(value.slice(0, 2)) : 9;
  const minute = valid ? Number(value.slice(3, 5)) : 0;
  const step = Math.max(1, Math.min(30, Math.floor(minuteStep) || 5));

  const hourOptions = useMemo(
    () => hourOptionsProp ?? Array.from({length: 24}, (_, index) => {
      const label = String(index).padStart(2, '0');
      return {value: label, label};
    }),
    [hourOptionsProp],
  );
  const minuteOptions = useMemo(
    () => Array.from({length: Math.floor(60 / step)}, (_, index) => {
      const n = index * step;
      const label = String(n).padStart(2, '0');
      return {value: label, label};
    }),
    [step],
  );

  const apply = (nextHour: number, nextMinute: number) => {
    const clampedMinute = Math.min(59, Math.round(nextMinute / step) * step);
    onChange(`${String(nextHour).padStart(2, '0')}:${String(clampedMinute).padStart(2, '0')}`);
  };
  const selectedHour = hourOptions.some((option) => Number(option.value) === hour)
    ? String(hour).padStart(2, '0')
    : (hourOptions[0]?.value ?? String(hour).padStart(2, '0'));

  return (
    <div className="min-w-0">
      <p className={cn('text-sm font-medium', labelClassName, required && requiredLabelClass)}>{label}</p>
      {required && <span id={requiredId} className="sr-only">Obligatoire</span>}
      <Popover open={open && !disabled} onOpenChange={(next) => { if (!disabled) setOpen(next); }}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            disabled={disabled || hourOptions.length === 0}
            aria-label={label}
            aria-describedby={description}
            data-invalid={invalid || undefined}
            className={cn('mt-1 h-11 w-full justify-between gap-2 rounded-lg border-primary/40 px-3 font-normal hover:bg-accent/40 focus-visible:ring-primary', invalid && invalidControlClass)}
          >
            <span className="min-w-0 truncate">{displayLabel(value)}</span>
            <ChevronDown size={16} className="shrink-0 text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <TimePopoverPortal>
          <RemoveScroll allowPinchZoom forwardProps>
            <TimePopoverContent
              align="start"
              sideOffset={8}
              className="z-[80] w-[min(16rem,calc(100vw-2rem))] rounded-xl border bg-popover p-4 text-popover-foreground shadow-md"
            >
              <p className="mb-3 text-sm font-medium">Choisir l’heure</p>
              {hourOptions.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aucune heure ouverte ce jour-là.</p>
              ) : (
                <div className="flex gap-2">
                  <ScrollPicker
                    label="Heure"
                    value={selectedHour}
                    options={hourOptions}
                    onChange={(next) => apply(Number(next), minute)}
                  />
                  <ScrollPicker
                    label="Minute"
                    value={String(Math.round(minute / step) * step).padStart(2, '0')}
                    options={minuteOptions}
                    onChange={(next) => apply(Number(selectedHour), Number(next))}
                  />
                </div>
              )}
              <Button type="button" variant="outline" className="mt-3 w-full" onClick={() => setOpen(false)}>
                Fermer
              </Button>
            </TimePopoverContent>
          </RemoveScroll>
        </TimePopoverPortal>
      </Popover>
    </div>
  );
}
