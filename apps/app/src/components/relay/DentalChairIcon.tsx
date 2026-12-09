import type {SVGProps} from 'react';

/** D521Y : fauteuil de dentiste (appui-tête, dossier incliné, accoudoir, assise et repose-jambes, colonne et socle, bras et tête de lampe), dessiné comme les
 * icônes lucide (24 × 24, trait de 2, extrémités arrondies) pour s’aligner avec elles. Décoratif : le nom du fauteuil suit. */
export function DentalChairIcon({className, ...props}: SVGProps<SVGSVGElement>) {
 return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
  <path d="M3.5 5.2 6.4 4"/>
  <path d="M5 4.6 7.4 12.5"/>
  <path d="M7.4 12.5h7.6l4.5 3.5"/>
  <path d="M9 9.5h3.5"/>
  <path d="M11.5 12.5v6"/>
  <path d="M7.5 20.5h8"/>
  <path d="M13.5 2.5h4.5l1 3"/>
  <path d="M17.2 6.5a1.8 1.8 0 0 0 3.6 0z"/>
 </svg>;
}
