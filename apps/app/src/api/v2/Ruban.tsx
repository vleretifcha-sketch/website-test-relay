import {useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent} from 'react';
import type {TranscriptMessage} from '@/lib/normalizeTranscript';
import type {ImportantCallMoment} from '@/lib/importantCallMoment';
import {cn} from '@/lib/utils';
import type {ChannelActivity} from '../waveformSignal';
import type {VoiceLayout} from '../voiceLayout';
import {useMouvementReduit} from './mouvement';
import {courbe, jouer} from './mouvementListe';
import {cheminLisse, dureeLisible, graduations, horloge, libelleCourt, partDeParole, rangerReperes, repereActif, repereDepuisMoment, reperesDepuisMarqueurs, toursAppel, volume, type Repere, type Tour} from './voixDonnees';
import './v2.css';

const W = 640;
/** Au-delà de ce pas (secondes), la lecture a sauté ; en deçà, elle avance (au plus 0,5 s par pas à 2×). */
const SAUT = 1.2;

export type RubanProps = {
  /** Durée de l’appel, en secondes (comme `AudioWaveform`). */
  duration: number;
  /** Transcription horodatée (D372Y) : qui parle et quand. */
  transcript?: TranscriptMessage[];
  /** Activité des deux canaux d’un enregistrement stéréo (`channelActivity`) et sa disposition (`layoutFromTranscript`). */
  activity?: ChannelActivity[];
  layout?: VoiceLayout;
  /** Pics de `audioPeaks` : l’enveloppe réelle de l’enregistrement. Sans eux, l’enveloppe est stylisée. */
  peaks?: number[];
  /** Prises de parole déjà calculées, en fractions (démonstrations) ; prioritaires sur les formes ci-dessus. */
  tours?: {appelant: Tour[]; agent: Tour[]};
  callerName?: string | null;
  /** Nom réglé de l’agent (jamais écrit en dur dans une page). */
  agentName?: string;
  /** Position de lecture en secondes ; avec `onSeek`, le ruban devient un curseur (clic, glisser, clavier). */
  time?: number;
  onSeek?: (seconds: number) => void;
  /** En direct : le ruban défile jusqu’à « maintenant ». */
  live?: boolean;
  /** Repères de l’enregistrement (`RelayAudioMarker`), moment important (D485Y) et moments ajoutés par la page. */
  markers?: {id: string; startMs: number; text: string; archived?: boolean}[];
  important?: ImportantCallMoment | null;
  reperes?: Repere[];
  /** Axe du temps : graduations calculées (true) ou libellés fournis. */
  axe?: boolean | string[];
  /** « dunes » (par défaut) ou « traits » (variante fine, pour une petite place). */
  variante?: 'dunes' | 'traits';
  hauteur?: number;
  /** Noms des voix à gauche (par défaut). */
  noms?: boolean;
  /** D983Y : quand la lecture saute (repère, chapitre, clic, clavier), la tête et la partie lue glissent jusqu’au nouvel instant (440 ms). */
  glisse?: boolean;
  className?: string;
};

/**
 * D921Y — ruban à deux voix (maquette `K.ruban`, validé par Yaniss le 12 novembre 2026) : l’appelant au-dessus de la ligne,
 * Léa en dessous. On lit qui parle, quand, combien de temps et les chevauchements ; les repères sont épinglés au-dessus
 * (deux niveaux, alignés sur leur tige près des bords) ; la partie déjà écoutée est pleine, le reste atténué.
 */
