import {act,cleanup,fireEvent,render,screen,waitFor,within} from '@testing-library/react';
import {afterEach,expect,it,vi} from 'vitest';
import {ActivityDatePicker} from './ActivityDatePicker';
import {ApiDashboard} from '@/api/ApiDashboard';
import type {RelayClient} from '@/api/client';
vi.mock('@/components/relay/DashboardContent',()=>({DashboardContent:({toolbar}:{toolbar:React.ReactNode})=><>{toolbar}</>}));
afterEach(async()=>{cleanup();await act(async()=>{});});
it('restores the French day title, month/year menus and cabinet civil date selection',()=>{
 const change=vi.fn();render(<ActivityDatePicker day="2026-09-14" today="2026-09-20" onChange={change}/>);
 const trigger=screen.getByRole('button',{name:'Choisir une date',hidden:true});expect(trigger).toHaveTextContent('lundi 14 septembre 2026');
 fireEvent.click(trigger);expect(screen.getByRole('button',{name:'Choisir le mois',hidden:true})).toBeVisible();expect(screen.getByRole('button',{name:'Choisir l’année',hidden:true})).toBeVisible();
 // D485Y : les flèches du calendrier ne sont plus annoncées en anglais.
 expect(screen.getByRole('button',{name:'Mois précédent',hidden:true})).toBeVisible();expect(screen.getByRole('button',{name:'Mois suivant',hidden:true})).toBeVisible();
 expect(screen.queryByRole('button',{name:/Go to (previous|next) month/,hidden:true})).toBeNull();
 fireEvent.click(within(screen.getByRole('dialog')).getByRole('gridcell',{name:'15',hidden:true}));expect(change).toHaveBeenCalledWith('2026-09-15');expect(screen.queryByRole('dialog')).toBeNull();
 fireEvent.click(trigger);fireEvent.click(screen.getByRole('button',{name:'Revenir à aujourd’hui'}));expect(change).toHaveBeenLastCalledWith('2026-09-20');
});
it('requests activity for the chosen civil day using the existing client',async()=>{
 const activity=vi.fn().mockResolvedValue({stats:{totalCalls:0,treated:0,urgencies:0,rdvCalls:0},recent:[],urgent:[]});
 render(<ApiDashboard client={{activity,onDispose:()=>()=>{}} as unknown as RelayClient} clinicId="clinic" timezone="Pacific/Kiritimati" active onOpenCall={()=>{}} onOpenCalls={()=>{}} onExpired={()=>{}}/>);
 await waitFor(()=>expect(activity).toHaveBeenCalledTimes(1));fireEvent.click(screen.getByLabelText('Choisir une date'));
 const selected=Array.from(document.querySelectorAll<HTMLElement>('button[role=gridcell]')).find(button=>button.textContent==='12'&&!button.className.includes('day-outside'))!;await act(async()=>{fireEvent.click(selected);});
 expect((activity.mock.calls[activity.mock.calls.length-1][1] as string).endsWith('-12')).toBe(true);expect(activity.mock.calls[activity.mock.calls.length-1][0]).toBe('clinic');
});
