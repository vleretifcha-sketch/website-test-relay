import type {Plugin} from 'vite';
export function componentTagger(options?:{jsxSource?:boolean;tailwindConfig?:boolean}):Plugin;
export function exportInspectorTheme(projectRoot:string):Promise<{outfile:string;theme:Record<string,Record<string,string>>}>;
