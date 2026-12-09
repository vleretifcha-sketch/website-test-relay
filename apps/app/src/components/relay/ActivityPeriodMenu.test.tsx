import {fireEvent,render,screen} from '@testing-library/react';
import {describe,expect,it,vi} from 'vitest';
import {ActivityPeriodMenu} from './ActivityPeriodMenu';

describe('ActivityPeriodMenu',()=>{
  it('lists day week month year without worked days',()=>{
    const change=vi.fn();
    render(<ActivityPeriodMenu view="month" onView={change}/>);
    const trigger=screen.getByRole('button',{name:'Période d’activité : Mois'});
    fireEvent.pointerDown(trigger,{button:0,ctrlKey:false});
    fireEvent.keyDown(trigger,{key:'Enter'});
    expect(screen.getByRole('menuitem',{name:/^Jour/,hidden:true})).toBeInTheDocument();
    expect(screen.getByRole('menuitem',{name:/^Semaine/,hidden:true})).toBeInTheDocument();
    expect(screen.getByRole('menuitem',{name:/^Mois/,hidden:true})).toBeInTheDocument();
    expect(screen.getByRole('menuitem',{name:/^Année/,hidden:true})).toBeInTheDocument();
    expect(screen.queryByText(/Jours travaillés/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('menuitem',{name:/^Semaine/,hidden:true}));
    expect(change).toHaveBeenCalledWith('week');
  });
});
