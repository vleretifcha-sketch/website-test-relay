// Relay's existing cascade is flat: base, components, utilities, ordinary CSS.
// Restore that order after compilation by official Tailwind 4. Explicit markers
// preserve v3 colour/transform semantics and are removed from the delivered CSS.
import valueParser from 'postcss-value-parser';
const colorProperties={bg:'background-color',text:'color',border:'border-color','border-t':'border-top-color','border-r':'border-right-color','border-b':'border-bottom-color','border-l':'border-left-color','border-x':'border-inline-color','border-y':'border-block-color',ring:'--tw-ring-color',shadow:'--tw-shadow-color',outline:'outline-color',decoration:'text-decoration-color',fill:'fill',stroke:'stroke'};
export function v3Color(value){
 const parsed=valueParser(value),node=parsed.nodes.find(n=>n.type!=='space');
 if(node?.type!=='function'||node.value!=='color-mix')return value;
 const parts=[[]];for(const child of node.nodes){if(child.type==='div'&&child.value===',')parts.push([]);else parts.at(-1).push(child);}
 if(parts.length!==3||valueParser.stringify(parts[2]).trim()!=='transparent')return value;
 const percentage=parts[1].at(-1);if(percentage?.type!=='word'||!/^\d+(?:\.\d+)?%$/.test(percentage.value))return value;
 const alpha=Number(percentage.value.slice(0,-1))/100,base=v3Color(valueParser.stringify(parts[1].slice(0,-1)).trim());
 if(base==='transparent')return 'rgb(0 0 0 / 0)';
 if(/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(base)){let hex=base.slice(1);if(hex.length===3)hex=[...hex].map(x=>x+x).join('');return `rgb(${parseInt(hex.slice(0,2),16)} ${parseInt(hex.slice(2,4),16)} ${parseInt(hex.slice(4,6),16)} / ${alpha})`;}
 if(/^(hsl|rgb)\(/.test(base)&&!base.includes('/'))return base.slice(0,-1)+' / '+alpha+')';
 return value;
}
function transparentColor(value){if(/^(hsl|rgb)\(/.test(value)){const slash=value.lastIndexOf('/');return slash>=0?value.slice(0,slash)+'/ 0)':value.slice(0,-1)+' / 0)';}return v3Color('color-mix(in oklab, '+value+' 0%, transparent)');}
export default function v3Cascade(){return {postcssPlugin:'relay-v3-cascade',OnceExit(root){
 const order=['properties','theme','base','components','utilities'];const buckets=new Map(order.map(name=>[name,[]]));
 root.walkAtRules('layer',rule=>{if(rule.parent!==root)return;if(!rule.nodes&&rule.params.split(',').every(name=>buckets.has(name.trim()))){rule.remove();return;}const bucket=buckets.get(rule.params.trim());if(bucket){bucket.push(...rule.nodes.map(node=>node.clone()));rule.remove();}});
 const first=root.nodes.find(node=>node.type!=='comment'&&!(node.type==='atrule'&&['charset','import'].includes(node.name)));
 for(const name of order)for(const node of buckets.get(name)){if(first)root.insertBefore(first,node);else root.append(node);}
 const actions=new Map(),lastRules=new Map(),groupRules=new Map();
 const ruleKey=rule=>{const parents=[];let parent=rule.parent;while(parent&&parent!==root){parents.unshift(parent.type==='rule'?'rule:'+parent.selector:parent.type+':'+parent.name+':'+parent.params);parent=parent.parent;}return parents.join('|')+'|'+rule.selector;};
 root.walkRules(rule=>{const key=ruleKey(rule);lastRules.set(key,rule);const group=groupRules.get(key)??[];group.push(rule);groupRules.set(key,group);const markers=[];rule.walkDecls(decl=>{if(decl.parent===rule&&decl.prop.startsWith('--relay-v3-'))markers.push(decl);});for(const marker of markers){const group=actions.get(key)??new Map();group.set(marker.prop,JSON.parse(marker.value));actions.set(key,group);marker.remove();}});
 for(const [key,group]of actions){const rule=lastRules.get(key);for(const [name,value]of group){
  if(name==='--relay-v3-transform'){for(const prop of ['translate','rotate','scale'])rule.append({prop,value:'none'});rule.append({prop:'transform',value});}
  else if(name==='--relay-v3-gradient-direction')rule.append({prop:'background-image',value:'linear-gradient('+value+', var(--relay-gradient-stops))'});
  // v4 orders these utilities by name (from, to, via), unlike v3 (from, via, to): a via rule must not overwrite the
  // explicit end colour of a to rule. The via stops read that colour, or fade to a transparent via as v3 did.
  else if(name.startsWith('--relay-v3-gradient-')){const role=name.slice('--relay-v3-gradient-'.length),color=v3Color(value);rule.append({prop:'--relay-gradient-'+role,value:color+' var(--relay-gradient-'+role+'-position)'});if(role==='from'){rule.append({prop:'--relay-gradient-to',value:transparentColor(color)+' var(--relay-gradient-to-position)'});rule.append({prop:'--relay-gradient-to-explicit',value:'initial'});rule.append({prop:'--relay-gradient-stops',value:'var(--relay-gradient-from), var(--relay-gradient-to)'});}if(role==='to')rule.append({prop:'--relay-gradient-to-explicit',value:color+' var(--relay-gradient-to-position)'});if(role==='via')rule.append({prop:'--relay-gradient-stops',value:'var(--relay-gradient-from), var(--relay-gradient-via), var(--relay-gradient-to-explicit, '+transparentColor(color)+' var(--relay-gradient-to-position))'});}
  else if(name==='--relay-v3-outline'){rule.append({prop:'outline-style',value:'solid'});rule.append({prop:'outline-width',value});if(value==='2px')rule.append({prop:'outline-color',value:'transparent'});}
  else if(name==='--relay-v3-sr-only'||name==='--relay-v3-not-sr-only')rule.append({prop:'clip-path',value:'none'});
  else if(name==='--relay-v3-transition')rule.append({prop:'transition-property',value});
  else if(name==='--relay-v3-ring-width')rule.append({prop:'--tw-ring-offset-shadow',value:'var(--tw-ring-inset,) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color)'});
  else if(name==='--relay-v3-shadow-variable'){for(const member of groupRules.get(key))for(const decl of [...member.nodes])if(decl.type==='decl'&&decl.prop==='box-shadow')decl.remove();rule.append({prop:'--tw-shadow-color',value});rule.append({prop:'--tw-shadow',value:'var(--tw-shadow-colored, 0 0 #0000)'});}
  else if(name==='--relay-v3-transition-none'){for(const member of groupRules.get(key))for(const decl of [...member.nodes])if(decl.type==='decl'&&['transition-duration','transition-timing-function'].includes(decl.prop))decl.remove();}
  else{const property=colorProperties[name.slice('--relay-v3-color-'.length)];if(!property)throw Error('Unknown v3 compatibility marker');rule.append({prop:property,value:v3Color(value)});}
 }}
 // v3's pseudo content is guarded by the complete variant condition. v4 may
 // hoist it outside a nested @media; keep it inside that condition as before.
 root.walkRules(rule=>{const content=rule.nodes?.find(node=>node.type==='decl'&&node.prop==='content'&&node.value==='var(--tw-content)');if(!content||!/::(?:before|after)$/.test(rule.selector))return;const others=rule.nodes.filter(node=>node!==content&&node.type!=='comment');if(!others.length||others.some(node=>node.type!=='atrule'))return;for(const child of others)child.prepend(content.clone());content.remove();});
 root.walkRules(rule=>{if(rule.nodes?.some(node=>node.type==='decl'&&/^border(?:-[a-z]+)*-width$/.test(node.prop)))for(const node of [...rule.nodes])if(node.type==='decl'&&/^border(?:-[a-z]+)*-style$/.test(node.prop)&&node.value==='var(--tw-border-style)')node.remove();});
 root.walkRules(rule=>{if(rule.selector.includes(':not(:last-child)')&&rule.nodes?.some(node=>node.type==='decl'&&/^--tw-space-[xy]-reverse$/.test(node.prop))&&rule.nodes.some(node=>node.type==='decl'&&/^margin-(?:block|inline)-(?:start|end)$/.test(node.prop)))rule.remove();});
 root.walkDecls('box-shadow',decl=>{if(decl.value.replaceAll(' ','')==='var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)')decl.value='var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)';});
 }};}
v3Cascade.postcss=true;
