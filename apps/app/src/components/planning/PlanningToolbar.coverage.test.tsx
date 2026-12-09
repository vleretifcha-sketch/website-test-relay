import {act,cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {afterEach,expect,it,vi} from 'vitest';
import {PlanningToolbar} from './PlanningToolbar';

afterEach(async()=>{cleanup();await act(async()=>{});document.querySelectorAll('[data-coverage-field]').forEach(node=>node.remove());});
// Données fictives.
const props=()=>({active:true,disabled:false,date:'2026-09-14',view:'week' as const,periodLabel:'14 – 20 septembre 2026',previous:'2026-09-07',next:'2026-09-21',today:'2026-09-16',rangeFrom:'2026-09-14',rangeTo:'2026-09-20',practitionerIds:[] as string[],practitioners:[['p','Dr Alpha']] as [string,string][],chairIds:[] as string[],chairs:[['c','Fauteuil Azur']] as [string,string][],status:'',query:'',onDate:vi.fn(),onView:vi.fn(),onPractitioners:vi.fn(),onChairs:vi.fn(),onStatus:vi.fn(),onQuery:vi.fn(),onCreate:vi.fn()});
const datePanel=()=>screen.getByRole('button',{name:'Fermer le choix de date',hidden:true}).parentElement!;

it('never offers “Aujourd’hui” when the clinic date is unknown',()=>{
 render(<PlanningToolbar {...props()} today="" date="2020-01-01" rangeFrom="2020-01-01" rangeTo="2020-01-07"/>);
 // D928Y : « Aujourd’hui » garde sa place, grisé quand la période contient aujourd’hui (la barre ne bouge plus).
 expect(screen.getByRole('button',{name:'Aujourd’hui'})).toBeDisabled();
});
it('handles the view and creation shortcuts only without modifiers, outside fields and when not already handled',()=>{
 const p=props(),{rerender}=render(<PlanningToolbar {...p}/>);
 for(const modifier of ['metaKey','ctrlKey','altKey','shiftKey'])fireEvent.keyDown(window,{key:'w',[modifier]:true});
 const field=document.createElement('textarea');field.dataset.coverageField='';document.body.appendChild(field);fireEvent.keyDown(field,{key:'w'});
 const handled=new KeyboardEvent('keydown',{key:'w',cancelable:true});handled.preventDefault();window.dispatchEvent(handled);
 expect(p.onView).not.toHaveBeenCalled();
 fireEvent.keyDown(window,{key:'T'});expect(p.onView).toHaveBeenLastCalledWith('workweek');
 fireEvent.keyDown(window,{key:'w'});expect(p.onView).toHaveBeenLastCalledWith('week');
 fireEvent.keyDown(window,{key:'x'});fireEvent.keyDown(window,{key:'f'});expect(p.onView).toHaveBeenCalledTimes(2);
 fireEvent.keyDown(window,{key:'N'});expect(p.onCreate).toHaveBeenCalledOnce();
 rerender(<PlanningToolbar {...p} createDisabled/>);fireEvent.keyDown(window,{key:'n'});expect(p.onCreate).toHaveBeenCalledOnce();
 expect(screen.getByRole('button',{name:'Nouveau rendez-vous'})).toBeDisabled();
});
it('picks a date in the period calendar, types one, jumps to today and closes the calendar',()=>{
 const p=props();render(<PlanningToolbar {...p}/>);
 expect(datePanel()).toHaveAttribute('hidden');
 const trigger=screen.getByRole('button',{name:'Choisir la date de l’agenda'});expect(trigger).toHaveTextContent('14 – 20 septembre 2026');
 fireEvent.click(trigger);expect(datePanel()).not.toHaveAttribute('hidden');
 // La semaine affichée est surlignée dans le calendrier.
 expect(within(datePanel()).getByRole('button',{name:'Afficher le mercredi 16 septembre 2026'}).parentElement).toHaveAttribute('data-in-range','true');
 fireEvent.click(within(datePanel()).getByRole('button',{name:'Afficher le jeudi 24 septembre 2026'}));expect(p.onDate).toHaveBeenLastCalledWith('2026-09-24');expect(datePanel()).toHaveAttribute('hidden');
 fireEvent.click(trigger);fireEvent.change(screen.getByLabelText('Date de l’agenda'),{target:{value:'2026-10-02'}});expect(p.onDate).toHaveBeenLastCalledWith('2026-10-02');expect(datePanel()).not.toHaveAttribute('hidden');
 fireEvent.click(within(datePanel()).getByRole('button',{name:'Aujourd’hui'}));expect(p.onDate).toHaveBeenLastCalledWith('2026-09-16');expect(datePanel()).toHaveAttribute('hidden');
 fireEvent.click(trigger);fireEvent.click(screen.getByRole('button',{name:'Fermer le choix de date'}));expect(datePanel()).toHaveAttribute('hidden');
});
it('closes the date calendar and the search when the agenda becomes busy',()=>{
 const p=props(),{rerender}=render(<PlanningToolbar {...p} shortPeriodLabel="sem. 38"/>);
 expect(screen.getByRole('button',{name:'Choisir la date de l’agenda'})).toHaveTextContent('sem. 38');
 fireEvent.click(screen.getByRole('button',{name:'Choisir la date de l’agenda'}));expect(datePanel()).not.toHaveAttribute('hidden');
 rerender(<PlanningToolbar {...p} disabled/>);expect(datePanel()).toHaveAttribute('hidden');
 rerender(<PlanningToolbar {...p}/>);expect(datePanel()).toHaveAttribute('hidden');
 fireEvent.click(screen.getByRole('button',{name:'Rechercher dans l’agenda'}));
 const search=screen.getByRole('textbox',{name:'Rechercher dans la période affichée'});fireEvent.keyDown(search,{key:'a'});expect(search).toBeInTheDocument();
 rerender(<PlanningToolbar {...p} closeSearchSignal={1}/>);expect(screen.queryByRole('textbox',{name:'Rechercher dans la période affichée'})).toBeNull();
});
it('opens the advanced search from the search field',()=>{
 const onAdvancedSearch=vi.fn();render(<PlanningToolbar {...props()} onAdvancedSearch={onAdvancedSearch}/>);
 fireEvent.click(screen.getByRole('button',{name:'Rechercher dans l’agenda'}));
 fireEvent.click(screen.getByRole('button',{name:'Options de recherche avancées'}));expect(onAdvancedSearch).toHaveBeenCalledOnce();
});
it('D873Y has no refresh button on the phone either',()=>{
 const p=props(),{rerender}=render(<PlanningToolbar {...p} compact inline practitionerLocked/>);
 expect(screen.queryByRole('button',{name:/^Actualiser/})).toBeNull();
 rerender(<PlanningToolbar {...p} compact inline/>);
 expect(screen.queryByRole('button',{name:/^Actualiser/})).toBeNull();
 // Au téléphone, ni capsule de période ni bouton « Créer » dans la barre.
 expect(screen.queryByRole('button',{name:'Choisir la date de l’agenda'})).toBeNull();expect(screen.queryByRole('button',{name:'Nouveau rendez-vous'})).toBeNull();
});
it('keeps Escape available to the page while the date choice is closed, and uses it only to close the open choice',()=>{
 // Passage « réel » : le choix de date gardé monté avalait Échap ; la fiche et le plein écran ne se fermaient plus au clavier.
 render(<PlanningToolbar {...props()}/>);
 const echap=()=>{const event=new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true});act(()=>{document.body.dispatchEvent(event);});return event.defaultPrevented;};
 expect(echap()).toBe(false);expect(screen.getByLabelText('Date de l’agenda')).toHaveValue('14/09/2026');
 fireEvent.click(screen.getByRole('button',{name:'Choisir la date de l’agenda'}));expect(echap()).toBe(true);expect(datePanel()).toHaveAttribute('hidden');
 expect(echap()).toBe(false);
});
it('on the phone, closing the search sheet also clears the query (no hidden filter left behind)',()=>{
 const p=props(),{rerender}=render(<PlanningToolbar {...p} compact inline query="Lu"/>);
 fireEvent.click(screen.getByRole('button',{name:'Rechercher dans l’agenda'}));
 fireEvent.keyDown(screen.getByRole('textbox',{name:'Rechercher dans la période affichée'}),{key:'Escape'});
 expect(p.onQuery).toHaveBeenLastCalledWith('');
 // Au bureau, la recherche fermée reste active, avec sa pastille et sa croix.
 p.onQuery.mockClear();rerender(<PlanningToolbar {...p} query="Lu"/>);
 fireEvent.click(screen.getByRole('button',{name:'Rechercher dans l’agenda'}));
 fireEvent.keyDown(screen.getByRole('textbox',{name:'Rechercher dans la période affichée'}),{key:'Escape'});
 expect(p.onQuery).not.toHaveBeenCalled();
});
