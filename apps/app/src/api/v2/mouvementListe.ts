import {useCallback, useEffect, useLayoutEffect, useRef, type RefObject} from 'react';
import {prefersReducedMotion} from '../preferences';
import './v2.css';

/**
 * D982Y — ce qui quitte une liste, ce qui y arrive, ce qui change de place — `transform` et `opacity` seulement, éteint avec « réduire les
 * animations ». Écrit par le Suivi, monté ici à l’identique (D982Y, troisième tranche) ; seuls les noms de classes changent.
 * La ligne qui s’envole est un clone `aria-hidden`, inerte, posé hors de la liste : la vraie ligne peut être démontée tout de suite.
 */
const jeton = (nom: string, defaut: string) => {try {return getComputedStyle(document.documentElement).getPropertyValue(nom).trim() || defaut;} catch {return defaut;}};
export const courbe = {
  standard: () => jeton('--relay-ease-standard', 'cubic-bezier(.2,0,0,1)'),
  sortie: () => jeton('--relay-ease-out', 'cubic-bezier(.2,.8,.2,1)'),
  vif: () => jeton('--relay-spring-vif', 'cubic-bezier(.2,.8,.2,1)'),
  rebond: () => jeton('--relay-spring-rebond', 'cubic-bezier(.34,1.4,.64,1)'),
};
const peut = (el: Element | null | undefined): el is HTMLElement => !!el && typeof (el as HTMLElement).animate === 'function' && !prefersReducedMotion();
/** `animate` avec une courbe que le navigateur ne connaîtrait pas (`linear()`) : repli sur une courbe simple. */
export function jouer(el: Element, images: Keyframe[], options: KeyframeAnimationOptions): Animation | null {
  if (!peut(el)) return null;
  try {return el.animate(images, options);} catch {try {return el.animate(images, {...options, easing: 'ease-out'});} catch {return null;}}
}

/** Une copie ne répond plus au nom de l’original : ni identifiant, ni liaison, ni repère de ligne (`data-followup-id`, `data-call-id`… : tout
 * `data-…-id`), que les pages et les preuves cherchent. */
function sansIdentite(el: Element) {
  for (const attribut of ['id', 'for', 'name', 'aria-describedby', 'aria-labelledby', 'aria-controls']) el.removeAttribute(attribut);
  for (const nom of el.getAttributeNames()) if (/^data-.+-id$/.test(nom)) el.removeAttribute(nom);
}

/** Le rebond de ce qui reçoit : ×1,09 en 560 ms par défaut. `delai` : depuis l’appel. */
export type Rebond = {echelle?: number; duree?: number; delai?: number; courbe?: string};
/** Ce qui reçoit (onglet, groupe, case) rebondit une fois. */
export function rebondir(cible: Element | null | undefined, delai = 0, {echelle = 1.09, duree = 560, courbe: easing}: Omit<Rebond, 'delai'> = {}) {
  if (!cible) return;
  jouer(cible, [{transform: 'none'}, {transform: `scale(${echelle})`, offset: .35}, {transform: 'none'}], {duration: duree, delay: delai, easing: easing ?? courbe.sortie()});
}
/** Les lignes qui viennent de s’envoler : leur départ est déjà joué (`useGlisse`, `departs`). */
const envolees = new WeakMap<Element, number>();

/**
 * La ligne se soulève (150 ms) puis part vers `cible` en rapetissant et en s’effaçant ; `cible` rebondit à l’arrivée. Sans cible à
 * l’écran, elle s’efface vers la droite. À appeler AVANT que la ligne soit démontée (elle est mesurée et copiée ici). `rebond` (D983Y) :
 * l’échelle du rebond de la cible (1,09 par défaut ; 1 : aucun), ou `{echelle, duree, delai, courbe}`.
 */
