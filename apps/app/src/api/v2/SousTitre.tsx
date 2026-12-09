import type {CSSProperties} from 'react';
import {cn} from '@/lib/utils';
import {useMouvementReduit} from './mouvement';
import './v2.css';

/**
 * D921Y — sous-titre en direct (maquette `K.soustitre`) : qui parle, et la phrase en cours, mot après mot. En direct, un curseur
 * clignote et la phrase est annoncée poliment aux lecteurs d’écran. Avec « réduire les animations », la phrase s’affiche entière.
 */
export function SousTitre({qui, texte, direct = false, delai = 900, className}: {qui: string; texte: string; direct?: boolean; /** Attente avant le premier mot (ms). */ delai?: number; className?: string}) {
  const reduit = useMouvementReduit();
  const mots = texte.split(/\s+/).filter(Boolean);
  return <div className={cn('v2-stt', !reduit && 'joue', direct && 'direct', className)} style={{'--t0': `${delai}ms`} as CSSProperties} aria-live={direct ? 'polite' : undefined}>
    <small>{qui}</small>
    <p className="v2-stt-texte">{reduit ? texte : mots.map((mot, w) => <span key={w} style={{'--w': w} as CSSProperties}>{mot}{w < mots.length - 1 ? ' ' : ''}</span>)}{direct && <i className="v2-caret" aria-hidden="true"/>}</p>
  </div>;
}
