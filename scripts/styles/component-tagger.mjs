/** Relay development inspector: compatible componentTagger({jsxSource,tailwindConfig}).
 * Keeps sourceElementMap/ Symbol.for('__jsxSource__') and tailwind.config.lov.json.
 * Uses the official pinned Tailwind 4 design system; no v3 resolveConfig dependency.
 * Defaults remain opt-in through LOVABLE_DEV_SERVER=true, as in the previous plugin.
 */
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import postcss from 'postcss';
import {__unstable__loadDesignSystem as loadDesignSystem} from '@tailwindcss/node';
const virtual='\0relay-component-source/jsx-dev-runtime';
const namespaces={colors:'--color',screens:'--breakpoint',spacing:'--spacing',borderRadius:'--radius',fontFamily:'--font',opacity:'--opacity'};
export async function exportInspectorTheme(projectRoot){
 const entry=path.join(projectRoot,'src/index.css');
 const css=await readFile(entry,'utf8');
 const design=await loadDesignSystem(css,{base:path.dirname(entry)});
 const rootVars={};postcss.parse(css).walkRules(rule=>{if(rule.selector===':root')rule.walkDecls(decl=>{if(decl.prop.startsWith('--'))rootVars[decl.prop]=decl.value;});});
 const resolve=(value,depth=0)=>depth>=8?value:value.replace(/var\(\s*(--[\w-]+)(?:\s*,\s*([^)]*))?\s*\)/g,(match,name,fallback)=>Object.hasOwn(rootVars,name)?resolve(rootVars[name],depth+1):fallback??match);
 const theme={};
 for(const [name,namespace] of Object.entries(namespaces)){
  theme[name]=Object.fromEntries([...design.theme.namespace(namespace)].filter(([key])=>key!==null).map(([key,value])=>[key,resolve(value)]));
 }
 const outfile=path.join(projectRoot,'src/tailwind.config.lov.json');
 await mkdir(path.dirname(outfile),{recursive:true});await writeFile(outfile,JSON.stringify({theme},null,2)+'\n');
 return {outfile,theme};
}
export function componentTagger({jsxSource=process.env.LOVABLE_DEV_SERVER==='true',tailwindConfig=process.env.LOVABLE_DEV_SERVER==='true'}={}){
 let projectRoot;let queued=Promise.resolve();
 const run=()=>queued=queued.catch(()=>undefined).then(()=>exportInspectorTheme(projectRoot));
 return {name:'relay-component-tagger',enforce:'pre',
  configResolved(config){projectRoot=config.root;},
  async buildStart(){if(tailwindConfig)await run();},
  configureServer(server){if(!tailwindConfig)return;const watched=new Set(['tailwind.config.ts','src/index.css'].map(file=>path.join(projectRoot,file)));server.watcher.add([...watched]);const changed=file=>{if(watched.has(path.normalize(file)))void run().catch(error=>server.config.logger.error(error.message));};server.watcher.on('change',changed);server.httpServer?.once('close',()=>server.watcher.off('change',changed));},
  resolveId(id,importer){return jsxSource&&id==='react/jsx-dev-runtime'&&!importer?.includes(virtual)?virtual:null;},
  async load(id){return id===virtual&&jsxSource?await readFile(new URL('./component-source-runtime.mjs',import.meta.url),'utf8'):null;}
 };
}
