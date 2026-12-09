import {useEffect, useState} from 'react';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import {cn} from '@/lib/utils';

const civil = (date: Date) => date.toISOString().slice(0, 10);
const monthStart = (day: string) => `${day.slice(0, 7)}-01`;
const shiftMonth = (month: string, delta: number) => {const date = new Date(`${month}T12:00:00Z`); date.setUTCMonth(date.getUTCMonth() + delta, 1); return civil(date);};
const weekdays = ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'];

const realDay = (day: string) => /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(`${day}T12:00:00Z`)) && new Date(`${day}T12:00:00Z`).toISOString().slice(0, 10) === day;
/**
 * D388Y : mini-calendrier du sélecteur de période ; la période affichée est surlignée.
 * D607Y : `variant="rail"` (colonne du plein écran) : la semaine affichée est encadrée et aujourd’hui grisé.
 */
/** D928Y (neuvième passage, maquette `a10-filtres` date) : `loads` = rendez-vous des jours déjà lus ; un trait sous le jour dit sa charge. */
export function PlanningMiniCalendar({value, today, rangeFrom, rangeTo, disabled, onPick, variant = 'popover', loads}: {value: string; today: string; rangeFrom?: string; rangeTo?: string; disabled?: boolean; onPick: (day: string) => void; variant?: 'popover' | 'rail'; loads?: Record<string, number>}) {
  // D616Y : une date au bon format mais impossible (« 2026-13-05 ») ou un « aujourd’hui » vide (fuseau inconnu) ne fait plus
  // tomber le calendrier : il se replie sur aujourd’hui, puis sur la date du jour du navigateur.
  const valid = realDay(value) && value >= '0001-01-01' && value <= '9999-12-31';
  const [month, setMonth] = useState(() => monthStart(valid ? value : realDay(today) ? today : new Date().toISOString().slice(0, 10)));
  useEffect(() => {if (valid) setMonth(monthStart(value));}, [value, valid]);
  const first = new Date(`${month}T12:00:00Z`);
  const offset = (first.getUTCDay() + 6) % 7;
  const cells = Array.from({length: 42}, (_, index) => {const date = new Date(first); date.setUTCDate(1 - offset + index); return date.getUTCFullYear()<1||date.getUTCFullYear()>9999?null:civil(date);});
  const title = new Intl.DateTimeFormat('fr-FR', {timeZone: 'UTC', month: 'long', year: 'numeric'}).format(first);
  const label = (day: string) => new Intl.DateTimeFormat('fr-FR', {timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}).format(new Date(`${day}T12:00:00Z`));
  const rail = variant === 'rail';
  return <div className={cn('select-none', rail && 'planning-mini-rail')}>
    <div className="mb-2 flex items-center justify-between">
      <button type="button" className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-40" aria-label="Mois précédent" disabled={disabled || month <= '0001-01-01'} onClick={() => setMonth(shiftMonth(month, -1))}><ChevronLeft size={16}/></button>
      <p className="text-sm font-semibold capitalize" aria-live="polite">{title}</p>
      <button type="button" className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-40" aria-label="Mois suivant" disabled={disabled || month >= '9999-12-01'} onClick={() => setMonth(shiftMonth(month, 1))}><ChevronRight size={16}/></button>
    </div>
    <div className="grid grid-cols-7 gap-y-0.5 text-center" role="grid" aria-label={`Calendrier de ${title}`}>
      <div role="row" className="contents">{weekdays.map((day, index) => <span key={index} role="columnheader" className="pb-1 text-[11px] font-semibold text-muted-foreground">{day}</span>)}</div>
      {/* Passage « niveau » : une dernière semaine entièrement hors du mois ne s’affiche plus (maquette : cinq rangées). */}{Array.from({length: 6}, (_, week) => week).filter(week => week < 5 || cells.slice(week * 7, week * 7 + 7).some(day => day?.slice(0, 7) === month.slice(0, 7))).map(week => <div key={week} role="row" className="contents">{cells.slice(week * 7, week * 7 + 7).map((day,index) => {
        if(!day)return <span key={`outside-${index}`} role="gridcell"/>;
        const inRange = !!rangeFrom && !!rangeTo && day >= rangeFrom && day <= rangeTo, outside = day.slice(0, 7) !== month.slice(0, 7);
        return <span key={day} role="gridcell" data-load={loads?.[day] ? true : undefined} data-in-range={inRange || undefined} data-range-start={inRange && (day === rangeFrom || index === 0) || undefined} data-range-end={inRange && (day === rangeTo || index === 6) || undefined} className={cn('py-0.5', inRange && 'bg-primary-soft first:rounded-l-full last:rounded-r-full', inRange && day === rangeFrom && 'rounded-l-full', inRange && day === rangeTo && 'rounded-r-full')}>
          <button type="button" disabled={disabled} aria-label={`Afficher le ${label(day)}`} aria-current={day === today ? 'date' : undefined} aria-pressed={day === value} onClick={() => onPick(day)}
            className={cn('mx-auto grid h-8 w-8 place-items-center rounded-full text-[13px] tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              rail && 'h-7 w-7 text-[12px]',
              day === value ? 'bg-primary font-semibold text-primary-foreground shadow-sm' : day === today ? (rail ? 'bg-muted font-semibold text-foreground hover:bg-secondary' : 'font-semibold text-primary ring-1 ring-inset ring-primary/40 hover:bg-primary-soft') : outside ? 'text-muted-foreground/60 hover:bg-secondary' : 'text-foreground hover:bg-secondary')}>
            {Number(day.slice(8))}
          </button>
          {loads?.[day] ? <i className="planning-mini-load" aria-hidden="true" title={`${loads[day]} RDV`} style={{width: `${Math.min(22, 4 + loads[day]! * 2)}px`}}/> : null}
        </span>;
      })}</div>)}
    </div>
  </div>;
}
