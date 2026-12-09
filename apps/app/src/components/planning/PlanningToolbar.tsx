import {useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type Ref} from 'react';
import {createPortal} from 'react-dom';
import {CalendarCog, ChevronLeft, ChevronRight, ChevronDown, Plus, Search, X, Maximize2, Minimize2} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Tooltip,TooltipContent,TooltipProvider,TooltipTrigger} from '@/components/ui/tooltip';
import {Popover,PopoverTrigger} from '@/components/ui/popover';
import {Content as DatePopoverContent,Portal as DatePopoverPortal} from '@radix-ui/react-popover';
import {PlanningFiltersMenu,type PlanningCategories} from './PlanningFiltersMenu';
import {PlanningMiniCalendar} from './PlanningMiniCalendar';
import type {AgendaRules} from '@/api/agendaAvailability';
import {DateFieldFr} from '@/components/relay/DateFieldFr';

/** D548Y : Jour, Semaine, Jours ouvrés et Mois ; la vue Année a quitté l’agenda (on va de mois en mois). */
export type PlanningView = 'day'|'week'|'workweek'|'month';
const shortcuts:Record<string,PlanningView>={d:'day',w:'week',t:'workweek',m:'month'};
type Option=[string,string];

type Props={
  /** D548Y : plein écran de l’agenda (bouton et raccourci F). */
  fullscreen?:boolean;onFullscreen?:()=>void;
  /** D609Y : administrateur — ouverture ou fermeture exceptionnelle depuis l’agenda (icône discrète de la barre). */
  onException?:()=>void;exceptionOpen?:boolean;exceptionRef?:Ref<HTMLButtonElement>;exceptionControls?:string;
  closeSearchSignal?:number;rangeFrom?:string;rangeTo?:string;shortPeriodLabel?:string;createDisabled?:boolean;
  /** D485Y : raison affichée (infobulle et description accessible) quand « Créer » est indisponible pour ce compte. */
  createDisabledReason?:string;onAdvancedSearch?:()=>void;
  /** Passage « niveau » : au bureau, la recherche se pose avec les filtres de la grille (elle la filtre) ; null : dans la barre. */searchHost?:HTMLElement|null;
  /** D928Y (huitième passage) : rendez-vous trouvés, listés sous le champ de recherche. */searchResults?:ReactNode;
  /** D928Y (neuvième passage) : rendez-vous par jour, pour les jours déjà lus (trait de charge du choix de date). */dayLoads?:Record<string,number>;
  /** D521Y : téléphone, vues Agenda et Jour — la bande de la semaine et le « + » flottant remplacent date, flèches et « Créer » ;
   * D548Y : les filtres y restent dans « Filtres » (ailleurs, ils ont leur rangée sous l’en-tête). */
  compact?:boolean;
  /** D521Y : rendue en ligne (dans la bande de la semaine du téléphone, ou en haut de l’agenda en plein écran) au lieu de l’en-tête. */
  inline?:boolean;active:boolean;disabled:boolean;date:string;view:PlanningView;periodLabel:string;previous:string|null;next:string|null;today:string;
  /** D405Y : agenda d’un espace praticien, le praticien n’est ni un filtre affiché ni effaçable. */
  practitionerLocked?:boolean;practitioners:Option[];practitionerColors?:AgendaRules['colors'];practitionerHex?:Record<string,string>;practitionerCounts?:Record<string,number>;chairCounts?:Record<string,number>;
  /** D604Y : catégories de soins, filtrées depuis le menu « Filtres » au téléphone. */
  categories?:PlanningCategories;
  /** D548Y : plusieurs praticiens et fauteuils peuvent être retenus ; aucun veut dire tous. */
  practitionerIds:string[];chairIds:string[];chairs:Option[];status:string;query:string;onDate:(date:string)=>void;onView:(view:PlanningView)=>void;onPractitioners:(ids:string[])=>void;onChairs:(ids:string[])=>void;onStatus:(status:string)=>void;onQuery:(query:string)=>void;onCreate:()=>void};

