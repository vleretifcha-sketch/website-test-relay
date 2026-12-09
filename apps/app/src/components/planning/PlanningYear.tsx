import {cn} from '@/lib/utils';

/** Counts come only from the complete authorized annual aggregate. Undefined means unavailable. */
export function PlanningYear({year,today,disabled,onMonth,onDay,days}:{year:string;days?:readonly {date:string;count:number}[];today:string;disabled:boolean;onMonth:(date:string)=>void;onDay:(date:string)=>void}){
  if(!/^[0-9]{4}$/.test(year)||Number(year)<1)return <p role="alert">Choisissez une année entre 0001 et 9999.</p>;
  const counts=days===undefined?undefined:new Map(days.map(day=>[day.date,day.count]));
  return <section aria-label="Calendrier de l’année" className="rounded-2xl border bg-card">
    <p className="sr-only">Choisissez un mois ou une journée pour consulter ses rendez-vous.{counts&&' Les points indiquent les journées avec des rendez-vous dans vos filtres.'}</p>
    <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{Array.from({length:12},(_,index)=>{
      const prefix=`${year}-${String(index+1).padStart(2,'0')}`,first=`${prefix}-01`,date=new Date(`${first}T00:00:00Z`),offset=(date.getUTCDay()+6)%7;
      const monthName=new Intl.DateTimeFormat('fr-FR',{timeZone:'UTC',month:'long'}).format(date);
      const days=Array.from({length:31},(_,i)=>`${prefix}-${String(i+1).padStart(2,'0')}`).filter(value=>new Date(`${value}T00:00:00Z`).toISOString().slice(0,10)===value);
      return <div key={prefix} className="rounded-lg border p-2"><button type="button" disabled={disabled} className="mb-2 w-full text-left text-sm font-medium capitalize hover:text-primary" onClick={()=>onMonth(first)} aria-label={`Voir ${monthName} ${year}`}>{monthName}</button><div className="grid grid-cols-7 gap-0.5 text-center text-[10px] text-muted-foreground">{['L','M','M','J','V','S','D'].map((day,i)=><span key={i}>{day}</span>)}{Array.from({length:offset},(_,i)=><span key={`blank-${i}`}/>)}{days.map(day=>{const count=counts?.get(day)??0,isToday=day===today;return <button type="button" disabled={disabled} key={day} aria-current={isToday?'date':undefined} aria-label={`Voir la journée du ${day.slice(8)}/${day.slice(5,7)}/${year}${counts?` · ${count} rendez-vous`:''}${isToday?' · Aujourd’hui':''}`} className={cn('flex aspect-square flex-col items-center justify-center rounded text-[10px] hover:bg-muted',isToday&&'bg-primary text-primary-foreground')} onClick={()=>onDay(day)}><span className={cn(count>0&&!isToday&&'font-semibold text-foreground')}>{Number(day.slice(8))}</span>{counts&&count>0&&<span aria-hidden="true" className={cn('mt-0.5 h-1 w-1 rounded-full',isToday?'bg-primary-foreground':'bg-primary')}/>}</button>;})}</div></div>;
    })}</div>
  </section>;
}
