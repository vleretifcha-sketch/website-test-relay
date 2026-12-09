/** Peak envelope: preserve short transients and combine channels without phase cancellation. */
export function audioPeaks(channels: Float32Array[], count = 180): number[] {
  const length = channels[0]?.length ?? 0;
  if (!length || !channels.length || !Number.isInteger(count) || count < 1 || count > 2000) return [];
  const peaks = Array.from({length: count}, (_, i) => {
    const start = Math.floor(i * length / count), end = Math.min(length, Math.max(start + 1, Math.floor((i + 1) * length / count)));
    let peak = 0;
    for (const channel of channels) for (let j = start; j < end; j++) peak = Math.max(peak, Math.abs(channel[j] ?? 0));
    return Number.isFinite(peak) ? peak : 0;
  });
  const max = Math.max(...peaks);
  return max ? peaks.map(peak => Math.sqrt(peak / max)) : peaks;
}

export async function loadAudioPeaks(url: string, signal: AbortSignal): Promise<{peaks:number[];activity:ChannelActivity[];layout?:string}> {
  // Only the same-origin URL already granted to the private audio player is accepted.
  if (!/^\/v1\/clinics\/[a-f0-9-]+\/(?:calls\/[a-f0-9-]+|practitioners\/[a-f0-9-]+\/patients\/[a-f0-9-]+\/calls\/[a-f0-9-]+)\/audio$/.test(url)) throw Error('Invalid private audio URL');
  const response = await fetch(url, {signal, credentials:'same-origin', redirect:'error', cache:'no-store'});
  if (!response.ok || !response.body) throw Error('Waveform unavailable');
  const limit = 16 * 1024 * 1024;
  if (Number(response.headers.get('content-length')) > limit) { await response.body.cancel(); throw Error('Audio too large'); }
  const reader = response.body.getReader(), parts: Uint8Array[] = []; let size = 0;
  try { for (;;) { const {done,value} = await reader.read(); if (done) break; size += value.byteLength; if (size > limit) throw Error('Audio too large'); parts.push(value); } }
  finally { await reader.cancel().catch(()=>{}); reader.releaseLock(); }
  if (signal.aborted) throw Error('Aborted');
  const bytes = new Uint8Array(size); let offset = 0; for (const part of parts) { bytes.set(part,offset); offset += part.length; }
  const context = new OfflineAudioContext(1,1,48000);
  const decoded = await context.decodeAudioData(bytes.buffer);
  if (signal.aborted || decoded.duration > 3600 || decoded.numberOfChannels > 8) throw Error('Waveform unavailable');
  const channels=Array.from({length:decoded.numberOfChannels},(_,i)=>decoded.getChannelData(i));
  return {peaks:audioPeaks(channels),activity:channelActivity(channels,decoded.sampleRate),layout:decoded.numberOfChannels===2?response.headers.get('X-Relay-Audio-Layout')??undefined:undefined};
}

export type ChannelActivity={start:number;end:number;channel:'left'|'right'|'both'};
/** Independent 100 ms RMS windows. Never infer speaker identity from a mono mix. */
export function channelActivity(channels:Float32Array[],rate:number):ChannelActivity[]{
 if(channels.length!==2||!Number.isFinite(rate)||rate<1)return [];
 const size=Math.max(1,Math.round(rate/10)),length=Math.min(channels[0].length,channels[1].length),result:ChannelActivity[]=[];
 for(let from=0;from<length;from+=size){const end=Math.min(length,from+size),rms=channels.map(channel=>{let sum=0;for(let i=from;i<end;i++)sum+=channel[i]*channel[i];return Math.sqrt(sum/(end-from));});
  const left=rms[0]>.008,right=rms[1]>.008;if(!left&&!right)continue;
  const channel=left&&right?'both':left?'left':'right',previous=result[result.length-1],start=from/rate,finish=end/rate;
  if(previous&&previous.channel===channel&&Math.abs(previous.end-start)<.001)previous.end=finish;else result.push({start,end:finish,channel});
 }
 return result;
}

/** D663Y : voix de chaque barre de la forme d’onde (celle qui parle le plus pendant sa tranche de temps).
 * Enregistrement stéréo : les canaux (gauche, droite, « both » quand les deux parlent) ; sinon une transcription horodatée
 * (appels importés ou de démonstration) ; sans l’un ni l’autre, aucune voix : jamais devinée d’un mélange mono. */
export type BarVoice='left'|'right'|'both'|'caller'|'agent'|null;
type TimedLine={role:'assistant'|'user';startMs?:number;endMs?:number};
export function barVoices(count:number,duration:number,activity:ChannelActivity[],transcript?:TimedLine[]):BarVoice[]{
 if(count<=0||!(duration>0))return [];
 const timed=(transcript??[]).filter(line=>Number.isFinite(line.startMs)&&Number.isFinite(line.endMs)&&(line.endMs as number)>(line.startMs as number));
 const spans:{start:number;end:number;voice:Exclude<BarVoice,null>}[]=activity.length?activity.map(part=>({start:part.start,end:part.end,voice:part.channel}))
  :timed.map(line=>({start:(line.startMs as number)/1000,end:(line.endMs as number)/1000,voice:line.role==='user'?'caller' as const:'agent' as const}));
 if(!spans.length)return Array.from({length:count},()=>null);
 return Array.from({length:count},(_,index)=>{
  const from=index*duration/count,to=(index+1)*duration/count,weight=new Map<Exclude<BarVoice,null>,number>();
  for(const span of spans){const overlap=Math.min(to,span.end)-Math.max(from,span.start);if(overlap>0)weight.set(span.voice,(weight.get(span.voice)??0)+overlap);}
  let best:BarVoice=null,most=0;for(const [voice,value] of weight)if(value>most){best=voice;most=value;}
  return best;
 });
}
