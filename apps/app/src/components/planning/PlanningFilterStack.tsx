import {useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode} from 'react';
import * as Popover from '@radix-ui/react-popover';
import {Check, ChevronDown, ChevronsRightLeft, Plus, Search, UserRound, X} from 'lucide-react';
import {cn} from '@/lib/utils';
import {Personne} from '@/api/v2/Personne';
/** « Dr Marie-Christine Fictive-Longuenom » → « Dr Fictive-Longuenom » : la pile ne coupe plus le nom. */
const shortName = (name: string) => {const words = name.trim().split(/\s+/); return words.length > 2 && /^(dr\.?|docteur|pr\.?)$/i.test(words[0]!) ? `${words[0]} ${words[words.length - 1]!.split('-')[0]}` : words.length > 1 && !/^(dr\.?|pr\.?)$/i.test(words[0]!) ? `${words[0]} ${words[words.length - 1]![0]}.` : name;};
import './PlanningFilterPicker.css';
import './PlanningFilterStack.css';

type Option = [string, string];
type Tinted = CSSProperties & {'--chip'?: string; '--i'?: number};
const fold = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('fr-FR');

/**
 * D548Y : praticiens ou fauteuils de l’agenda en une seule pastille, quel que soit leur nombre. Tous sont affichés par défaut ;
 * la pastille montre le premier et le nombre affiché (« Léa Démo · 7 praticiens »), avec des cartes empilées derrière.
 * Au survol (ou au clic, au clavier, au doigt), la pile se déroule en verre semi-transparent : on la parcourt à la molette,
 * chaque ligne se masque d’une croix, « Seul » n’affiche qu’elle ; les éléments masqués restent en bas, prêts à revenir.
 * `selected` vide veut dire tous ; il ne contient sinon que les éléments affichés.
 */
