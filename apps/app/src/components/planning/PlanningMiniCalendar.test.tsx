import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';
import {PlanningMiniCalendar} from './PlanningMiniCalendar';

afterEach(cleanup);

it('D388Y picks a day from the month grid, marks today and the displayed period, and browses months', () => {
  const onPick = vi.fn();
  render(<PlanningMiniCalendar value="2026-09-30" today="2026-09-29" rangeFrom="2026-09-28" rangeTo="2026-10-04" onPick={onPick}/>);
  expect(screen.getByRole('grid', {name: 'Calendrier de septembre 2026'})).toBeInTheDocument();
  expect(screen.getByRole('button', {name: 'Afficher le mercredi 30 septembre 2026'})).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', {name: 'Afficher le mardi 29 septembre 2026'})).toHaveAttribute('aria-current', 'date');
  expect(screen.getByRole('button', {name: 'Afficher le dimanche 4 octobre 2026'}).parentElement).toHaveClass('bg-primary-soft');
  fireEvent.click(screen.getByRole('button', {name: 'Afficher le jeudi 17 septembre 2026'}));
  expect(onPick).toHaveBeenCalledWith('2026-09-17');
  fireEvent.click(screen.getByRole('button', {name: 'Mois suivant'}));
  expect(screen.getByRole('grid', {name: 'Calendrier de octobre 2026'})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', {name: 'Afficher le samedi 31 octobre 2026'}));
  expect(onPick).toHaveBeenLastCalledWith('2026-10-31');
});

it('D394Y keeps the first and last supported civil months inside the supported years', () => {
 const onPick=vi.fn(),view=render(<PlanningMiniCalendar value="9999-11-30" today="2026-09-30" onPick={onPick}/>);
 fireEvent.click(screen.getByRole('button',{name:'Mois suivant'}));expect(screen.getByRole('grid',{name:'Calendrier de décembre 9999'})).toBeInTheDocument();expect(screen.getByRole('button',{name:'Mois suivant'})).toBeDisabled();expect(screen.queryByRole('button',{name:/10000/})).not.toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Afficher le vendredi 31 décembre 9999'}));expect(onPick).toHaveBeenLastCalledWith('9999-12-31');
 view.rerender(<PlanningMiniCalendar value="0001-01-01" today="2026-09-30" onPick={onPick}/>);expect(screen.getByRole('grid',{name:'Calendrier de janvier 1'})).toBeInTheDocument();expect(screen.getByRole('button',{name:'Mois précédent'})).toBeDisabled();
});
it('D607Y outlines the shown week and greys today in the full-screen rail',()=>{
  render(<PlanningMiniCalendar variant="rail" value="2026-10-21" today="2026-10-19" rangeFrom="2026-10-19" rangeTo="2026-10-25" onPick={vi.fn()}/>);
  const cell=(name:string)=>screen.getByRole('button',{name}).parentElement!;
  expect(cell('Afficher le lundi 19 octobre 2026')).toHaveAttribute('data-range-start','true');expect(cell('Afficher le dimanche 25 octobre 2026')).toHaveAttribute('data-range-end','true');
  expect(cell('Afficher le mercredi 21 octobre 2026')).toHaveAttribute('data-in-range','true');expect(cell('Afficher le lundi 26 octobre 2026')).not.toHaveAttribute('data-in-range');
  expect(screen.getByRole('button',{name:'Afficher le lundi 19 octobre 2026'})).toHaveClass('bg-muted');expect(screen.getByRole('button',{name:'Afficher le mercredi 21 octobre 2026'})).toHaveClass('bg-primary');
});
