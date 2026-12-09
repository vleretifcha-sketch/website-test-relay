import {act,fireEvent,render,screen} from '@testing-library/react';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {AssistantLauncher} from './AssistantLauncher';
import {Dialog,DialogContent,DialogTitle,DialogTrigger} from '@/components/ui/dialog';

const root=()=>document.documentElement;
/** jsdom n’a pas de constructeur PointerEvent : on pose pointerType sur un MouseEvent, que React relit. */
function pointer(element:Element,type:'pointerdown'|'pointerup'|'pointercancel'|'pointerleave',pointerType:string){
 const event=new MouseEvent(type,{bubbles:type!=='pointerleave',cancelable:true,button:0});
 Object.defineProperty(event,'pointerType',{value:pointerType});
 fireEvent(element,event);
}

describe('AssistantLauncher (D504Y)',()=>{
 beforeEach(()=>{sessionStorage.clear();localStorage.clear();});
 afterEach(()=>{vi.useRealTimers();});

 it('garde son nom par défaut, son title et accepte une surcharge',()=>{
  const view=render(<AssistantLauncher/>);
  const button=screen.getByRole('button',{name:'Ouvrir l’assistant'});
  expect(button).toHaveAttribute('title','Assistant');
  expect(button).toHaveAttribute('type','button');
  expect(button).toHaveClass('relay-assistant-launcher');
  view.rerender(<AssistantLauncher aria-label="Assistant — conversations privées" className="extra"/>);
  expect(screen.getByRole('button',{name:'Assistant — conversations privées'})).toHaveClass('relay-assistant-launcher','extra');
 });

 it('écrit « Assistant » et son sous-titre dans une bulle masquée aux technologies d’assistance',()=>{
  const {container}=render(<AssistantLauncher hint="Une question ?"/>);
  const text=container.querySelector('.relay-launcher-text');
  expect(text).toHaveAttribute('aria-hidden','true');
  expect(text?.querySelector('.relay-launcher-title')).toHaveTextContent('Assistant');
  expect(text?.querySelector('.relay-launcher-sub')).toHaveTextContent('Une question ?');
  expect(container.querySelector('.relay-launcher-orb')).toHaveAttribute('aria-hidden','true');
  expect(container.querySelector('.relay-launcher-orb img')).toHaveAttribute('alt','');
  expect(container.querySelector('.relay-launcher-shine')).toHaveAttribute('aria-hidden','true');
  // Le libellé visible ne s’ajoute pas au nom accessible.
  expect(screen.getByRole('button',{name:'Ouvrir l’assistant'})).toBeInTheDocument();
 });

 it('propose « Posez votre question » par défaut',()=>{
  const {container}=render(<AssistantLauncher/>);
  expect(container.querySelector('.relay-launcher-sub')).toHaveTextContent('Posez votre question');
 });

 it('appelle onClick immédiatement à la souris et au clavier',()=>{
  const onClick=vi.fn();
  render(<AssistantLauncher onClick={onClick}/>);
  const button=screen.getByRole('button');
  pointer(button,'pointerdown','mouse');
  expect(button).not.toHaveAttribute('data-expanded');
  fireEvent.click(button);
  expect(onClick).toHaveBeenCalledTimes(1);
 });

 it('déplie la bulle à l’appui au doigt et la garde 450 ms',()=>{
  vi.useFakeTimers();
  const onPointerDown=vi.fn(),onPointerUp=vi.fn();
  render(<AssistantLauncher onPointerDown={onPointerDown} onPointerUp={onPointerUp}/>);
  const button=screen.getByRole('button');
  pointer(button,'pointerdown','touch');
  expect(button).toHaveAttribute('data-expanded');
  pointer(button,'pointerup','touch');
  expect(onPointerDown).toHaveBeenCalledTimes(1);
  expect(onPointerUp).toHaveBeenCalledTimes(1);
  act(()=>{vi.advanceTimersByTime(300);});
  expect(button).toHaveAttribute('data-expanded');
  act(()=>{vi.advanceTimersByTime(200);});
  expect(button).not.toHaveAttribute('data-expanded');
 });

 it('déplie aussi au stylet et se replie à l’annulation',()=>{
  vi.useFakeTimers();
  render(<AssistantLauncher/>);
  const button=screen.getByRole('button');
  pointer(button,'pointerdown','pen');
  expect(button).toHaveAttribute('data-expanded');
  pointer(button,'pointercancel','pen');
  act(()=>{vi.advanceTimersByTime(500);});
  expect(button).not.toHaveAttribute('data-expanded');
 });

 it('diffère un clic tactile rapide jusqu’à 160 ms et ignore un second clic pendant l’attente',()=>{
  vi.useFakeTimers();
  const onClick=vi.fn();
  render(<AssistantLauncher onClick={onClick}/>);
  const button=screen.getByRole('button');
  pointer(button,'pointerdown','touch');
  pointer(button,'pointerup','touch');
  fireEvent.click(button);
  fireEvent.click(button);
  expect(onClick).not.toHaveBeenCalled();
  act(()=>{vi.advanceTimersByTime(100);});
  expect(onClick).not.toHaveBeenCalled();
  act(()=>{vi.advanceTimersByTime(100);});
  expect(onClick).toHaveBeenCalledTimes(1);
  act(()=>{vi.advanceTimersByTime(1000);});
  expect(onClick).toHaveBeenCalledTimes(1);
 });

 it('appelle onClick sans attendre quand le mouvement est réduit',()=>{
  vi.useFakeTimers();
  const original=window.matchMedia;
  window.matchMedia=((query:string)=>({matches:query.includes('prefers-reduced-motion'),media:query,onchange:null,addListener:()=>{},removeListener:()=>{},addEventListener:()=>{},removeEventListener:()=>{},dispatchEvent:()=>false})) as typeof window.matchMedia;
  try{
   const onClick=vi.fn();
   render(<AssistantLauncher onClick={onClick}/>);
   const button=screen.getByRole('button');
   pointer(button,'pointerdown','touch');
   fireEvent.click(button);
   expect(onClick).toHaveBeenCalledTimes(1);
  }finally{window.matchMedia=original;}
 });

 it('annule le clic différé au démontage et quand il devient indisponible',()=>{
  vi.useFakeTimers();
  const onClick=vi.fn();
  const view=render(<AssistantLauncher onClick={onClick}/>);
  let button=screen.getByRole('button');
  pointer(button,'pointerdown','touch');
  fireEvent.click(button);
  view.rerender(<AssistantLauncher onClick={onClick} disabled/>);
  button=screen.getByRole('button');
  expect(button).not.toHaveAttribute('data-expanded');
  act(()=>{vi.advanceTimersByTime(500);});
  expect(onClick).not.toHaveBeenCalled();
  view.rerender(<AssistantLauncher onClick={onClick}/>);
  pointer(screen.getByRole('button'),'pointerdown','touch');
  fireEvent.click(screen.getByRole('button'));
  view.unmount();
  act(()=>{vi.advanceTimersByTime(500);});
  expect(onClick).not.toHaveBeenCalled();
 });

 it('indisponible : ni bulle ni appel',()=>{
  vi.useFakeTimers();
  const onClick=vi.fn();
  render(<AssistantLauncher onClick={onClick} disabled/>);
  const button=screen.getByRole('button');
  expect(button).toBeDisabled();
  pointer(button,'pointerdown','touch');
  expect(button).not.toHaveAttribute('data-expanded');
  fireEvent.click(button);
  act(()=>{vi.advanceTimersByTime(500);});
  expect(onClick).not.toHaveBeenCalled();
 });

 it('signale sa présence sur html tant qu’au moins un lanceur est monté',()=>{
  expect(root()).not.toHaveAttribute('data-relay-launcher');
  const first=render(<AssistantLauncher/>);
  expect(root()).toHaveAttribute('data-relay-launcher','');
  const second=render(<AssistantLauncher aria-label="Second"/>);
  first.unmount();
  expect(root()).toHaveAttribute('data-relay-launcher','');
  second.unmount();
  expect(root()).not.toHaveAttribute('data-relay-launcher');
 });

 it('signale sur html quand aucun lanceur monté n’est disponible, pour que la barre du téléphone reprenne sa place',()=>{
  const first=render(<AssistantLauncher disabled/>);
  expect(root()).toHaveAttribute('data-relay-launcher','');expect(root()).toHaveAttribute('data-relay-launcher-off','');
  const second=render(<AssistantLauncher aria-label="Second"/>);
  expect(root()).not.toHaveAttribute('data-relay-launcher-off');
  second.rerender(<AssistantLauncher aria-label="Second" disabled/>);
  expect(root()).toHaveAttribute('data-relay-launcher-off','');
  first.rerender(<AssistantLauncher/>);
  expect(root()).not.toHaveAttribute('data-relay-launcher-off');
  first.unmount();expect(root()).toHaveAttribute('data-relay-launcher-off','');
  second.unmount();
  expect(root()).not.toHaveAttribute('data-relay-launcher');expect(root()).not.toHaveAttribute('data-relay-launcher-off');
 });

 it('n’écrit rien dans le stockage du navigateur',()=>{
  vi.useFakeTimers();
  render(<AssistantLauncher onClick={()=>{}}/>);
  const button=screen.getByRole('button');
  pointer(button,'pointerdown','touch');
  pointer(button,'pointerup','touch');
  fireEvent.click(button);
  act(()=>{vi.advanceTimersByTime(1000);});
  expect(sessionStorage.length).toBe(0);
  expect(localStorage.length).toBe(0);
 });

 it('ouvre un dialogue Radix quand il sert de déclencheur',()=>{
  render(<Dialog><DialogTrigger asChild><AssistantLauncher aria-label="Assistant — conversations privées"/></DialogTrigger><DialogContent><DialogTitle>Assistant</DialogTitle></DialogContent></Dialog>);
  fireEvent.click(screen.getByRole('button',{name:'Assistant — conversations privées'}));
  expect(screen.getByRole('dialog',{name:'Assistant'})).toBeInTheDocument();
 });

 it('ouvre aussi le dialogue après un appui tactile rapide',()=>{
  vi.useFakeTimers();
  render(<Dialog><DialogTrigger asChild><AssistantLauncher aria-label="Assistant — conversations privées"/></DialogTrigger><DialogContent><DialogTitle>Assistant</DialogTitle></DialogContent></Dialog>);
  const button=screen.getByRole('button',{name:'Assistant — conversations privées'});
  pointer(button,'pointerdown','touch');
  pointer(button,'pointerup','touch');
  fireEvent.click(button);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  act(()=>{vi.advanceTimersByTime(200);});
  expect(screen.getByRole('dialog',{name:'Assistant'})).toBeInTheDocument();
 });
});
