import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {compile} from '@tailwindcss/node';import path from 'node:path';
import postcss from 'postcss';
import v3Cascade,{v3Color} from './tailwind-v3-cascade.mjs';
test('official v4 compiler retains Relay palette, shadows, radii and animate plugin',async()=>{
 for(const component of ['app','landing']){const entry=path.resolve('apps',component,'src/index.css');const compiler=await compile(await readFile(entry,'utf8'),{base:path.dirname(entry),onDependency(){}});const css=compiler.build(['bg-amber-100','shadow-sm','rounded-sm','ring-2','outline-none','animate-in','fade-in-0']);assert.match(css,/#fef3c7/i);assert.match(css,/0 1px 2px 0/);assert.match(css,/calc\(var\(--radius\) - 4px\)/);assert.match(css,/outline: 2px solid transparent/);assert.match(css,/@keyframes enter/);}
});
test('nested variants keep independent selectors and media conditions',async()=>{
 const input='@layer utilities {.red {&:hover {--relay-v3-color-bg: "#f00";} @media(min-width:768px){&:focus{--relay-v3-color-text: "#111";}}} .blue {&:hover {--relay-v3-color-bg: "#00f";} @media(min-width:768px){&:focus{--relay-v3-color-text: "#222";}}}}';
 const {root}=await postcss([v3Cascade()]).process(input,{from:undefined});const values={};root.walkRules(rule=>{if(rule.selector.startsWith('&'))values[rule.parent.type==='rule'?rule.parent.selector+rule.selector:rule.parent.parent.selector+rule.selector]=rule.nodes.filter(n=>n.type==='decl').map(n=>n.value);});
 assert.deepEqual(values,{'.red&:hover':['#f00'],'.red&:focus':['#111'],'.blue&:hover':['#00f'],'.blue&:focus':['#222']});assert.doesNotMatch(root.toString(),/--relay-v3-/);
});
test('pseudo content remains inside the responsive condition',async()=>{
 const {root}=await postcss([v3Cascade()]).process('.after\\:md\\:hidden::after {content:var(--tw-content);@media(width >= 768px){display:none;}}',{from:undefined});const rule=root.first;assert.equal(rule.nodes.some(n=>n.type==='decl'),false);assert.equal(rule.first.name,'media');assert.equal(rule.first.first.prop,'content');assert.equal(rule.first.last.prop,'display');
});
test('compatibility removes only compiler markers and known layers',async()=>{
 const result=await postcss([v3Cascade()]).process('@import "custom.css";@layer base{body{color:black}}@layer utilities{.a{--relay-v3-color-bg:"#123"}}@layer product{.product{color:red}}@supports(display:grid){.grid{display:grid}}@keyframes move{to{transform:translateX(2px)}}.ordinary{color:green}',{from:undefined});const css=result.css;assert.ok(css.indexOf('body')<css.indexOf('.a'));assert.ok(css.indexOf('.a')<css.indexOf('.ordinary'));assert.match(css,/@import "custom.css"/);assert.match(css,/@layer product/);assert.match(css,/@supports/);assert.match(css,/@keyframes move/);assert.doesNotMatch(css,/--relay-v3-/);
});
test('fixed colour alpha conversions leave unfamiliar mixes intact',()=>{
 assert.equal(v3Color('color-mix(in oklab, #abc 25%, transparent)'),'rgb(170 187 204 / 0.25)');assert.equal(v3Color('color-mix(in oklab, hsl(var(--primary)) 7%, transparent)'),'hsl(var(--primary) / 0.07)');for(const value of ['color-mix(in oklab, red 20%, blue)','color-mix(in srgb, #abcd 20%, transparent)','var(--unknown)'])assert.equal(v3Color(value),value);
});
test('space utilities use the v3 visible-sibling rule without v4 last-child margins',async()=>{
 const entry=path.resolve('apps/app/src/index.css');const compiler=await compile(await readFile(entry,'utf8'),{base:path.dirname(entry),onDependency(){}});const result=await postcss([v3Cascade()]).process(compiler.build(['space-x-4','space-y-4']),{from:entry});const old=[];result.root.walkRules(rule=>{if(rule.selector.includes('space-')){assert.equal(rule.selector.includes(':not(:last-child)'),false);old.push(rule.selector);}});assert.ok(old.some(selector=>selector.includes('space-x-4')&&selector.includes(':not([hidden]) ~ :not([hidden])')));assert.ok(old.some(selector=>selector.includes('space-y-4')&&selector.includes(':not([hidden]) ~ :not([hidden])')));
 const custom=await postcss([v3Cascade()]).process('.product>:not(:last-child){margin-block-end:1rem}',{from:undefined});assert.match(custom.css,/margin-block-end:1rem/);
});
test('official compiled utilities preserve variable shorthands, ring and legacy shadow intent',async()=>{
 const entry=path.resolve('apps/app/src/index.css');const compiler=await compile(await readFile(entry,'utf8'),{base:path.dirname(entry),onDependency(){}});const raw=compiler.build(['w-[--sidebar-width]','border-[--color-border]','ring-2','shadow-[var(--shadow-xs)]','hover:bg-red-100','hover:bg-blue-100','focus:bg-red-100']);const result=await postcss([v3Cascade()]).process(raw,{from:entry});assert.doesNotMatch(result.css,/--relay-v3-/);assert.match(result.css,/width: var\(--sidebar-width\)/);assert.match(result.css,/border-color: var\(--color-border\)/);assert.match(result.css,/--tw-ring-offset-shadow: var\(--tw-ring-inset,/);let shadow;result.root.walkRules(rule=>{if(rule.selector.includes('shadow-\\[var'))shadow=rule;});assert.ok(shadow);assert.equal(shadow.nodes.some(n=>n.type==='decl'&&n.prop==='box-shadow'),false);
 const hovers=[];result.root.walkRules(rule=>{if(rule.selector.startsWith('.hover\\:')&&rule.selector.endsWith(':hover'))hovers.push(rule.nodes.filter(n=>n.prop==='background-color').at(-1)?.value);});assert.ok(hovers.includes('#fee2e2'));assert.ok(hovers.includes('#dbeafe'));
});
test('a via stop keeps the explicit end colour whatever the compiled order, and fades to its own transparency otherwise',async()=>{
 const entry=path.resolve('apps/app/src/index.css');const compiler=await compile(await readFile(entry,'utf8'),{base:path.dirname(entry),onDependency(){}});
 const result=await postcss([v3Cascade()]).process(compiler.build(['bg-gradient-to-r','from-navy','via-primary-strong','to-primary-2']),{from:entry});
 const decls={};result.root.walkRules(rule=>{for(const name of ['from-navy','via-primary-strong','to-primary-2'])if(rule.selector==='.'+name)decls[name]=Object.fromEntries(rule.nodes.filter(n=>n.type==='decl').map(n=>[n.prop,n.value]));});
 assert.doesNotMatch(result.css,/--relay-v3-/);
 assert.equal(decls['via-primary-strong']['--relay-gradient-to'],undefined);
 assert.equal(decls['via-primary-strong']['--relay-gradient-stops'],'var(--relay-gradient-from), var(--relay-gradient-via), var(--relay-gradient-to-explicit, hsl(var(--primary-strong) / 0) var(--relay-gradient-to-position))');
 assert.equal(decls['to-primary-2']['--relay-gradient-to-explicit'],'hsl(var(--primary-2)) var(--relay-gradient-to-position)');
 assert.equal(decls['from-navy']['--relay-gradient-to-explicit'],'initial');
 assert.equal(decls['from-navy']['--relay-gradient-stops'],'var(--relay-gradient-from), var(--relay-gradient-to)');
});
