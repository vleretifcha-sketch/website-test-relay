import type {TranscriptMessage} from '@/lib/normalizeTranscript';
import type {ImportantCallMoment} from '@/lib/importantCallMoment';
import type {ChannelActivity} from '../waveformSignal';
import type {VoiceLayout} from '../voiceLayout';

/**
 * D921Y — données de la voix de la V2 : qui parle et quand, à partir des formes que l’application connaît déjà
 * (transcription horodatée, activité des deux canaux d’un enregistrement stéréo, pics de `audioPeaks`, repères, moment important).
 * Rien n’est deviné : sans canaux nommés ni transcription horodatée, les voix ne sont pas attribuées (comme `barVoices`, D663Y).
 */

/** Une prise de parole, en fractions de la durée de l’appel (0 à 1). */
export type Tour = readonly [debut: number, fin: number];
export type Tours = {appelant: Tour[]; agent: Tour[]; /** false : canaux séparés mais non attribués (« Voix 1 », « Voix 2 »). */ nommees: boolean};

const borne = (x: number) => Math.max(0, Math.min(1, x));
const tri = (tours: Tour[]) => tours.filter(([s, e]) => e > s).sort((a, b) => a[0] - b[0]);

export function toursDepuisTranscription(transcript: readonly Pick<TranscriptMessage, 'role' | 'startMs' | 'endMs'>[] | undefined, dureeSecondes: number): Tours | null {
  if (!transcript?.length || !(dureeSecondes > 0)) return null;
  const total = dureeSecondes * 1000, appelant: Tour[] = [], agent: Tour[] = [];
  for (const ligne of transcript) {
    if (!Number.isFinite(ligne.startMs) || !Number.isFinite(ligne.endMs) || (ligne.endMs as number) <= (ligne.startMs as number)) continue;
    const tour: Tour = [borne((ligne.startMs as number) / total), borne((ligne.endMs as number) / total)];
    (ligne.role === 'user' ? appelant : agent).push(tour);
  }
  return appelant.length || agent.length ? {appelant: tri(appelant), agent: tri(agent), nommees: true} : null;
}

export function toursDepuisActivite(activity: readonly ChannelActivity[] | undefined, layout: VoiceLayout | undefined, dureeSecondes: number): Tours | null {
  if (!activity?.length || !(dureeSecondes > 0)) return null;
  // Appelant à gauche par défaut quand la disposition est inconnue : seules les étiquettes changent (« Voix 1 » en haut).
  const haut = layout === 'caller-right' ? 'right' : 'left', appelant: Tour[] = [], agent: Tour[] = [];
  for (const part of activity) {
    const tour: Tour = [borne(part.start / dureeSecondes), borne(part.end / dureeSecondes)];
    if (part.channel === 'both' || part.channel === haut) appelant.push(tour);
    if (part.channel === 'both' || part.channel !== haut) agent.push(tour);
  }
  return {appelant: tri(appelant), agent: tri(agent), nommees: layout === 'caller-left' || layout === 'caller-right'};
}

/** Même ordre que `barVoices` : canaux nommés, puis transcription horodatée, puis canaux non attribués. */
export function toursAppel({transcript, activity, layout, duration}: {transcript?: readonly Pick<TranscriptMessage, 'role' | 'startMs' | 'endMs'>[]; activity?: readonly ChannelActivity[]; layout?: VoiceLayout; duration: number}): Tours | null {
  const canaux = toursDepuisActivite(activity, layout, duration);
  if (canaux?.nommees) return canaux;
  return toursDepuisTranscription(transcript, duration) ?? canaux;
}

/** Part du temps de parole de chaque voix (pour cent, arrondie ; les chevauchements comptent pour les deux). */
export function partDeParole(tours: Pick<Tours, 'appelant' | 'agent'>): {appelant: number; agent: number} {
  const somme = (liste: readonly Tour[]) => liste.reduce((total, [s, e]) => total + (e - s), 0);
  const a = somme(tours.appelant), l = somme(tours.agent), total = a + l;
  if (!total) return {appelant: 0, agent: 0};
  const appelant = Math.round(a / total * 100);
  return {appelant, agent: 100 - appelant};
}

const pic = (peaks: readonly number[], t: number) => {
  const x = t * (peaks.length - 1), i = Math.floor(x), f = x - i;
  return (peaks[i] ?? 0) * (1 - f) + (peaks[Math.min(peaks.length - 1, i + 1)] ?? 0) * f;
};

