import {act,cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {useState} from 'react';
import {afterEach,expect,it,vi} from 'vitest';
import {PlanningFilterStack} from './PlanningFilterStack';
afterEach(async()=>{cleanup();vi.useRealTimers();await act(async()=>{});});
// jsdom n’a pas PointerEvent : le type de pointeur (souris ou doigt) doit pourtant arriver jusqu’au composant.
if(typeof window.PointerEvent==='undefined')window.PointerEvent=class extends MouseEvent{pointerType:string;constructor(type:string,init:PointerEventInit={}){super(type,init);this.pointerType=init.pointerType??'';}} as unknown as typeof PointerEvent;
const names=['Léa Démo','Hugo Démo','Anna Exemple','Marc Fictif','Julie Maquette','Omar Essai','Chloé Témoin','Victor Modèle','Emma Figurante'];
function Stack({count=3,initial=[] as string[],onChange=vi.fn()}){
 const options=names.slice(0,count).map((name,index)=>[`p${index}`,name] as [string,string]);
 const [selected,setSelected]=useState(initial);
 return <><button type="button">Ailleurs</button><PlanningFilterStack label="Praticiens" panelLabel="Praticiens de l’agenda" noun={['praticien','praticiens']} icon={<span/>} options={options} selected={selected} counts={Object.fromEntries(options.map(([id],index)=>[id,index+1]))} tint={id=>id==='p0'?'#16a34a':undefined} fallbackName="Praticien" searchLabel="Rechercher un praticien" onChange={ids=>{onChange(ids);setSelected(ids);}}/></>;
}
const panel=()=>document.querySelector<HTMLElement>('[role=dialog][aria-label="Praticiens de l’agenda"]');
it('D548Y shows the first practitioner and the count, unrolls on hover without taking the focus and keeps open on click',()=>{
 vi.useFakeTimers();render(<Stack/>);
 const stack=screen.getByRole('button',{name:'Praticiens : tous affichés (3)'});
 expect(stack).toHaveTextContent('Léa Démo');expect(stack).toHaveTextContent('3 praticiens');expect(stack).toHaveStyle({'--chip':'#16a34a'});expect(stack.parentElement).toHaveAttribute('data-layers','2');
 screen.getByRole('button',{name:'Ailleurs'}).focus();
 fireEvent.pointerEnter(stack,{pointerType:'mouse'});act(()=>{vi.advanceTimersByTime(120);});
 expect(panel()).not.toBeNull();expect(screen.getByRole('button',{name:'Ailleurs'})).toHaveFocus();
 // Un clic pendant le survol garde la liste ouverte ; la souris peut partir.
 fireEvent.click(stack);fireEvent.pointerLeave(stack,{pointerType:'mouse'});act(()=>{vi.advanceTimersByTime(400);});expect(panel()).not.toBeNull();
 fireEvent.keyDown(panel()!,{key:'Escape'});expect(panel()).toBeNull();
 // Au survol seul, la liste se referme quand la souris s’en va.
 fireEvent.pointerEnter(stack,{pointerType:'mouse'});act(()=>{vi.advanceTimersByTime(120);});expect(panel()).not.toBeNull();
 fireEvent.pointerLeave(stack,{pointerType:'mouse'});act(()=>{vi.advanceTimersByTime(400);});expect(panel()).toBeNull();
});
// Livraison groupée D860Y–D867Y : menu réduit, la pile partage la barre de l’agenda à 1280 px et le nom peut s’y couper ; le nom
// complet reste en infobulle (le nom accessible du bouton résume la pile, inchangé).
it('keeps the full first name as a tooltip when the chip cuts it',()=>{
 render(<Stack/>);
 const name=screen.getByRole('button',{name:'Praticiens : tous affichés (3)'}).querySelector('.agenda-stack-name');
 expect(name).toHaveTextContent('Léa Démo');expect(name).toHaveAttribute('title','Léa Démo');
});
it('D548Y hides with the cross, isolates with Seul, brings a hidden one back and shows everything again',()=>{
 const onChange=vi.fn();render(<Stack onChange={onChange}/>);
 fireEvent.click(screen.getByRole('button',{name:'Praticiens : tous affichés (3)'}));
 expect(Array.from(panel()!.querySelectorAll('.agenda-stack-row')).map(row=>row.textContent)).toEqual(['Léa DémoSeul1 RDV','Hugo DémoSeul2 RDV','Anna ExempleSeul3 RDV']);
 fireEvent.click(within(panel()!).getByRole('button',{name:'Masquer Hugo Démo'}));expect(onChange).toHaveBeenLastCalledWith(['p0','p2']);
 expect(screen.getByRole('button',{name:'Praticiens : 2 sur 3 affichés'})).toHaveTextContent('2 praticiens');
 // Passage « niveau » (D928Y) — avant : les masqués descendaient sous un titre « Masqués » et « Seul » suivait le nombre ; après :
 // chaque ligne garde sa place (maquette `a10-filtres`), décochée ; pourquoi : rien ne saute sous la souris.
 expect(within(panel()!).queryByText('Masqués')).toBeNull();expect(Array.from(panel()!.querySelectorAll<HTMLElement>('.agenda-stack-row')).map(row=>row.dataset.value)).toEqual(['p0','p1','p2']);expect(panel()!.querySelector('[data-value="p1"]')).toHaveAttribute('data-hidden');
 fireEvent.click(within(panel()!).getByRole('button',{name:'Afficher seulement Anna Exemple'}));expect(onChange).toHaveBeenLastCalledWith(['p2']);
 // Le dernier affiché ne se masque pas.
 expect(within(panel()!).queryByRole('button',{name:'Masquer Anna Exemple'})).toBeNull();
 fireEvent.click(within(panel()!).getByRole('button',{name:'Afficher Léa Démo'}));expect(onChange).toHaveBeenLastCalledWith(['p2','p0']);
 fireEvent.click(within(panel()!).getByRole('button',{name:'Afficher Hugo Démo'}));expect(onChange).toHaveBeenLastCalledWith([]);
 expect(screen.getByRole('button',{name:'Praticiens : tous affichés (3)'})).toBeVisible();expect(within(panel()!).queryByRole('button',{name:'Tout afficher'})).toBeNull();
 fireEvent.click(within(panel()!).getByRole('button',{name:'Afficher seulement Léa Démo'}));fireEvent.click(within(panel()!).getByRole('button',{name:'Tout afficher'}));expect(onChange).toHaveBeenLastCalledWith([]);
});
it('D548Y searches a long list without accents',()=>{
 render(<Stack count={9}/>);fireEvent.click(screen.getByRole('button',{name:'Praticiens : tous affichés (9)'}));
 fireEvent.change(within(panel()!).getByRole('textbox',{name:'Rechercher un praticien'}),{target:{value:'chloe'}});
 expect(Array.from(panel()!.querySelectorAll('.agenda-stack-row-name')).map(name=>name.textContent)).toEqual(['Chloé Témoin']);
 fireEvent.change(within(panel()!).getByRole('textbox',{name:'Rechercher un praticien'}),{target:{value:'zz'}});expect(within(panel()!).getByText('Aucun résultat pour « zz ».')).toBeInTheDocument();
});
it('D928Y (onzième passage) names one’s own agenda « Mon agenda » and any other single choice by the practitioner',()=>{
 const options:[string,string][]=[['p0','Dr Léa Démo'],['p1','Dr Hugo Démo']],base={label:'Praticiens',panelLabel:'Praticiens de l’agenda',noun:['praticien','praticiens'] as [string,string],icon:<span/>,options,avatars:true,allLabel:'Tout le cabinet',self:'p0',note:'+1 en bandes',fallbackName:'Praticien',onChange:vi.fn()};
 const {rerender}=render(<PlanningFilterStack {...base} selected={['p0']}/>);
 expect(document.querySelector('.agenda-stack-pile-text')).toHaveTextContent('Mon agenda · +1 en bandes');
 rerender(<PlanningFilterStack {...base} selected={['p1']}/>);
 expect(document.querySelector('.agenda-stack-pile-text')).toHaveTextContent('Dr Démo · +1 en bandes');
});
