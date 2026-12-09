import {useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode} from 'react';
import * as Menu from '@radix-ui/react-dropdown-menu';
import {Check, ChevronDown, Search, X} from 'lucide-react';
import {cn} from '@/lib/utils';
import './PlanningFilterPicker.css';

type Option = [string, string];
type Tinted = CSSProperties & {'--chip'?: string};
const fold = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('fr-FR');

/**
 * D548Y : filtre de l’agenda qui tient avec beaucoup de praticiens ou de fauteuils. Le bouton (« Tous les praticiens »)
 * ouvre une liste verticale où l’on coche un ou plusieurs éléments ; la liste reste ouverte entre deux coches. Les
 * éléments retenus s’affichent en pastilles à droite du bouton ; au survol (ou au focus), leur repère devient une croix
 * qui les retire. Sans sélection, aucune pastille : tout est affiché. En choix unique (état des rendez-vous), un clic
 * remplace la valeur et referme la liste.
 */
export function PlanningFilterPicker({label, menuLabel, allLabel, shortAllLabel, icon, options, selected, counts, tint, mark, round, fallbackName, multiple = true, disabled, searchLabel, iconOnly, named, onChange, className, legend, legendTitle, inverse, countLabel}: {
  /** D928Y (neuvième passage) : la puce dit toujours « N sur M » (État). */
  countLabel?: boolean;
  /** D925Y (neuvième passage, maquette `a10-filtres` Soins) : tout est coché d’origine et l’on décoche ce qu’on écarte ; « 6 sur 7 » sur la puce, pas de pastilles. `selected` reste la liste retenue (vide = tout). */
  inverse?: boolean;
  /** D928Y (sixième passage) : le filtre sert aussi de légende (« État » : la forme de chaque état). */
  legend?: (id: string) => {swatch: ReactNode; text: string} | null; legendTitle?: string;
  /** Nom du filtre, repris par le bouton quand une sélection existe (« Praticiens »). */
  label: string;
  /** Nom de la liste ouverte (« Praticiens de l’agenda »). */
  menuLabel: string;
  allLabel: string;
  /** Libellé court du bouton sur les écrans étroits (« Tous »). */
  shortAllLabel?: string;
  icon: ReactNode;
  options: Option[];
  selected: string[];
  counts?: Record<string, number>;
  /** Couleur d’un élément (couleur du praticien) ; couleur principale de Relay à défaut. */
  tint?: (id: string) => string | undefined;
  /** Repère d’un élément dans la liste et sa pastille (icône du fauteuil) ; un point de sa couleur à défaut. */
  mark?: (id: string) => ReactNode;
  /** Case ronde (praticiens, état) plutôt que carrée (fauteuils). */
  round?: boolean;
  fallbackName: string;
  multiple?: boolean;
  disabled?: boolean;
  searchLabel?: string;
  /** D604Y : bouton réduit à son icône (nom et sélection dans l’infobulle et le nom accessible). */
  iconOnly?: boolean;
  /** D928Y : nom affiché (« Soins », « État ») suivi de l’état du choix (« tous », « 6 sur 7 », le nom choisi) ; le nom lu reste `label`. */
  named?: string;
  onChange: (ids: string[]) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false), [needle, setNeedle] = useState('');
  const search = useRef<HTMLInputElement>(null), list = useRef<HTMLDivElement>(null);
  const names = useMemo(() => new Map(options), [options]);
  const shown = useMemo(() => {const wanted = fold(needle.trim()); return wanted ? options.filter(([, name]) => fold(name).includes(wanted)) : options;}, [options, needle]);
  const searchable = !!searchLabel && options.length > 8;
  useEffect(() => {if (!open) {setNeedle(''); return;} if (searchable) requestAnimationFrame(() => search.current?.focus({preventScroll: true}));}, [open, searchable]);
  const style = (id: string): Tinted | undefined => {const color = tint?.(id); return color ? {'--chip': color} : undefined;};
  const toggle = (id: string) => {
    if (!inverse) {onChange(selected.includes(id) ? selected.filter(value => value !== id) : [...selected, id]); return;}
    const all = options.map(([key]) => key), kept = selected.length ? selected : all;
    const next = kept.includes(id) ? kept.filter(value => value !== id) : [...kept, id];
    if (next.length) onChange(next.length >= all.length ? [] : next);
  };
  const isChecked = (id: string) => inverse ? !selected.length || selected.includes(id) : selected.includes(id);
  const keep = (event: Event) => event.preventDefault();
  // Pendant une recherche, le survol d’une ligne ne lui prend pas le focus : la saisie continue dans le champ.
  const hold = (event: PointerEvent<HTMLElement>) => {if (document.activeElement === search.current) event.preventDefault();};
  const fromSearch = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {event.preventDefault(); list.current?.querySelector<HTMLElement>('[role^=menuitem]')?.focus();}
    else if (event.key !== 'Escape' && event.key !== 'Tab') event.stopPropagation();
  };
  const box = (checked: boolean) => <span className="agenda-picker-box" data-checked={checked || undefined} aria-hidden="true"><Check size={12} strokeWidth={3}/></span>;
  const repere = (id: string) => mark ? mark(id) : <span className="agenda-picker-dot"/>;
  const meta = (id: string) => counts && <span className="agenda-picker-meta">{counts[id] ?? 0} RDV</span>;
  const total = counts ? Object.values(counts).reduce((sum, value) => sum + value, 0) : undefined;
  const summary = selected.length ? `${label} : ${selected.length === 1 && !inverse && !countLabel ? names.get(selected[0]!) ?? fallbackName : `${selected.length} sur ${options.length}`}` : `${label} : ${allLabel}`;
  return <div role="group" aria-label={label} className={cn('agenda-picker', className)}>
    <Menu.Root open={open && !disabled} onOpenChange={setOpen} modal={false}>
      <Menu.Trigger asChild>
        <button type="button" className="agenda-picker-trigger" data-active={selected.length > 0 || undefined} data-icon-only={iconOnly && !named || undefined} data-named={named ? true : undefined} disabled={disabled} aria-label={summary} title={summary}>
          {!named && <span className="agenda-picker-icon" aria-hidden="true">{icon}</span>}
          {named && <span className="agenda-picker-named" aria-hidden="true"><b>{named}</b><small>{selected.length ? selected.length === 1 && !inverse && !countLabel ? names.get(selected[0]!) ?? fallbackName : `${selected.length} sur ${options.length}` : 'tous'}</small></span>}
          {!iconOnly && !named && <span className="agenda-picker-label">{selected.length ? label : shortAllLabel ? <><span className="agenda-picker-long">{allLabel}</span><span className="agenda-picker-short">{shortAllLabel}</span></> : allLabel}</span>}
          {multiple && !named && selected.length > 0 && <span className="agenda-picker-count" aria-hidden="true">{selected.length}</span>}
          {(!iconOnly || named) && <ChevronDown size={15} aria-hidden="true" className="agenda-picker-chevron"/>}
        </button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="start" sideOffset={8} collisionPadding={12} className="agenda-picker-menu" data-legend={legend ? true : undefined} aria-label={menuLabel} loop>
          {searchable && <label className="agenda-picker-search"><Search size={15} aria-hidden="true"/><input ref={search} value={needle} placeholder={searchLabel} aria-label={searchLabel} onChange={event => setNeedle(event.target.value)} onKeyDown={fromSearch}/></label>}
          {legendTitle && <p className="agenda-picker-legend-head"><b>{label}</b><small>{legendTitle}</small></p>}
          {inverse && named && <p className="agenda-picker-legend-head"><b>{named}</b><small>{selected.length ? `${selected.length} sur ${options.length}` : 'tous cochés'}</small></p>}
          <div ref={list} className="agenda-picker-list">
            {multiple ? <>
              <Menu.CheckboxItem className="agenda-picker-item" data-value="" data-round={round || undefined} checked={!selected.length} onSelect={keep} onCheckedChange={() => onChange([])} onPointerMove={hold} onPointerLeave={hold}>
                {box(!selected.length)}<span className="agenda-picker-name">{inverse ? 'Tout cocher' : allLabel}</span>{total !== undefined && <span className="agenda-picker-meta">{total} RDV</span>}
              </Menu.CheckboxItem>
              <Menu.Separator className="agenda-picker-sep"/>
              {shown.map(([id, name]) => <Menu.CheckboxItem key={id} className="agenda-picker-item" data-value={id} data-round={round || undefined} data-legend={legend?.(id) ? true : undefined} style={style(id)} checked={isChecked(id)} onSelect={keep} onCheckedChange={() => toggle(id)} onPointerMove={hold} onPointerLeave={hold}>
                {box(isChecked(id))}{mark && <span className="agenda-picker-item-mark" aria-hidden="true">{mark(id)}</span>}{legend?.(id) && <span className="agenda-picker-swatch" aria-hidden="true">{legend(id)!.swatch}</span>}<span className="agenda-picker-name">{name}</span>{legend?.(id) && <small className="agenda-picker-legend">{legend(id)!.text}</small>}{meta(id)}
              </Menu.CheckboxItem>)}
            </> : <Menu.RadioGroup value={selected[0] ?? ''} onValueChange={value => onChange(value ? [value] : [])}>
              <Menu.RadioItem className="agenda-picker-item" value="" data-value="" data-round onPointerMove={hold} onPointerLeave={hold}>{box(!selected.length)}<span className="agenda-picker-name">{allLabel}</span></Menu.RadioItem>
              <Menu.Separator className="agenda-picker-sep"/>
              {shown.map(([id, name]) => {const shape = legend?.(id); return <Menu.RadioItem key={id} className="agenda-picker-item" value={id} data-value={id} data-round data-legend={shape ? true : undefined} style={style(id)} onPointerMove={hold} onPointerLeave={hold}>{box(selected[0] === id)}{shape && <span className="agenda-picker-swatch" aria-hidden="true">{shape.swatch}</span>}<span className="agenda-picker-name">{name}</span>{shape && <small className="agenda-picker-legend">{shape.text}</small>}{meta(id)}</Menu.RadioItem>;})}
            </Menu.RadioGroup>}
            {searchable && !shown.length && <p className="agenda-picker-empty">Aucun résultat pour « {needle.trim()} ».</p>}
          </div>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
    {selected.length > 0 && !inverse && !countLabel && <div className="agenda-picker-chips">
      {selected.map(id => {const name = names.get(id) ?? fallbackName; return <button key={id} type="button" className="agenda-picker-chip" style={style(id)} disabled={disabled} aria-label={`Retirer le filtre ${name}`} title={`Retirer ${name}`} onClick={() => onChange(selected.filter(value => value !== id))}>
        <span className="agenda-picker-mark" aria-hidden="true">{repere(id)}<span className="agenda-picker-x"><X size={11} strokeWidth={3}/></span></span><span className="agenda-picker-chip-name">{name}</span>
      </button>;})}
    </div>}
  </div>;
}

/** D548Y : pastille retirable seule (recherche en cours), au même dessin que celles des filtres. */
export function PlanningFilterChip({name, icon, disabled, onRemove}: {name: string; icon: ReactNode; disabled?: boolean; onRemove: () => void}) {
  return <button type="button" className="agenda-picker-chip" disabled={disabled} aria-label={`Retirer le filtre ${name}`} title={`Retirer ${name}`} onClick={onRemove}>
    <span className="agenda-picker-mark" aria-hidden="true"><span className="agenda-picker-chip-icon">{icon}</span><span className="agenda-picker-x"><X size={11} strokeWidth={3}/></span></span><span className="agenda-picker-chip-name">{name}</span>
  </button>;
}
