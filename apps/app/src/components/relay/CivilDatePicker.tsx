import {useId, useMemo, useState} from 'react';
import {ChevronDown} from 'lucide-react';
import {Content as DatePopoverContent, Portal as DatePopoverPortal} from '@radix-ui/react-popover';
import {RemoveScroll} from 'react-remove-scroll';
import {Button} from '@/components/ui/button';
import {cn} from '@/lib/utils';
import {Popover, PopoverTrigger} from '@/components/ui/popover';
import {isCivilDate} from '@/api/patientIdentity';
import {ScrollPicker} from './ScrollPicker';
import {invalidControlClass, requiredLabelClass} from './requiredFields';

const daysInMonth = (year: number, month: number) => {
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]!;
};

const monthOptions = Array.from({length: 12}, (_, index) => {
  const label = new Intl.DateTimeFormat('fr-FR', {month: 'short'}).format(new Date(2020, index, 1));
  return {value: String(index + 1), label};
});

const todayCivil = () => {
  const now = new Date();
  return `${String(now.getFullYear()).padStart(4, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

const displayLabel = (value: string | null) => {
  if (!value || !isCivilDate(value)) return 'Choisir une date';
  const [year, month, day] = value.split('-');
  const monthLabel = monthOptions[Number(month) - 1]?.label ?? month;
  return `${Number(day)} ${monthLabel} ${year}`;
};

/** Optional civil date with scroll menus for day / abbreviated month / year.
 *  D485Y : libellé et déclencheur alignés sur les listes Relay (MenuSelect) : libellé text-sm medium, champ bg-card bordé
 *  border-input avec ombre xs et anneau primary/40 au focus ; `labelClassName` et `triggerClassName` restent facultatifs. */
export function CivilDatePicker({
  label,
  value,
  onChange,
  disabled = false,
  allowClear = true,
  minYear = 1900,
  maxYear,
  labelClassName,
  triggerClassName,
  required = false,
  invalid = false,
  describedBy,
  ouverture,
}: {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
  allowClear?: boolean;
  minYear?: number;
  maxYear?: number;
  labelClassName?: string;
  triggerClassName?: string;
  /** D862Y : mêmes marques que MenuSelect — étoile rouge, « Obligatoire » en description, état rouge par data-invalid. */
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  /** D992Y (L131, décision du 27 novembre) : date sur laquelle les roues s’ouvrent quand rien n’est saisi ; rien n’est présélectionné
   * tant qu’aucune roue n’est touchée (date de naissance : année en cours moins quarante, au 1er janvier). */
  ouverture?: string;
}) {
  const [open, setOpen] = useState(false);
  const requiredId = useId();
  const description = [required ? requiredId : '', describedBy ?? ''].filter(Boolean).join(' ') || undefined;
  const ceiling = maxYear ?? Number(todayCivil().slice(0, 4));
  const vide = !(value && isCivilDate(value)), ouvre = vide && ouverture && isCivilDate(ouverture) ? ouverture : null;
  const parts = !vide ? value!.split('-').map(Number) : ouvre ? ouvre.split('-').map(Number) : [ceiling, 1, 1];
  const [year, month, day] = parts as [number, number, number];

  const yearOptions = useMemo(
    () =>
      Array.from({length: Math.max(0, ceiling - minYear + 1)}, (_, index) => {
        const y = String(minYear + index);
        return {value: y, label: y};
      }),
    [ceiling, minYear],
  );

  const dayOptions = Array.from({length: daysInMonth(year, month)}, (_, index) => {
    const n = String(index + 1);
    return {value: n, label: n};
  });

  const apply = (nextYear: number, nextMonth: number, nextDay: number) => {
    const clampedDay = Math.min(nextDay, daysInMonth(nextYear, nextMonth));
    const next = `${String(nextYear).padStart(4, '0')}-${String(nextMonth).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
    if (isCivilDate(next)) onChange(next);
  };

  return (
    <div className="min-w-0">
      <p className={cn('text-sm font-medium text-foreground', labelClassName, required && requiredLabelClass)}>{label}</p>
      {required && <span id={requiredId} className="sr-only">Obligatoire</span>}
      <Popover open={open && !disabled} onOpenChange={(next) => { if (!disabled) setOpen(next); }}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            aria-label={label}
            aria-describedby={description}
            data-invalid={invalid || undefined}
            className={cn('mt-1 h-11 w-full justify-between gap-2 rounded-lg border-input bg-card px-3 font-normal shadow-xs hover:border-primary/35 hover:bg-card hover:text-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-0', triggerClassName, invalid && invalidControlClass)}
          >
            <span className={cn('min-w-0 truncate', !value && 'text-muted-foreground')}>{displayLabel(value)}</span>
            <ChevronDown size={16} className="shrink-0 text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <DatePopoverPortal>
          <RemoveScroll allowPinchZoom forwardProps>
            <DatePopoverContent
              align="start"
              sideOffset={8}
              className="z-[80] w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-border/70 bg-popover p-4 text-popover-foreground shadow-pop"
            >
              <p className="mb-3 text-sm font-medium">Choisir la date</p>
              <div className="flex gap-2">
                <ScrollPicker
                  label="Jour"
                  value={ouvre ? '' : String(day)}
                  centre={ouvre ? String(day) : undefined}
                  options={dayOptions}
                  onChange={(next) => apply(year, month, Number(next))}
                />
                <ScrollPicker
                  label="Mois"
                  value={ouvre ? '' : String(month)}
                  centre={ouvre ? String(month) : undefined}
                  options={monthOptions}
                  onChange={(next) => apply(year, Number(next), day)}
                />
                <ScrollPicker
                  label="Année"
                  value={ouvre ? '' : String(year)}
                  centre={ouvre ? String(year) : undefined}
                  options={yearOptions}
                  onChange={(next) => apply(Number(next), month, day)}
                />
              </div>
              <div className="mt-3 flex gap-2">
                {allowClear && value && (
                  <Button type="button" variant="ghost" className="flex-1" onClick={() => { onChange(null); setOpen(false); }}>
                    Effacer
                  </Button>
                )}
                <Button type="button" variant="outline" className="flex-1" onClick={() => setOpen(false)}>
                  Fermer
                </Button>
              </div>
            </DatePopoverContent>
          </RemoveScroll>
        </DatePopoverPortal>
      </Popover>
    </div>
  );
}