/**
 * Volume d’une voix sur n + 1 points. Avec les pics réels de l’enregistrement, l’enveloppe est la leur, ouverte seulement pendant
 * les prises de parole de cette voix (bords adoucis) ; sans eux, un segment de hauteur constante indique la présence de la voix.
 */
export function volume(n: number, tours: readonly Tour[], peaks?: readonly number[]): number[] {
  const reel = !!peaks && peaks.length > 1;
  return Array.from({length: n + 1}, (_, k) => {
    const t = k / n;
    let a = 0;
    for (const [s, e] of tours) {
      if (t < s || t > e) continue;
      if (reel) {
        const bord = Math.min(.015, (e - s) / 2), ouvert = bord > 0 ? Math.min(1, (t - s) / bord, (e - t) / bord) : 1;
        a = Math.max(a, pic(peaks, t) * Math.sin(ouvert * Math.PI / 2));
      } else if (e > s) a = .6;
    }
    return a;
  });
}

/** Chemin lissé qui passe par les milieux des points (courbes de Bézier quadratiques). */
export function cheminLisse(points: readonly (readonly [number, number])[]): string {
  if (!points.length) return '';
  const f = (x: number) => x.toFixed(1);
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let k = 1; k < points.length - 1; k++) d += `Q${f(points[k][0])} ${f(points[k][1])} ${f((points[k][0] + points[k + 1][0]) / 2)} ${f((points[k][1] + points[k + 1][1]) / 2)}`;
  const last = points[points.length - 1];
  return points.length > 1 ? `${d}L${f(last[0])} ${f(last[1])}` : d;
}

export type TonRepere = 'bad' | 'ok' | 'info';
/** Un moment épinglé au-dessus du ruban. `t` en secondes depuis le début de l’appel. */
export type Repere = {id?: string; t: number; label: string; ton?: TonRepere; detail?: string; niveau?: 1 | 2; cote?: CoteRepere};
export type CoteRepere = 'g' | 'c' | 'd';
/** `etiquette` : le libellé ; `pastille` : son numéro (le libellé reste le nom accessible et l’infobulle) ; `point` : un point sur la tige. */
export type FormeRepere = 'etiquette' | 'pastille' | 'point';
export type RepereRange = Repere & {id: string; fraction: number; niveau: 1 | 2; cote: CoteRepere; forme: FormeRepere; numero: number;
  /** Repère que la tête de lecture touche : le trait monte jusqu’à lui. */ actif: boolean; /** Étiquette alignée avec sa tige à 9 px du bord. */ serre: boolean;
  /** Bord gauche de l’étiquette (px, à la largeur donnée) et place de la tige depuis ce bord : la pièce les dessine tels quels. */ debut: number; tige: number};

/** Repères d’un enregistrement (`AudioMarkers`, D372Y) : seuls les repères non archivés, au début de leur passage. */
export function reperesDepuisMarqueurs(markers: readonly {id: string; startMs: number; text: string; archived?: boolean}[] | undefined): Repere[] {
  return (markers ?? []).filter(item => !item.archived).map(item => ({id: item.id, t: item.startMs / 1000, label: item.text}));
}
/** Moment important détecté (D485Y) : rouge s’il est urgent, sinon la teinte de l’information. */
export function repereDepuisMoment(moment: ImportantCallMoment | null | undefined): Repere[] {
  return moment ? [{id: `moment-${moment.index}`, t: moment.startSeconds, label: moment.reason, ton: moment.urgent ? 'bad' : 'info'}] : [];
}

const LIBELLE_MAX = 28;
export const libelleCourt = (label: string) => label.length > LIBELLE_MAX ? `${label.slice(0, LIBELLE_MAX - 1).trimEnd()}…` : label;

/** Largeur d’un texte dans la police des repères (Inter 600, 10,5 px), mesurée par le navigateur ; estimation large sans lui (tests). */
let crayon: CanvasRenderingContext2D | null | undefined;
const mesures = new Map<string, number>();
export function largeurTexte(texte: string): number {
  const connue = mesures.get(texte);
  if (connue !== undefined) return connue;
  if (crayon === undefined) {
    try {crayon = typeof document !== 'undefined' && !/jsdom/i.test(navigator.userAgent) ? document.createElement('canvas').getContext('2d') : null;} catch {crayon = null;}
    if (crayon) crayon.font = "600 10.5px Inter, 'Inter Fallback', system-ui, sans-serif";
  }
  const w = crayon ? crayon.measureText(texte).width : texte.length * 6.6;
  mesures.set(texte, w);
  return w;
}
/** Boîte d’une étiquette : texte + 8 px de chaque côté ; pastille : 18 px ; point : 8 px. */
const PADDING = 16, PASTILLE = 18, POINT = 8;
/** Écart minimal entre deux libellés d’un même niveau, et dégagement d’une tige qui monte au second niveau. */
export const ECART = 6, DEGAGEMENT = 6, CONTACT = 3;

