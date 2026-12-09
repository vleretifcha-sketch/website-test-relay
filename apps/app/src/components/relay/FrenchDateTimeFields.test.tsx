import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {useState} from 'react';
import {afterEach,expect,it,vi} from 'vitest';
import {formatDateFr,parseDateFr,parseTime24} from '@/lib/frenchDateTime';
import {TimeField24,invalidTimeMessage} from './TimeField24';
import {DateFieldFr,invalidDateMessage} from './DateFieldFr';
afterEach(cleanup);

it('reads 24-hour times without AM/PM, only unambiguous forms while typing',()=>{
  expect(parseTime24('14:30')).toBe('14:30');expect(parseTime24('9h05')).toBe('09:05');expect(parseTime24('1430')).toBe('14:30');
  expect(parseTime24('930')).toBe('09:30');expect(parseTime24('9')).toBe('09:00');expect(parseTime24('14h')).toBe('14:00');expect(parseTime24('')).toBe('');
  expect(parseTime24('930',false)).toBeNull();expect(parseTime24('9',false)).toBeNull();expect(parseTime24('14h',false)).toBeNull();expect(parseTime24('9:30',false)).toBe('09:30');
  for(const wrong of ['24:00','12:60','2:30 PM','abc','14:3'])expect(parseTime24(wrong)).toBeNull();
});
it('reads French day/month/year dates and pasted ISO dates, rejecting impossible days',()=>{
  expect(parseDateFr('24/10/2026')).toBe('2026-10-24');expect(parseDateFr('4.3.2026')).toBe('2026-03-04');expect(parseDateFr('2026-10-24')).toBe('2026-10-24');
  expect(parseDateFr('24/10/26')).toBe('2026-10-24');expect(parseDateFr('24/10/26',false)).toBeNull();expect(parseDateFr('')).toBe('');
  for(const wrong of ['31/02/2026','10/24/2026','24/10','2026-13-01','00/01/2026'])expect(parseDateFr(wrong)).toBeNull();
  expect(formatDateFr('2026-10-24')).toBe('24/10/2026');expect(formatDateFr('')).toBe('');
});

function TimeHost({initial='',onValue}:{initial?:string;onValue:(value:string)=>void}){const [value,setValue]=useState(initial);
  return <form aria-label="Formulaire"><label>Heure de l’appel<TimeField24 value={value} onValueChange={next=>{setValue(next);onValue(next);}}/></label><button type="button" onClick={()=>setValue('08:15')}>Imposer</button><output aria-label="Valeur">{value}</output></form>;}
it('shows and returns HH:MM whatever the browser locale, keeps the typed draft and reformats on leaving',()=>{
  const onValue=vi.fn();render(<TimeHost initial="14:30" onValue={onValue}/>);
  const field=screen.getByLabelText('Heure de l’appel') as HTMLInputElement;
  expect(field).toHaveAttribute('type','text');expect(field).toHaveAttribute('inputmode','numeric');expect(field).toHaveValue('14:30');expect(field).toHaveAttribute('placeholder','HH:MM');
  fireEvent.change(field,{target:{value:'9'}});expect(field).toHaveValue('9');expect(onValue).toHaveBeenLastCalledWith('');
  fireEvent.change(field,{target:{value:'930'}});fireEvent.blur(field);expect(field).toHaveValue('09:30');expect(onValue).toHaveBeenLastCalledWith('09:30');
  fireEvent.change(field,{target:{value:'25:00'}});fireEvent.blur(field);expect(field).toHaveAttribute('aria-invalid','true');expect(field.validationMessage).toBe(invalidTimeMessage);
  expect(screen.getByLabelText('Valeur')).toHaveTextContent('');
  fireEvent.click(screen.getByRole('button',{name:'Imposer'}));expect(field).toHaveValue('08:15');expect(field).not.toHaveAttribute('aria-invalid');expect(field.validationMessage).toBe('');
});

function DateHost({initial='',min,max,onValue}:{initial?:string;min?:string;max?:string;onValue:(value:string)=>void}){const [value,setValue]=useState(initial);
  return <label>Date de l’appel<DateFieldFr className="rounded-xl border px-3" min={min} max={max} value={value} onValueChange={next=>{setValue(next);onValue(next);}}/></label>;}
it('shows dd/mm/yyyy, accepts typed French and pasted ISO dates and keeps the native value format',()=>{
  const onValue=vi.fn();render(<DateHost initial="2026-10-24" onValue={onValue}/>);
  const field=screen.getByLabelText('Date de l’appel') as HTMLInputElement;
  expect(field).toHaveAttribute('type','text');expect(field).toHaveValue('24/10/2026');expect(field).toHaveAttribute('placeholder','jj/mm/aaaa');
  fireEvent.change(field,{target:{value:'25/10/2026'}});expect(onValue).toHaveBeenLastCalledWith('2026-10-25');
  fireEvent.change(field,{target:{value:'2026-11-03'}});expect(onValue).toHaveBeenLastCalledWith('2026-11-03');fireEvent.blur(field);expect(field).toHaveValue('03/11/2026');
  fireEvent.change(field,{target:{value:'31/02/2026'}});fireEvent.blur(field);expect(onValue).toHaveBeenLastCalledWith('');expect(field).toHaveAttribute('aria-invalid','true');expect(field.validationMessage).toBe(invalidDateMessage);
});
it('respects min and max like the native field and picks a day from the French calendar',()=>{
  const onValue=vi.fn();render(<DateHost initial="2026-09-14" min="2026-09-10" max="2026-09-20" onValue={onValue}/>);
  const field=screen.getByLabelText('Date de l’appel') as HTMLInputElement;
  fireEvent.change(field,{target:{value:'01/09/2026'}});expect(field.validationMessage).toBe('Date attendue à partir du 10/09/2026.');
  fireEvent.change(field,{target:{value:'14/09/2026'}});expect(field.validationMessage).toBe('');
  fireEvent.click(screen.getByRole('button',{name:'Ouvrir le calendrier'}));
  const dialog=screen.getByRole('dialog');expect(within(dialog).getByRole('button',{name:'Choisir le mois',hidden:true})).toBeVisible();
  fireEvent.click(within(dialog).getByRole('gridcell',{name:'15',hidden:true}));expect(onValue).toHaveBeenLastCalledWith('2026-09-15');expect(field).toHaveValue('15/09/2026');
});
