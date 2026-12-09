import {useRef, type KeyboardEvent} from 'react';
import {cn} from '@/lib/utils';
import type {PlanningView} from './PlanningToolbar';

/** D388Y : les vues restent aussi dans le menu Filtres et au clavier (D, W, T, M). D548Y : sans la vue Année ; un libellé court
 * (« Sem. », « Ouvrés ») sert quand la rangée de l’agenda manque de place, le nom complet reste dans l’infobulle. */
const views: {value: PlanningView; label: string; short: string; title: string; /** Passage « niveau » : un seul libellé affiché (« Ouvrés », maquette) ; le nom lu reste entier. */always?: boolean}[] = [
  {value: 'day', label: 'Jour', short: 'Jour', title: 'Une journée (D)'},
  {value: 'week', label: 'Semaine', short: 'Sem.', title: 'Semaine, lundi à dimanche (W)'},
  {value: 'workweek', label: 'Jours ouvrés', short: 'Ouvrés', always: true, title: 'Jours ouvrés : jours d’ouverture du cabinet (T)'},
  {value: 'month', label: 'Mois', short: 'Mois', title: 'Mois entier (M)'},
];

/** D521Y : au téléphone (moins de 768 px), « Agenda » (liste continue) et « Jour » seulement, comme dans Teams ; les grandes
 * vues restent sur ordinateur et tablette. Les flèches du clavier ne passent que par les vues affichées. */
export function PlanningViewSwitch({view, disabled, onView, className, agenda}: {view: PlanningView; disabled: boolean; onView: (view: PlanningView) => void; className?: string; agenda?: {active: boolean; onSelect: () => void}}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const entries: {value: PlanningView | 'agenda'; label: string; short?: string; always?: boolean; title: string; className?: string}[] = [
    ...(agenda ? [{value: 'agenda' as const, label: 'Agenda', title: 'Tous les rendez-vous, jour après jour', className: 'md:hidden'}] : []),
    // D932Y (cinquième passage) : au téléphone, « Agenda », « Jour » et « Semaine » (maquette : liste, jour, semaine).
    ...views.map(item => ({...item, className: agenda && item.value !== 'day' && item.value !== 'week' ? 'max-md:hidden' : undefined})),
  ];
  const isActive = (value: PlanningView | 'agenda') => value === 'agenda' ? !!agenda?.active : !agenda?.active && value === view;
  const select = (value: PlanningView | 'agenda') => {if (value === 'agenda') agenda?.onSelect(); else onView(value);};
  const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const shown = entries.map((_, position) => position).filter(position => {const node = refs.current[position]; return !!node && getComputedStyle(node).display !== 'none';});
    const at = shown.indexOf(index), last = shown.length - 1;
    const step = ['ArrowRight', 'ArrowDown'].includes(event.key) ? (at === last ? 0 : at + 1) : ['ArrowLeft', 'ArrowUp'].includes(event.key) ? (at <= 0 ? last : at - 1) : event.key === 'Home' ? 0 : event.key === 'End' ? last : -1;
    if (step < 0 || shown[step] === undefined) return;
    event.preventDefault();
    const next = shown[step]!;
    refs.current[next]?.focus();
    select(entries[next]!.value);
  };
  return <div role="radiogroup" aria-label="Vue de l’agenda" className={cn('relay-segmented inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full bg-secondary/90 p-1 ring-1 ring-inset ring-border/80 [scrollbar-width:none]', className)}>
    {entries.map((item, index) => {
      const active = isActive(item.value);
      return <button key={item.value} ref={node => {refs.current[index] = node;}} type="button" role="radio" aria-checked={active} aria-label={item.label} tabIndex={active ? 0 : -1} title={item.title} disabled={disabled}
        onKeyDown={event => move(event, index)} onClick={() => {if (!active) select(item.value);}}
        className={cn('inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-full px-2.5 text-[13px] font-medium sm:px-3 transition-[background-color,color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:opacity-60', item.className,
          active ? 'bg-card text-foreground shadow-[0_1px_3px_hsl(var(--shadow-color)/0.14),0_0_0_1px_hsl(var(--border))]' : 'text-muted-foreground hover:text-foreground')}>
        {item.always ? <span title={item.label}>{item.short}</span> : item.short && item.short !== item.label ? <><span className="agenda-view-long">{item.label}</span><span className="agenda-view-short" aria-hidden="true">{item.short}</span></> : item.label}
      </button>;
    })}
  </div>;
}