/**
 * Range les repères au-dessus du ruban, à la largeur réelle du ruban et des libellés (D921Y, repris le 16 novembre après la relecture
 * des Appels) :
 * - deux libellés ne se touchent jamais (au moins 6 px entre eux, sur deux niveaux) ;
 * - la tige d’un repère du second niveau ne passe jamais sous un libellé du premier ;
 * - parmi les dispositions possibles (recherche bornée à 2 000 essais), on garde le plus d’étiquettes, puis le plus au premier niveau,
 *   puis l’alignement de la maquette ; une étiquette peut s’aligner sur sa tige à 9 px, puis 6 px, de son bord quand la place manque ;
 * - faute de place, l’étiquette se replie en pastille numérotée (le libellé reste son nom accessible et son infobulle), puis en point ;
 * - près des bords, l’étiquette s’aligne sur sa tige (« g », « d ») au lieu de sortir du ruban ;
 * - `lecture` (s) : le repère dont la tige est à moins de 3 px de la tête de lecture devient actif (le trait monte jusqu’à lui).
 *   Le rangement ne dépend pas de la lecture : les étiquettes ne sautent pas pendant qu’on écoute.
 * Un point se pose au bord du ruban, sous la rangée des étiquettes : il ne touche aucun libellé.
 */
export function rangerReperes(reperes: readonly Repere[], dureeSecondes: number, largeurPx: number, o: {lecture?: number; mesure?: (texte: string) => number} = {}): RepereRange[] {
  if (!(dureeSecondes > 0) || !(largeurPx > 0)) return [];
  const mesure = o.mesure ?? largeurTexte;
  const tries = [...reperes].map((r, index) => ({...r, id: r.id ?? `repere-${index}`, fraction: borne(r.t / dureeSecondes)})).sort((a, b) => a.fraction - b.fraction);
  type Choix = {forme: FormeRepere; niveau: 1 | 2; cote: CoteRepere; debut: number; fin: number; x: number; cout: number};
  // Choix possibles d’un repère, du préféré au moins bon : étiquette (alignement de la maquette, puis tige à 9 px du bord), pastille, point.
  const options = tries.map(r => {
    const x = r.fraction * largeurPx, w = mesure(libelleCourt(r.label)) + PADDING, liste: Choix[] = [];
    const auto: CoteRepere = r.cote ?? (x - w / 2 < 0 ? 'g' : x + w / 2 > largeurPx ? 'd' : 'c');
    const niveaux: (1 | 2)[] = r.niveau ? [r.niveau, r.niveau === 1 ? 2 : 1] : [1, 2];
    // Aligné à gauche ou à droite, une étiquette trop près du bord se cale contre lui (sa tige reste à sa place, plus près du bord).
    const boite = (cote: CoteRepere, largeur: number, decalage: number) => {
      let debut = cote === 'g' ? x - decalage : cote === 'd' ? x + decalage - largeur : x - largeur / 2;
      if (cote === 'g') debut = Math.max(0, debut);
      if (cote === 'd') debut = Math.min(largeurPx - largeur, debut);
      return debut >= -0.5 && debut + largeur <= largeurPx + 0.5 && x >= debut - 0.5 && x <= debut + largeur + 0.5 ? {debut, fin: debut + largeur} : null;
    };
    const cotes: [CoteRepere, number, number][] = [[auto, 14, 0], ...(['c', 'g', 'd'] as CoteRepere[]).filter(c => c !== auto).map(c => [c, 14, 1] as [CoteRepere, number, number]), ['g', 9, 2], ['d', 9, 2], ['g', 6, 3], ['d', 6, 3]];
    for (const niveau of niveaux) for (const [cote, decalage, malus] of cotes) {
      const b = boite(cote, w, decalage);
      if (b) liste.push({forme: 'etiquette', niveau, cote, ...b, x, cout: (niveau === 2 ? 1 : 0) + malus});
    }
    const bord: CoteRepere = x < largeurPx / 2 ? 'g' : 'd', centre = boite('c', PASTILLE, 0), cote = centre ? 'c' as const : bord, bp = centre ?? boite(bord, PASTILLE, 9);
    for (const niveau of niveaux) if (bp) liste.push({forme: 'pastille', niveau, cote, ...bp, x, cout: (niveau === 2 ? 1 : 0) + (cote === 'c' ? 0 : 2)});
    liste.push({forme: 'point', niveau: 1, cote: 'c', debut: x - POINT / 2, fin: x + POINT / 2, x, cout: 0});
    return liste;
  });
  const compatibles = (a: Choix, b: Choix) => {
    if (a.forme === 'point' || b.forme === 'point') return true;
    if (a.niveau === b.niveau) return a.fin + ECART <= b.debut || b.fin + ECART <= a.debut;
    const [haut, bas] = a.niveau === 2 ? [a, b] : [b, a];
    return haut.x < bas.debut - DEGAGEMENT || haut.x > bas.fin + DEGAGEMENT;
  };
  // Valeur d’une disposition : d’abord le nombre d’étiquettes, puis de pastilles, puis le moins de second niveau et d’écarts à la maquette.
  const valeur = (c: Choix) => (c.forme === 'etiquette' ? 1000 : c.forme === 'pastille' ? 100 : 0) - c.cout;
  const pris: Choix[] = [];
  let meilleur: Choix[] | null = null, meilleureValeur = -Infinity, budget = 2000;
  const chercher = (k: number, total: number) => {
    if (k === tries.length) {if (total > meilleureValeur) {meilleureValeur = total; meilleur = [...pris];} return;}
    if (total + (tries.length - k) * 1000 <= meilleureValeur) return;
    for (const c of options[k]) {
      if (budget <= 0 && meilleur) return;
      budget--;
      if (!pris.every(p => compatibles(p, c))) continue;
      pris.push(c); chercher(k + 1, total + valeur(c)); pris.pop();
    }
  };
  chercher(0, 0);
  const actifId = o.lecture != null ? repereActif(tries, o.lecture, dureeSecondes, largeurPx) : null;
  const retenus: Choix[] = meilleur ?? options.map(liste => liste[liste.length - 1]);
  return tries.map((r, k) => ({...r, cote: retenus[k].cote, niveau: retenus[k].niveau, forme: retenus[k].forme, numero: k + 1, actif: r.id === actifId,
    serre: retenus[k].forme === 'etiquette' && retenus[k].cote !== 'c' && retenus[k].x - retenus[k].debut < 13 && retenus[k].fin - retenus[k].x < 13 ? true : retenus[k].cout >= 2,
    debut: retenus[k].debut, tige: retenus[k].x - retenus[k].debut}));
}

