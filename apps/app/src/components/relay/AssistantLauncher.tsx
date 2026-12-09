import {forwardRef,useCallback,useEffect,useRef,useState,type ButtonHTMLAttributes,type MouseEvent,type PointerEvent} from 'react';
import logoRelaySymbol from '@/assets/logo-relay-symbol.svg';
import {Sparkles} from 'lucide-react';
import {cn} from '@/lib/utils';
import {prefersReducedMotion} from '@/api/preferences';
import './AssistantLauncher.css';

/** Durée minimale pendant laquelle la bulle reste dépliée après un appui au doigt ou au stylet. */
const PRESS_HOLD_MS=450;
/** Un clic tactile plus rapide attend ce délai pour que la bulle ait le temps de s’ouvrir avant le panneau. */
const CLICK_DELAY_MS=160;

/** Nombre de lanceurs montés : html[data-relay-launcher] signale leur présence à la barre mobile et à l’en-tête (D504Y).
    html[data-relay-launcher-off] s’y ajoute quand aucun n’est disponible : la barre du téléphone reprend alors sa place. */
let mountedLaunchers=0,disabledLaunchers=0;
function syncLauncherFlags(){
 if(typeof document==='undefined')return;
 const root=document.documentElement;
 if(mountedLaunchers>0)root.dataset.relayLauncher='';else delete root.dataset.relayLauncher;
 if(mountedLaunchers>0&&disabledLaunchers>=mountedLaunchers)root.dataset.relayLauncherOff='';else delete root.dataset.relayLauncherOff;
}

function reducedMotion(){
 try{return prefersReducedMotion();}catch{return false;}
}

export type AssistantLauncherProps=ButtonHTMLAttributes<HTMLButtonElement>&{
 /** Sous-titre de la bulle dépliée. */
 hint?:string;
};

/**
 * Entrée commune aux deux parcours : logo Relay (libellé via aria-label).
 * D504Y : au survol (pointeur fin), au focus clavier ou à l’appui au doigt, le bouton s’étire en bulle et écrit « Assistant » à côté du logo.
 * Au téléphone, il s’arrime à droite de la barre de navigation et suit sa réduction ; clavier ouvert, il s’efface avec elle.
 * Arrimé, sa bulle s’ouvre au-dessus de la barre au lieu de la recouvrir ; indisponible, il s’efface et la barre reprend sa place.
 * D510Y : au bureau, il flotte de nouveau en bas à droite, dans un dégradé plus clair de la palette Relay, avec une lueur au survol.
 * Indisponible, il s’efface au lieu de rester translucide par-dessus les actions de la page.
 */
export const AssistantLauncher=forwardRef<HTMLButtonElement,AssistantLauncherProps>(function AssistantLauncher({className,title='Assistant',hint='Posez votre question',disabled,onPointerDown,onPointerUp,onPointerCancel,onPointerLeave,onClick,...props},ref){
 const [pressed,setPressed]=useState(false);
 const pressStart=useRef<number|null>(null);
 const releaseTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const clickTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const onClickRef=useRef(onClick);
 onClickRef.current=onClick;

 const clearRelease=useCallback(()=>{if(releaseTimer.current!==null){clearTimeout(releaseTimer.current);releaseTimer.current=null;}},[]);
 const clearClick=useCallback(()=>{if(clickTimer.current!==null){clearTimeout(clickTimer.current);clickTimer.current=null;}},[]);

 useEffect(()=>{
  mountedLaunchers+=1;syncLauncherFlags();
  return()=>{mountedLaunchers=Math.max(0,mountedLaunchers-1);syncLauncherFlags();};
 },[]);
 useEffect(()=>{
  if(!disabled)return;
  disabledLaunchers+=1;syncLauncherFlags();
  return()=>{disabledLaunchers=Math.max(0,disabledLaunchers-1);syncLauncherFlags();};
 },[disabled]);

 useEffect(()=>()=>{clearRelease();clearClick();},[clearRelease,clearClick]);

 useEffect(()=>{
  if(!disabled)return;
  clearRelease();clearClick();pressStart.current=null;setPressed(false);
 },[disabled,clearRelease,clearClick]);

 const release=()=>{
  if(pressStart.current===null&&!pressed)return;
  const elapsed=pressStart.current===null?PRESS_HOLD_MS:performance.now()-pressStart.current;
  clearRelease();
  releaseTimer.current=setTimeout(()=>{releaseTimer.current=null;setPressed(false);},Math.max(0,PRESS_HOLD_MS-elapsed));
 };

 const handlePointerDown=(event:PointerEvent<HTMLButtonElement>)=>{
  onPointerDown?.(event);
  if(event.defaultPrevented||disabled||event.pointerType==='mouse'||!event.pointerType)return;
  clearRelease();
  pressStart.current=performance.now();
  setPressed(true);
 };
 const handlePointerUp=(event:PointerEvent<HTMLButtonElement>)=>{onPointerUp?.(event);release();};
 const handlePointerCancel=(event:PointerEvent<HTMLButtonElement>)=>{onPointerCancel?.(event);release();};
 const handlePointerLeave=(event:PointerEvent<HTMLButtonElement>)=>{onPointerLeave?.(event);release();};

 const handleClick=(event:MouseEvent<HTMLButtonElement>)=>{
  if(disabled)return;
  if(clickTimer.current!==null)return;
  const start=pressStart.current;
  const elapsed=start===null?Infinity:performance.now()-start;
  if(elapsed<CLICK_DELAY_MS&&!reducedMotion()){
   clickTimer.current=setTimeout(()=>{clickTimer.current=null;onClickRef.current?.(event);},CLICK_DELAY_MS-elapsed);
   return;
  }
  onClick?.(event);
 };

 return <button ref={ref} type="button" aria-label="Ouvrir l’assistant" title={title} disabled={disabled} data-expanded={pressed||undefined} className={cn('relay-assistant-launcher',className)} onPointerDown={handlePointerDown} onPointerUp={handlePointerUp} onPointerCancel={handlePointerCancel} onPointerLeave={handlePointerLeave} onClick={handleClick} {...props}>
  <span aria-hidden="true" className="relay-launcher-orb"><img src={logoRelaySymbol} alt="" className="relay-launcher-logo"/></span>
  <span aria-hidden="true" className="relay-launcher-text"><span className="relay-launcher-title">Assistant</span><span className="relay-launcher-sub">{hint}</span></span>
  <span aria-hidden="true" className="relay-launcher-shine"/>
  {/* D970Y (passage 2) : arrimé à la barre du bas, une entrée plate « Assistant » comme les autres (maquette) ; même bouton. */}
  <span aria-hidden="true" className="relay-launcher-tab"><Sparkles/><span>Assistant</span></span>
 </button>;
});
