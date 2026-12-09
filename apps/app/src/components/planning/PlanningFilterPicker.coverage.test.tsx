import {act,cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {useState} from 'react';
import {afterEach,expect,it,vi} from 'vitest';
import {PlanningFilterChip,PlanningFilterPicker} from './PlanningFilterPicker';

afterEach(async()=>{cleanup();await act(async()=>{});});
// Noms fictifs.
const options=['Alice Fictive','Bruno Exemple','Céline Démo','David Essai','Eva Maquette','Fabien Modèle','Gaëlle Témoin','Hector Figurant','Inès Prototype'].map((name,index)=>[`p${index}`,name] as [string,string]);
const menu=(label='Praticiens de l’agenda')=>{const node=document.querySelector<HTMLElement>(`[role=menu][aria-label="${label}"]`);if(!node)throw Error('Liste fermée');return node;};
function Picker({initial=[] as string[],onChange=vi.fn(),...rest}:Partial<Parameters<typeof PlanningFilterPicker>[0]>&{initial?:string[]}){
 const [selected,setSelected]=useState(initial);
 return <PlanningFilterPicker label="Praticiens" menuLabel="Praticiens de l’agenda" allLabel="Tous les praticiens" icon={<span/>} options={options} selected={selected} fallbackName="Praticien" searchLabel="Rechercher un praticien" {...rest} onChange={ids=>{onChange(ids);setSelected(ids);}}/>;
}

it('unchecks a chosen practitioner from the open list and shows no count without appointment totals',()=>{
 const onChange=vi.fn();render(<Picker initial={['p0','p2']} onChange={onChange} mark={id=><i data-mark={id}/>}/>);
 // Chaque pastille porte le repère fourni par `mark`.
 expect(screen.getByRole('button',{name:'Retirer le filtre Alice Fictive'}).querySelector('[data-mark="p0"]')).not.toBeNull();
 fireEvent.keyDown(screen.getByRole('button',{name:'Praticiens : 2 sur 9'}),{key:'Enter'});
 const list=menu();expect(list).not.toHaveTextContent('RDV');
 const celine=within(list).getByRole('menuitemcheckbox',{hidden:true,name:/Céline Démo/});expect(celine.querySelector('.agenda-picker-item-mark [data-mark="p2"]')).not.toBeNull();
 fireEvent.click(celine);expect(onChange).toHaveBeenLastCalledWith(['p0']);
 expect(within(menu()).getByRole('menuitemcheckbox',{hidden:true,name:/Céline Démo/})).toHaveAttribute('aria-checked','false');
});
it('labels the button with the full “all” label when no short label is given',()=>{
 render(<Picker/>);
 const trigger=screen.getByRole('button',{name:'Praticiens : Tous les praticiens'});
 expect(trigger.querySelector('.agenda-picker-label')).toHaveTextContent('Tous les praticiens');expect(trigger.querySelector('.agenda-picker-short')).toBeNull();
});
it('keeps typing focus in the search while the pointer crosses the list, and lets Escape close the list',()=>{
 vi.useFakeTimers();
 try{
  render(<Picker/>);fireEvent.keyDown(screen.getByRole('button',{name:'Praticiens : Tous les praticiens'}),{key:'Enter'});
  act(()=>{vi.advanceTimersToNextFrame();});
  const search=within(menu()).getByRole('textbox',{hidden:true,name:'Rechercher un praticien'});expect(search).toHaveFocus();
  const item=within(menu()).getByRole('menuitemcheckbox',{hidden:true,name:/Bruno Exemple/});
  // Champ de recherche actif : le survol d’une ligne est neutralisé (l’événement est annulé).
  expect(fireEvent.pointerMove(item)).toBe(false);expect(fireEvent.pointerLeave(item)).toBe(false);expect(search).toHaveFocus();
  // Hors du champ, le survol suit le comportement habituel de la liste.
  act(()=>item.focus());expect(fireEvent.pointerMove(item)).toBe(true);
  act(()=>search.focus());
  // Tab et Échap ne sont pas retenus par le champ : Échap referme la liste.
  fireEvent.keyDown(search,{key:'Tab'});fireEvent.keyDown(search,{key:'Escape'});
  expect(document.querySelector('[role=menu]')).toBeNull();
 }finally{vi.useRealTimers();}
});
it('shows counts and colours in single choice and replaces the chosen state',()=>{
 const onChange=vi.fn();
 render(<Picker multiple={false} initial={['p1']} counts={{p1:4}} tint={id=>id==='p1'?'#0ea5e9':undefined} onChange={onChange}/>);
 expect(screen.getByRole('button',{name:'Retirer le filtre Bruno Exemple'})).toHaveStyle({'--chip':'#0ea5e9'});
 expect(screen.getByRole('button',{name:'Praticiens : Bruno Exemple'}).querySelector('.agenda-picker-count')).toBeNull();
 fireEvent.keyDown(screen.getByRole('button',{name:'Praticiens : Bruno Exemple'}),{key:'Enter'});
 const radios=within(menu()).getAllByRole('menuitemradio',{hidden:true});
 expect(radios[0]).toHaveTextContent('Tous les praticiens');expect(radios[0]).not.toHaveTextContent('RDV');
 expect(radios[2]).toHaveTextContent('Bruno Exemple4 RDV');expect(radios[1]).toHaveTextContent('Alice Fictive0 RDV');expect(radios[2]).toHaveStyle({'--chip':'#0ea5e9'});
 fireEvent.click(radios[3]!);expect(onChange).toHaveBeenLastCalledWith(['p2']);
});
it('locks the trigger and the chips while disabled',()=>{
 const onChange=vi.fn();render(<Picker initial={['p0']} disabled onChange={onChange}/>);
 expect(screen.getByRole('button',{name:'Praticiens : Alice Fictive'})).toBeDisabled();
 const chip=screen.getByRole('button',{name:'Retirer le filtre Alice Fictive'});expect(chip).toBeDisabled();fireEvent.click(chip);expect(onChange).not.toHaveBeenCalled();
 fireEvent.keyDown(screen.getByRole('button',{name:'Praticiens : Alice Fictive'}),{key:'Enter'});expect(document.querySelector('[role=menu]')).toBeNull();
});
it('removes a standalone search chip',()=>{
 const onRemove=vi.fn();render(<PlanningFilterChip name="« carie »" icon={<b>?</b>} onRemove={onRemove}/>);
 const chip=screen.getByRole('button',{name:'Retirer le filtre « carie »'});expect(chip).toHaveAttribute('title','Retirer « carie »');fireEvent.click(chip);expect(onRemove).toHaveBeenCalledOnce();
});
