import type {TranscriptMessage} from '@/lib/normalizeTranscript';
import type {ChannelActivity} from './waveformSignal';

export type VoiceLayout='unknown'|'caller-left'|'caller-right';

/**
 * D485Y : disposition des voix d’un enregistrement stéréo déduite de la transcription horodatée. Chaque réplique est rapprochée
 * du canal seul actif pendant qu’elle est prononcée. Il faut au moins 3 s de recouvrement et un écart net (trois fois plus) pour
 * conclure ; sinon les voix restent « Voix 1 / Voix 2 », à attribuer dans les options. Sans activité par canal (mono), rien n’est déduit.
 */
export function layoutFromTranscript(activity:ChannelActivity[],transcript:TranscriptMessage[]|undefined):VoiceLayout{
  if(!transcript?.length||!activity.length)return 'unknown';
  let callerLeft=0,callerRight=0;
  for(const message of transcript){
    if(message.startMs===undefined||message.endMs===undefined||message.endMs<=message.startMs)continue;
    const start=message.startMs/1000,end=message.endMs/1000;
    for(const part of activity){
      if(part.channel==='both')continue;
      const overlap=Math.min(end,part.end)-Math.max(start,part.start);
      if(overlap<=0)continue;
      // Appelant à gauche : l’appelant parle sur le canal gauche, ou l’assistante sur le canal droit.
      if((message.role==='user')===(part.channel==='left'))callerLeft+=overlap;else callerRight+=overlap;
    }
  }
  if(callerLeft>=3&&callerLeft>=callerRight*3)return 'caller-left';
  if(callerRight>=3&&callerRight>=callerLeft*3)return 'caller-right';
  return 'unknown';
}
