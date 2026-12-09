import type {CSSProperties} from 'react';
import {Check} from 'lucide-react';
import {cn} from '@/lib/utils';
import './v2.css';

export type Etape = {label: string; /** Ce que Léa a compris à cette étape. */ valeur?: string};
/**
 * D921Y — étapes d’un appel (maquette `K.etapes`) : accueil, identité, motif, créneau, accord… et, sous chaque étape franchie, ce
 * que Léa a compris. `courant` : l’étape en cours (les précédentes sont faites). `direct` : l’étape en cours bat doucement ;
 * `joue` : les valeurs comprises apparaissent l’une après l’autre à l’arrivée.
 */
export function Etapes({etapes, courant, direct = false, joue = false, label = 'Étapes de l’appel', className}: {etapes: Etape[]; courant: number; direct?: boolean; joue?: boolean; label?: string; className?: string}) {
  return <ol aria-label={label} className={cn('v2-etapes', direct && 'direct', joue && 'joue', className)}>
    {etapes.map((etape, k) => {
      const fait = k < courant, enCours = k === courant;
      return <li key={`${k}-${etape.label}`} className={cn(fait && 'done', enCours && 'on')} aria-current={enCours ? 'step' : undefined} style={{'--k': k} as CSSProperties}>
        <i aria-hidden="true">{fait && <Check/>}</i>
        <b>{etape.label}{fait && <span className="v2-sr"> (fait)</span>}</b>
        <small title={etape.valeur || undefined}>{etape.valeur || ' '}</small>
      </li>;
    })}
  </ol>;
}
