import {forwardRef,useEffect,useImperativeHandle,useRef,useState,type InputHTMLAttributes} from 'react';
import {parseTime24} from '@/lib/frenchDateTime';

type NativeProps=Omit<InputHTMLAttributes<HTMLInputElement>,'type'|'value'|'defaultValue'|'onChange'|'min'|'max'|'step'|'pattern'>;
export type TimeField24Props=NativeProps&{value:string;onValueChange:(value:string)=>void;min?:string;max?:string;step?:number|string};

export const invalidTimeMessage='Heure attendue au format 24 h, par exemple 14:30.';

/** D740Y : heure en 24 h (« 14:30 »), quels que soient la langue du navigateur et le réglage 12 h du système.
 * Même valeur que l’ancien champ natif (« HH:MM », '' tant que la saisie est incomplète) ; « 1430 » ou « 14h30 » sont acceptés
 * et remis en forme à la sortie du champ. Une saisie invalide bloque l’envoi du formulaire comme un champ natif. */
export const TimeField24=forwardRef<HTMLInputElement,TimeField24Props>(function TimeField24({value,onValueChange,min,max,step:_step,onBlur,placeholder='HH:MM',...props},ref){
  const input=useRef<HTMLInputElement>(null);useImperativeHandle(ref,()=>input.current as HTMLInputElement);
  const [draft,setDraft]=useState(value),emitted=useRef(value);
  // Une valeur imposée par le parent (réinitialisation, préremplissage) remplace la saisie ; l’écho de notre propre valeur, non.
  useEffect(()=>{if(value!==emitted.current){emitted.current=value;setDraft(value);}},[value]);
  const outOfRange=(time:string)=>!!time&&((!!min&&time<min)||(!!max&&time>max));
  const parsed=parseTime24(draft),invalid=parsed===null||outOfRange(parsed??'');
  useEffect(()=>{input.current?.setCustomValidity(parsed===null?invalidTimeMessage:outOfRange(parsed)?`Heure attendue entre ${min??'00:00'} et ${max??'23:59'}.`:'');});
  const emit=(next:string)=>{if(next!==emitted.current){emitted.current=next;onValueChange(next);}};
  return <input ref={input} {...props} type="text" inputMode="numeric" autoComplete="off" spellCheck={false} maxLength={5} placeholder={placeholder} value={draft}
    aria-invalid={props['aria-invalid']??(invalid&&draft.trim()!==''?true:undefined)}
    onChange={event=>{const text=event.target.value;setDraft(text);emit(parseTime24(text,false)??'');}}
    onBlur={event=>{const time=parseTime24(draft);if(time!==null){setDraft(time);emit(time);}onBlur?.(event);}}/>;
});