export function envoler(ligne: HTMLElement | null | undefined, cible?: Element | null, {duree = 640, rebond}: {duree?: number; rebond?: number | Rebond} = {}) {
  if (!peut(ligne)) return;
  const de = ligne.getBoundingClientRect();
  if (!de.width || !de.height) return;
  envolees.set(ligne, performance.now());
  const clone = ligne.cloneNode(true) as HTMLElement;
  for (const el of [clone, ...clone.querySelectorAll<HTMLElement>('*')]) sansIdentite(el);
  for (const el of [clone, ...clone.querySelectorAll('.v2-entree')]) el.classList.remove('v2-entree');
  clone.setAttribute('aria-hidden', 'true'); clone.inert = true;
  // La copie garde son dessin : ses ancêtres (jusqu’à `data-envol`) sont copiés à vide, en `display: contents`, hors de l’arbre d’accessibilité.
  const boite = document.createElement('div');
  boite.className = 'v2-envol'; boite.setAttribute('aria-hidden', 'true'); boite.inert = true;
  Object.assign(boite.style, {left: `${de.left}px`, top: `${de.top}px`, width: `${de.width}px`, height: `${de.height}px`});
  const coque = document.createElement('div'); coque.className = 'v2-envol-c'; coque.append(avecContexte(ligne, clone)); boite.append(coque);
  document.body.append(boite);
  const a = cible?.getBoundingClientRect(), visible = !!a && a.width > 0;
  const dx = visible ? a.left + a.width / 2 - (de.left + de.width / 2) : 48, dy = visible ? a.top + a.height / 2 - (de.top + de.height / 2) : 0;
  const k = visible ? Math.max(.12, Math.min(.4, (a.width + 24) / de.width)) : .96;
  const leve = jouer(boite, [{transform: 'none', boxShadow: '0 0 0 rgb(0 0 0 / 0)'}, {transform: 'translateY(-3px)', boxShadow: 'var(--v2-ombre-vol)'}], {duration: 150, easing: courbe.sortie(), fill: 'forwards'});
  const vol = jouer(boite, [{transform: 'translateY(-3px)', opacity: 1}, {opacity: 1, offset: .45}, {transform: `translate(${dx}px, ${dy}px) scale(${k})`, opacity: 0}], {duration: duree, delay: 130, easing: courbe.standard(), fill: 'forwards'});
  const reglage: Rebond = typeof rebond === 'number' ? {echelle: rebond} : rebond ?? {};
  if (visible && reglage.echelle !== 1) rebondir(cible, reglage.delai ?? duree, reglage);
  const fin = () => {leve?.cancel(); boite.remove();};
  if (!vol) {fin(); return;}
  vol.onfinish = fin; vol.oncancel = fin;
  window.setTimeout(fin, 130 + duree + 400);
}
/** Les ancêtres qui portent les styles de la ligne, copiés sans leur contenu : sélecteurs et variables CSS restent justes hors de la liste. */
function avecContexte(ligne: HTMLElement, clone: HTMLElement): HTMLElement {return enveloppe(ancetres(ligne.parentElement), clone);}
function ancetres(parent: HTMLElement | null): HTMLElement[] {
  const chaine: HTMLElement[] = [];
  for (let el = parent; el && el !== document.body; el = el.parentElement) {chaine.push(el); if (el.dataset.envol !== undefined) break;}
  return chaine;
}
function enveloppe(chaine: HTMLElement[], clone: HTMLElement): HTMLElement {
  if (!chaine.length || chaine[chaine.length - 1]!.dataset.envol === undefined) return clone;
  let dedans = clone;
  for (const el of chaine) {
    const coque = document.createElement('div');
    coque.className = el.className; coque.style.cssText = el.style.cssText; coque.style.display = 'contents';
    for (const nom of ['data-mode', 'data-forme']) {const v = el.getAttribute(nom); if (v !== null) coque.setAttribute(nom, v);}
    coque.append(dedans); dedans = coque;
  }
  return dedans;
}

/** Place dans le conteneur, sans les transformations en cours (une animation qui joue ne fausse pas la mesure). */
function placeDans(boite: HTMLElement, el: HTMLElement): number {
  let y = 0;
  for (let n: HTMLElement | null = el; n && n !== boite; n = n.offsetParent as HTMLElement | null) {
    y += n.offsetTop;
    if (n.offsetParent && !boite.contains(n.offsetParent)) {y -= boite.offsetTop; break;}
  }
  return y;
}
/** Ce qui glisse : par défaut les `[data-glisse="<clé>"]` ; une page peut nommer elle-même ses lignes. */
export type Glissants = (boite: HTMLElement) => [string, HTMLElement][];
const parAttribut: Glissants = boite => [...boite.querySelectorAll<HTMLElement>('[data-glisse]')].map(el => [el.dataset.glisse!, el]);

