#!/usr/bin/env node
// D513Y — icônes de l’application installable (écran d’accueil du téléphone, bureau) : logo Relay blanc sur le dégradé Relay.
// D515Y — et le favicon, identique pour l’application et le site (demande de Yaniss).
// Rendu par le Chromium de Playwright (dépendance de développement déjà présente) dans apps/app/public/icons/.
// Usage : node scripts/styles/pwa-icons.mjs   (à relancer seulement si le logo ou la palette changent)
//         CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node scripts/styles/pwa-icons.mjs
//         (Chrome du système, si les navigateurs de Playwright ne sont pas installés)
//         node scripts/styles/pwa-icons.mjs apple-touch-icon.png   (D610Y : seulement les icônes nommées ; favicon.ico
//         n’est alors réécrit, pour l’application seule, que si un favicon est demandé)
import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const app = join(here, '../../apps/app');
const out = join(app, 'public/icons');
mkdirSync(out, {recursive: true});
// Le logo est monochrome : sa couleur passe au blanc pour l’icône. D610Y : rendu en bloc, sans quoi la hauteur de ligne
// le décale vers le bas dans les plus petites icônes (favicon 16 px).
const logo = readFileSync(join(app, 'src/assets/logo-relay-symbol.svg'), 'utf8').replace(/#338099/g, '#ffffff');

// `scale` : part du côté occupée par le logo. Les icônes « maskable » gardent le logo dans la zone sûre (cercle de 80 %).
const icons = [
 {file: 'relay-192.png', size: 192, scale: .54, radius: .22},
 {file: 'relay-512.png', size: 512, scale: .54, radius: .22},
 {file: 'relay-maskable-512.png', size: 512, scale: .42, radius: 0},
 {file: 'apple-touch-icon.png', size: 180, scale: .52, radius: 0},
 // Favicon (onglet du navigateur) : la même icône que l’application installée, pour l’application et le site.
 {file: 'favicon-32.png', size: 32, scale: .6, radius: .22},
 {file: 'favicon-16.png', size: 16, scale: .64, radius: .2},
];

const only = process.argv.slice(2);
const unknown = only.filter(file => !icons.some(icon => icon.file === file));
if (unknown.length) throw new Error(`Icônes inconnues : ${unknown.join(', ')}`);
const selected = only.length ? icons.filter(icon => only.includes(icon.file)) : icons;

const browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {});
try {
 // D610Y : une fenêtre de 180 px est sous la largeur minimale de Chrome sans interface ; la capture de la page entière y
 // sortait coupée et dédoublée (icône Apple). Fenêtre fixe de 512 px, et capture de l’icône seule, à sa taille exacte.
 const page = await browser.newPage({deviceScaleFactor: 1, viewport: {width: 512, height: 512}});
 for (const {file, size, scale, radius} of selected) {
  await page.setContent(`<!doctype html><html><body style="margin:0;background:transparent">
   <div id="icon" style="width:${size}px;height:${size}px;border-radius:${radius * size}px;display:grid;place-items:center;
    background:radial-gradient(70% 70% at 15% 100%, rgb(9 20 40 / .45), transparent 70%), linear-gradient(135deg, hsl(201 80% 30%) 0%, hsl(199 78% 38%) 50%, hsl(188 72% 40%) 100%)">
    <div style="width:${scale * size}px;height:${scale * size}px">${logo.replace('<svg ', '<svg style="display:block;width:100%;height:100%" ')}</div>
   </div></body></html>`);
  // Sans arrondi (icône Apple, maskable), l’image reste opaque : l’écran d’accueil applique son propre masque.
  await page.locator('#icon').screenshot({path: join(out, file), omitBackground: radius > 0});
  console.log(`icons/${file} (${size} px)`);
 }
} finally {
 await browser.close();
}

if (only.length && !selected.some(icon => icon.file.startsWith('favicon-'))) process.exit(0);
// favicon.ico : les deux PNG (16 et 32 px) rangés dans un conteneur ICO, servi à /favicon.ico par l’application et le site.
const images = [16, 32].map(size => ({size, data: readFileSync(join(out, `favicon-${size}.png`))}));
const header = Buffer.alloc(6); header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(images.length, 4);
let offset = 6 + 16 * images.length;
const entries = images.map(({size, data}) => {
 const entry = Buffer.alloc(16);
 entry.writeUInt8(size, 0); entry.writeUInt8(size, 1); entry.writeUInt16LE(1, 4); entry.writeUInt16LE(32, 6);
 entry.writeUInt32LE(data.length, 8); entry.writeUInt32LE(offset, 12); offset += data.length;
 return entry;
});
const ico = join(app, 'public/favicon.ico');
writeFileSync(ico, Buffer.concat([header, ...entries, ...images.map(image => image.data)]));
// D610Y : avec une liste d’icônes, seule l’application est réécrite ; le site garde son favicon jusqu’à une régénération complète.
if (only.length) console.log('favicon.ico (application ; site non modifié)');
else {
 copyFileSync(ico, join(here, '../../apps/landing/public/favicon.ico'));
 console.log('favicon.ico (application et site)');
}
