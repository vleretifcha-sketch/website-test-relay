import type {CSSProperties} from 'react';
import {cn} from '@/lib/utils';
import './v2.css';

export type EtatAura = 'repos' | 'ecoute' | 'parle' | 'cherche';
/**
 * D921Y — aura de Léa (maquette `K.aura`) : un halo de couleur qui vit. Au repos elle est immobile (aucune animation sans fin hors
 * du direct) ; elle respire quand Léa écoute, bat et lance des ondes quand elle parle, tourne vite quand elle cherche.
 * Décorative : l’état est toujours dit à côté, en mots.
 */
export function Aura({taille = 40, etat = 'repos', className}: {taille?: number; etat?: EtatAura; className?: string}) {
  return <span aria-hidden="true" data-etat={etat} className={cn('v2-aura', etat, className)} style={{'--z': `${taille}px`} as CSSProperties}>
    <i className="r r1"/><i className="r r2"/><i className="h1"/><i className="co"/><i className="gl"/>
  </span>;
}