/** Une ligne telle qu’elle était au dernier rendu : démontée, elle n’a plus ni place ni parents. */
type Trace = {el: HTMLElement; x: number; y: number; l: number; h: number; chaine: HTMLElement[]};
function tracer(boite: HTMLElement, lignes: [string, HTMLElement][]): Map<string, Trace> {
  const suite = new Map<string, Trace>(), b = boite.getBoundingClientRect(), chaines = new Map<HTMLElement | null, HTMLElement[]>();
  for (const [cle, el] of lignes) {
    const r = el.getBoundingClientRect(), parent = el.parentElement;
    if (!chaines.has(parent)) chaines.set(parent, ancetres(parent));
    suite.set(cle, {el, x: r.left - b.left + boite.scrollLeft, y: r.top - b.top + boite.scrollTop, l: r.width, h: r.height, chaine: chaines.get(parent)!});
  }
  return suite;
}
/** Ce qui se voit du conteneur : lui-même s’il coupe, puis chaque ancêtre qui coupe, puis la fenêtre. */
function fenetreVisible(boite: HTMLElement) {
  const f = {g: 0, h: 0, d: window.innerWidth, b: window.innerHeight};
  for (let el: HTMLElement | null = boite; el && el !== document.body; el = el.parentElement) {
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    if (/auto|scroll|hidden|clip/.test(s.overflowX)) {f.g = Math.max(f.g, r.left); f.d = Math.min(f.d, r.right);}
    if (/auto|scroll|hidden|clip/.test(s.overflowY)) {f.h = Math.max(f.h, r.top); f.b = Math.min(f.b, r.bottom);}
  }
  return f;
}
/** Une ligne déjà partie (`envoler`, il y a moins de deux secondes) n’a pas un second départ. */
const dejaPartie = (t: Trace) => [t.el, ...t.chaine, ...t.el.children].some(el => performance.now() - (envolees.get(el) ?? -1e9) < 2000);
/** Les animations d’entrée de la copie sont à leur fin : elle montre ce qui était à l’écran. */
const figer = (boite: HTMLElement) => boite.getAnimations?.({subtree: true}).forEach(a => {try {a.finish();} catch {/* sans fin (une boucle) : elle continue */}});
/** Les lignes écartées s’effacent sur place (copies inertes, 220 ms, 98,5 %), coupées par ce qui coupait la liste. */
function effacer(boite: HTMLElement, parties: Trace[]) {
  const visibles = parties.filter(t => t.l && t.h && !t.el.isConnected && !dejaPartie(t));
  if (!visibles.length || !peut(boite)) return;
  const b = boite.getBoundingClientRect(), f = fenetreVisible(boite);
  for (const t of visibles) {
    const x = b.left + t.x - boite.scrollLeft, y = b.top + t.y - boite.scrollTop;
    const coupe = [f.h - y, x + t.l - f.d, y + t.h - f.b, f.g - x].map(v => Math.max(0, v));
    if (coupe[0]! + coupe[2]! >= t.h || coupe[1]! + coupe[3]! >= t.l) continue; // hors de ce qui se voit
    const clone = t.el.cloneNode(true) as HTMLElement;
    for (const el of [clone, ...clone.querySelectorAll<HTMLElement>('*')]) {
      sansIdentite(el);
      for (const nom of el.getAttributeNames()) if (/^data-(.+-row|glisse|ligne|testid)$/.test(nom)) el.removeAttribute(nom);
      if (/^(INPUT|SELECT|TEXTAREA|BUTTON|A)$/.test(el.tagName)) for (const nom of ['aria-label', 'title']) el.removeAttribute(nom);
    }
    clone.classList.add('v2-depart-l');
    const copie = document.createElement('div');
    copie.className = 'v2-depart'; copie.setAttribute('aria-hidden', 'true'); copie.inert = true;
    Object.assign(copie.style, {left: `${x}px`, top: `${y}px`, width: `${t.l}px`, height: `${t.h}px`, clipPath: coupe.some(Boolean) ? `inset(${coupe.map(v => `${v}px`).join(' ')})` : ''});
    copie.append(enveloppe(t.chaine, clone)); document.body.append(copie);
    figer(copie);
    const part = jouer(copie, [{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'scale(.985)'}], {duration: 220, easing: jeton('--relay-ease-in', 'ease-in'), fill: 'forwards'});
    const fin = () => copie.remove();
    if (!part) {fin(); continue;}
    part.onfinish = fin; part.oncancel = fin; window.setTimeout(fin, 560);
  }
}

