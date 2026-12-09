import {fireEvent,render,screen,within} from '@testing-library/react';
import {describe,expect,it,vi} from 'vitest';
import {ActivityMonthPicker} from './ActivityMonthPicker';

describe('ActivityMonthPicker',()=>{
  it('navigates months and picks from scroll menus',()=>{
    const change=vi.fn();
    render(<ActivityMonthPicker value="2026-09-15" view="month" onChange={change}/>);
    expect(screen.getByRole('button',{name:'Choisir la période des paiements'})).toHaveTextContent(/septembre 2026/i);
    fireEvent.click(screen.getByRole('button',{name:'Période précédente'}));
    expect(change).toHaveBeenCalledWith('2026-08-15');
    fireEvent.click(screen.getByRole('button',{name:'Période suivante'}));
    expect(change).toHaveBeenCalledWith('2026-10-15');
    fireEvent.click(screen.getByRole('button',{name:'Choisir la période des paiements'}));
    const months=screen.getByRole('listbox',{name:'Mois'});
    fireEvent.click(within(months).getByRole('option',{name:/nov/i}));
    expect(change).toHaveBeenCalledWith('2026-11-15');
  });

  it('clamps the day when the month has fewer days',()=>{
    const change=vi.fn();
    render(<ActivityMonthPicker value="2026-01-31" view="day" onChange={change}/>);
    fireEvent.click(screen.getByRole('button',{name:'Choisir la période des paiements'}));
    fireEvent.click(within(screen.getByRole('listbox',{name:'Mois'})).getByRole('option',{name:/févr/i}));
    expect(change).toHaveBeenCalledWith('2026-02-28');
  });
});
