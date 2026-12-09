import {act,cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {useState} from 'react';
import {afterEach,expect,it,vi} from 'vitest';
import {PlanningFilterPicker} from './PlanningFilterPicker';
afterEach(async()=>{cleanup();await act(async()=>{});});
const names=['Léa Démo','Hugo Démo','Anna Exemple','Marc Fictif','Julie Maquette','Omar Essai','Chloé Témoin','Victor Modèle','Emma Figurante'];
const options=names.map((name,index)=>[`p${index}`,name] as [string,string]);
function Picker({initial=[] as string[],multiple=true,list=options,onChange=vi.fn()}){
 const [selected,setSelected]=useState(initial);
 return <PlanningFilterPicker label="Praticiens" menuLabel="Praticiens de l’agenda" allLabel="Tous les praticiens" shortAllLabel="Praticiens" icon={<span/>} options={list} selected={selected} counts={Object.fromEntries(list.map(([id],index)=>[id,index]))} tint={id=>id==='p0'?'#16a34a':undefined} round fallbackName="Praticien" searchLabel="Rechercher un praticien" multiple={multiple} onChange={ids=>{onChange(ids);setSelected(ids);}}/>;
}
// Radix positionne la liste sans mesure possible sous jsdom : elle y reste « masquée » pour les requêtes par rôle.
const menu=()=>{const node=document.querySelector<HTMLElement>('[role=menu][aria-label="Praticiens de l’agenda"]');if(!node)throw Error('Liste fermée');return node;};
const open=(name:RegExp|string)=>fireEvent.keyDown(screen.getByRole('button',{name}),{key:'Enter'});
it('D548Y checks several practitioners in a list that stays open, shows them as removable chips and resets with Tous',()=>{
 const onChange=vi.fn();render(<Picker onChange={onChange}/>);
 // Sans choix : « Tous les praticiens », aucune pastille.
 expect(screen.getByRole('button',{name:'Praticiens : Tous les praticiens'})).toHaveAttribute('aria-haspopup','menu');expect(screen.queryByRole('button',{name:/^Retirer le filtre/})).toBeNull();
 open('Praticiens : Tous les praticiens');
 const all=within(menu()).getByRole('menuitemcheckbox',{hidden:true,name:/Tous les praticiens/});expect(all).toHaveAttribute('aria-checked','true');expect(all).toHaveTextContent('36 RDV');
 fireEvent.click(within(menu()).getByRole('menuitemcheckbox',{hidden:true,name:/Léa Démo/}));expect(onChange).toHaveBeenLastCalledWith(['p0']);
 // La liste reste ouverte pour en cocher un autre.
 fireEvent.click(within(menu()).getByRole('menuitemcheckbox',{hidden:true,name:/Hugo Démo/}));expect(onChange).toHaveBeenLastCalledWith(['p0','p1']);
 expect(within(menu()).getByRole('menuitemcheckbox',{hidden:true,name:/Léa Démo/})).toHaveAttribute('aria-checked','true');expect(all).toHaveAttribute('aria-checked','false');
 fireEvent.keyDown(menu(),{key:'Escape'});expect(screen.queryByRole('menu',{hidden:true})).toBeNull();
 expect(screen.getByRole('button',{name:'Praticiens : 2 sur 9'})).toHaveTextContent('Praticiens2');
 const lea=screen.getByRole('button',{name:'Retirer le filtre Léa Démo'});expect(lea).toHaveStyle({'--chip':'#16a34a'});expect(lea.querySelector('.agenda-picker-x')).not.toBeNull();
 fireEvent.click(lea);expect(onChange).toHaveBeenLastCalledWith(['p1']);expect(screen.queryByRole('button',{name:'Retirer le filtre Léa Démo'})).toBeNull();
 expect(screen.getByRole('button',{name:'Praticiens : Hugo Démo'})).toBeVisible();
 open('Praticiens : Hugo Démo');fireEvent.click(within(menu()).getByRole('menuitemcheckbox',{hidden:true,name:/Tous les praticiens/}));expect(onChange).toHaveBeenLastCalledWith([]);
 fireEvent.keyDown(menu(),{key:'Escape'});expect(screen.queryByRole('button',{name:/^Retirer le filtre/})).toBeNull();
});
it('D548Y searches a long list without accents and keeps typing in the field',()=>{
 render(<Picker/>);open('Praticiens : Tous les praticiens');
 const search=within(menu()).getByRole('textbox',{name:'Rechercher un praticien',hidden:true});
 fireEvent.change(search,{target:{value:'chloe'}});expect(within(menu()).getAllByRole('menuitemcheckbox',{hidden:true}).map(item=>item.textContent)).toEqual(['Tous les praticiens36 RDV','Chloé Témoin6 RDV']);
 // Les lettres tapées restent dans le champ (pas de saut vers une ligne du menu).
 search.focus();fireEvent.keyDown(search,{key:'c'});expect(search).toHaveFocus();
 fireEvent.change(search,{target:{value:'zz'}});expect(within(menu()).getByText('Aucun résultat pour « zz ».')).toBeInTheDocument();
 fireEvent.change(search,{target:{value:''}});fireEvent.keyDown(search,{key:'ArrowDown'});expect(within(menu()).getByRole('menuitemcheckbox',{hidden:true,name:/Tous les praticiens/})).toHaveFocus();
});
it('D548Y hides the search for a short list and keeps a chip for a choice outside the list',()=>{
 render(<Picker list={options.slice(0,3)} initial={['zz']}/>);
 expect(screen.getByRole('button',{name:'Retirer le filtre Praticien'})).toBeVisible();
 open('Praticiens : Praticien');expect(within(menu()).queryByRole('textbox',{hidden:true})).toBeNull();
});
it('D548Y replaces a single value and closes the list in single choice',()=>{
 const onChange=vi.fn();render(<Picker multiple={false} onChange={onChange}/>);open('Praticiens : Tous les praticiens');
 fireEvent.click(within(menu()).getByRole('menuitemradio',{hidden:true,name:/Hugo Démo/}));expect(onChange).toHaveBeenLastCalledWith(['p1']);expect(screen.queryByRole('menu',{hidden:true})).toBeNull();
 expect(screen.getByRole('button',{name:'Retirer le filtre Hugo Démo'})).toBeVisible();expect(screen.getByRole('button',{name:'Praticiens : Hugo Démo'})).not.toHaveTextContent('1');
 open('Praticiens : Hugo Démo');fireEvent.click(within(menu()).getByRole('menuitemradio',{hidden:true,name:/Tous les praticiens/}));expect(onChange).toHaveBeenLastCalledWith([]);
});
it('D604Y reduces a filter to its icon, keeps its name for screen readers and shows how many are chosen',()=>{
 const onChange=vi.fn();
 function IconPicker(){const [selected,setSelected]=useState<string[]>([]);return <PlanningFilterPicker iconOnly label="Catégories" menuLabel="Catégories de soins" allLabel="Toutes les catégories" icon={<span/>} options={[['category/a','Prothèse'],['category/b','Soins conservateurs']]} selected={selected} counts={{'category/a':3,'category/b':5}} round fallbackName="Catégorie" onChange={ids=>{setSelected(ids);onChange(ids);}}/>;}
 render(<IconPicker/>);
 const trigger=screen.getByRole('button',{name:'Catégories : Toutes les catégories'});
 expect(trigger).toHaveAttribute('data-icon-only','true');expect(trigger).toHaveAttribute('title','Catégories : Toutes les catégories');expect(trigger).toHaveTextContent('');
 fireEvent.keyDown(trigger,{key:'Enter'});
 const list=document.querySelector<HTMLElement>('[role=menu][aria-label="Catégories de soins"]')!;
 expect(within(list).getByRole('menuitemcheckbox',{hidden:true,name:/Prothèse/})).toHaveTextContent('3 RDV');
 fireEvent.click(within(list).getByRole('menuitemcheckbox',{hidden:true,name:/Prothèse/}));expect(onChange).toHaveBeenLastCalledWith(['category/a']);
 fireEvent.keyDown(list,{key:'Escape'});
 expect(screen.getByRole('button',{name:'Catégories : Prothèse'})).toHaveTextContent('1');expect(screen.getByRole('button',{name:'Retirer le filtre Prothèse'})).toBeVisible();
});