/** La période affichée contient-elle aujourd’hui ? (« Aujourd’hui » n’apparaît dans la capsule que lorsqu’on en est sorti.) */
function showsToday(view:PlanningView,date:string,today:string,from?:string,to?:string){
  if(!today)return true;
  if(view==='day')return date===today;
  if(view==='month')return date.slice(0,7)===today.slice(0,7);
  return !!from&&!!to&&from<=today&&today<=to;
}

/** Evan's header toolbar, detached from its former Supabase hooks and clock. D548Y : la période se lit dans une capsule au
 * dessin de celle de l’Activité (flèches, date, actualisation, « Aujourd’hui » quand on en est sorti), tout en haut. */
export function PlanningToolbar(props:Props){
  const {active,disabled,date,view,periodLabel,previous,next,today,practitioners,chairs,status,query,onDate,onView,onStatus,onQuery,onCreate}=props;
  const dateId=useId(),createHintId=useId(),onFullscreen=props.onFullscreen,createDisabled=props.createDisabled;
  const createBlocked=!!props.createDisabled&&!!props.createDisabledReason;
  const [host,setHost]=useState<HTMLElement|null>(null),[searchOpen,setSearchOpen]=useState(false),[dateOpen,setDateOpen]=useState(false),[createHint,setCreateHint]=useState(false);
  useLayoutEffect(()=>{if(active&&!props.inline)setHost(document.getElementById('relay-header-toolbar'));else setHost(null);},[active,props.inline]);
  useEffect(()=>{if(disabled){setSearchOpen(false);setDateOpen(false);}},[disabled]);
  // D393Y : l’agenda ne désactive plus sa barre quand un rendez-vous s’ouvre ; il demande explicitement de refermer la recherche.
  useEffect(()=>{if(props.closeSearchSignal)setSearchOpen(false);},[props.closeSearchSignal]);
  // Téléphone (30 novembre) : la feuille de recherche est la recherche ; la refermer retire aussi la requête. Avant, la requête restait
  // active sans texte ni croix visibles : les autres cartes restaient pâles et ne se touchaient plus, sans qu’on sache pourquoi.
  const searchWasOpen=useRef(false);
  useEffect(()=>{if(searchOpen){searchWasOpen.current=true;return;}if(!searchWasOpen.current)return;searchWasOpen.current=false;if(props.compact&&query.trim())onQuery('');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[searchOpen]);
  useEffect(()=>{if(!active||disabled)return;const key=(event:KeyboardEvent)=>{if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||(event.target instanceof Element&&event.target.closest('input,textarea,select,[contenteditable=true],[role=dialog],[role=menu]')))return;if(event.defaultPrevented)return;if(event.key.toLowerCase()==='n'){if(!createDisabled){event.preventDefault();onCreate();}return;}if(event.key.toLowerCase()==='f'&&onFullscreen){event.preventDefault();onFullscreen();return;}/* D927Y : ← et → changent de période, « A » revient à aujourd’hui ; la grille, ses listes et ses curseurs gardent leurs flèches. */if(event.key==='ArrowLeft'||event.key==='ArrowRight'||event.key.toLowerCase()==='a'){if(event.target instanceof Element&&event.target.closest('.agenda-board-scroll,[role=radiogroup],[role=listbox],[role=tablist],[role=slider],[role=grid],[role=group]'))return;const target=event.key==='ArrowLeft'?previous:event.key==='ArrowRight'?next:today;if(target&&target!==date){event.preventDefault();onDate(target);}return;}const mode=shortcuts[event.key.toLowerCase()];if(mode){event.preventDefault();onView(mode);}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[active,disabled,onView,onCreate,createDisabled,onFullscreen,previous,next,today,date,onDate]);
  // Passage « niveau » : un clic ailleurs referme la liste ; la recherche reste écrite dans sa pastille.
  useEffect(()=>{if(!searchOpen)return;const away=(event:PointerEvent)=>{if(!(event.target instanceof Element&&event.target.closest('.agenda-search,[role=dialog]')))setSearchOpen(false);};window.addEventListener('pointerdown',away,true);return()=>window.removeEventListener('pointerdown',away,true);},[searchOpen]);
  if(!active)return null;
  // D928Y : dates des raccourcis, calculées sur le jour civil du cabinet.
  const jumps:[string,string][]=(()=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(today))return [];const at=(days:number,months=0)=>{const value=new Date(`${today}T12:00:00Z`);if(months){const day=value.getUTCDate();value.setUTCDate(1);value.setUTCMonth(value.getUTCMonth()+months);const last=new Date(Date.UTC(value.getUTCFullYear(),value.getUTCMonth()+1,0)).getUTCDate();value.setUTCDate(Math.min(day,last));}value.setUTCDate(value.getUTCDate()+days);const year=value.getUTCFullYear();return year<1||year>9999?'':value.toISOString().slice(0,10);};
    const weekday=(new Date(`${today}T12:00:00Z`).getUTCDay()+6)%7;return ([['Aujourd’hui',today],['Demain',at(1)],['Lundi prochain',at(7-weekday)],['Dans 1 semaine',at(7)],['Dans 1 mois',at(0,1)],['Dans 6 mois',at(0,6)]] as [string,string][]).filter(([,day])=>!!day);})();
  const jumpShort=(day:string)=>new Intl.DateTimeFormat('fr-FR',{timeZone:'UTC',day:'numeric',...(day.slice(0,7)===today.slice(0,7)?{weekday:'short'}:{month:'short',...(day.slice(0,4)===today.slice(0,4)?{}:{year:'numeric'})})}).format(new Date(`${day}T12:00:00Z`));
  const jumpLabel=(day:string)=>new Intl.DateTimeFormat('fr-FR',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(`${day}T12:00:00Z`));
  const capsuleButton='h-9 w-9 shrink-0 rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground';
  // Passage « réel » : fermé, le choix de date reste dans la page (caché) sans couche Radix : la couche gardée montée avalait Échap partout
  // (fiche du bureau, plein écran).
  const datePanel=<><div className="agenda-date-panel"><div className="min-w-0 flex-1"><PlanningMiniCalendar loads={props.dayLoads} value={date} today={today} rangeFrom={props.rangeFrom} rangeTo={props.rangeTo} disabled={disabled} onPick={day=>{onDate(day);setDateOpen(false);}}/></div>{/* D928Y : raccourcis « Aller à » (demain, lundi prochain, dans 1 semaine, 1 mois, 6 mois : le prochain contrôle). */}{jumps.length>0&&<div className="agenda-date-jumps" role="group" aria-label="Aller à"><p>Aller à</p>{jumps.map(([label,day])=><button key={label} type="button" disabled={disabled} aria-pressed={day===date} aria-label={label==='Aujourd’hui'?label:`${label} : ${jumpLabel(day)}`} title={jumpLabel(day)} onClick={()=>{onDate(day);setDateOpen(false);}}><b>{label}</b><small>{jumpShort(day)}</small></button>)}</div>}</div><div className="agenda-date-foot"><label className="sr-only" htmlFor={dateId}>Date de l’agenda</label><DateFieldFr id={dateId} className="agenda-date-field" min="0001-01-01" max="9999-12-31" value={date} disabled={disabled} onValueChange={value=>onDate(value)}/><small>Le trait sous un jour dit sa charge.</small></div><button type="button" className="agenda-date-close" aria-label="Fermer le choix de date" title="Fermer" onClick={()=>setDateOpen(false)}><X size={15} aria-hidden="true"/></button></>;
  const search=<span className="agenda-search" data-active={query.trim()?true:undefined} data-open={searchOpen||undefined}>{searchOpen&&<div data-agenda-search-anchor className="agenda-search-pop"><div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true"><Search size={15}/></span>
      <Input autoFocus className="agenda-search-field" aria-label="Rechercher dans la période affichée" placeholder="Patient, soin, fauteuil" value={query} disabled={disabled} onChange={e=>onQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setSearchOpen(false);}}}/>
      <div className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center">{props.onAdvancedSearch&&<Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-muted-foreground" aria-label="Options de recherche avancées" title="Recherche avancée" disabled={disabled} onClick={()=>{setSearchOpen(false);props.onAdvancedSearch?.();}}><ChevronDown size={15}/></Button>}<Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-muted-foreground" aria-label="Effacer la recherche agenda" disabled={disabled} onClick={()=>{onQuery('');setSearchOpen(false);}}><X size={15}/></Button></div></div>
      {props.searchResults}
    </div>}<Button variant="ghost" className="agenda-search-pill" aria-label="Rechercher dans l’agenda" title={query?'Reprendre la recherche active':'Rechercher dans l’agenda'} aria-pressed={!!query} disabled={disabled} onClick={()=>setSearchOpen(true)}><Search size={15} aria-hidden="true"/>{!props.compact&&<span className="agenda-search-word">{query.trim()||'Chercher'}</span>}</Button>{!props.compact&&!!query.trim()&&<button type="button" className="agenda-search-off" disabled={disabled} aria-label={`Retirer le filtre Recherche : ${query.trim()}`} title="Arrêter la recherche" onClick={()=>{onQuery('');setSearchOpen(false);}}><X size={13} strokeWidth={2.5} aria-hidden="true"/></button>}</span>;
  const toolbar=<div className="evan-planning-toolbar flex min-w-0 items-center gap-2" aria-label="Outils de l’agenda">
    <>
      {/* D548Y : capsule de la période, comme la date de l’Activité : flèches et date (calendrier au clic) ;
          « Aujourd’hui » seulement quand la période affichée ne contient plus aujourd’hui.
          D873Y : plus d’icône « Actualiser » : l’agenda se relit au retour sur la page ; le mot n’apparaît qu’après un échec, à côté de son message. */}
      {!props.compact&&<div data-titre-rangee className="agenda-period-capsule flex min-w-0 shrink-0 items-center gap-0.5 rounded-full border border-border/60 bg-card/80 p-1 shadow-xs">
        <Button variant="ghost" size="icon" className={capsuleButton} aria-label="Période précédente" disabled={disabled||!previous} onClick={()=>previous&&onDate(previous)}><ChevronLeft size={18}/></Button>
        <Popover open={dateOpen&&!disabled} onOpenChange={setDateOpen}><PopoverTrigger asChild><Button variant="ghost" className="agenda-period-label h-9 min-w-0 shrink-0 gap-1 rounded-full px-2.5 text-[15px] font-semibold tabular-nums tracking-tight hover:bg-secondary" aria-label="Choisir la date de l’agenda" disabled={disabled}><span className="2xl:hidden">{props.shortPeriodLabel||periodLabel}</span><span className="hidden 2xl:inline">{periodLabel}</span><ChevronDown size={14} className="text-muted-foreground"/></Button></PopoverTrigger>{dateOpen&&!disabled?<DatePopoverPortal><DatePopoverContent align="start" sideOffset={8} className="z-50 w-[min(33rem,calc(100vw-1.5rem))] rounded-2xl border border-border/70 bg-popover p-4 text-popover-foreground shadow-pop">{datePanel}</DatePopoverContent></DatePopoverPortal>:typeof document!=='undefined'&&createPortal(<div hidden>{datePanel}</div>,document.body)}</Popover>
        <Button variant="ghost" size="icon" className={capsuleButton} aria-label="Période suivante" disabled={disabled||!next} onClick={()=>next&&onDate(next)}><ChevronRight size={18}/></Button>
        </div>}
      {!props.compact&&<>{/* Passage « niveau » : « Aujourd’hui » est une pastille à part, comme la maquette. D928Y : « Aujourd’hui » garde sa place, grisé quand la période affichée le contient : la barre ne bouge plus. */}<Button variant="ghost" className="agenda-today-button h-9 shrink-0 rounded-full px-3 text-primary hover:bg-primary-soft hover:text-primary disabled:text-muted-foreground disabled:opacity-60" disabled={disabled||showsToday(view,date,today,props.rangeFrom,props.rangeTo)} title="Revenir à aujourd’hui (A)" onClick={()=>onDate(today)}>Aujourd’hui</Button></>}
      {/* D928Y (huitième passage, décision 6) : le champ s’ouvre sous la loupe, la barre reste (date, « Créer ») ; les rendez-vous
          trouvés sont listés dessous. Passage « niveau » : la loupe porte son nom (« Chercher ») ; une recherche en cours s’y lit et s’y retire. */}
      {(props.compact||!props.searchHost)&&search}
      {props.compact&&<PlanningFiltersMenu disabled={disabled} view={view} practitionerIds={props.practitionerIds} practitionerLocked={props.practitionerLocked} practitioners={practitioners} practitionerColors={props.practitionerColors} practitionerHex={props.practitionerHex} practitionerCounts={props.practitionerCounts} chairCounts={props.chairCounts} chairIds={props.chairIds} chairs={chairs} status={status} onView={onView} onPractitioners={props.onPractitioners} onChairs={props.onChairs} onStatus={onStatus} categories={props.categories}/>}
      {/* D485Y : « Créer » indisponible pour ce compte reste focalisable et dit pourquoi (infobulle au survol, au focus et au
          toucher, description accessible). */}
      {props.compact?null:createBlocked&&!disabled?<TooltipProvider delayDuration={150}><Tooltip open={createHint} onOpenChange={setCreateHint}><TooltipTrigger asChild><Button className="h-11 shrink-0 cursor-not-allowed gap-2 rounded-full opacity-50 hover:bg-primary max-xl:w-11 max-xl:px-0" aria-label="Nouveau rendez-vous" aria-disabled="true" aria-describedby={createHintId} onClick={event=>{event.preventDefault();setCreateHint(true);}}><Plus size={18}/><span className="hidden xl:inline">Créer</span></Button></TooltipTrigger><TooltipContent side="bottom" align="end" collisionPadding={16} className="max-w-[min(20rem,calc(100vw-2rem))] rounded-xl text-xs leading-relaxed">{props.createDisabledReason}</TooltipContent></Tooltip></TooltipProvider>
      :<Button className="h-11 shrink-0 gap-2 rounded-full max-xl:w-11 max-xl:px-0" aria-label="Nouveau rendez-vous" title="Nouveau rendez-vous (N)" disabled={disabled||props.createDisabled} onClick={onCreate}><Plus size={18}/><span className="hidden xl:inline">Créer</span></Button>}
      {createBlocked&&<span id={createHintId} className="sr-only">{props.createDisabledReason}</span>}
      {props.onException&&<Button variant="ghost" size="icon" className={`h-11 w-11 shrink-0 rounded-full${props.exceptionOpen?' bg-primary/10 text-primary':' text-muted-foreground'}`} ref={props.exceptionRef} aria-label="Ouverture ou fermeture exceptionnelle" aria-haspopup="dialog" aria-expanded={!!props.exceptionOpen} aria-controls={props.exceptionControls} title="Ouverture ou fermeture exceptionnelle" onClick={props.onException}><CalendarCog size={18}/></Button>}
      {onFullscreen&&<Button variant="ghost" size="icon" className={`h-11 w-11 shrink-0 rounded-full${props.fullscreen?' bg-primary/10 text-primary':''}`} aria-label={props.fullscreen?'Quitter le plein écran':'Agenda en plein écran'} aria-pressed={!!props.fullscreen} title={props.fullscreen?'Quitter le plein écran (F ou Échap)':'Plein écran (F)'} onClick={onFullscreen}>{props.fullscreen?<Minimize2 size={18}/>:<Maximize2 size={18}/>}</Button>}
    </>
  </div>;
  const away=!props.compact&&props.searchHost?createPortal(search,props.searchHost):null;
  if(props.inline)return <>{toolbar}{away}</>;
  return <>{host?createPortal(toolbar,host):<div className="mb-3">{toolbar}</div>}{away}</>;
}
