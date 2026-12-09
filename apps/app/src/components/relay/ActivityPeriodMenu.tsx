import {ChevronDown} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {DropdownMenu,DropdownMenuContent,DropdownMenuItem,DropdownMenuShortcut,DropdownMenuTrigger} from '@/components/ui/dropdown-menu';

export type ActivityPeriodView='day'|'week'|'month'|'year';

const modes:Record<ActivityPeriodView,[string,string]>= {
  day:['Jour','D'],
  week:['Semaine','W'],
  month:['Mois','M'],
  year:['Année','Y'],
};

/** Period switcher for Activité — agenda view menu without « Jour travaillé ». */
export function ActivityPeriodMenu({view,onView,disabled}:{view:ActivityPeriodView;onView:(view:ActivityPeriodView)=>void;disabled?:boolean}){
  return <DropdownMenu modal={false}>
    <DropdownMenuTrigger asChild>
      <Button type="button" variant="outline" className="h-11 w-[7.5rem] shrink-0 justify-between gap-2 rounded-full px-4" disabled={disabled} aria-label={`Période d’activité : ${modes[view][0]}`}><span className="min-w-0 truncate">{modes[view][0]}</span><ChevronDown size={16} className="shrink-0"/></Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" sideOffset={8} collisionPadding={12} className="w-56" aria-label="Période d’activité">
      {(Object.entries(modes) as [ActivityPeriodView,[string,string]][]).map(([mode,[label,key]])=>(
        <DropdownMenuItem className="min-h-10" key={mode} onSelect={()=>onView(mode)}>
          <span className={view===mode?'font-semibold':''}>{label}</span>
          <DropdownMenuShortcut>{key}</DropdownMenuShortcut>
        </DropdownMenuItem>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>;
}
