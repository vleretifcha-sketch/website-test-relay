import {useEffect, useState, type CSSProperties} from 'react';
import {flushSync} from 'react-dom';
import {onPreferencesChange, prefersReducedMotion} from '../preferences';

/**
 * D923Y — mouvement commun de la V2.
 * - Entrée en cascade : chaque bloc monte de 7 px et apparaît, un rang toutes les 42 ms (`--relay-stagger-step`), plafonné à
 *   12 rangs : `<li className="v2-entree" style={entree(i)}>`.
 * - Appui : `v2-appui` (léger enfoncement au clic, 80 ms).
 * - Pose : `v2-pose` (ce qui arrive se pose avec le ressort vif, sans rebond excessif).
 * Avec « réduire les animations » (système ou réglage de Relay), l’état final s’affiche tout de suite.
 */
export const RANGS_MAX = 12;
export const entree = (rang: number): CSSProperties => ({'--v2-i': Math.max(0, Math.min(RANGS_MAX, Math.floor(rang)))} as CSSProperties);

/** Mouvement réduit, suivi en direct : réglage du système ou choix fait dans les préférences de Relay. */
export function useMouvementReduit(): boolean {
  const [reduit, setReduit] = useState(prefersReducedMotion);
  useEffect(() => {
    const lire = () => setReduit(prefersReducedMotion());
    let media: MediaQueryList | undefined;
    try {media = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : undefined;} catch {media = undefined;}
    media?.addEventListener?.('change', lire);
    const stop = onPreferencesChange(lire);
    lire();
    return () => {media?.removeEventListener?.('change', lire); stop();};
  }, []);
  return reduit;
}

/** Largeur du bureau (768 px et plus) : panneau ancré à droite ; en dessous, feuille du bas.
 *  26 novembre (relecture, CAD-I22, I23) : à partir de 1 440 px, l’assistant ouvert repousse la page de 396 px (`index.css`, point 8) ;
 *  la largeur demandée se compte alors sur la place qui reste, pour que les tableaux et en-têtes ne s’écrasent pas sous le panneau.
 *  D1061Y : de même, le menu déployé au bureau (`data-relay-menu="deploye"`, ApiFrame) laisse à la page 186 px de moins que le rail
 *  (232 + 18 au lieu de 64 + 0). Un seuil de bureau (1 024 px et plus) se compte donc 186 px plus loin ; un seuil de tablette (sous
 *  1 024 px, page = fenêtre − 48 px) se compte sur la place réelle (fenêtre − 272 px), soit 224 px plus loin. Menu réduit : inchangé. */
/** Décalage du seuil `px` : menu déployé au bureau, puis assistant qui repousse la page (voir ci-dessus). */
const decalages = (px: number) => ({menu: px >= 1024 ? 186 : 224, assistant: 396});
export function useLargeurMin(px: number): boolean {
  const lire = () => {
    try {
      if (typeof window.matchMedia !== 'function') return true;
      const m = (q: string) => window.matchMedia(q).matches;
      if (!m(`(min-width: ${px}px)`)) return false;
      const root = document.documentElement, d = decalages(px);
      const menu = root.getAttribute('data-relay-menu') === 'deploye' && m('(min-width: 1024px)') ? d.menu : 0;
      const pousse = root.getAttribute('data-relay-assistant') === 'ouvert' && m('(min-width: 1440px)') ? d.assistant : 0;
      return !(menu + pousse) || m(`(min-width: ${px + menu + pousse}px)`);
    } catch {return true;}
  };
  const [ok, setOk] = useState(lire);
  useEffect(() => {
    const suivre = () => setOk(lire());
    const medias: MediaQueryList[] = [], d = decalages(px);
    try {if (typeof window.matchMedia === 'function') for (const q of new Set([px, px + d.menu, px + d.assistant, px + d.menu + d.assistant, 1024, 1440])) medias.push(window.matchMedia(`(min-width: ${q}px)`));} catch {/* lecture seule */}
    for (const media of medias) media.addEventListener?.('change', suivre);
    // La page repoussée et sa forme étroite arrivent dans la même image : le rendu suit l’attribut aussitôt, avant que le navigateur peigne.
    const observe = typeof MutationObserver === 'function' ? new MutationObserver(() => flushSync(suivre)) : null;
    observe?.observe(document.documentElement, {attributes: true, attributeFilter: ['data-relay-assistant', 'data-relay-menu']});
    suivre();
    return () => {for (const media of medias) media.removeEventListener?.('change', suivre); observe?.disconnect();};
  }, [px]);
  return ok;
}