export function Ruban({duration, transcript, activity, layout, peaks, tours: donnes, callerName, agentName = 'Léa', time, onSeek, live = false, markers, important, reperes, axe, variante = 'dunes', hauteur, noms = true, glisse = false, className}: RubanProps) {
  const reduit = useMouvementReduit();
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const zone = useRef<HTMLDivElement>(null);
  const [largeur, setLargeur] = useState(W);
  useEffect(() => {
    const el = zone.current;
    if (!el || typeof ResizeObserver !== 'function') return;
    const suivre = () => {if (el.clientWidth > 0) setLargeur(el.clientWidth);};
    const obs = new ResizeObserver(suivre);
    obs.observe(el);
    suivre();
    return () => obs.disconnect();
  }, []);

  const tours = useMemo(() => donnes ? {...donnes, nommees: true} : toursAppel({transcript, activity, layout, duration}), [donnes, transcript, activity, layout, duration]);
  const H = hauteur ?? 84, mid = H / 2, amp = mid - 3;
  const nomHaut = tours && !tours.nommees ? 'Voix 1' : callerName || 'Appelant', nomBas = tours && !tours.nommees ? 'Voix 2' : agentName;
  const mono = !tours && !!peaks && peaks.length > 1;

  const corps = useMemo(() => {
    if (!tours) {
      if (!mono) return null;
      const n = 160, pts = (dir: number) => (peaks as number[]).map((v, k) => [k / ((peaks as number[]).length - 1) * W, mid + dir * (1 + v * amp * .66)] as const);
      return {mono: `${cheminLisse(pts(-1))}L${W} ${mid}L0 ${mid}Z${cheminLisse(pts(1))}L${W} ${mid}L0 ${mid}Z`, n};
    }
    if (variante === 'traits') {
      const pas = 5, m = Math.floor(W / pas), va = volume(m, tours.appelant, peaks), vl = volume(m, tours.agent, peaks);
      const seg = (v: number[], dir: number) => v.map((x, k) => x > .02 ? `M${(k * pas + pas / 2).toFixed(1)} ${mid + dir * 2.5}V${(mid + dir * (2.5 + x * (amp - 2.5))).toFixed(1)}` : '').join('');
      return {traitsA: seg(va, -1), traitsL: seg(vl, 1)};
    }
    const n = 160, forme = (liste: Tour[], dir: number, k: number) => `${cheminLisse(volume(n, liste, peaks).map((x, q) => [q / n * W, mid + dir * (1 + x * amp * k)] as const))}L${W} ${mid + dir}L0 ${mid + dir}Z`;
    return {fondA: forme(tours.appelant, -1, 1), fondL: forme(tours.agent, 1, 1), a: forme(tours.appelant, -1, .66), l: forme(tours.agent, 1, .66)};
  }, [tours, mono, peaks, variante, mid, amp]);

  const tousReperes = useMemo(() => [...reperesDepuisMarqueurs(markers), ...repereDepuisMoment(important), ...(reperes ?? [])], [markers, important, reperes]);
  const at = !live && time != null && duration > 0 ? Math.max(0, Math.min(1, time / duration)) : null;
  const places = useMemo(() => live ? [] : rangerReperes(tousReperes, duration, largeur), [live, tousReperes, duration, largeur]);
  // Le repère que la tête touche se calcule à part : le rangement ne bouge pas pendant la lecture.
  const actifId = at == null ? null : repereActif(places, time as number, duration, largeur);
  const ranges = places.map(r => ({...r, actif: r.id === actifId}));
  const actif = ranges.find(r => r.actif);
  const haut = ranges.some(r => r.niveau === 2 && r.forme !== 'point');
  const ticks = axe === true ? graduations(duration) : Array.isArray(axe) ? axe : null;
  const part = tours ? partDeParole(tours) : null;
  const resume = !tours ? (mono ? `Enregistrement de ${dureeLisible(duration)}, voix non séparées` : `Aucune voix détectée sur ${dureeLisible(duration)}`)
    : `${live ? 'Appel en cours' : `Appel de ${dureeLisible(duration)}`} : ${nomHaut} ${part!.appelant} %, ${nomBas} ${part!.agent} %`;

  // La lecture avance par petits pas (rien ne glisse) ; un saut part d’où la tête se voit, même si un saut précédent n’est pas fini.
  const tete = useRef<HTMLElement>(null), lue = useRef<SVGRectElement>(null), tenu = useRef(false), tire = useRef(false), depart = useRef(0), lu = useRef({time, duration, at}), vol = useRef<{ecart: number; anims: Animation[]} | null>(null);
  useLayoutEffect(() => {
    const avant = lu.current; lu.current = {time, duration, at};
    if (!glisse || at === null || avant.at === null || avant.duration !== duration) return;
    const arreter = () => {vol.current?.anims.forEach(a => a.cancel()); vol.current = null;};
    if (tire.current) {arreter(); return;} // la tête suit le doigt
    if (Math.abs((time as number) - (avant.time as number)) < SAUT) return;
    const reste = vol.current ? vol.current.ecart * (1 - (vol.current.anims[0]?.effect?.getComputedTiming().progress ?? 1)) : 0;
    const ecart = avant.at + reste - at, reglage = {duration: 440, delay: 60, easing: courbe.vif(), fill: 'backwards' as const};
    arreter();
    const bouge = (el: Element | null, large: number) => el && jouer(el, [{transform: `translateX(${(ecart * large).toFixed(1)}px)`}, {transform: 'none'}], reglage);
    const anims = [bouge(tete.current, zone.current?.clientWidth || largeur), bouge(lue.current, W)].filter((a): a is Animation => !!a);
    vol.current = anims.length ? {ecart, anims} : null;
  }, [time, duration, at, glisse, largeur]);

  const grad = `v2rb${id}`;
  const dessin = (suffixe: string) => <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={grad + suffixe} gradientUnits="userSpaceOnUse" x1="0" x2={W} y1="0" y2="0"><stop offset="0" style={{stopColor: 'hsl(var(--rb-1))'}}/><stop offset="1" style={{stopColor: 'hsl(var(--rb-2))'}}/></linearGradient>
      {at != null && <clipPath id={`${grad}${suffixe}c`}>{glisse ? <rect ref={lue} x={((at - 1) * W).toFixed(1)} width={W} height={H}/> : <rect width={(at * W).toFixed(1)} height={H}/>}</clipPath>}
    </defs>
    {at != null ? <><g opacity=".32">{formes(suffixe)}</g><g clipPath={`url(#${grad}${suffixe}c)`}>{formes(suffixe)}</g></> : formes(suffixe)}
  </svg>;
  function formes(suffixe: string) {
    if (!corps) return null;
    const g = `url(#${grad}${suffixe})`;
    if ('mono' in corps) return <path d={corps.mono} className="v2-rb-mono" opacity=".7"/>;
    if ('traitsA' in corps) return <><path d={corps.traitsA} className="v2-rb-tr v2-rb-tr-a"/><path d={corps.traitsL} stroke={g} className="v2-rb-tr"/></>;
    return <><path d={corps.fondA} className="v2-rb-du-a" opacity=".28"/><path d={corps.fondL} fill={g} opacity=".28"/><path d={corps.a} className="v2-rb-du-a"/><path d={corps.l} fill={g}/></>;
  }

  const curseur = !live && !!onSeek && duration > 0;
  const vers = (clientX: number, el: HTMLElement) => {
    const box = el.getBoundingClientRect();
    if (box.width > 0) onSeek?.(Math.max(0, Math.min(1, (clientX - box.left) / box.width)) * duration);
  };
  const clavier = (event: KeyboardEvent<HTMLDivElement>) => {
    const t = time ?? 0, pas = {ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -15, PageUp: 15} as Record<string, number>;
    const cible = event.key === 'Home' ? 0 : event.key === 'End' ? duration : pas[event.key] !== undefined ? t + pas[event.key] : null;
    if (cible === null) return;
    event.preventDefault();
    onSeek?.(Math.max(0, Math.min(duration, cible)));
  };
  const fige = live && reduit;
  const style = {'--rh': `${H}px`} as CSSProperties;

  return <div role={curseur || ranges.length ? 'group' : 'img'} aria-label={tours && !peaks?.length ? `${resume} · Prises de parole, amplitude non mesurée` : resume} title={tours && !peaks?.length ? 'Prises de parole · amplitude non mesurée' : undefined} style={style}
    className={cn('v2-ruban', live && 'live', fige && 'fige', ranges.length > 0 && 'pins', haut && 'pins2', !noms && 'sans', ticks && 'axe', !corps && 'vide', className)}>
    {noms && <><em className="na" aria-hidden="true">{nomHaut}</em><em className="nl" aria-hidden="true">{nomBas}</em></>}
    <div ref={zone} className="v2-rb-z" data-vide={!corps ? 'Aucune voix détectée' : undefined}>
      {ranges.map(r => {
        const nom = `${r.label}, à ${horloge(r.t)}`;
        const visible = r.forme === 'etiquette' ? libelleCourt(r.label) : r.forme === 'pastille' ? String(r.numero) : '';
        const bulle = r.detail ?? (r.forme !== 'etiquette' || r.label.length > 28 ? r.label : undefined);
        return <span key={r.id} data-forme={r.forme} className={cn('v2-pin', r.ton, r.forme !== 'etiquette' && r.forme, r.niveau === 2 && r.forme !== 'point' && 'haut', r.cote !== 'c' && r.cote, r.serre && 'serre', r.actif && 'actif')} style={{left: `${(r.debut / largeur * 100).toFixed(3)}%`, '--tige': `${r.tige.toFixed(1)}px`} as CSSProperties}>
          {onSeek ? <button type="button" title={bulle} aria-label={`Écouter : ${nom}`} onClick={() => onSeek(r.t)}>{visible}</button>
            : <b title={bulle}><span aria-hidden="true">{visible}</span><span className="v2-sr">{nom}</span></b>}
        </span>;
      })}
      <div className="v2-rb-v">{live ? <div className="v2-rb-t">{dessin('a')}{!fige && dessin('b')}</div> : dessin('a')}</div>
      {at != null && <i ref={tete} className={cn('v2-rb-h', actif && (actif.forme === 'point' ? 'verspoint' : actif.niveau === 2 ? 'vers2' : 'vers1'))} aria-hidden="true" style={{left: `${(at * 100).toFixed(2)}%`}}/>}
      {live && <i className="v2-rb-now" aria-hidden="true"/>}
      {curseur && <div className="v2-rb-curseur" role="slider" tabIndex={0} aria-label="Position dans l’appel" aria-valuemin={0} aria-valuemax={Math.round(duration)} aria-valuenow={Math.round(time ?? 0)}
        aria-valuetext={`${horloge(time ?? 0)} sur ${horloge(duration)}`} onKeyDown={clavier}
        onPointerDown={(event: PointerEvent<HTMLDivElement>) => {tenu.current = true; tire.current = false; depart.current = event.clientX; event.currentTarget.setPointerCapture?.(event.pointerId); vers(event.clientX, event.currentTarget);}}
        onPointerMove={(event: PointerEvent<HTMLDivElement>) => {if (tenu.current) {if (Math.abs(event.clientX - depart.current) > 3) tire.current = true; vers(event.clientX, event.currentTarget);}}}
        onPointerUp={() => {tenu.current = false; tire.current = false;}} onPointerCancel={() => {tenu.current = false; tire.current = false;}}/>}
      {ticks && <div className="v2-rb-x" aria-hidden="true">{ticks.map((t, k) => <span key={k}>{t}</span>)}</div>}
    </div>
  </div>;
}
