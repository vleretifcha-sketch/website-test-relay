import {useEffect, useState, type ReactNode} from 'react';
import type {TranscriptMessage} from '@/lib/normalizeTranscript';
import {cn} from '@/lib/utils';
import {Aura} from './Aura';
import {Etapes, type Etape} from './Etapes';
import {Ondes} from './Ondes';
import {Ruban} from './Ruban';
import {SousTitre} from './SousTitre';
import {horloge} from './voixDonnees';
import './v2.css';

export type ActionNuit = {label: string; icone?: ReactNode; onClick: () => void};
const depuisSecondes = (depuis: string | number | Date | undefined, maintenant: number) => {
  if (depuis == null) return null;
  const debut = depuis instanceof Date ? depuis.getTime() : typeof depuis === 'number' ? depuis : Date.parse(depuis);
  return Number.isFinite(debut) ? Math.max(0, (maintenant - debut) / 1000) : null;
};
/**
 * D922Y — Léa en ligne (maquette `C.leaLive`) : la tuile sombre du direct. L’aura parle, « en direct » bat, le chrono compte depuis
 * le début de l’appel. Le ruban défile si la page connaît les prises de parole ; sinon, des ondes disent seulement que la voix est là
 * (rien n’est inventé). Sous-titre et étapes s’affichent seulement s’ils sont fournis. `compact` : téléphone (sans étapes ni pastille).
 * État réduit, le seul vrai aujourd’hui (relecture du 12 novembre) : `appelsEnCours` seul — Léa en ligne, le nombre d’appels, les ondes ;
 * ni nom, ni phrase, ni étapes, ni chrono (l’API ne donne pas l’heure de début).
 */
export function LeaEnLigne({agentName = 'Léa', sous, appelsEnCours, depuis, appelant, transcript, duree, sousTitre, etapes, etapeCourante = 0, actions = [], onVoirAppel, compact = false, className}: {
  agentName?: string; /** « Camille Modèle · patiente connue ». */ sous?: ReactNode;
  /** Nombre d’appels en cours (signal de vie de l’agent, D527Y) : seule donnée du direct aujourd’hui ; écrit sous le titre si `sous` manque. */ appelsEnCours?: number; /** Début de l’appel (date ISO, ms ou Date) : le chrono en part. */ depuis?: string | number | Date;
  appelant?: string | null; transcript?: TranscriptMessage[]; /** Durée écoulée connue des prises de parole (s), pour le ruban. */ duree?: number;
  sousTitre?: {qui: string; texte: string}; etapes?: Etape[]; etapeCourante?: number; actions?: ActionNuit[]; onVoirAppel?: () => void; compact?: boolean; className?: string;
}) {
  const [maintenant, setMaintenant] = useState(() => Date.now());
  useEffect(() => {
    if (depuis == null) return;
    const minuterie = window.setInterval(() => setMaintenant(Date.now()), 1000);
    return () => window.clearInterval(minuterie);
  }, [depuis]);
  const ecoule = depuisSecondes(depuis, maintenant);
  const ligne = sous ?? (appelsEnCours != null && appelsEnCours > 0 ? `${appelsEnCours} appel${appelsEnCours > 1 ? 's' : ''} en cours` : undefined);
  const ruban = !!transcript?.some(l => Number.isFinite(l.startMs) && Number.isFinite(l.endMs));
  return <section aria-label={`${agentName} est en ligne`} className={cn('v2-lea v2-nuit', className)}>
    <div className="v2-rang" style={{gap: 12}}>
      <Aura taille={compact ? 32 : 36} etat="parle"/>
      <div className="v2-f1"><h3 className="v2-lea-titre">{agentName} est en ligne</h3>{ligne && <div className="l2 v2-coupe">{ligne}</div>}</div>
      {!compact && <span className="v2-direct"><i className="v2-point" aria-hidden="true"/>en direct</span>}
      {ecoule != null && <time className="v2-chrono" aria-label={`Appel en cours depuis ${horloge(ecoule)}`}>{horloge(ecoule)}</time>}
    </div>
    {ruban ? <Ruban live duration={Math.max(duree ?? 0, ...transcript!.map(l => (l.endMs ?? 0) / 1000), 1)} transcript={transcript} callerName={appelant} agentName={agentName} hauteur={compact ? 48 : 58}/>
      : <Ondes hauteur={compact ? 32 : 40}/>}
    {sousTitre && <SousTitre qui={sousTitre.qui} texte={sousTitre.texte} direct/>}
    {!compact && etapes && etapes.length > 0 && <Etapes etapes={etapes} courant={etapeCourante} direct/>}
    {(actions.length > 0 || onVoirAppel) && <div className="v2-rang">
      {actions.map(a => <button key={a.label} type="button" className="v2-btn-nuit" onClick={a.onClick}>{a.icone && <span aria-hidden="true" className="contents">{a.icone}</span>}{a.label}</button>)}
      <span className="v2-f1"/>
      {onVoirAppel && !compact && <button type="button" className="v2-lien-nuit" onClick={onVoirAppel}>Voir l’appel →</button>}
    </div>}
  </section>;
}
