import { useState } from "react";
import { LeaEnLigne } from "../../../../app/src/api/v2/LeaEnLigne";
import { TableauAligne, type LigneTableau } from "../../../../app/src/api/v2/TableauAligne";
import type { FeatureVisualKind } from "./FeatureVisuals";

const debutAppel = Date.now() - 74_000;

const etapesAppel = [
  { label: "Accueil", valeur: "Présentation" },
  { label: "Identité", valeur: "Camille" },
  { label: "Motif", valeur: "Détartrage" },
  { label: "Créneau", valeur: "Jeudi 10 h" },
  { label: "Accord", valeur: "À confirmer" },
];

const phrases = [
  { qui: "Léa", texte: "Bonjour, Léa à l’appareil. Je suis une intelligence artificielle." },
  { qui: "Camille", texte: "Je voudrais un détartrage jeudi matin." },
  { qui: "Léa", texte: "Jeudi 10 décembre à 10 h, avec le Dr Martin. Je confirme ?" },
];

const transcription = [
  { role: "assistant" as const, text: phrases[0].texte, startMs: 0, endMs: 4000 },
  { role: "user" as const, text: phrases[1].texte, startMs: 4200, endMs: 8000 },
  { role: "assistant" as const, text: phrases[2].texte, startMs: 8200, endMs: 14000 },
];

function AccueilPreview() {
  return (
    <LeaEnLigne
      agentName="Léa"
      sous="Camille Modèle · patiente connue"
      depuis={debutAppel}
      appelant="Camille"
      transcript={transcription}
      duree={18}
      sousTitre={phrases[0]}
      etapes={etapesAppel}
      etapeCourante={0}
    />
  );
}

const OUVERTURE = 9 * 60;
const FERMETURE = 14 * 60;
const HAUTEUR_HEURE = 32;

const joursAgenda = [
  { cle: "lun", nom: "Lun.", date: "7" },
  { cle: "mar", nom: "Mar.", date: "8", aujourdhui: true },
  { cle: "mer", nom: "Mer.", date: "9" },
  { cle: "jeu", nom: "Jeu.", date: "10" },
  { cle: "ven", nom: "Ven.", date: "11" },
];

const creneauxAgenda = [
  { jour: "lun", debut: 9 * 60, duree: 30, patient: "Noa", praticien: "martin" },
  { jour: "mar", debut: 10 * 60, duree: 45, patient: "Camille", praticien: "martin" },
  { jour: "mer", debut: 11 * 60, duree: 60, patient: "Inès", praticien: "bernard" },
  { jour: "jeu", debut: 9 * 60 + 30, duree: 30, patient: "Camille", praticien: "martin" },
  { jour: "ven", debut: 12 * 60, duree: 45, patient: "Noa", praticien: "bernard" },
];

function AgendaPreview() {
  const heures = [9, 11, 13];
  const hauteur = ((FERMETURE - OUVERTURE) / 60) * HAUTEUR_HEURE;
  return (
    <div className="agenda-apercu" aria-label="Semaine du 7 au 11 décembre, cabinet fictif">
      <div className="agenda-apercu-bar">
        <span>Semaine</span>
        <b>7 – 11 décembre</b>
        <i>Dr Martin</i>
        <i className="est-bernard">Dr Bernard</i>
      </div>
      <div className="agenda-apercu-grille">
        <span className="agenda-apercu-coin" />
        {joursAgenda.map((jour) => (
          <div key={jour.cle} className={jour.aujourdhui ? "agenda-apercu-entete est-aujourdhui" : "agenda-apercu-entete"}>
            {jour.nom} <strong>{jour.date}</strong>
          </div>
        ))}
        <div className="agenda-apercu-axe" style={{ height: hauteur }}>
          {heures.map((heure) => (
            <span key={heure} style={{ top: ((heure * 60 - OUVERTURE) / 60) * HAUTEUR_HEURE }}>{heure} h</span>
          ))}
        </div>
        {joursAgenda.map((jour) => (
          <div key={jour.cle} className={jour.aujourdhui ? "agenda-apercu-jour est-aujourdhui" : "agenda-apercu-jour"} style={{ height: hauteur }}>
            {creneauxAgenda.filter((creneau) => creneau.jour === jour.cle).map((creneau) => (
              <article
                key={`${creneau.jour}-${creneau.debut}`}
                className={creneau.praticien === "bernard" ? "est-bernard" : undefined}
                style={{
                  top: ((creneau.debut - OUVERTURE) / 60) * HAUTEUR_HEURE,
                  height: (creneau.duree / 60) * HAUTEUR_HEURE,
                }}
              >
                {creneau.patient}
              </article>
            ))}
            {jour.aujourdhui ? <span className="agenda-apercu-maintenant" style={{ top: ((12 * 60 - OUVERTURE) / 60) * HAUTEUR_HEURE }} /> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

const patients = [
  { cle: "camille", nom: "Camille Modèle", tel: "06 00 00 00 01", praticien: "Dr Martin" },
  { cle: "noa", nom: "Noa Fictif", tel: "06 00 00 00 02", praticien: "Dr Martin" },
  { cle: "ines", nom: "Inès Exemple", tel: "06 00 00 00 03", praticien: "Dr Bernard" },
  { cle: "leo", nom: "Léo Démo", tel: "06 00 00 00 04", praticien: "Dr Bernard" },
];

function PatientsPreview() {
  const [choisi, setChoisi] = useState("camille");
  const [prevenus, setPrevenus] = useState<Record<string, boolean>>({});
  const fiche = patients.find((patient) => patient.cle === choisi) ?? patients[0];
  const lignes: LigneTableau[] = patients.map((patient) => ({
    cle: patient.cle,
    cellules: [patient.nom, patient.tel, patient.praticien],
    onOuvrir: () => setChoisi(patient.cle),
    libelle: `Ouvrir ${patient.nom}`,
  }));
  const prevenu = prevenus[fiche.cle] === true;
  return (
    <>
      <div className="v2-carte" style={{ overflow: "hidden" }}>
        <TableauAligne
          label="Patients"
          mode="auto"
          largeurMin={520}
          selection={choisi}
          colonnes={[
            { titre: "Patient", largeur: "minmax(0,1.4fr)" },
            { titre: "Téléphone", largeur: "132px" },
            { titre: "Praticien", largeur: "110px" },
          ]}
          lignes={lignes}
        />
      </div>
      <p className="fonction-jour">
        <b>{fiche.nom}</b> — {fiche.tel}, {fiche.praticien}. Pas de dossier clinique.
        {prevenu ? " Confirmation envoyée : jour, heure, praticien, adresse et téléphone." : ""}
      </p>
      <div className="fonction-rdv">
        <button type="button" className="v2-btn v2-btn-plein" disabled={prevenu} onClick={() => setPrevenus((etat) => ({ ...etat, [fiche.cle]: true }))}>
          {prevenu ? "Patient prévenu" : "Envoyer la confirmation"}
        </button>
      </div>
    </>
  );
}

export default function RelayPreviews({ kind }: { kind: FeatureVisualKind }) {
  if (kind === "accueil") return <AccueilPreview />;
  if (kind === "agenda") return <AgendaPreview />;
  if (kind === "patients") return <PatientsPreview />;
  return null;
}
