import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {Armchair,ChevronDown,Shapes,Users, SlidersHorizontal, ChevronLeft, ChevronRight} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {DropdownMenu,DropdownMenuTrigger,DropdownMenuContent,DropdownMenuSub,DropdownMenuSubTrigger,DropdownMenuSubContent,DropdownMenuItem,DropdownMenuShortcut,DropdownMenuSeparator,DropdownMenuRadioGroup,DropdownMenuRadioItem,DropdownMenuCheckboxItem} from '@/components/ui/dropdown-menu';
import {agendaPalette,type AgendaRules} from '@/api/agendaAvailability';
import type {PlanningView} from './PlanningToolbar';
import {planningStatuses} from './planningStatuses';

const modes:Record<PlanningView,[string,string]>={day:['Jour','D'],week:['Semaine','W'],workweek:['Jours ouvrés','T'],month:['Mois','M']};
type Props={disabled:boolean;view:PlanningView;
  /** D405Y : agenda d’un espace praticien, le praticien n’est pas un filtre. */
  practitionerLocked?:boolean;practitioners:[string,string][];practitionerColors?:AgendaRules['colors'];
  /** D751Y : couleurs résolues comme dans la grille (personnelle, puis cabinet, puis défaut) ; l’ancien réglage n’est plus qu’un repli. */practitionerHex?:Record<string,string>;practitionerCounts?:Record<string,number>;
  /** D548Y : rendez-vous de la période par fauteuil (la rangée de fauteuils a rejoint ce menu). */
  chairCounts?:Record<string,number>;
  /** D548Y : un ou plusieurs praticiens et fauteuils ; aucun veut dire tous. */
  practitionerIds:string[];chairIds:string[];chairs:[string,string][];status:string;onView:(view:PlanningView)=>void;onPractitioners:(ids:string[])=>void;onChairs:(ids:string[])=>void;onStatus:(status:string)=>void;
  /** D604Y : catégories de soins de la période (plusieurs à la fois), avec leur couleur et leur nombre de rendez-vous. */
  categories?:PlanningCategories};
export type PlanningCategories={options:[string,string][];colors:Record<string,string|undefined>;counts?:Record<string,number>;selected:string[];onChange:(ids:string[])=>void};
/** Passage « réel » : au téléphone, une rubrique s’ouvre dans la même feuille (la liste remplace les rubriques), sans second menu : le
 * sous-menu de Radix se refermait sous le doigt. Au bureau, le sous-menu reste. */
const Rubrique=createContext<{ouverte:string|null;ouvrir:(label:string|null)=>void}>({ouverte:null,ouvrir:()=>{}});
function FilterSubmenu({label,trigger,children,compact}:{label:string;trigger:ReactNode;children:ReactNode;compact:boolean}){
  const {ouverte,ouvrir}=useContext(Rubrique);
  if(compact){
    if(ouverte&&ouverte!==label)return null;
    if(!ouverte)return <DropdownMenuItem className="min-h-10 gap-2" aria-label={label} aria-haspopup="menu" aria-expanded={false} onSelect={event=>{event.preventDefault();ouvrir(label);}}>{trigger}<ChevronRight size={16} aria-hidden="true" className="ml-auto text-muted-foreground"/></DropdownMenuItem>;
    return <><DropdownMenuItem className="planning-filtres-retour min-h-10 gap-2 font-medium" onSelect={event=>{event.preventDefault();ouvrir(null);}}><ChevronLeft size={18} aria-hidden="true"/><span className="sr-only">Retour aux filtres : </span>{label}</DropdownMenuItem>{children}</>;
  }
  return <DropdownMenuSub>
    <DropdownMenuSubTrigger className="min-h-10 gap-2" aria-label={label}>{trigger}</DropdownMenuSubTrigger>
    <DropdownMenuSubContent collisionPadding={12} className={menuClass}>{children}</DropdownMenuSubContent>
  </DropdownMenuSub>;
}
const menuClass='planning-filtres-menu max-h-[var(--radix-dropdown-menu-content-available-height)] w-64 max-w-[calc(100vw-24px)] overflow-y-auto';
const keep=(event:Event)=>event.preventDefault();
const toggle=(ids:string[],id:string)=>ids.includes(id)?ids.filter(value=>value!==id):[...ids,id];
const summary=(ids:string[],options:[string,string][],all:string,many:string)=>!ids.length?all:ids.length===1?options.find(([id])=>id===ids[0])?.[1]??many:`${ids.length} ${many}`;

