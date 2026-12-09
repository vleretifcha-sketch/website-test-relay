import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {afterEach,expect,it,vi} from 'vitest';
import {PlanningMiniCalendar} from './PlanningMiniCalendar';

afterEach(cleanup);

it('opens on the month of today when the chosen date is invalid, then follows a valid date',()=>{
 const onPick=vi.fn(),view=render(<PlanningMiniCalendar value="" today="2026-10-19" onPick={onPick}/>);
 expect(screen.getByRole('grid',{name:'Calendrier de octobre 2026'})).toBeInTheDocument();
 // Aucune journée n’est marquée comme choisie, aujourd’hui reste repéré.
 expect(screen.queryAllByRole('button',{pressed:true})).toHaveLength(0);
 expect(screen.getByRole('button',{name:'Afficher le lundi 19 octobre 2026'})).toHaveAttribute('aria-current','date');
 view.rerender(<PlanningMiniCalendar value="2027-02-03" today="2026-10-19" onPick={onPick}/>);
 expect(screen.getByRole('grid',{name:'Calendrier de février 2027'})).toBeInTheDocument();
});
it('browses to the previous month, spanning a year change',()=>{
 render(<PlanningMiniCalendar value="2026-01-15" today="2026-10-19" onPick={vi.fn()}/>);
 fireEvent.click(screen.getByRole('button',{name:'Mois précédent'}));
 expect(screen.getByRole('grid',{name:'Calendrier de décembre 2025'})).toBeInTheDocument();
 expect(screen.getByRole('button',{name:'Afficher le mercredi 31 décembre 2025'})).toBeInTheDocument();
});
it('disables every control while disabled',()=>{
 const onPick=vi.fn();render(<PlanningMiniCalendar value="2026-10-19" today="2026-10-19" disabled onPick={onPick}/>);
 expect(screen.getByRole('button',{name:'Mois précédent'})).toBeDisabled();expect(screen.getByRole('button',{name:'Mois suivant'})).toBeDisabled();
 fireEvent.click(screen.getByRole('button',{name:'Afficher le mardi 20 octobre 2026'}));expect(onPick).not.toHaveBeenCalled();
});
// BUG (PlanningMiniCalendar.tsx:15-18) : la validité de `value` n’est que lexicale (forme AAAA-MM-JJ entre 0001 et 9999) ;
// un mois impossible (« 2026-13-05 », « 2026-00-10 ») passe ce contrôle, `new Date('2026-13-01T12:00:00Z')` est invalide et
// `toISOString()` lève RangeError : le calendrier (et la barre de l’agenda qui l’affiche) plante au lieu d’ouvrir le mois
// d’aujourd’hui. Attendu : même repli que pour une valeur vide. Peu probable en pratique (le champ date et la reprise de
// session ne fournissent que des dates civiles), mais la protection existante ne couvre pas ce cas. Même plantage quand `today`
// est vide ('' renvoyé par AgendaCalendar pour un fuseau inconnu) : voir le test BUG d’AgendaCalendar.coverage.test.tsx.
it('D616Y (corrigé) falls back to the month of today for an impossible month, and survives an unknown today',()=>{
 const view=render(<PlanningMiniCalendar value="2026-13-05" today="2026-10-19" onPick={vi.fn()}/>);
 expect(screen.getByRole('grid',{name:'Calendrier de octobre 2026'})).toBeInTheDocument();
 view.rerender(<PlanningMiniCalendar value="" today="" onPick={vi.fn()}/>);
 expect(screen.getByRole('grid')).toBeInTheDocument();
});
