// Explicit compatibility for utilities whose CSS semantics changed in Tailwind 4.
// Compiled by Tailwind 4's official plugin API; no legacy compiler is bundled.
import plugin from 'tailwindcss/plugin';
import v3Theme from './tailwind-v3-theme.json' with {type:'json'};
const transform='translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))';

const flatten=(object,prefix='')=>Object.fromEntries(Object.entries(object).flatMap(([key,value])=>{const name=key==='DEFAULT'?prefix:prefix?prefix+'-'+key:key;return typeof value==='object'?Object.entries(flatten(value,name)):[[name,value]];}));
export default plugin(({addBase,addUtilities,matchUtilities,theme})=>{
 addBase({'*, ::before, ::after':{'--tw-translate-x':'0','--tw-translate-y':'0','--tw-rotate':'0','--tw-skew-x':'0','--tw-skew-y':'0','--tw-scale-x':'1','--tw-scale-y':'1','--tw-ring-offset-shadow':'0 0 #0000','--relay-gradient-from-position':' ','--relay-gradient-via-position':' ','--relay-gradient-to-position':' '},':root':{'--default-transition-timing-function':'cubic-bezier(0.4, 0, 0.2, 1)','--default-transition-duration':'150ms'}});
 const colors={...flatten(theme('colors')),...flatten(v3Theme.colors)};
 for(const name of ['bg','text','border','border-t','border-r','border-b','border-l','border-x','border-y','ring','shadow','outline','decoration','fill','stroke']){
  matchUtilities({[name]:value=>({['--relay-v3-color-'+name]:JSON.stringify(value)})},{values:colors,type:['color'],modifiers:theme('opacity')});
 }
 matchUtilities({ring:value=>({'--relay-v3-ring-width':JSON.stringify(value)})},{values:theme('ringWidth'),type:['length']});
 addUtilities({'.ring':{'--relay-v3-ring-width':'"3px"'}});
 matchUtilities({shadow:value=>/^var\(--[\w-]+\)$/.test(value)?{'--relay-v3-shadow-variable':JSON.stringify(value)}:{}},{values:{},type:['any']});
 for(const [name,property]of [['w','width'],['max-w','max-width'],['bg','background-color'],['border','border-color']])matchUtilities({[name]:value=>/^--[\w-]+$/.test(value)?{[property]:'var('+value+')'}:{}},{values:{},type:['any']});
 for(const name of ['from','via','to'])matchUtilities({[name]:value=>({['--relay-v3-gradient-'+name]:JSON.stringify(value)})},{values:colors,type:['color'],modifiers:theme('opacity')});
 for(const [name,direction]of [['t','to top'],['tr','to top right'],['r','to right'],['br','to bottom right'],['b','to bottom'],['bl','to bottom left'],['l','to left'],['tl','to top left']])addUtilities({['.bg-gradient-to-'+name]:{'--relay-v3-gradient-direction':JSON.stringify(direction)}});
 for(const axis of ['x','y']){
  matchUtilities({['translate-'+axis]:value=>({translate:'none',['--tw-translate-'+axis]:value,transform,'--relay-v3-transform':JSON.stringify(transform)})},{values:theme('translate'),supportsNegativeValues:true});
  matchUtilities({['skew-'+axis]:value=>({['--tw-skew-'+axis]:value,transform,'--relay-v3-transform':JSON.stringify(transform)})},{values:theme('skew'),supportsNegativeValues:true});
  matchUtilities({['scale-'+axis]:value=>({scale:'none',['--tw-scale-'+axis]:value,transform,'--relay-v3-transform':JSON.stringify(transform)})},{values:theme('scale'),supportsNegativeValues:true});
 }
 matchUtilities({rotate:value=>({rotate:'none','--tw-rotate':value,transform,'--relay-v3-transform':JSON.stringify(transform)})},{values:theme('rotate'),supportsNegativeValues:true});
 matchUtilities({scale:value=>({scale:'none','--tw-scale-x':value,'--tw-scale-y':value,transform,'--relay-v3-transform':JSON.stringify(transform)})},{values:theme('scale'),supportsNegativeValues:true});
 addUtilities({'.transform':{translate:'none',rotate:'none',scale:'none',transform,'--relay-v3-transform':JSON.stringify(transform)},'.transform-none':{translate:'none',rotate:'none',scale:'none',transform:'none','--relay-v3-transform':'"none"'}});
 for(const [axis,start,end]of [['x','left','right'],['y','top','bottom']]){
  matchUtilities({['space-'+axis]:value=>({'> :not([hidden]) ~ :not([hidden])':{['--tw-space-'+axis+'-reverse']:'0',['margin-'+start]:`calc(${value} * calc(1 - var(--tw-space-${axis}-reverse)))`,['margin-'+end]:`calc(${value} * var(--tw-space-${axis}-reverse))`}})},{values:theme('spacing'),supportsNegativeValues:true});
  addUtilities({['.space-'+axis+'-reverse']:{'> :not([hidden]) ~ :not([hidden])':{['--tw-space-'+axis+'-reverse']:'1'}}});
 }
});
