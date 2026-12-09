import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';
import {PlanningViewSwitch} from './PlanningViewSwitch';

afterEach(cleanup);

it('D388Y shows every agenda view as a keyboard radio group (D548Y : sans la vue Année)',() => {
  const onView = vi.fn();
  render(<PlanningViewSwitch view="week" disabled={false} onView={onView}/>);
  const group = screen.getByRole('radiogroup', {name: 'Vue de l’agenda'});
  expect(screen.getAllByRole('radio').map(radio => radio.getAttribute('aria-label'))).toEqual(['Jour', 'Semaine', 'Jours ouvrés', 'Mois']);
  // Libellés courts prêts pour une rangée étroite, le nom complet restant celui du bouton.
  // Passage « niveau » : avant, « Jours ouvrés » ou « Ouvrés » selon la place ; après, un seul libellé (« Ouvrés », maquette), nom lu entier.
  expect(screen.getByRole('radio', {name: 'Jours ouvrés'})).toHaveTextContent(/^Ouvrés$/);
  expect(screen.getByRole('radio', {name: 'Semaine'})).toHaveAttribute('aria-checked', 'true');
  expect(screen.getByRole('radio', {name: 'Semaine'})).toHaveAttribute('tabindex', '0');
  fireEvent.keyDown(screen.getByRole('radio', {name: 'Semaine'}), {key: 'ArrowRight'});
  expect(onView).toHaveBeenLastCalledWith('workweek');
  fireEvent.keyDown(screen.getByRole('radio', {name: 'Semaine'}), {key: 'End'});
  expect(onView).toHaveBeenLastCalledWith('month');
  fireEvent.click(screen.getByRole('radio', {name: 'Jour'}));
  expect(onView).toHaveBeenLastCalledWith('day');
  fireEvent.click(screen.getByRole('radio', {name: 'Semaine'}));
  expect(onView).toHaveBeenCalledTimes(3);
  expect(group).toBeInTheDocument();
});

it('D388Y locks the view while the agenda has a pending write',() => {
  const onView = vi.fn();
  render(<PlanningViewSwitch view="day" disabled onView={onView}/>);
  for (const radio of screen.getAllByRole('radio')) expect(radio).toBeDisabled();
  fireEvent.click(screen.getByRole('radio', {name: 'Mois'}));
  expect(onView).not.toHaveBeenCalled();
});

it('D521Y adds the phone Agenda list first and leaves the grid views to their own radios',() => {
  const onView = vi.fn(), onSelect = vi.fn();
  const {rerender} = render(<PlanningViewSwitch view="day" disabled={false} onView={onView} agenda={{active: true, onSelect}}/>);
  expect(screen.getAllByRole('radio').map(radio => radio.getAttribute('aria-label'))).toEqual(['Agenda', 'Jour', 'Semaine', 'Jours ouvrés', 'Mois']);
  expect(screen.getByRole('radio', {name: 'Agenda'})).toHaveAttribute('aria-checked', 'true');
  expect(screen.getByRole('radio', {name: 'Jour'})).toHaveAttribute('aria-checked', 'false');
  fireEvent.click(screen.getByRole('radio', {name: 'Jour'}));
  expect(onView).toHaveBeenLastCalledWith('day');
  rerender(<PlanningViewSwitch view="day" disabled={false} onView={onView} agenda={{active: false, onSelect}}/>);
  fireEvent.keyDown(screen.getByRole('radio', {name: 'Jour'}), {key: 'ArrowLeft'});
  expect(onSelect).toHaveBeenCalledTimes(1);
});