export function PlanningFilterStack({label, panelLabel, noun, icon, options, selected, counts, tint, mark, fallbackName, searchLabel, disabled, onChange, className, avatars, allLabel, named, self, note, title, detail, folding}: {
  /** D928Y (neuvième passage, maquette `a10-filtres` Fauteuils) : « Replier les colonnes vides », seul réglage qui replie une colonne. */
  folding?: {on: boolean; onChange: (on: boolean) => void};
  /** D928Y (huitième passage) : titre du panneau (« Fauteuils et salles ») avec « Tout cocher », et une précision par ligne (praticien du fauteuil). */
  title?: string; detail?: (id: string) => string | undefined;
  /** D929Y (huitième passage) : ce que montre la grille quand un seul est choisi (« +3 en bandes »). */
  note?: string;
  /** D928Y (sixième passage) : l’agenda de la personne connectée, pour « Moi seulement ». */
  self?: string | null;
  /** D928Y : pile à pastilles (initiales aux couleurs) et « Tout le cabinet » quand rien n’est choisi, comme la maquette. */
  avatars?: boolean; allLabel?: string;
  /** D928Y : le nom du filtre d’abord, puis le nombre (« Fauteuils 5 ») tant que rien n’est choisi. */
  named?: string;
  /** Nom du filtre (« Praticiens »). */
  label: string;
  /** Nom de la liste déroulée (« Praticiens de l’agenda »). */
  panelLabel: string;
  noun: [string, string];
  icon: ReactNode;
  options: Option[];
  selected: string[];
  counts?: Record<string, number>;
  /** Couleur d’un élément (couleur du praticien) ; couleur principale de Relay à défaut. */
  tint?: (id: string) => string | undefined;
  /** Repère d’un élément (icône du fauteuil) ; un point de sa couleur à défaut. */
  mark?: (id: string) => ReactNode;
  fallbackName: string;
  searchLabel?: string;
  disabled?: boolean;
  onChange: (ids: string[]) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false), [needle, setNeedle] = useState('');
  const trigger = useRef<HTMLButtonElement>(null), timer = useRef<number>(), byHover = useRef(false);
  const names = useMemo(() => new Map(options), [options]);
  const shown: Option[] = useMemo(() => selected.length ? selected.map(id => [id, names.get(id) ?? fallbackName] as Option) : options, [selected, options, names, fallbackName]);
  const filter = (list: Option[]) => {const wanted = fold(needle.trim()); return wanted ? list.filter(([, name]) => fold(name).includes(wanted)) : list;};
  const shownIds = new Set(shown.map(([id]) => id)), rows = filter([...options, ...shown.filter(([id]) => !names.has(id))]);
  const searchable = !!searchLabel && options.length > (avatars ? 3 : 8);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {if (!open) setNeedle('');}, [open]);
  useEffect(() => {if (disabled) setOpen(false);}, [disabled]);
  const style = (id: string, index?: number): Tinted => {const color = tint?.(id); return {...(color ? {'--chip': color} : {}), ...(index !== undefined ? {'--i': Math.min(index, 12)} : {})};};
  const repere = (id: string) => mark ? <span className="agenda-stack-icon-mark">{mark(id)}</span> : avatars ? <Personne nom={names.get(id) ?? fallbackName} couleur={tint?.(id)} taille="sm" decorative/> : <span className="agenda-picker-dot"/>;
  const total = counts ? options.reduce((sum, [id]) => sum + (counts[id] ?? 0), 0) : null, onlySelf = !!self && selected.length === 1 && selected[0] === self;
  // Tout afficher revient à « aucun choix » : la liste suit alors les praticiens ou fauteuils ajoutés plus tard.
  const commit = (ids: string[]) => onChange(ids.length >= options.length && options.every(([id]) => ids.includes(id)) ? [] : ids);
  const hide = (id: string) => commit(shown.map(([value]) => value).filter(value => value !== id));
  const show = (id: string) => commit([...shown.map(([value]) => value), id]);
  // Survol : la pile s’ouvre sans prendre le focus et se referme quand la souris s’en va ; un clic la garde ouverte.
  const enter = (event: PointerEvent) => {if (event.pointerType !== 'mouse' || disabled) return; window.clearTimeout(timer.current); if (!open) timer.current = window.setTimeout(() => {byHover.current = true; setOpen(true);}, 90);};
  const leave = (event: PointerEvent) => {if (event.pointerType !== 'mouse') return; window.clearTimeout(timer.current); if (byHover.current) timer.current = window.setTimeout(() => setOpen(false), 260);};
  const first = shown[0];
  const count = `${shown.length} ${shown.length > 1 ? noun[1] : noun[0]}`;
  const summary = `${label} : ${selected.length ? `${shown.length} sur ${options.length} affichés` : `tous affichés (${options.length})`}`;
  return <Popover.Root open={open && !disabled} onOpenChange={value => {if (!value) {byHover.current = false; setOpen(false);}}}>
    <Popover.Anchor asChild>
      <span className="agenda-stack-wrap" data-layers={Math.min(2, shown.length - 1) || undefined} data-open={open || undefined}><button ref={trigger} type="button" className={cn('agenda-stack', className)} style={first ? style(first[0]) : undefined} data-filtered={selected.length > 0 || undefined}
        disabled={disabled} aria-haspopup="dialog" aria-expanded={open} aria-label={summary} title={summary}
        onPointerEnter={enter} onPointerLeave={leave} onClick={() => {window.clearTimeout(timer.current); if (open && byHover.current) {byHover.current = false; return;} byHover.current = false; setOpen(value => !value);}}>
        {avatars ? <><span className="agenda-stack-avs" aria-hidden="true">{shown.slice(0, 4).map(([id, name]) => <Personne key={id} nom={name} couleur={tint?.(id)} taille="sm" decorative/>)}</span>
          <span className="agenda-stack-pile-text" aria-hidden="true">{!selected.length && allLabel ? allLabel : first ? <>{/* D928Y (onzième passage) : son propre agenda seul se nomme « Mon agenda ». */}{self && selected.length === 1 && first[0] === self ? 'Mon agenda' : shortName(first[1])}{shown.length > 1 ? <small> · {count}</small> : note ? <small className="agenda-stack-note"> · {note}</small> : null}</> : allLabel}</span></>
        : named && !selected.length ? <><span className="agenda-stack-head" aria-hidden="true">{icon}</span><span className="agenda-stack-named" aria-hidden="true"><b>{named}</b><small>{options.length}</small></span></>
        : <><span className="agenda-stack-head" aria-hidden="true">{icon}</span>
        {first && <span className="agenda-stack-first" aria-hidden="true"><span className="agenda-stack-mark">{repere(first[0])}</span><span className="agenda-stack-name" title={first[1]}>{first[1]}</span></span>}
        <span className="agenda-stack-count" aria-hidden="true"><span className="agenda-stack-count-long">{count}</span><span className="agenda-stack-count-plus">{shown.length > 1 ? `+${shown.length - 1}` : ''}</span><span className="agenda-stack-count-number">{shown.length}</span></span></>}
        <ChevronDown size={15} aria-hidden="true" className="agenda-picker-chevron"/>
      </button></span>
    </Popover.Anchor>
    <Popover.Portal>
      <Popover.Content align="start" sideOffset={6} collisionPadding={12} className="agenda-stack-panel" data-wide={(avatars && !!allLabel) || undefined} role="dialog" aria-label={panelLabel}
        onOpenAutoFocus={event => {if (byHover.current) event.preventDefault();}} onPointerEnter={() => window.clearTimeout(timer.current)} onPointerLeave={leave}
        onPointerDownOutside={event => {if (trigger.current?.contains(event.target as Node)) event.preventDefault();}}>
        {searchable && <label className="agenda-picker-search"><Search size={15} aria-hidden="true"/><input value={needle} placeholder={searchLabel} aria-label={searchLabel} onChange={event => setNeedle(event.target.value)}/></label>}
        {!avatars && (title || selected.length > 0) && <div className="agenda-stack-title"><b>{title}</b>{selected.length > 0 && <button type="button" onClick={() => onChange([])}>Tout afficher</button>}</div>}
        <ul className="agenda-stack-list">
          {/* D928Y (sixième passage, maquette `a10-filtres`) : « Tout le cabinet » en tête, ses pastilles et le total. */}
          {avatars && allLabel && !needle.trim() && <li className="agenda-stack-allrow"><button type="button" className="agenda-stack-allbutton" aria-pressed={!selected.length} onClick={() => onChange([])}>
            <span className="agenda-stack-avs" aria-hidden="true">{options.slice(0, 4).map(([id, name]) => <Personne key={id} nom={name} couleur={tint?.(id)} taille="sm" decorative/>)}</span><span className="agenda-stack-row-name">{allLabel}</span>
            {total !== null && !selected.length && <span className="agenda-picker-meta">{total} RDV</span>}{!selected.length && <span className="agenda-stack-box" data-on aria-hidden="true"><Check size={12} strokeWidth={3}/></span>}</button>
            {selected.length > 0 && <button type="button" className="agenda-stack-link" onClick={() => onChange([])}>Tout afficher</button>}</li>}
          {/* Passage « niveau » : chaque ligne garde sa place ; cocher ou décocher ne déplace plus rien. Toute la ligne se touche. */}
          {rows.map(([id, name], index) => {const on = shownIds.has(id); return <li key={id} className="agenda-stack-row" data-value={id} data-hidden={on ? undefined : true} data-locked={on && shown.length === 1 ? true : undefined} style={style(id, index)}>
            <span className="agenda-stack-mark" data-avatar={(avatars && !mark) || undefined} aria-hidden="true">{repere(id)}</span><span className="agenda-stack-row-name" title={name}>{name}{detail?.(id) && <small className="agenda-stack-row-detail">{detail(id)}</small>}</span>
            {on && shown.length > 1 && <button type="button" className="agenda-stack-only" aria-label={`Afficher seulement ${name}`} onClick={() => commit([id])}>Seul</button>}
            {counts && <span className="agenda-picker-meta">{counts[id] ?? 0} RDV</span>}
            {!on ? <button type="button" className="agenda-stack-add" aria-label={`Afficher ${name}`} title={`Afficher ${name}`} onClick={() => show(id)}><span className="agenda-stack-box" aria-hidden="true"/></button>
              : shown.length > 1 ? <button type="button" className="agenda-stack-x" aria-label={`Masquer ${name}`} title={`Masquer ${name}`} onClick={() => hide(id)}><span className="agenda-stack-box" data-on aria-hidden="true"><Check size={12} strokeWidth={3}/></span></button>
              : <span className="agenda-stack-x" aria-hidden="true"><span className="agenda-stack-box" data-on><Check size={12} strokeWidth={3}/></span></span>}
          </li>;})}
          {searchable && !rows.length && <li className="agenda-picker-empty">Aucun résultat pour « {needle.trim()} ».</li>}
        </ul>
        {self && names.has(self) && <button type="button" role="switch" aria-checked={onlySelf} className="agenda-stack-self" onClick={() => onChange(onlySelf ? [] : [self])}><span className="agenda-stack-self-icon" aria-hidden="true"><UserRound size={14}/></span><b>Moi seulement</b><i aria-hidden="true"/></button>}
        {folding && <button type="button" role="switch" aria-checked={folding.on} className="agenda-stack-self agenda-stack-fold" onClick={() => folding.onChange(!folding.on)}><span className="agenda-stack-self-icon" aria-hidden="true"><ChevronsRightLeft size={14}/></span><b>Replier les colonnes vides</b><i aria-hidden="true"/></button>}
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>;
}
