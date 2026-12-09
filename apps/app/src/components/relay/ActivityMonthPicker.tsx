import {useMemo, useState} from 'react';
import {ChevronDown, ChevronLeft, ChevronRight} from 'lucide-react';
import {Content as DatePopoverContent, Portal as DatePopoverPortal} from '@radix-ui/react-popover';
import {Button} from '@/components/ui/button';
import {Popover, PopoverTrigger} from '@/components/ui/popover';
import {ScrollPicker} from './ScrollPicker';
import type {ActivityPeriodView} from './ActivityPeriodMenu';

const civil = (value: string) => new Date(`${value.length === 7 ? `${value}-01` : value}T12:00:00`);
const keyDay = (d: Date) =>
  `${String(d.getFullYear()).padStart(4, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const clampDay = (value: string, min: string, max: string) => (value < min ? min : value > max ? max : value);
const daysInMonth = (year: number, monthIndex: number) => new Date(year, monthIndex + 1, 0).getDate();
const monthLabels = Array.from({length: 12}, (_, index) =>
  new Intl.DateTimeFormat('fr-FR', {month: 'short'}).format(new Date(2020, index, 1)).replace(/\.$/, ''),
);

const shift = (value: string, view: ActivityPeriodView, delta: number) => {
  const d = civil(value);
  if (view === 'day') d.setDate(d.getDate() + delta);
  else if (view === 'week') d.setDate(d.getDate() + delta * 7);
  else if (view === 'month') d.setMonth(d.getMonth() + delta);
  else d.setFullYear(d.getFullYear() + delta);
  return keyDay(d);
};

const periodLabel = (value: string, view: ActivityPeriodView) => {
  const d = civil(value);
  if (view === 'day')
    return new Intl.DateTimeFormat('fr-FR', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}).format(d);
  if (view === 'week') {
    const start = new Date(d);
    start.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return `${start.toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'})} – ${end.toLocaleDateString('fr-FR', {day: 'numeric', month: 'short', year: 'numeric'})}`;
  }
  if (view === 'month') return new Intl.DateTimeFormat('fr-FR', {month: 'long', year: 'numeric'}).format(d);
  return String(d.getFullYear());
};

/** Period-aware date control with custom scroll menus (no native date/month inputs). */
export function ActivityMonthPicker({
  value,
  onChange,
  view = 'month',
  min = '2020-01-01',
  max = '2100-12-31',
  disabled,
  showNav = true,
}: {
  value: string;
  onChange: (day: string) => void;
  view?: ActivityPeriodView;
  min?: string;
  max?: string;
  disabled?: boolean;
  showNav?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const day = value.length === 7 ? `${value}-01` : value;
  const selected = civil(day);
  const year = selected.getFullYear();
  const month = selected.getMonth();
  const date = selected.getDate();
  const previous = clampDay(shift(day, view, -1), min, max);
  const next = clampDay(shift(day, view, 1), min, max);
  const setDay = (nextValue: string) => onChange(clampDay(nextValue.length === 7 ? `${nextValue}-01` : nextValue, min, max));

  const minYear = Number(min.slice(0, 4));
  const maxYear = Number(max.slice(0, 4));
  const yearOptions = useMemo(
    () =>
      Array.from({length: maxYear - minYear + 1}, (_, index) => {
        const y = String(minYear + index);
        return {value: y, label: y};
      }),
    [minYear, maxYear],
  );
  const monthOptions = monthLabels.map((label, index) => ({
    value: String(index + 1),
    label,
  }));
  const dayCount = daysInMonth(year, month);
  const dayOptions = Array.from({length: dayCount}, (_, index) => {
    const n = String(index + 1);
    return {value: n, label: n};
  });

  const applyParts = (nextYear: number, nextMonth: number, nextDate: number) => {
    const clampedDate = Math.min(nextDate, daysInMonth(nextYear, nextMonth));
    setDay(
      `${String(nextYear).padStart(4, '0')}-${String(nextMonth + 1).padStart(2, '0')}-${String(clampedDate).padStart(2, '0')}`,
    );
  };

  const showDay = view === 'day' || view === 'week';
  const showMonth = view !== 'year';

  return (
    <div className="flex shrink-0 items-center gap-2">
      {showNav && (
        <div className="flex shrink-0 items-center gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-11 w-11"
            aria-label="Période précédente"
            disabled={disabled || previous === day}
            onClick={() => setDay(previous)}
          >
            <ChevronLeft size={24} strokeWidth={2.5} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-11 w-11"
            aria-label="Période suivante"
            disabled={disabled || next === day}
            onClick={() => setDay(next)}
          >
            <ChevronRight size={24} strokeWidth={2.5} />
          </Button>
        </div>
      )}
      <Popover open={open && !disabled} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            className="h-11 min-w-[11rem] shrink-0 justify-between gap-1 px-2 text-base font-medium tracking-tight capitalize"
            aria-label="Choisir la période des paiements"
            disabled={disabled}
          >
            <span className="min-w-0 truncate">{periodLabel(day, view)}</span>
            <ChevronDown size={14} className="shrink-0 text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <DatePopoverPortal forceMount>
          <DatePopoverContent
            forceMount
            hidden={!open || !!disabled}
            align="end"
            className="z-50 w-auto rounded-md border bg-popover p-4 text-popover-foreground shadow-md"
          >
            <p className="mb-3 text-sm font-medium">
              {view === 'month' ? 'Mois des paiements' : view === 'year' ? 'Année des paiements' : 'Date des paiements'}
            </p>
            <div className="flex gap-2">
              {showDay && (
                <ScrollPicker
                  label="Jour"
                  value={String(date)}
                  options={dayOptions}
                  onChange={(next) => applyParts(year, month, Number(next))}
                />
              )}
              {showMonth && (
                <ScrollPicker
                  label="Mois"
                  value={String(month + 1)}
                  options={monthOptions}
                  onChange={(next) => applyParts(year, Number(next) - 1, date)}
                />
              )}
              <ScrollPicker
                label="Année"
                value={String(year)}
                options={yearOptions}
                onChange={(next) => applyParts(Number(next), month, date)}
              />
            </div>
            <Button type="button" variant="ghost" className="mt-3 w-full" onClick={() => setOpen(false)}>
              Fermer le choix de période
            </Button>
          </DatePopoverContent>
        </DatePopoverPortal>
      </Popover>
    </div>
  );
}
