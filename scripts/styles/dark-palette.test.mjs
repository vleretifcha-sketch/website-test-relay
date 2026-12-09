// D511Y — la feuille sombre des couleurs de palette suit les classes réellement utilisées par l’application.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

test('darkPalette.css est à jour', () => {
 execFileSync(process.execPath, [join(here, 'dark-palette.mjs'), '--check'], {stdio: 'pipe'});
});

test('les règles laissent intactes les variantes dark: écrites à la main et ne touchent ni aux voiles blancs ni au texte blanc', () => {
 const css = readFileSync(join(here, '../../apps/app/src/darkPalette.css'), 'utf8');
 const rules = css.split('\n').filter(line => line.startsWith('.dark '));
 assert.ok(rules.length > 50);
 for (const rule of rules) assert.match(rule, /:not\(\[class\*="dark:[a-z:]*-"\]\) \{/);
 assert.ok(!rules.some(rule => /\.text-white|\.bg-white\\\/(10|15|20|25)\b/.test(rule)));
 assert.ok(rules.some(rule => rule.startsWith('.dark .bg-amber-50:not')));
});
