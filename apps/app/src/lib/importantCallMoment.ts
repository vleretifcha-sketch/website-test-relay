import type {TranscriptMessage} from './normalizeTranscript';
/** `urgent` : signal exprimé (douleur, saignement…) ; faux pour une simple demande (rendez-vous, rappel, devis). Seul l’urgent porte le rouge. */
export type ImportantCallMoment={index:number;startSeconds:number;endSeconds:number;reason:string;urgent:boolean;timed?:boolean};
const alert=/\b(urgence|urgent|douleur|saigne|saignement|infection|accident|gonfl\w*|fièvre)\b/i;
const action=/rendez-vous|\brdv\b|annul|déplac|rappel|devis|ordonnance/i;
/** A review cue, never a diagnosis. Untimed text must never become an invented audio interval. */
export function detectImportantCallMoment(transcript:TranscriptMessage[],durationSeconds:number):ImportantCallMoment|null{
 if(!Number.isFinite(durationSeconds)||durationSeconds<=0)return null;
 let best:{index:number;score:number;urgent:boolean}|null=null;
 transcript.forEach((line,index)=>{
  if(line.role!=='user')return;
  const text=line.text.replace(/(?:pas (?:de |d’|d')?|sans |aucun[e]? )[^.,;!?]{0,45}/gi,'');
  const urgent=alert.test(text),request=action.test(text);if(!urgent&&!request)return;
  const score=(urgent?10:0)+(request?4:0);if(!best||score>best.score)best={index,score,urgent};
 });
 if(!best)return null;
 const chosen=best as {index:number;score:number;urgent:boolean},line=transcript[chosen.index];
 const timed=Number.isFinite(line.startMs)&&Number.isFinite(line.endMs)&&line.startMs>=0&&line.endMs>line.startMs&&line.endMs<=durationSeconds*1000;
 return {index:chosen.index,startSeconds:timed?Math.max(0,line.startMs/1000-2):0,endSeconds:timed?Math.min(durationSeconds,line.endMs/1000+2):0,timed,urgent:chosen.urgent,reason:chosen.urgent?'Signal exprimé par l’appelant, à revoir':'Demande exprimée par l’appelant, à revoir'};
}
