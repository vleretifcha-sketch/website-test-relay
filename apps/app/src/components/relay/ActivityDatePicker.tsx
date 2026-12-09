import {useState} from 'react';
import {fr} from 'date-fns/locale';
import {Calendar} from '@/components/ui/calendar';
import {Popover,PopoverContent,PopoverTrigger} from '@/components/ui/popover';

const civilDate=(value:string)=>new Date(`${value}T12:00:00`);
const civilKey=(value:Date)=>`${String(value.getFullYear()).padStart(4,'0')}-${String(value.getMonth()+1).padStart(2,'0')}-${String(value.getDate()).padStart(2,'0')}`;

/** Calendar selections remain civil dates in the cabinet's day, without UTC conversion. */
export function ActivityDatePicker({day,today,onChange}:{day:string;today:string;onChange:(day:string)=>void}){
  const [open,setOpen]=useState(false);
  const selected=civilDate(day),current=civilDate(today),year=current.getFullYear();
  const label=new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(selected);
  // D372Y : libellé court sur mobile pour garder la barre sur une ligne.
  // D485Y : jusqu’à xl, car l’en-tête partagé avec Support et Léa tronquait la date longue à 768 et 1024 px.
  // D504Y : seule la première lettre passe en capitale (« Mardi 13 octobre 2026 », « Mar. 13 oct. ») : typographie française.
  const shortLabel=new Intl.DateTimeFormat('fr-FR',{weekday:'short',day:'numeric',month:'short',...(selected.getFullYear()===year?{}:{year:'numeric'})}).format(selected);
  // D519Y : au téléphone, la date seule (« 13 octobre ») : l’heure est déjà en haut de l’écran du téléphone.
  const phoneLabel=new Intl.DateTimeFormat('fr-FR',selected.getFullYear()===year?{day:'numeric',month:'long'}:{day:'numeric',month:'short',year:'numeric'}).format(selected);
  return <Popover open={open} onOpenChange={setOpen}>
    <PopoverTrigger asChild><button type="button" aria-label="Choisir une date" className="inline-flex min-h-11 min-w-0 items-center text-lg font-bold transition-colors hover:text-foreground/80"><span className="sm:hidden">{phoneLabel}</span><span className="hidden truncate first-letter:uppercase sm:inline xl:hidden">{shortLabel}</span><span className="hidden truncate first-letter:uppercase xl:inline">{label}</span></button></PopoverTrigger>
    <PopoverContent align="start" sideOffset={8} collisionPadding={12} className="w-auto max-w-[calc(100vw-24px)] p-0">
      <Calendar mode="single" locale={fr} selected={selected} today={current} defaultMonth={selected} captionLayout="dropdown-buttons" fromYear={Math.max(1,Math.min(year-5,selected.getFullYear()))} toYear={Math.min(9999,Math.max(year+1,selected.getFullYear()))} initialFocus
        labels={{labelMonthDropdown:()=> 'Choisir le mois',labelYearDropdown:()=> 'Choisir l’année',labelPrevious:()=> 'Mois précédent',labelNext:()=> 'Mois suivant'}}
        className="flex justify-center" classNames={{caption_label:'hidden',caption:'flex justify-center pt-1 relative items-center px-10',caption_dropdowns:'flex items-center gap-2',months:'flex flex-col',month:'space-y-4 w-fit mx-auto'}}
        onSelect={date=>{if(date){onChange(civilKey(date));setOpen(false);}}}/>
      {day!==today&&<div className="border-t border-border p-2"><button type="button" className="min-h-11 w-full rounded-md bg-primary px-2.5 py-2 text-xs font-medium text-primary-foreground" onClick={()=>{onChange(today);setOpen(false);}}>Revenir à aujourd’hui</button></div>}
    </PopoverContent>
  </Popover>;
}
