import {forwardRef,useEffect,useImperativeHandle,useRef,useState,type InputHTMLAttributes} from 'react';
import {CalendarDays} from 'lucide-react';
import {fr} from 'date-fns/locale';
import {Calendar} from '@/components/ui/calendar';
import {Popover,PopoverContent,PopoverTrigger} from '@/components/ui/popover';
import {cn} from '@/lib/utils';
import {formatDateFr,parseDateFr} from '@/lib/frenchDateTime';

type NativeProps=Omit<InputHTMLAttributes<HTMLInputElement>,'type'|'value'|'defaultValue'|'onChange'|'min'|'max'|'pattern'>;
export type DateFieldFrProps=NativeProps&{value:string;onValueChange:(value:string)=>void;min?:string;max?:string;
  /** Classes du champ texte lui-même ; `className` habille la case (bordure, fond, hauteur), comme l’ancien champ natif. */inputClassName?:string};

export const invalidDateMessage='Date attendue au format jj/mm/aaaa, par exemple 24/10/2026.';
const civilDate=(value:string)=>new Date(`${value}T12:00:00`);
const civilKey=(value:Date)=>`${String(value.getFullYear()).padStart(4,'0')}-${String(value.getMonth()+1).padStart(2,'0')}-${String(value.getDate()).padStart(2,'0')}`;
const isoDay=/^\d{4}-\d{2}-\d{2}$/;

/** D740Y : date française (« 24/10/2026 ») avec un calendrier en français, quelle que soit la langue du navigateur.
 * Même valeur que l’ancien champ natif (« AAAA-MM-JJ », '' tant que la saisie est incomplète) ; une date collée au format
 * AAAA-MM-JJ est acceptée. Une saisie invalide ou hors bornes bloque l’envoi du formulaire comme un champ natif. */
export const DateFieldFr=forwardRef<HTMLInputElement,DateFieldFrProps>(function DateFieldFr({value,onValueChange,min,max,className,inputClassName,onBlur,disabled,placeholder='jj/mm/aaaa',...props},ref){
  const input=useRef<HTMLInputElement>(null);useImperativeHandle(ref,()=>input.current as HTMLInputElement);
  const [draft,setDraft]=useState(()=>formatDateFr(value)),[open,setOpen]=useState(false),emitted=useRef(value);
  useEffect(()=>{if(value!==emitted.current){emitted.current=value;setDraft(formatDateFr(value));}},[value]);
  const lower=min&&isoDay.test(min)&&min>'0001-01-01'?min:undefined,upper=max&&isoDay.test(max)&&max<'9999-12-31'?max:undefined;
  const parsed=parseDateFr(draft),outOfRange=!!parsed&&((!!lower&&parsed<lower)||(!!upper&&parsed>upper));
  useEffect(()=>{input.current?.setCustomValidity(parsed===null?invalidDateMessage:outOfRange?(lower&&parsed<lower?`Date attendue à partir du ${formatDateFr(lower)}.`:`Date attendue au plus tard le ${formatDateFr(upper??'')}.`):'');});
  const emit=(next:string)=>{if(next!==emitted.current){emitted.current=next;onValueChange(next);}};
  const today=new Date(),selected=parsed?civilDate(parsed):undefined,year=today.getFullYear();
  const fromYear=Math.max(1,Math.min(lower?Number(lower.slice(0,4)):1900,selected?.getFullYear()??year)),toYear=Math.min(9999,Math.max(upper?Number(upper.slice(0,4)):year+10,selected?.getFullYear()??year));
  // D864Y : une date à corriger prend le même rouge que les autres champs (convention des champs obligatoires, D862Y).
  return <span className={cn('relative min-w-0 focus-within:ring-2 focus-within:ring-ring has-[:disabled]:opacity-60 has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:bg-destructive/[0.04] has-[[aria-invalid=true]]:ring-2 has-[[aria-invalid=true]]:ring-destructive/15',className,'flex items-center gap-1')}>
    <input ref={input} {...props} disabled={disabled} type="text" inputMode="numeric" autoComplete="off" spellCheck={false} maxLength={10} placeholder={placeholder} value={draft}
      aria-invalid={props['aria-invalid']??((parsed===null||outOfRange)&&draft.trim()!==''?true:undefined)}
      className={cn('h-full min-h-0 w-full min-w-0 flex-1 border-0 bg-transparent p-0 tabular-nums text-inherit outline-none placeholder:text-muted-foreground focus-visible:outline-none',inputClassName)}
      onChange={event=>{const text=event.target.value,day=parseDateFr(text,false);setDraft(day&&isoDay.test(text.trim())?formatDateFr(day):text);emit(day??'');}}
      onBlur={event=>{const day=parseDateFr(draft);if(day!==null){setDraft(formatDateFr(day));emit(day);}onBlur?.(event);}}/>
    <Popover open={open&&!disabled} onOpenChange={setOpen}>
      <PopoverTrigger asChild><button type="button" disabled={disabled} aria-label="Ouvrir le calendrier" title="Choisir dans le calendrier" className="-mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><CalendarDays size={16} aria-hidden="true"/></button></PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} collisionPadding={12} className="w-auto max-w-[calc(100vw-24px)] p-0">
        <Calendar mode="single" locale={fr} selected={selected} defaultMonth={selected??(lower&&civilDate(lower)>today?civilDate(lower):today)} captionLayout="dropdown-buttons" fromYear={fromYear} toYear={toYear} initialFocus
          disabled={[...(lower?[{before:civilDate(lower)}]:[]),...(upper?[{after:civilDate(upper)}]:[])]}
          labels={{labelMonthDropdown:()=> 'Choisir le mois',labelYearDropdown:()=> 'Choisir l’année',labelPrevious:()=> 'Mois précédent',labelNext:()=> 'Mois suivant'}}
          className="flex justify-center" classNames={{caption_label:'hidden',caption:'flex justify-center pt-1 relative items-center px-10',caption_dropdowns:'flex items-center gap-2',months:'flex flex-col',month:'space-y-4 w-fit mx-auto'}}
          onSelect={date=>{if(!date)return;const day=civilKey(date);setDraft(formatDateFr(day));emit(day);setOpen(false);input.current?.focus();}}/>
      </PopoverContent>
    </Popover>
  </span>;
});
