import {Fragment, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode} from 'react';
import {cn} from '@/lib/utils';
import {entree} from './mouvement';
import './v2.css';

/** Rôle d’une colonne quand le tableau se réorganise en lignes empilées (téléphone). */
export type RoleTel = 'titre' | 'infos' | 'droite' | 'gestes' | 'absent';
export type Colonne = {
  titre: ReactNode; /** Piste de grille (« 120px », « minmax(0,1.3fr) »). */ largeur: string; fin?: boolean;
  /** Au téléphone : `titre` (ligne du haut, en gras), `infos` (ligne d’infos, jointe par « · »), `droite` (repère à droite),
   *  `gestes` (gestes de la ligne, 44 px) ou `absent`. Par défaut : la première colonne est le titre, une dernière colonne sans titre
   *  porte les gestes, les autres vont dans la ligne d’infos. */
  tel?: RoleTel;
};
export type LigneTableau = {cle: string; cellules: ReactNode[]; /** Ouvre la fiche : toute la ligne est cliquable. */ onOuvrir?: () => void; /** Nom du geste d’ouverture (« Ouvrir Camille Modèle »). */ libelle?: string; pale?: boolean;
  /** Avec `ligneBouton` : attributs du bouton de la ligne (description `aria-describedby`, `disabled`, `data-*`, classe…). */
  bouton?: ButtonHTMLAttributes<HTMLButtonElement> & {[cle: `data-${string}`]: string | undefined}};
export type GroupeTableau = {cle: string; groupe: ReactNode};

const vide = (x: ReactNode) => x === null || x === undefined || x === false || x === '';
const roleDe = (colonnes: Colonne[], k: number): RoleTel => colonnes[k].tel ?? (k === 0 ? 'titre' : k === colonnes.length - 1 && vide(colonnes[k].titre) ? 'gestes' : 'infos');

/**
 * D923Y — tableau à colonnes alignées (maquette `C.tb`) : chaque ligne suit les mêmes colonnes ; une ligne peut s’ouvrir d’un clic
 * (le nom reste un bouton, les gestes de la ligne restent au-dessus) ; titres de groupe ; ligne choisie surlignée.
 * Jamais coupé : sous sa largeur utile (`largeurMin`), il se réorganise en lignes empilées comme la liste des patients au téléphone
 * de la maquette — le titre en gras, une ligne d’infos qui passe à la ligne, un repère à droite, les gestes à 44 px — sans aucun
 * défilement de côté. `mode` force l’une des deux formes (une colonne étroite au bureau, par exemple).
 * Les lignes entrent en cascade (42 ms, 12 rangs au plus).
 */
export function TableauAligne({label, colonnes, lignes, selection, largeurMin = 640, vide: texteVide = 'Rien à afficher.', mode = 'auto', ligneBouton = false, className}: {
  label: string; colonnes: Colonne[]; lignes: (LigneTableau | GroupeTableau)[]; selection?: string; largeurMin?: number; vide?: ReactNode;
  mode?: 'auto' | 'tableau' | 'empile';
  /** Chaque ligne est un seul bouton (liste nommée de boutons) : voir `LignesBoutons`. */ ligneBouton?: boolean; className?: string;
}) {
  const cadre = useRef<HTMLDivElement>(null), [etroit, setEtroit] = useState(false);
  useLayoutEffect(() => {
    const el = cadre.current;
    if (!el || mode !== 'auto') return;
    const lire = () => setEtroit(el.clientWidth > 0 && el.clientWidth < largeurMin);
    lire();
    if (typeof ResizeObserver !== 'function') return;
    const obs = new ResizeObserver(lire); obs.observe(el);
    return () => obs.disconnect();
  }, [largeurMin, mode]);
  const empile = mode === 'empile' || (mode === 'auto' && etroit);
  let rang = 0;
  if (ligneBouton) return <div ref={cadre} className={cn('v2-tb-cadre', className)} data-mode={empile ? 'empile' : 'tableau'}><LignesBoutons label={label} colonnes={colonnes} lignes={lignes} selection={selection} empile={empile} vide={texteVide}/></div>;

  if (empile) {
    const roles = colonnes.map((_, k) => roleDe(colonnes, k));
    return <div ref={cadre} className={cn('v2-tb-cadre', className)} data-mode="empile">
      <ul aria-label={label} className="v2-tbt">
        {lignes.length === 0 && <li className="v2-tb-vide">{texteVide}</li>}
        {lignes.map(l => {
          if ('groupe' in l) return <li key={l.cle} className="v2-tb-gr v2-entree" style={entree(rang++)}>{l.groupe}</li>;
          const de = (role: RoleTel) => l.cellules.map((c, k) => ({c, k})).filter(({c, k}) => roles[k] === role && !vide(c));
          const infos = de('infos'), droite = de('droite'), gestes = de('gestes');
          return <li key={l.cle} aria-current={l.cle === selection ? 'true' : undefined} className={cn('v2-tbt-l v2-entree', l.cle === selection && 'on', l.pale && 'pale', l.onOuvrir && 'cliquable')} style={entree(rang++)}>
            {l.onOuvrir && <button type="button" className="v2-tb-ouvrir" aria-label={l.libelle ?? 'Ouvrir'} onClick={l.onOuvrir}/>}
            <div className="v2-tbt-c">
              {de('titre').map(({c, k}) => <div key={k} className="v2-tbt-t">{c}</div>)}
              {infos.length > 0 && <div className="v2-tbt-i">{infos.map(({c, k}, n) => <Fragment key={k}>{n > 0 && <span aria-hidden="true"> · </span>}
                <span>{typeof colonnes[k].titre === 'string' && colonnes[k].titre ? <span className="v2-sr">{colonnes[k].titre as string} : </span> : null}{c}</span></Fragment>)}</div>}
            </div>
            {droite.map(({c, k}) => <div key={k} className="v2-tbt-d">{c}</div>)}
            {gestes.length > 0 && <div className="v2-tbt-g">{gestes.map(({c, k}) => <Fragment key={k}>{c}</Fragment>)}</div>}
          </li>;
        })}
      </ul>
    </div>;
  }

  const tpl = colonnes.map(c => c.largeur).join(' ');
  return <div ref={cadre} className={cn('v2-tb-cadre', className)} data-mode="tableau">
    <div role="table" aria-label={label} className="v2-tb" style={{'--tpl': tpl} as CSSProperties}>
      <div role="rowgroup"><div role="row" className="v2-tb-th">{colonnes.map((c, k) => <span key={k} role="columnheader" data-align={c.fin ? 'end' : undefined}>{c.titre}</span>)}</div></div>
      <div role="rowgroup">
        {lignes.length === 0 && <div role="row"><div role="cell" className="v2-tb-vide">{texteVide}</div></div>}
        {lignes.map(l => {
          if ('groupe' in l) return <div key={l.cle} role="row" className="v2-tb-gr v2-entree" style={entree(rang++)}><span role="cell">{l.groupe}</span></div>;
          return <div key={l.cle} role="row" aria-selected={selection !== undefined ? l.cle === selection : undefined} className={cn('v2-tb-row v2-entree', l.cle === selection && 'on', l.pale && 'pale', l.onOuvrir && 'cliquable')} style={entree(rang++)}>
            {l.cellules.map((cellule, k) => <span key={k} role="cell" data-align={colonnes[k]?.fin ? 'end' : undefined}>
              {k === 0 && l.onOuvrir && <button type="button" className="v2-tb-ouvrir" aria-label={l.libelle ?? 'Ouvrir'} onClick={l.onOuvrir}/>}
              {cellule}
            </span>)}
          </div>;
        })}
      </div>
    </div>
  </div>;
}

