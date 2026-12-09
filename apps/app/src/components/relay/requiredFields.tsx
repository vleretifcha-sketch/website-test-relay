import {Fragment, type ReactNode} from 'react';
import {CircleAlert} from 'lucide-react';
import {cn} from '@/lib/utils';

/* D862Y : convention commune des champs obligatoires (demande de Yaniss du 2 novembre 2026, valable pour tous les formulaires).
 * - Avant l’enregistrement : étoile rouge sur le libellé, posée en pseudo-élément à texte alternatif vide (« '*' / '' ») — visible,
 *   absente du nom accessible, qui reste le nom exact du champ ; les champs de saisie portent aria-required.
 * - À l’enregistrement : chaque champ manquant ou invalide passe en rouge (aria-invalid sur une saisie, data-invalid sur un
 *   déclencheur de menu ou de date), avec un message court sous le champ, puis le premier est amené à l’écran et reçoit le focus.
 *   Les erreurs suivent ensuite la saisie : celle d’un champ disparaît dès qu’il est corrigé. */

/** Étoile rouge après le libellé ; hors du nom accessible. */
export const requiredLabelClass="after:ml-0.5 after:font-semibold after:text-destructive after:content-['*'_/_'']";

/** Bordure et anneau rouges d’un champ à corriger, portés par aria-invalid (saisie) ou data-invalid (bouton déclencheur). */
export const invalidControlClass='aria-[invalid=true]:border-destructive aria-[invalid=true]:bg-destructive/[0.04] aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-destructive/15 aria-[invalid=true]:focus-visible:border-destructive aria-[invalid=true]:focus-visible:ring-destructive/30 data-[invalid=true]:border-destructive data-[invalid=true]:bg-destructive/[0.04] data-[invalid=true]:ring-2 data-[invalid=true]:ring-destructive/15 data-[invalid=true]:hover:border-destructive data-[invalid=true]:focus-visible:border-destructive data-[invalid=true]:focus-visible:ring-destructive/30';

/** Message sous un champ à corriger, relié au champ par aria-describedby. */
export function FieldError({id,children,className}:{id:string;children:ReactNode;className?:string}){
  return <p id={id} className={cn('relay-rise flex min-w-0 items-start gap-1.5 text-xs font-medium text-destructive',className)}><CircleAlert size={13} aria-hidden="true" className="mt-px shrink-0"/><span className="min-w-0 break-words">{children}</span></p>;
}

/** Légende discrète de l’étoile. Les lecteurs d’écran reçoivent l’information par aria-required ou la description du champ. */
export function RequiredLegend({className}:{className?:string}){
  return <p aria-hidden="true" className={cn('text-xs text-muted-foreground',className)}><span className="font-semibold text-destructive">*</span> obligatoire</p>;
}

/** Récapitulatif près du bouton d’enregistrement : les libellés des champs à reprendre, dans l’ordre du formulaire. */
export function ValidationSummary({labels,className}:{labels:string[];className?:string}){
  if(!labels.length)return null;
  return <div role="alert" className={cn('relay-rise flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/[0.06] px-3 py-2 text-sm text-foreground',className)}>
    <CircleAlert size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-destructive"/>
    {/* D1065Y — avant : « Espace du patient, Nom du / patient. », un mot seul sur la dernière ligne ; après : chaque libellé reste d’un
        tenant (il passe entier à la ligne) ; pourquoi : troisième relecture (nouveau patient, 390). Le texte lu ne change pas. */}
    <p className="min-w-0 break-words text-pretty"><span className="font-semibold">À vérifier :</span> {labels.map((label,i)=><Fragment key={i}>{i>0&&', '}<span className="whitespace-nowrap">{label}{i===labels.length-1&&'.'}</span></Fragment>)}</p>
  </div>;
}
