import {useId, type CSSProperties} from 'react';
import {cn} from '@/lib/utils';
import './v2.css';

const W = 240;
const ligne = (mid: number, a: number, f: number, ph: number) => {
  let d = '';
  for (let x = 0; x <= W * 2; x += 3) d += `${x ? 'L' : 'M'}${x} ${(mid + a * Math.sin(6.283 * f * x / W + ph) * (.55 + .45 * Math.sin(6.283 * x / W + ph * 2))).toFixed(1)}`;
  return d;
};
/**
 * D921Y — ondes (maquette `K.ondes`) : trois lignes fines qui défilent, « la voix est là », en très peu de place. Pour le direct
 * seulement ; décoratives (le direct est dit en mots à côté). Immobiles avec « réduire les animations ».
 */
export function Ondes({hauteur = 28, largeur, epaisseur = 1.8, className}: {hauteur?: number; largeur?: number; epaisseur?: number; className?: string}) {
  const id = `v2od${useId().replace(/[^a-zA-Z0-9]/g, '')}`, mid = hauteur / 2;
  const couche = (a: number, f: number, ph: number, opacite: number, duree: number) => <div className="v2-od-l" style={{animationDuration: `${duree}s`, opacity: opacite}}>
    <svg viewBox={`0 0 ${W * 2} ${hauteur}`} preserveAspectRatio="none" focusable="false"><path d={ligne(mid, a, f, ph)} fill="none" stroke={`url(#${id})`} strokeWidth={epaisseur} strokeLinecap="round" vectorEffect="non-scaling-stroke"/></svg>
  </div>;
  return <div aria-hidden="true" className={cn('v2-ondes', className)} style={{'--oh': `${hauteur}px`, width: largeur} as CSSProperties}>
    <svg width="0" height="0" style={{position: 'absolute'}} focusable="false"><defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2={W * 2}><stop offset="0" style={{stopColor: 'hsl(var(--rb-1))'}}/><stop offset=".5" style={{stopColor: 'hsl(var(--rb-2))'}}/><stop offset="1" style={{stopColor: 'hsl(var(--rb-1))'}}/></linearGradient></defs></svg>
    {couche(mid * .82, 3, 0, 1, 5)}{couche(mid * .56, 5, 1.3, .55, 3.6)}{couche(mid * .38, 2, 2.4, .35, 7)}
  </div>;
}