/**
 * FLIP : les éléments du conteneur glissent de leur ancienne place à la nouvelle quand `signature` change (une ligne partie, arrivée,
 * déplacée). `delai` attend que la ligne soit partie. Les places sont relevées à chaque rendu, relativement au conteneur : faire défiler
 * la page n’anime rien. D983Y : `delaiArrivees` s’ajoute au délai des autres pour une ligne qui apparaît (elle attend que la place soit
 * libre) ; `departs` efface sur place une ligne écartée (220 ms) au lieu de l’ôter d’un coup — sauf celle qui vient de s’envoler, et
 * seulement si le conteneur reste monté.
 */
export function useGlisse<T extends HTMLElement>(ref: RefObject<T | null>, signature: string, {delai = 0, duree = 480, actif = true, elements = parAttribut, delaiArrivees = 0, departs = false}: {delai?: number; duree?: number; actif?: boolean; elements?: Glissants; delaiArrivees?: number; departs?: boolean} = {}) {
  const places = useRef(new Map<string, number>()), derniere = useRef(signature), souleves = useRef(new Set<string>()), attente = useRef<number | null>(null), seules = useRef(new Set<string>()), sansDelai = useRef(false), lire = useRef(elements);
  const traces = useRef(new Map<string, Trace>()), suivre = useRef(departs);
  lire.current = elements; suivre.current = departs;
  const relever = useCallback(() => {
    const boite = ref.current, suite = new Map<string, number>();
    const lignes = boite ? lire.current(boite) : [];
    if (boite) for (const [cle, el] of lignes) suite.set(cle, placeDans(boite, el));
    traces.current = boite && suivre.current ? tracer(boite, lignes) : new Map();
    return suite;
  }, [ref]);
  useLayoutEffect(() => {
    const boite = ref.current; if (!boite) return;
    const avant = places.current, parties = traces.current, change = derniere.current !== signature, apres = relever();
    derniere.current = signature;
    if (change && actif && avant.size) {
      const attendre = sansDelai.current ? 0 : delai;
      if (departs) effacer(boite, [...parties].filter(([cle]) => !apres.has(cle)).map(([, t]) => t));
      for (const [cle, el] of lire.current(boite)) {
        const de = avant.get(cle), a = apres.get(cle);
        if (a === undefined) continue;
        if (de === undefined) {if (!seules.current.has(cle)) jouer(el, [{opacity: 0}, {opacity: 1}], {duration: 320, delay: attendre + delaiArrivees, easing: courbe.sortie(), fill: 'backwards'}); continue;}
        const ecart = de - a;
        if (Math.abs(ecart) < 1) continue;
        const haut = souleves.current.has(cle);
        jouer(el, haut ? [{transform: `translateY(${ecart}px)`, boxShadow: '0 0 0 rgb(0 0 0 / 0)'}, {boxShadow: 'var(--v2-ombre-vol)', offset: .33}, {transform: 'none', boxShadow: '0 0 0 rgb(0 0 0 / 0)'}] : [{transform: `translateY(${ecart}px)`}, {transform: 'none'}], {duration: haut ? 680 : duree, delay: haut ? 160 : attendre, easing: courbe.vif(), fill: 'backwards'});
        if (haut && peut(el)) {const fond = getComputedStyle(el).backgroundColor; el.style.position = 'relative'; el.style.zIndex = '3'; if (fond === 'transparent' || /, 0\)$/.test(fond)) el.style.backgroundColor = 'hsl(var(--card))'; window.setTimeout(() => {el.style.position = ''; el.style.zIndex = ''; el.style.backgroundColor = '';}, 900);}
      }
      souleves.current.clear(); seules.current.clear(); sansDelai.current = false;
    }
    places.current = apres;
  });
  // Une largeur ou une hauteur qui change sans rendu (fenêtre, police) : les places suivent, sans mouvement.
  useEffect(() => {
    if (!ref.current || typeof ResizeObserver !== 'function') return;
    const obs = new ResizeObserver(() => {if (attente.current !== null) return; attente.current = window.requestAnimationFrame(() => {attente.current = null; places.current = relever();});});
    obs.observe(ref.current);
    return () => {obs.disconnect(); if (attente.current !== null) window.cancelAnimationFrame(attente.current);};
  }, [ref, relever]);
  return {
    /** Cette ligne va changer de groupe : elle passe au-dessus des autres pendant le trajet, et rien n’attend un départ. */
    soulever: useCallback((cle: string) => {souleves.current.add(cle); sansDelai.current = true;}, []),
    /** Cette ligne arrive avec son propre mouvement (elle ne se contente pas d’apparaître) ; les autres lui font place tout de suite. */
    arrive: useCallback((cle: string) => {seules.current.add(cle); sansDelai.current = true;}, []),
  };
}

