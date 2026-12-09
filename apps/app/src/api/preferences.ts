import {useSyncExternalStore} from 'react';

/** D511Y : préférences d’affichage de l’utilisateur. D643Y : gardées aussi sur le compte (préférences synchronisées,
 * voir preferencesSync.ts) ; cet appareil en garde une copie pour l’affichage avant connexion.
 * Le thème et les animations sont appliqués à <html> avant le premier rendu par `public/relay-theme.js`
 * (la CSP n’autorise aucun script en ligne) ; ce module reprend ensuite la main et suit le système en direct.
 * Aucune donnée personnelle : seulement des choix d’affichage. Stockage indisponible : le choix vaut pour la page. */
export type ThemePreference='system'|'light'|'dark';
export type MotionPreference='system'|'reduce';
export type HomePreference='dashboard'|'agenda'|'calls';
export type DensityPreference='comfortable'|'compact';
export type Preferences={theme:ThemePreference;motion:MotionPreference;home:HomePreference;density:DensityPreference};

export const PREFERENCES_KEY='relay.preferences.v1';
// D643Y : « Système » par défaut, la partie cabinet et la console étant revues en sombre (D561Y, D589Y).
export const defaultPreferences:Preferences={theme:'system',motion:'system',home:'calls',density:'comfortable'};

const pick=<T extends string>(value:unknown,allowed:readonly T[],fallback:T):T=>typeof value==='string'&&(allowed as readonly string[]).includes(value)?value as T:fallback;
export function parsePreferences(raw:string|null|undefined):Preferences{
 let value:Record<string,unknown>={};
 try{const parsed:unknown=raw?JSON.parse(raw):{};if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))value=parsed as Record<string,unknown>;}catch{/* valeur abîmée : réglages par défaut */}
 return {
  theme:pick(value.theme,['system','light','dark'],defaultPreferences.theme),
  motion:pick(value.motion,['system','reduce'],defaultPreferences.motion),
  home:pick(value.home,['dashboard','agenda','calls'],defaultPreferences.home),
  density:pick(value.density,['comfortable','compact'],defaultPreferences.density),
 };
}

const read=():Preferences=>{try{return parsePreferences(window.localStorage?.getItem(PREFERENCES_KEY));}catch{return defaultPreferences;}};
let current:Preferences|undefined;
const listeners=new Set<()=>void>();
const media=(query:string)=>{try{return typeof window!=='undefined'&&typeof window.matchMedia==='function'?window.matchMedia(query):undefined;}catch{return undefined;}};

export function systemPrefersDark(){return media('(prefers-color-scheme: dark)')?.matches===true;}
export function resolvedTheme(preferences:Preferences=getPreferences()):'light'|'dark'{return preferences.theme==='system'?(systemPrefersDark()?'dark':'light'):preferences.theme;}
/** Mouvement réduit : choix de l’utilisateur ou réglage du système. À utiliser à la place de `matchMedia` seul. */
export function prefersReducedMotion(){
 if(typeof document!=='undefined'&&document.documentElement.dataset.motion==='reduce')return true;
 return media('(prefers-reduced-motion: reduce)')?.matches===true;
}

export function applyPreferences(preferences:Preferences=getPreferences()){
 if(typeof document==='undefined')return;
 const root=document.documentElement,dark=resolvedTheme(preferences)==='dark';
 root.classList.toggle('dark',dark);
 root.style.colorScheme=dark?'dark':'light';
 if(preferences.motion==='reduce')root.dataset.motion='reduce';else delete root.dataset.motion;
 // D643Y : densité compacte (appliquée par la feuille de style aux écrans avec souris) ; barre d’état du téléphone au thème choisi.
 if(preferences.density==='compact')root.dataset.density='compact';else delete root.dataset.density;
 document.querySelectorAll('meta[name="theme-color"]').forEach(meta=>meta.setAttribute('content',dark?'#0c1220':'#147fae'));
}

export function getPreferences():Preferences{return current??=read();}
type Origin='local'|'account';
const changes=new Set<(preferences:Preferences,origin:Origin)=>void>();
/** D643Y : être prévenu de chaque changement (et de son origine : cet écran ou le compte). */
export function onPreferencesChange(listener:(preferences:Preferences,origin:Origin)=>void){changes.add(listener);return ()=>{changes.delete(listener);};}
export function setPreferences(patch:Partial<Preferences>,origin:Origin='local'){
 const before=getPreferences();
 current={...before,...patch};
 try{window.localStorage?.setItem(PREFERENCES_KEY,JSON.stringify(current));}catch{/* stockage indisponible : le choix vaut pour cette page */}
 applyPreferences(current);
 listeners.forEach(listener=>listener());
 const after=current;
 if((Object.keys(after) as (keyof Preferences)[]).some(key=>after[key]!==before[key]))changes.forEach(listener=>listener(after,origin));
}

let watching=false;
function watch(){
 if(watching||typeof window==='undefined')return;watching=true;
 // Le système change de thème (soir, réglage) : on suit tant que l’utilisateur a choisi « Système ».
 const scheme=media('(prefers-color-scheme: dark)');
 const follow=()=>{if(getPreferences().theme==='system'){applyPreferences();listeners.forEach(listener=>listener());}};
 scheme?.addEventListener?.('change',follow);
 // Un autre onglet change les préférences : celui-ci suit.
 window.addEventListener('storage',event=>{if(event.key!==PREFERENCES_KEY)return;current=parsePreferences(event.newValue);applyPreferences(current);listeners.forEach(listener=>listener());});
}

export function initPreferences(){current=read();applyPreferences(current);watch();}

const subscribe=(listener:()=>void)=>{watch();listeners.add(listener);return ()=>{listeners.delete(listener);};};
export function usePreferences():[Preferences,(patch:Partial<Preferences>)=>void]{
 const value=useSyncExternalStore(subscribe,getPreferences,getPreferences);
 return [value,setPreferences];
}
/** Thème effectivement affiché (suit le système en direct pour « Système »). */
export function useResolvedTheme(){
 return useSyncExternalStore(subscribe,()=>resolvedTheme(),()=>'light' as const);
}

/** Réservé aux tests. */
export function resetPreferencesForTests(){current=undefined;listeners.clear();changes.clear();}