/** Filtres de l’agenda au téléphone (vues Agenda et Jour) : vue, état, praticiens et fauteuils (plusieurs à la fois). */
export function PlanningFiltersMenu({disabled,view,practitionerIds,practitionerLocked,practitioners,practitionerColors,practitionerHex,practitionerCounts,chairCounts,chairIds,chairs,status,categories,onView,onPractitioners,onChairs,onStatus}:Props){
  const [open,setOpen]=useState(false),[ouverte,ouvrir]=useState<string|null>(null),[compact,setCompact]=useState(()=>window.innerWidth<640);
  useEffect(()=>{const resize=()=>setCompact(window.innerWidth<640);window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize);},[]);
  const count=(practitionerLocked?0:practitionerIds.length)+chairIds.length+Number(!!status)+(categories?.selected.length??0);
  const dot=(id:string)=><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{background:practitionerHex?.[id]??agendaPalette[practitionerColors?.[`practitioner/${id}`]]??'#64748b'}} aria-hidden="true"/>;
  const countTitle='Rendez-vous de la période avec les autres filtres (annulations exclues sans filtre d’état)';
  return <Rubrique.Provider value={{ouverte,ouvrir}}><DropdownMenu open={open&&!disabled} onOpenChange={value=>{setOpen(value);if(!value)ouvrir(null);}} modal={false}>
    <DropdownMenuTrigger asChild><Button variant="outline" className="relative h-11 gap-2 rounded-full px-3 sm:px-4" disabled={disabled} aria-label={count?`Filtres (${count})`:'Filtres'}><SlidersHorizontal size={16} aria-hidden="true" className="sm:hidden"/><span className="hidden sm:inline">Filtres{count?` (${count})`:''}</span>{/* D729Y : au téléphone, la pastille se pose en coin : dans le rond de 40 px de la bande du mois, icône et nombre côte à côte débordaient. */}{count?<span aria-hidden="true" data-filter-count="" className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-semibold leading-none text-primary-foreground ring-2 ring-background sm:hidden">{count}</span>:null}<ChevronDown size={16} className={`hidden sm:block ${open?'rotate-180':''}`}/></Button></DropdownMenuTrigger>
    <DropdownMenuContent align="start" sideOffset={8} collisionPadding={12} className={menuClass} aria-label="Filtres de l’agenda">
      {compact&&!ouverte&&<p aria-hidden="true" className="planning-filtres-titre">Filtres</p>}
      <FilterSubmenu compact={compact} label={`Vue agenda : ${modes[view][0]}`} trigger={<span className="flex-1">{modes[view][0]}</span>}>
          {(Object.entries(modes) as [PlanningView,[string,string]][]).map(([mode,[label,key]])=><DropdownMenuItem className="min-h-10" key={mode} onSelect={()=>onView(mode)}><span className={view===mode?'font-semibold':''}>{label}</span><DropdownMenuShortcut className="agenda-touche">{key}</DropdownMenuShortcut></DropdownMenuItem>)}
          <p className="px-2 py-1.5 text-xs text-muted-foreground">Semaine affiche lundi à dimanche. Jours ouvrés ne garde que les jours d’ouverture du cabinet.</p>
      </FilterSubmenu>
      <FilterSubmenu compact={compact} label="État des rendez-vous" trigger={<span className="flex-1">{planningStatuses[status as keyof typeof planningStatuses]??'Tous les états'}</span>}><DropdownMenuRadioGroup value={status} onValueChange={onStatus}>
          <DropdownMenuRadioItem className="min-h-10" value="" data-value="">Tous les états</DropdownMenuRadioItem>
          {Object.entries(planningStatuses).map(([value,label])=><DropdownMenuRadioItem className="min-h-10" key={value} value={value} data-value={value}>{label}</DropdownMenuRadioItem>)}
        </DropdownMenuRadioGroup></FilterSubmenu>
      {!practitionerLocked&&<FilterSubmenu compact={compact} label="Praticiens de l’agenda" trigger={<>{practitionerIds.length===1?dot(practitionerIds[0]!):<Users size={14} aria-hidden="true"/>}<span className="min-w-0 flex-1 truncate">{summary(practitionerIds,practitioners,'Tous les praticiens','praticiens')}</span></>}>
          <DropdownMenuCheckboxItem className="min-h-10 gap-2" data-value="" checked={!practitionerIds.length} onSelect={keep} onCheckedChange={()=>onPractitioners([])}>Tous les praticiens</DropdownMenuCheckboxItem>
          {practitioners.map(([id,name])=><DropdownMenuCheckboxItem className="min-h-10 gap-2" key={id} data-value={id} checked={practitionerIds.includes(id)} onSelect={keep} onCheckedChange={()=>onPractitioners(toggle(practitionerIds,id))}>{dot(id)}<span className="min-w-0 flex-1 truncate">{name}</span>{practitionerCounts&&<span className="text-xs tabular-nums text-muted-foreground" title={countTitle}>{practitionerCounts[id]??0} RDV</span>}</DropdownMenuCheckboxItem>)}
        </FilterSubmenu>}
      <FilterSubmenu compact={compact} label="Fauteuils de l’agenda" trigger={<><Armchair size={14} aria-hidden="true"/><span className="min-w-0 flex-1 truncate">{summary(chairIds,chairs,'Tous les fauteuils','fauteuils')}</span></>}>
          <DropdownMenuCheckboxItem className="min-h-10" data-value="" checked={!chairIds.length} onSelect={keep} onCheckedChange={()=>onChairs([])}>Tous les fauteuils</DropdownMenuCheckboxItem>
          {chairs.map(([id,name])=><DropdownMenuCheckboxItem className="min-h-10 gap-2" key={id} data-value={id} checked={chairIds.includes(id)} onSelect={keep} onCheckedChange={()=>onChairs(toggle(chairIds,id))}><span className="min-w-0 flex-1 truncate">{name}</span>{chairCounts&&<span className="text-xs tabular-nums text-muted-foreground" title={countTitle}>{chairCounts[id]??0} RDV</span>}</DropdownMenuCheckboxItem>)}
        </FilterSubmenu>
      {!!categories?.options.length&&<FilterSubmenu compact={compact} label="Catégories de soins" trigger={<><Shapes size={14} aria-hidden="true"/><span className="min-w-0 flex-1 truncate">{summary(categories.selected,categories.options,'Toutes les catégories','catégories')}</span></>}>
          <DropdownMenuCheckboxItem className="min-h-10" data-value="" checked={!categories.selected.length} onSelect={keep} onCheckedChange={()=>categories.onChange([])}>Toutes les catégories</DropdownMenuCheckboxItem>
          {categories.options.map(([id,name])=><DropdownMenuCheckboxItem className="min-h-10 gap-2" key={id} data-value={id} checked={categories.selected.includes(id)} onSelect={keep} onCheckedChange={()=>categories.onChange(toggle(categories.selected,id))}><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{background:categories.colors[id]??'#64748b'}} aria-hidden="true"/><span className="min-w-0 flex-1 truncate">{name}</span>{categories.counts&&<span className="text-xs tabular-nums text-muted-foreground" title={countTitle}>{categories.counts[id]??0} RDV</span>}</DropdownMenuCheckboxItem>)}
        </FilterSubmenu>}
      {(count>0)&&!(compact&&ouverte)&&<><DropdownMenuSeparator/><DropdownMenuItem className="min-h-10" onSelect={()=>{if(!practitionerLocked)onPractitioners([]);onChairs([]);onStatus('');categories?.onChange([]);}}>Effacer les filtres</DropdownMenuItem></>}
    </DropdownMenuContent>
  </DropdownMenu></Rubrique.Provider>;
}