/** Le contenu d’un panneau s’en va (copie inerte, 260 ms) pendant que le suivant arrive : vers le haut pour « suivant », vers le bas pour « précédent ». D983Y :
 * `distance` (14 px), `duree` (260 ms), `delai` (0) ; `fige` : la copie ne rejoue pas les animations d’entrée de son contenu.
 * D1010Y (SUI-I06) : `entree` (ms) — le nouveau contenu, rendu dans le même conteneur, n’apparaît qu’une fois la copie partie et
 * entre en glissant dans le sens du pas (pas de fondu croisé : jamais deux contenus visibles l’un sur l’autre). */
export function laisserPartir(contenu: HTMLElement | null | undefined, sens: 1 | -1 = 1, {distance = 14, duree = 260, delai = 0, fige = false, entree = 0}: {distance?: number; duree?: number; delai?: number; fige?: boolean; entree?: number} = {}) {
  if (!peut(contenu)) return;
  if (entree > 0) jouer(contenu, [{opacity: 0, transform: `translateY(${distance * sens}px)`}, {opacity: 1, transform: 'none'}], {duration: entree, delay: delai + duree, easing: jeton('--relay-ease-out', 'cubic-bezier(.2,.8,.2,1)'), fill: 'backwards'});
  const de = contenu.getBoundingClientRect(); if (!de.width || !de.height) return;
  const clone = contenu.cloneNode(true) as HTMLElement;
  for (const el of [clone, ...clone.querySelectorAll<HTMLElement>('*')]) sansIdentite(el);
  const champs = contenu.querySelectorAll<HTMLSelectElement>('select'); clone.querySelectorAll<HTMLSelectElement>('select').forEach((el, n) => {el.value = champs[n]?.value ?? '';});
  // Les zones gardent leur nom (des styles le lisent) ; les champs et boutons le perdent : rien ne se trouve deux fois par son nom.
  clone.querySelectorAll('input,select,textarea,button,a').forEach(el => {const nom = el.getAttribute('aria-label'); if (nom) (el as HTMLElement).dataset.nom = nom; el.removeAttribute('aria-label'); el.removeAttribute('title');});
  const boite = document.createElement('div');
  boite.className = 'v2-fantome'; boite.setAttribute('aria-hidden', 'true'); boite.inert = true;
  Object.assign(boite.style, {left: `${de.left}px`, top: `${de.top}px`, width: `${de.width}px`, height: `${de.height}px`});
  boite.append(avecContexte(contenu, clone)); document.body.append(boite);
  if (fige) figer(boite);
  const part = jouer(boite, [{opacity: 1, transform: 'none'}, {opacity: 0, transform: `translateY(${-distance * sens}px)`}], {duration: duree, delay: delai, easing: jeton('--relay-ease-in', 'ease-in'), fill: 'forwards'});
  const fin = () => boite.remove();
  if (!part) {fin(); return;}
  part.onfinish = fin; part.oncancel = fin; window.setTimeout(fin, delai + duree + 340);
}
/** La surbrillance glisse de la ligne quittée à la ligne choisie (360 ms) ; la nouvelle ligne n’est teintée qu’à l’arrivée. */
export function glisserSurbrillance(liste: HTMLElement | null | undefined, de: HTMLElement | null | undefined, vers: HTMLElement | null | undefined) {
  if (!peut(liste) || !de || !vers || de === vers) return;
  const l = liste.getBoundingClientRect(), a = de.getBoundingClientRect(), b = vers.getBoundingClientRect();
  if (!a.height || !b.height) return;
  const voile = document.createElement('div'); voile.className = 'v2-surb'; voile.setAttribute('aria-hidden', 'true');
  Object.assign(voile.style, {left: `${b.left - l.left}px`, top: `${b.top - l.top + liste.scrollTop}px`, width: `${b.width}px`, height: `${b.height}px`});
  vers.classList.add('v2-surb-attend'); liste.append(voile);
  const va = jouer(voile, [{transform: `translateY(${a.top - b.top}px)`}, {transform: 'none'}], {duration: 360, easing: courbe.vif()});
  const fin = () => {voile.remove(); vers.classList.remove('v2-surb-attend');};
  if (!va) {fin(); return;}
  va.onfinish = fin; va.oncancel = fin; window.setTimeout(fin, 600);
}

