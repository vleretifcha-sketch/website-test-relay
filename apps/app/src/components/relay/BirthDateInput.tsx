import {useEffect, useId, useState, type ChangeEvent} from 'react';
import {isCivilDate} from '@/api/patientIdentity';
import {cn} from '@/lib/utils';
import {FieldError, invalidControlClass} from './requiredFields';

const toText = (value: string | null | undefined) => value && isCivilDate(value) ? value.split('-').reverse().join('/') : '';
const today = () => {const now = new Date(); return `${String(now.getFullYear()).padStart(4, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;};

/** Chiffres saisis → « JJ/MM/AAAA », barres ajoutées dès qu’un segment est complet (avance automatique). */
function mask(raw: string, forward: boolean) {
 const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
 if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
 let digits = raw.replace(/\D/g, '');
 // Un premier chiffre impossible (jour > 3, mois > 1) est complété d’un zéro et passe au segment suivant.
 if (forward && digits.length === 1 && Number(digits) > 3) digits = `0${digits}`;
 if (forward && digits.length === 3 && Number(digits[2]) > 1) digits = `${digits.slice(0, 2)}0${digits[2]}`;
 digits = digits.slice(0, 8);
 const day = digits.slice(0, 2), month = digits.slice(2, 4), year = digits.slice(4);
 let text = day;
 if (digits.length > 2 || (forward && digits.length === 2)) text += `/${month}`;
 if (digits.length > 4 || (forward && digits.length === 4)) text += `/${year}`;
 return text;
}
/** Valeur transmise : ISO complet (validé ensuite par la commande), saisie partielle telle quelle, null si vide. */
function parse(text: string): string | null {
 const digits = text.replace(/\D/g, '');
 if (!digits) return null;
 if (digits.length < 8) return text;
 return `${digits.slice(4, 8)}-${digits.slice(2, 4)}-${digits.slice(0, 2)}`;
}
function problem(text: string): string {
 const value = parse(text);
 if (!value) return '';
 if (!isCivilDate(value)) return text.replace(/\D/g, '').length < 8 ? '' : 'Date invalide : vérifiez le jour, le mois et l’année.';
 if (value < '1900-01-01') return 'Année invalide : saisissez une année à partir de 1900.';
 if (value > today()) return 'Cette date est dans le futur.';
 return '';
}

/** D485Y : date de naissance saisie au clavier (JJ/MM/AAAA, pavé numérique sur mobile), validée par isCivilDate.
 *  Sans remplissage automatique : le champ décrit un patient, pas la personne connectée. */
export function BirthDateInput({label = 'Date de naissance', value, onChange, disabled = false, className, labelClassName, inputClassName, hint, error: invalid}: {
 label?: string; value: string | null | undefined; onChange: (value: string | null) => void; disabled?: boolean;
 className?: string; labelClassName?: string; inputClassName?: string; hint?: string;
 /** D862Y : problème relevé à l’enregistrement ; le message propre à la saisie en cours reste prioritaire. */
 error?: string;
}) {
 const id = useId(), [text, setText] = useState(() => toText(value)), [touched, setTouched] = useState(false);
 // Valeur remplacée de l’extérieur (brouillon relu ou retiré) : le champ suit sans écraser une saisie en cours.
 useEffect(() => {
  if (value && isCivilDate(value)) {if (parse(text) !== value) setText(toText(value));}
  else if (!value && text) setText('');
 // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [value]);
 const change = (event: ChangeEvent<HTMLInputElement>) => {
  const next = mask(event.target.value, event.target.value.length > text.length);
  setText(next); onChange(parse(next));
 };
 const message = touched || text.replace(/\D/g, '').length === 8 ? problem(text) : '';
 const partial = touched && !!text && text.replace(/\D/g, '').length < 8;
 const error = message || (partial ? 'Date incomplète : saisissez JJ/MM/AAAA.' : '') || invalid || '';
 return <div className={cn('grid min-w-0 gap-1.5', className)}>
  <label htmlFor={id} className={cn('text-sm font-medium', labelClassName)}>{label}</label>
  <input id={id} type="text" inputMode="numeric" autoComplete="off" placeholder="JJ/MM/AAAA" maxLength={10} disabled={disabled} value={text}
   aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}-note` : undefined}
   className={cn('h-11 w-full rounded-xl border border-input bg-card px-3 text-sm tabular-nums tracking-wide shadow-xs outline-none transition-colors placeholder:tracking-normal placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60', invalidControlClass, inputClassName)}
   onChange={change} onBlur={() => setTouched(true)}/>
  {error ? <FieldError id={`${id}-note`}>{error}</FieldError> : hint ? <p id={`${id}-note`} className="text-xs text-muted-foreground">{hint}</p> : null}
 </div>;
}
