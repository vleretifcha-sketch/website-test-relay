#!/usr/bin/env node
// D511Y — mode sombre des couleurs Tailwind écrites en dur (bg-amber-50, text-emerald-800, border-sky-200…).
// Les jetons de thème (bg-card, text-muted-foreground…) basculent seuls ; ces teintes claires de la palette non.
// Ce script relit les classes réellement utilisées par l’application et écrit apps/app/src/darkPalette.css :
// sous `.dark`, les fonds pâles deviennent des teintes sombres, les textes foncés des textes clairs, les bordures
// des liserés translucides. Un élément qui a déjà sa variante `dark:` (même propriété) est laissé tel quel.
// Usage : node scripts/styles/dark-palette.mjs          (écrit le fichier)
//         node scripts/styles/dark-palette.mjs --check  (échoue si le fichier n’est pas à jour)
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..', '..');
const source = join(repo, 'apps/app/src');
const target = join(source, 'darkPalette.css');
const {colors} = JSON.parse(readFileSync(join(here, 'tailwind-v3-theme.json'), 'utf8'));

const neutrals = new Set(['slate', 'gray', 'zinc', 'neutral', 'stone']);
const hues = Object.keys(colors).filter(name => typeof colors[name] === 'object');
const pattern = new RegExp(String.raw`(?<![\w:-])(hover:)?(bg|text|border|border-[lrtbxy]|ring|from|via|to)-(${[...hues, 'white'].join('|')})(?:-(\d{2,3}))?(?:\/(\d{1,3}))?(?![\w\-\/\[])`, 'g');

function* files(directory) {
 for (const entry of readdirSync(directory, {withFileTypes: true})) {
  const path = join(directory, entry.name);
  if (entry.isDirectory()) yield* files(path);
  else if (/\.(tsx|ts)$/.test(entry.name) && !/\.test\./.test(entry.name)) yield path;
 }
}

const used = new Map();
for (const file of files(source)) for (const match of readFileSync(file, 'utf8').matchAll(pattern)) used.set(match[0], match.slice(1));

const card = 'hsl(var(--card))';
const token = (name, opacity) => opacity ? `hsl(var(--${name}) / ${opacity / 100})` : `hsl(var(--${name}))`;
const mix = (color, percent, base = 'transparent') => `color-mix(in oklab, ${color} ${Math.round(percent)}%, ${base})`;
const scaled = (percent, opacity, floor) => opacity ? Math.max(floor, percent * opacity / 100) : percent;

/** Couleur sombre d’une classe claire, ou null quand la classe convient déjà au sombre (teintes moyennes, voiles blancs…). */
function darkValue(property, hue, shade, opacity) {
 const o = opacity ? Number(opacity) : 0;
 if (hue === 'white') {
  if (property === 'text') return null;
  if (o && o < 50) return null; // voile blanc sur un aplat coloré : identique en sombre
  return property === 'bg' || ['from', 'via', 'to'].includes(property) ? token('card', o) : token('card');
 }
 const scale = colors[hue], mid = scale['500'];
 if (neutrals.has(hue)) {
  if (property === 'text') return ['500', '600'].includes(shade) ? token('muted-foreground') : ['700', '800', '900', '950'].includes(shade) ? token('foreground') : null;
  if (property === 'bg' || ['from', 'via', 'to'].includes(property)) return ({'50': token('muted', o), '100': token('secondary', o), '200': token('border', o), '300': token('input', o)})[shade] ?? null;
  return ['100', '200', '300'].includes(shade) ? token('border') : null;
 }
 if (property === 'text') {
  const light = ({'600': '400', '700': '300', '800': '200', '900': '100', '950': '100'})[shade];
  return light ? (o ? mix(scale[light], o) : scale[light]) : null;
 }
 if (property === 'bg') {
  const percent = ({'50': 12, '100': 18, '200': 26})[shade];
  if (!percent) return null;
  return o ? mix(mid, scaled(percent + 2, o, 6)) : mix(mid, percent, card);
 }
 if (['from', 'via', 'to'].includes(property)) {
  const percent = ({'50': 14, '100': 18, '200': 24, '300': 30})[shade];
  return percent ? mix(mid, scaled(percent, o, 8), card) : null;
 }
 // Bordures et anneaux : liseré translucide de la teinte moyenne.
 return ['100', '200', '300'].includes(shade) ? mix(mid, scaled(36, o, 16)) : null;
}

const escape = name => name.replace(/[:/.]/g, character => `\\${character}`);
const declaration = (property, value) => property === 'bg' ? `background-color: ${value}`
 : property === 'text' ? `color: ${value}`
 : property === 'ring' ? `--tw-ring-color: ${value}`
 // Les dégradés passent aussi par la couche de compatibilité v3 (--relay-gradient-*) ; seul l’arrêt de la classe est remplacé.
 : ['from', 'via', 'to'].includes(property) ? `--tw-gradient-${property}: ${value}; --relay-gradient-${property}: ${value} var(--relay-gradient-${property}-position)`
 : `${({'border': 'border-color', 'border-t': 'border-top-color', 'border-b': 'border-bottom-color', 'border-l': 'border-left-color', 'border-r': 'border-right-color', 'border-x': 'border-inline-color', 'border-y': 'border-block-color'})[property]}: ${value}`;

const rules = [];
for (const [name, [hover, property, hue, shade = '', opacity]] of [...used].sort(([a], [b]) => a.localeCompare(b))) {
 if (hue !== 'white' && !shade) continue;
 const value = darkValue(property, hue, shade, opacity);
 if (!value) continue;
 const family = property.startsWith('border') ? 'border' : property;
 const guard = `:not([class*="dark:${hover ?? ''}${family}-"])`;
 rules.push(`.dark .${escape(name)}${hover ? ':hover' : ''}${guard} { ${declaration(property, value)}; }`);
}

const css = `/* Généré par scripts/styles/dark-palette.mjs (D511Y) — ne pas modifier à la main.
   Mode sombre des couleurs de palette écrites en dur ; un élément qui a sa propre variante dark: est laissé tel quel. */
${rules.join('\n')}
`;

if (process.argv.includes('--check')) {
 let current = '';
 try {current = readFileSync(target, 'utf8');} catch {/* absent */}
 if (current !== css) {console.error('apps/app/src/darkPalette.css n’est pas à jour : node scripts/styles/dark-palette.mjs'); process.exit(1);}
 console.log(`darkPalette.css à jour (${rules.length} règles).`);
} else {
 writeFileSync(target, css);
 console.log(`darkPalette.css écrit (${rules.length} règles).`);
}
