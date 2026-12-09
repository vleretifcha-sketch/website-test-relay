import {act,cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {afterEach,expect,it,vi} from 'vitest';
import {PlanningFiltersMenu} from './PlanningFiltersMenu';

const width=window.innerWidth;
afterEach(async()=>{cleanup();await act(async()=>{});Object.defineProperty(window,'innerWidth',{configurable:true,writable:true,value:width});});
// Données fictives.
const props=()=>({disabled:false,view:'day' as const,practitionerIds:[] as string[],practitioners:[['p','Dr Alpha'],['q','Dr Beta']] as [string,string][],chairIds:[] as string[],chairs:[['c','Fauteuil Azur'],['d','Fauteuil Jade']] as [string,string][],status:'',onView:vi.fn(),onPractitioners:vi.fn(),onChairs:vi.fn(),onStatus:vi.fn()});
const filters=()=>document.querySelector<HTMLElement>('[role=menu][aria-label="Filtres de l’agenda"]');
const lastMenu=()=>Array.from(document.querySelectorAll<HTMLElement>('[role=menu]')).pop()!;
const open=()=>{if(!filters())fireEvent.keyDown(screen.getByRole('button',{name:/^Filtres/}),{key:'Enter'});return filters()!;};
const submenu=(name:string|RegExp)=>{fireEvent.keyDown(within(open()).getByRole('menuitem',{name,hidden:true}),{key:'ArrowRight'});return lastMenu();};

it('offers a way back to the filters on a narrow phone and drops it once the screen widens',()=>{
 Object.defineProperty(window,'innerWidth',{configurable:true,writable:true,value:500});
 render(<PlanningFiltersMenu {...props()}/>);
 // Passage « réel » (D928Y) — avant : un second menu et « ← Retour aux filtres » ; après : la rubrique s’ouvre dans la même feuille, avec un
 // retour qui porte son nom ; pourquoi : le second menu se refermait sous le doigt, la rubrique ne s’ouvrait pas.
 fireEvent.click(within(open()).getByRole('menuitem',{name:/^Vue agenda/,hidden:true}));
 expect(within(filters()!).getByRole('menuitem',{name:/^Semaine/,hidden:true})).toBeInTheDocument();expect(within(filters()!).queryByRole('menuitem',{name:'État des rendez-vous',hidden:true})).toBeNull();
 const back=within(filters()!).getByRole('menuitem',{name:/^Retour aux filtres : Vue agenda/,hidden:true});fireEvent.click(back);
 expect(within(filters()!).getByRole('menuitem',{name:'État des rendez-vous',hidden:true})).toBeInTheDocument();
 expect(document.querySelectorAll('[role=menu]')).toHaveLength(1);expect(filters()).not.toBeNull();
 fireEvent.keyDown(filters()!,{key:'Escape'});
 act(()=>{Object.defineProperty(window,'innerWidth',{configurable:true,writable:true,value:1024});window.dispatchEvent(new Event('resize'));});
 const sub=submenu(/^Vue agenda/);expect(within(sub).queryByRole('menuitem',{name:/Retour aux filtres/,hidden:true})).toBeNull();
});
it('unchecks a chosen practitioner, counts the appointments of each one and summarises the choice',()=>{
 const p=props();
 const {rerender}=render(<PlanningFiltersMenu {...p} practitionerIds={['p','q']} practitionerCounts={{p:3}} chairCounts={{c:2}}/>);
 expect(within(open()).getByRole('menuitem',{name:'Praticiens de l’agenda',hidden:true})).toHaveTextContent('2 praticiens');
 let sub=submenu('Praticiens de l’agenda');
 expect(within(sub).getByRole('menuitemcheckbox',{name:/Dr Alpha/,hidden:true})).toHaveTextContent('Dr Alpha3 RDV');
 expect(within(sub).getByRole('menuitemcheckbox',{name:/Dr Beta/,hidden:true})).toHaveTextContent('Dr Beta0 RDV');
 fireEvent.click(within(sub).getByRole('menuitemcheckbox',{name:/Dr Alpha/,hidden:true}));expect(p.onPractitioners).toHaveBeenLastCalledWith(['q']);
 fireEvent.keyDown(lastMenu(),{key:'Escape'});
 sub=submenu('Fauteuils de l’agenda');
 expect(within(sub).getByRole('menuitemcheckbox',{name:/Fauteuil Azur/,hidden:true})).toHaveTextContent('Fauteuil Azur2 RDV');expect(within(sub).getByRole('menuitemcheckbox',{name:/Fauteuil Jade/,hidden:true})).toHaveTextContent('0 RDV');
 // Échap dans une sous-liste referme tout le menu.
 fireEvent.keyDown(lastMenu(),{key:'Escape'});expect(filters()).toBeNull();
 // Un praticien choisi qui n’est plus dans la liste reste compté sans nom.
 rerender(<PlanningFiltersMenu {...p} practitionerIds={['gone']}/>);
 expect(within(open()).getByRole('menuitem',{name:'Praticiens de l’agenda',hidden:true})).toHaveTextContent(/^praticiens$/);
});
it('shows every chair again and removes one of the chosen chairs',()=>{
 const p=props();render(<PlanningFiltersMenu {...p} chairIds={['c','d']}/>);
 expect(screen.getByRole('button',{name:'Filtres (2)'})).toBeInTheDocument();
 // D729Y (MO-03) : au téléphone, la pastille se pose en coin du bouton rond au lieu de déborder à côté de l’icône.
 expect(screen.getByRole('button',{name:'Filtres (2)'})).toHaveClass('relative');expect(screen.getByRole('button',{name:'Filtres (2)'}).querySelector('[data-filter-count]')).toHaveClass('absolute');
 const sub=submenu('Fauteuils de l’agenda');
 fireEvent.click(within(sub).getByRole('menuitemcheckbox',{name:/Fauteuil Jade/,hidden:true}));expect(p.onChairs).toHaveBeenLastCalledWith(['c']);
 fireEvent.click(within(sub).getByRole('menuitemcheckbox',{name:'Tous les fauteuils',hidden:true}));expect(p.onChairs).toHaveBeenLastCalledWith([]);
});
it('shows every care category again and names a single chosen category',()=>{
 const onChange=vi.fn();
 render(<PlanningFiltersMenu {...props()} categories={{options:[['category/a','Prothèse'],['category/b','Hygiène']],colors:{},selected:['category/a'],onChange}}/>);
 expect(within(open()).getByRole('menuitem',{name:'Catégories de soins',hidden:true})).toHaveTextContent('Prothèse');
 const sub=submenu('Catégories de soins');
 const hygiene=within(sub).getByRole('menuitemcheckbox',{name:/Hygiène/,hidden:true});
 expect(hygiene).not.toHaveTextContent('RDV');expect(hygiene.querySelector('span[aria-hidden=true]')).toHaveStyle({background:'#64748b'});
 fireEvent.click(within(sub).getByRole('menuitemcheckbox',{name:/Prothèse/,hidden:true}));expect(onChange).toHaveBeenLastCalledWith([]);
 fireEvent.click(within(sub).getByRole('menuitemcheckbox',{name:'Toutes les catégories',hidden:true}));expect(onChange).toHaveBeenLastCalledWith([]);
});
it('leaves the practitioner of a practitioner space out of the filters, their count and their reset',()=>{
 const p=props();render(<PlanningFiltersMenu {...p} practitionerLocked practitionerIds={['p']} status="confirmed"/>);
 expect(screen.getByRole('button',{name:'Filtres (1)'})).toBeInTheDocument();
 expect(within(open()).queryByRole('menuitem',{name:'Praticiens de l’agenda',hidden:true})).toBeNull();
 expect(within(filters()!).getByRole('menuitem',{name:'État des rendez-vous',hidden:true})).toHaveTextContent('Confirmé');
 fireEvent.click(within(filters()!).getByRole('menuitem',{name:'Effacer les filtres',hidden:true}));
 expect(p.onPractitioners).not.toHaveBeenCalled();expect(p.onChairs).toHaveBeenLastCalledWith([]);expect(p.onStatus).toHaveBeenLastCalledWith('');
});
it('D751Y colours each practitioner like the grid, not with the former cabinet setting',()=>{
 render(<PlanningFiltersMenu {...props()} practitionerColors={{'practitioner/p':'slate'}} practitionerHex={{p:'#ff3b30',q:'#34c759'}}/>);
 const sub=submenu(/^Praticiens/);const dots=[...sub.querySelectorAll<HTMLElement>('span[aria-hidden="true"].rounded-full')].map(dot=>dot.style.background);
 expect(dots).toEqual(expect.arrayContaining(['rgb(255, 59, 48)','rgb(52, 199, 89)']));
});
