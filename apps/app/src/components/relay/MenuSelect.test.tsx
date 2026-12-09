import {fireEvent,render,screen,waitFor} from '@testing-library/react';
import {describe,expect,it,vi} from 'vitest';
import {MenuSelect} from './MenuSelect';

describe('MenuSelect',()=>{
 it('closes after a choice and does not reopen when disabled then re-enabled',async()=>{
  const onChange=vi.fn();
  const view=render(<MenuSelect label="Statut" value="all" options={[{value:'all',label:'Tous'},{value:'open',label:'Ouvert'}]} onChange={onChange}/>);
  fireEvent.keyDown(screen.getByRole('button',{name:'Statut'}),{key:'Enter'});
  expect(screen.getByRole('menu')).toBeVisible();
  fireEvent.click(screen.getByRole('menuitemradio',{name:'Ouvert',hidden:true}));
  expect(onChange).toHaveBeenCalledWith('open');
  await waitFor(()=>expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  view.rerender(<MenuSelect label="Statut" value="open" disabled options={[{value:'all',label:'Tous'},{value:'open',label:'Ouvert'}]} onChange={onChange}/>);
  view.rerender(<MenuSelect label="Statut" value="open" options={[{value:'all',label:'Tous'},{value:'open',label:'Ouvert'}]} onChange={onChange}/>);
  expect(screen.queryByRole('menu')).not.toBeInTheDocument();
 });

 it('keeps a footer action after the options and closes when it is used',async()=>{
  const onChange=vi.fn(),onFooter=vi.fn();
  render(<MenuSelect label="Acte" value="" options={[{value:'',label:'Choisir'},{value:'a',label:'Consultation'}]} onChange={onChange} footerAction={{label:'Nouveau…',onSelect:onFooter}}/>);
  fireEvent.keyDown(screen.getByRole('button',{name:'Acte'}),{key:'Enter'});
  fireEvent.click(screen.getByRole('menuitem',{name:'Nouveau…',hidden:true}));
  expect(onFooter).toHaveBeenCalled();
  expect(onChange).not.toHaveBeenCalled();
  await waitFor(()=>expect(screen.queryByRole('menu')).not.toBeInTheDocument());
 });
});
