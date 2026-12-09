import {fireEvent,render,screen,within} from '@testing-library/react';
import {describe,expect,it,vi} from 'vitest';
import {CivilDatePicker} from './CivilDatePicker';

describe('CivilDatePicker',()=>{
  it('uses abbreviated French months and clamps the day to the month length',()=>{
    const change=vi.fn();
    render(<CivilDatePicker label="Date de naissance du patient" value="1990-01-31" onChange={change}/>);
    fireEvent.click(screen.getByRole('button',{name:'Date de naissance du patient'}));
    const months=screen.getByRole('listbox',{name:'Mois'});
    expect(within(months).getByRole('option',{name:/sept/i})).toHaveTextContent(/\./);
    fireEvent.click(within(months).getByRole('option',{name:/févr/i}));
    expect(change).toHaveBeenCalledWith('1990-02-28');
  });

  it('opens on the current year instead of a past default',()=>{
    const change=vi.fn();
    const currentYear=String(new Date().getFullYear());
    render(<CivilDatePicker label="Date de naissance du patient" value={null} onChange={change}/>);
    fireEvent.click(screen.getByRole('button',{name:'Date de naissance du patient'}));
    expect(within(screen.getByRole('listbox',{name:'Année'})).getByRole('option',{name:currentYear})).toHaveAttribute('aria-selected','true');
  });

  it('can clear an optional date',()=>{
    const change=vi.fn();
    render(<CivilDatePicker label="Date de naissance du patient" value="1990-04-12" onChange={change}/>);
    fireEvent.click(screen.getByRole('button',{name:'Date de naissance du patient'}));
    fireEvent.click(screen.getByRole('button',{name:'Effacer'}));
    expect(change).toHaveBeenCalledWith(null);
  });

  // D992Y (L131) : date de naissance vide → roues placées sur l’année en cours moins quarante, au 1er janvier, sans rien sélectionner ;
  // toucher une roue écrit la date avec les autres roues à leur place d’ouverture.
  it('opens an empty birth date forty years back without preselecting anything',()=>{
    const change=vi.fn(),annee=String(new Date().getFullYear()-40);
    render(<CivilDatePicker label="Date de naissance" ouverture={`${annee}-01-01`} value={null} onChange={change}/>);
    fireEvent.click(screen.getByRole('button',{name:'Date de naissance'}));
    for(const nom of ['Jour','Mois','Année'])expect(within(screen.getByRole('listbox',{name:nom})).queryAllByRole('option',{selected:true})).toHaveLength(0);
    expect(change).not.toHaveBeenCalled();
    fireEvent.click(within(screen.getByRole('listbox',{name:'Jour'})).getByRole('option',{name:'12'}));
    expect(change).toHaveBeenCalledWith(`${annee}-01-12`);
  });
  it('opens on the value already entered when there is one',()=>{
    render(<CivilDatePicker label="Date de naissance" ouverture="1986-01-01" value="1990-04-12" onChange={vi.fn()}/>);
    fireEvent.click(screen.getByRole('button',{name:'Date de naissance'}));
    expect(within(screen.getByRole('listbox',{name:'Année'})).getByRole('option',{name:'1990'})).toHaveAttribute('aria-selected','true');
  });
});