/**
 * D923Y (demande de la zone Appels) — `ligneBouton` : une liste nommée dont chaque ligne est **un seul bouton** (`onOuvrir`, nom
 * `libelle`, attributs `bouton` : description, `disabled`, `data-*`), comme la liste des appels (D662Y). Les gestes de la ligne (colonnes
 * de rôle `gestes` en fin de ligne) restent hors du bouton, sans bouton imbriqué. Le même nœud de bouton sert au tableau et aux lignes
 * empilées : quand la forme change, le focus reste sur la ligne. Au bureau, les cellules du bouton suivent la grille des colonnes
 * (sous-grille) ; l’en-tête est visuel (les noms et descriptions de la ligne disent tout).
 */
function LignesBoutons({label, colonnes, lignes, selection, empile, vide: texteVide}: {label: string; colonnes: Colonne[]; lignes: (LigneTableau | GroupeTableau)[]; selection?: string; empile: boolean; vide: ReactNode}) {
  const roles = colonnes.map((_, k) => roleDe(colonnes, k));
  let fin = colonnes.length;
  while (fin > 0 && roles[fin - 1] === 'gestes') fin--;
  const tpl = colonnes.map(c => c.largeur).join(' ');
  let rang = 0;
  return <div className={cn('v2-tbb', empile ? 'empile' : 'tableau')} style={{'--tpl': tpl, '--v2-tbb-n': fin} as CSSProperties}>
    {!empile && <div aria-hidden="true" className="v2-tb-th">{colonnes.map((c, k) => <span key={k} data-align={c.fin ? 'end' : undefined}>{c.titre}</span>)}</div>}
    <ul aria-label={label} className="v2-tbb-liste">
      {lignes.length === 0 && <li className="v2-tb-vide">{texteVide}</li>}
      {lignes.map(l => {
        if ('groupe' in l) return <li key={l.cle} className="v2-tb-gr v2-entree" style={entree(rang++)}>{l.groupe}</li>;
        const dedans = l.cellules.slice(0, fin), dehors = l.cellules.slice(fin).filter(c => !vide(c));
        const de = (role: RoleTel) => dedans.map((c, k) => ({c, k})).filter(({c, k}) => roles[k] === role && !vide(c));
        const {className: classeBouton, ...attributs} = l.bouton ?? {};
        return <li key={l.cle} className={cn('v2-tbb-l v2-entree', l.cle === selection && 'on', l.pale && 'pale')} style={entree(rang++)}>
          <button type="button" aria-label={l.libelle} aria-current={l.cle === selection ? 'true' : undefined} onClick={l.onOuvrir} {...attributs} className={cn('v2-tbb-b', classeBouton)}>
            {empile ? <>
              <span className="v2-tbt-c">
                {de('titre').map(({c, k}) => <span key={k} className="v2-tbt-t">{c}</span>)}
                {de('infos').length > 0 && <span className="v2-tbt-i">{de('infos').map(({c, k}, n) => <Fragment key={k}>{n > 0 && <span aria-hidden="true"> · </span>}<span>{c}</span></Fragment>)}</span>}
              </span>
              {de('droite').map(({c, k}) => <span key={k} className="v2-tbt-d">{c}</span>)}
            </> : dedans.map((c, k) => <span key={k} className="v2-tbb-c" data-align={colonnes[k]?.fin ? 'end' : undefined}>{c}</span>)}
          </button>
          {dehors.length > 0 && <div className="v2-tbb-g">{dehors.map((c, k) => <Fragment key={k}>{c}</Fragment>)}</div>}
        </li>;
      })}
    </ul>
  </div>;
}
