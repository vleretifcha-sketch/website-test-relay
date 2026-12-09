import {act,cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {useState} from 'react';
import {afterEach,expect,it,vi} from 'vitest';
import {PlanningToolbar} from './PlanningToolbar';
import {openPlanningFilters,openPlanningSubmenu} from '@/test/planningMenu';
afterEach(async()=>{cleanup();await act(async()=>{});});
const props=()=>({active:true,disabled:false,date:'2026-09-14',view:'week' as const,periodLabel:'septembre 2026',previous:'2026-09-07',next:'2026-09-21',today:'2026-09-20',rangeFrom:'2026-09-14',rangeTo:'2026-09-20',practitionerIds:[] as string[],practitioners:[['p','Dr A'],['q','Dr B']] as [string,string][],practitionerColors:{'practitioner/p':'purple' as const},chairIds:[] as string[],chairs:[['c','Fauteuil A'],['d','Fauteuil B']] as [string,string][],status:'',query:'',onDate:vi.fn(),onView:vi.fn(),onPractitioners:vi.fn(),onChairs:vi.fn(),onStatus:vi.fn(),onQuery:vi.fn(),onCreate:vi.fn()});
const lastMenu=()=>Array.from(document.querySelectorAll<HTMLElement>('[role=menu]')).pop()!;
it('restores submenus and shortcuts of the phone filters while invoking the existing callbacks',()=>{
 const p=props();render(<PlanningToolbar {...p} compact inline/>);
 openPlanningSubmenu(/^Vue agenda/);fireEvent.click(within(lastMenu()).getByRole('menuitem',{name:/^Jour D$/,hidden:true}));expect(p.onView).toHaveBeenCalledWith('day');
 openPlanningSubmenu('État des rendez-vous');fireEvent.click(within(lastMenu()).getByRole('menuitemradio',{name:'Annulé',hidden:true}));expect(p.onStatus).toHaveBeenCalledWith('cancelled');
 // D548Y : plusieurs praticiens et fauteuils ; la coche ne referme pas la liste.
 openPlanningSubmenu('Praticiens de l’agenda');const option=within(lastMenu()).getByRole('menuitemcheckbox',{name:/Dr A/,hidden:true});expect(option.querySelector('span[aria-hidden=true]')).toHaveStyle({background:'#7e22ce'});fireEvent.click(option);expect(p.onPractitioners).toHaveBeenCalledWith(['p']);
 expect(within(lastMenu()).getByRole('menuitemcheckbox',{name:/Dr B/,hidden:true})).toBeInTheDocument();
 openPlanningSubmenu('Fauteuils de l’agenda');fireEvent.click(within(lastMenu()).getByRole('menuitemcheckbox',{name:/Fauteuil A/,hidden:true}));expect(p.onChairs).toHaveBeenCalledWith(['c']);
 fireEvent.keyDown(document.querySelector('[role=menu][aria-label="Filtres de l’agenda"]')!,{key:'Escape'});
 fireEvent.keyDown(window,{key:'m'});expect(p.onView).toHaveBeenLastCalledWith('month');
});
it('adds to the chosen practitioners, counts every filter on the phone button and clears them all at once',()=>{
 const p=props();render(<PlanningToolbar {...p} compact inline practitionerIds={['p']} chairIds={['c','d']} status="scheduled"/>);
 expect(screen.getByRole('button',{name:'Filtres (4)'})).toBeVisible();
 openPlanningSubmenu(/^Praticiens de l’agenda/);fireEvent.click(within(lastMenu()).getByRole('menuitemcheckbox',{name:/Dr B/,hidden:true}));expect(p.onPractitioners).toHaveBeenLastCalledWith(['p','q']);
 fireEvent.click(within(lastMenu()).getByRole('menuitemcheckbox',{name:'Tous les praticiens',hidden:true}));expect(p.onPractitioners).toHaveBeenLastCalledWith([]);
 fireEvent.keyDown(lastMenu(),{key:'Escape'});openPlanningFilters();
 fireEvent.click(within(document.querySelector('[role=menu][aria-label="Filtres de l’agenda"]') as HTMLElement).getByRole('menuitem',{name:'Effacer les filtres',hidden:true}));
 expect(p.onChairs).toHaveBeenLastCalledWith([]);expect(p.onStatus).toHaveBeenLastCalledWith('');
});
it('closes filters and blocks their actions during a pending operation',()=>{
 const p=props(),view=render(<PlanningToolbar {...p} compact inline/>);openPlanningSubmenu(/^Vue agenda/);expect(screen.getByText('D')).toBeVisible();
 view.rerender(<PlanningToolbar {...p} compact inline disabled/>);expect(screen.queryByRole('menu')).toBeNull();expect(screen.getByRole('button',{name:'Filtres',hidden:true})).toBeDisabled();fireEvent.keyDown(window,{key:'d'});expect(p.onView).not.toHaveBeenCalled();
});
it('keeps a search while changing period, and clears it only explicitly',()=>{
 const p=props();
 function Workspace(){
  const [query,setQuery]=useState(''),[date,setDate]=useState(p.date);
  return <PlanningToolbar {...p} query={query} date={date} onQuery={setQuery} onDate={value=>{p.onDate(value);setDate(value);}}/>;
 }
 render(<Workspace/>);
 fireEvent.click(screen.getByRole('button',{name:'Rechercher dans l’agenda'}));
 fireEvent.change(screen.getByRole('textbox',{name:'Rechercher dans la période affichée'}),{target:{value:'Camille'}});
 fireEvent.keyDown(screen.getByRole('textbox',{name:'Rechercher dans la période affichée'}),{key:'Escape'});
 expect(screen.getByRole('button',{name:'Rechercher dans l’agenda'})).toHaveAttribute('aria-pressed','true');
 fireEvent.click(screen.getByRole('button',{name:'Période suivante'}));expect(p.onDate).toHaveBeenLastCalledWith('2026-09-21');
 expect(screen.getByLabelText('Date de l’agenda')).toHaveValue('21/09/2026');
 expect(screen.getByRole('button',{name:'Nouveau rendez-vous'})).toBeEnabled();expect(screen.queryByRole('button',{name:/^Actualiser/})).toBeNull();
 fireEvent.click(screen.getByRole('button',{name:'Rechercher dans l’agenda'}));
 const search=screen.getByRole('textbox',{name:'Rechercher dans la période affichée'});expect(search).toHaveValue('Camille');
 fireEvent.click(screen.getByRole('button',{name:'Effacer la recherche agenda'}));
 expect(screen.getByRole('button',{name:'Rechercher dans l’agenda'})).toHaveAttribute('aria-pressed','false');
 fireEvent.click(screen.getByRole('button',{name:'Rechercher dans l’agenda'}));expect(screen.getByRole('textbox',{name:'Rechercher dans la période affichée'})).toHaveValue('');
});
// D928Y : « Aujourd’hui » garde sa place ; grisé (désactivé) tant que la période affichée contient aujourd’hui.
it('D548Y reads the period in a capsule and offers Aujourd’hui only once today is no longer shown',()=>{
 const p=props(),view=render(<PlanningToolbar {...p}/>);
 const capsule=screen.getByRole('button',{name:'Choisir la date de l’agenda'}).parentElement!;
 for(const name of ['Période précédente','Période suivante'])expect(within(capsule).getByRole('button',{name})).toBeVisible();
 expect(screen.getByRole('button',{name:'Aujourd’hui'})).toBeDisabled();
 view.rerender(<PlanningToolbar {...p} date="2026-09-21" rangeFrom="2026-09-21" rangeTo="2026-09-27"/>);
 // Passage « niveau » : avant, dans la capsule ; après, une pastille à côté d’elle (maquette), même nom et même geste.
 fireEvent.click(screen.getByRole('button',{name:'Aujourd’hui'}));expect(p.onDate).toHaveBeenLastCalledWith('2026-09-20');
 view.rerender(<PlanningToolbar {...p} view="day" date="2026-09-20"/>);expect(screen.getByRole('button',{name:'Aujourd’hui'})).toBeDisabled();
 view.rerender(<PlanningToolbar {...p} view="month" date="2026-09-02"/>);expect(screen.getByRole('button',{name:'Aujourd’hui'})).toBeDisabled();
 view.rerender(<PlanningToolbar {...p} view="month" date="2025-09-02"/>);expect(screen.getByRole('button',{name:'Aujourd’hui'})).toBeEnabled();
 // Les filtres ont quitté la barre : ils ont leur rangée sous l’en-tête.
 expect(screen.queryByRole('button',{name:/^Filtres/})).toBeNull();
});
it('D548Y switches the full screen with its button and the F key',()=>{
 const p=props(),onFullscreen=vi.fn(),view=render(<PlanningToolbar {...p} onFullscreen={onFullscreen}/>);
 fireEvent.click(screen.getByRole('button',{name:'Agenda en plein écran'}));expect(onFullscreen).toHaveBeenCalledTimes(1);
 fireEvent.keyDown(window,{key:'f'});expect(onFullscreen).toHaveBeenCalledTimes(2);
 view.rerender(<PlanningToolbar {...p} onFullscreen={onFullscreen} fullscreen inline/>);expect(screen.getByRole('button',{name:'Quitter le plein écran'})).toHaveAttribute('aria-pressed','true');
});
// D873Y : plus d’icône « Actualiser » dans la barre, au bureau comme dans l’espace d’un praticien : l’agenda se relit au retour sur la page.
it('D873Y shows no refresh icon in the toolbar, shared or practitioner agenda',()=>{
 const p=props(),view=render(<PlanningToolbar {...p} practitionerLocked practitionerIds={['p']}/>);
 expect(screen.queryByRole('button',{name:/^Actualiser/})).toBeNull();
 view.rerender(<PlanningToolbar {...p}/>);expect(screen.queryByRole('button',{name:/^Actualiser/})).toBeNull();
});
it('D604Y filters care categories from the phone menu, counts them on the button and clears them with the others',()=>{
 const onChange=vi.fn(),p=props();
 render(<PlanningToolbar {...p} compact inline categories={{options:[['category/a','Prothèse'],['category/b','Soins conservateurs']],colors:{'category/a':'#ff9500'},counts:{'category/a':2,'category/b':5},selected:['category/b'],onChange}}/>);
 expect(screen.getByRole('button',{name:'Filtres (1)'})).toBeInTheDocument();
 openPlanningSubmenu('Catégories de soins');
 const option=within(lastMenu()).getByRole('menuitemcheckbox',{name:/Prothèse/,hidden:true});
 expect(option).toHaveTextContent('2 RDV');expect(option.querySelector('span[aria-hidden=true]')).toHaveStyle({background:'#ff9500'});
 fireEvent.click(option);expect(onChange).toHaveBeenLastCalledWith(['category/b','category/a']);
 fireEvent.keyDown(document.querySelector('[role=menu][aria-label="Filtres de l’agenda"]')!,{key:'Escape'});
 openPlanningFilters();fireEvent.click(within(document.querySelector('[role=menu][aria-label="Filtres de l’agenda"]') as HTMLElement).getByRole('menuitem',{name:'Effacer les filtres',hidden:true}));
 expect(onChange).toHaveBeenLastCalledWith([]);
});