/** Le repère que la tête de lecture touche (tige à moins de 3 px ; 8,5 px pour un point), ou aucun. */
export function repereActif(reperes: readonly {id: string; fraction: number; forme?: FormeRepere}[], lecture: number, dureeSecondes: number, largeurPx: number): string | null {
  if (!(dureeSecondes > 0) || !(largeurPx > 0)) return null;
  const x = borne(lecture / dureeSecondes) * largeurPx;
  let id: string | null = null, meilleur = Infinity;
  // Un point est touché plus tôt (8,5 px : son rayon et celui du rond de la tête), pour que le rond ne le recouvre jamais.
  for (const r of reperes) {const d = Math.abs(r.fraction * largeurPx - x); if (d <= (r.forme === 'point' ? 8.5 : CONTACT) && d < meilleur) {meilleur = d; id = r.id;}}
  return id;
}

/** 0:39, 2:10, 1:02:05. */
export function horloge(secondes: number): string {
  const s = Math.max(0, Math.floor(secondes)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
}
/** « 2 min 10 », « 45 s », « 1 h 02 ». */
export function dureeLisible(secondes: number): string {
  const s = Math.max(0, Math.round(secondes)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60;
  if (h) return `${h} h ${String(m).padStart(2, '0')}`;
  if (!m) return `${r} s`;
  return r ? `${m} min ${String(r).padStart(2, '0')}` : `${m} min`;
}
/** Graduations de l’axe : début, quarts, fin. */
export const graduations = (dureeSecondes: number) => [0, .25, .5, .75, 1].map(f => horloge(f * dureeSecondes));