/** Une ligne neuve arrive depuis le bouton qui l’a créée, en grandissant. */
export function arriverDe(ligne: HTMLElement | null | undefined, origine: Element | null | undefined, delai = 0) {
  if (!peut(ligne)) return;
  const a = ligne.getBoundingClientRect(), de = origine?.getBoundingClientRect();
  const dx = de && de.width ? de.left + de.width / 2 - (a.left + a.width / 2) : 80, dy = de && de.width ? de.top + de.height / 2 - (a.top + a.height / 2) : 0;
  jouer(ligne, [{transform: `translate(${dx}px, ${dy}px) scale(.5)`, opacity: 0}, {opacity: 1, offset: .4}, {transform: 'none', opacity: 1}], {duration: 520, delay: delai, easing: courbe.vif(), fill: 'backwards'});
}

/** Le double d’un petit élément (l’heure touchée) part vers l’endroit où il va se lire, en grandissant, et s’efface en arrivant. */
export function volerVers(source: HTMLElement | null | undefined, cible: Element | null | undefined, {delai = 160, duree = 520, grandit = 1.5}: {delai?: number; duree?: number; grandit?: number} = {}) {
  if (!peut(source) || !cible) return;
  const de = source.getBoundingClientRect(), a = cible.getBoundingClientRect();
  if (!de.width || !a.width) return;
  const double = source.cloneNode(true) as HTMLElement;
  double.removeAttribute('id'); double.setAttribute('aria-hidden', 'true'); double.inert = true; double.tabIndex = -1;
  const boite = document.createElement('div');
  boite.className = 'v2-vol-e'; boite.setAttribute('aria-hidden', 'true'); boite.inert = true;
  Object.assign(boite.style, {left: `${de.left}px`, top: `${de.top}px`, width: `${de.width}px`, height: `${de.height}px`});
  boite.append(double); document.body.append(boite);
  const dx = a.left + Math.min(a.width, 60) / 2 - (de.left + de.width / 2), dy = a.top + a.height / 2 - (de.top + de.height / 2);
  const vol = jouer(boite, [{transform: 'none', opacity: 1}, {opacity: 1, offset: .55}, {transform: `translate(${dx}px, ${dy}px) scale(${grandit})`, opacity: 0}], {duration: duree, delay: delai, easing: courbe.standard(), fill: 'both'});
  const fin = () => boite.remove();
  if (!vol) {fin(); return;}
  vol.onfinish = fin; vol.oncancel = fin; window.setTimeout(fin, delai + duree + 300);
}

/** Refus : la carte se secoue (420 ms, 6 px). */
export const secouer = (el: Element | null | undefined) => {if (el) jouer(el, [0, -6, 6, -4, 4, -2, 0].map(x => ({transform: `translateX(${x}px)`})), {duration: 420, easing: 'ease-out'});};
