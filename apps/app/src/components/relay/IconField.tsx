import type {ReactNode} from 'react';
import {cn} from '@/lib/utils';

/* D864Y : « Icône devant, sans libellé » — consigne de Yaniss du 3 novembre 2026, devenue le même jour la norme de toute
 * l’application, fiche patient comprise. Fichier commun à D862Y et D864Y, identique octet pour octet des deux côtés.
 * Contrat :
 * - l’icône précède la case et remplace le libellé visible ; le libellé reste le nom accessible du champ, fourni par
 *   l’appelant (texte `sr-only` dans le <label>, `aria-label` ou `aria-labelledby`), et sert de texte indicatif si possible ;
 * - `label` est l’infobulle de l’icône (le nom du champ, éventuellement complété) ;
 * - `required` pose l’étoile rouge contre l’icône, décorative, hors du nom accessible ; l’appelant garde `aria-required` ;
 * - le rouge vient du contrôle (`aria-invalid` ou `data-invalid`, convention `invalidControlClass`) : l’icône le suit
 *   d’elle-même, sans prop ;
 * - l’icône est centrée sur une case `h-11` posée en `mt-1` ; `iconClassName` corrige un autre alignement. */

/** Masque le libellé interne d’un menu (`MenuSelect`) tout en le gardant dans le DOM. */
export const hiddenMenuLabel='[&_.relay-menu-select>p]:sr-only';

/** Champ précédé de son icône ; `label` sert d’infobulle, `required` ajoute l’étoile rouge. */
export function IconField({icon,label,required=false,className,iconClassName,children}:{icon:ReactNode;label:string;required?:boolean;className?:string;iconClassName?:string;children:ReactNode}){
  return <div className={cn('flex min-w-0 items-start gap-2',hiddenMenuLabel,'[&:has([aria-invalid=true])>[data-field-icon]]:text-destructive [&:has([data-invalid=true])>[data-field-icon]]:text-destructive',className)}>
    <span data-field-icon="" title={label} aria-hidden="true" className={cn('relative mt-1 grid h-11 w-8 shrink-0 place-items-center text-muted-foreground transition-colors [&_svg]:size-[18px]',iconClassName)}>
      {icon}{required&&<span className="absolute right-0 top-1.5 text-xs font-semibold leading-none text-destructive">*</span>}
    </span>
    <div className="min-w-0 flex-1">{children}</div>
  </div>;
}
