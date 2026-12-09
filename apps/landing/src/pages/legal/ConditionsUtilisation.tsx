import { Link } from "react-router-dom";
import { Blank } from "@/components/site/LegalMarks";
import { CONTACT_EMAIL } from "@/lib/contact";
import { LegalLayout, type LegalSection } from "./LegalLayout";

const sections: LegalSection[] = [
  {
    id: "objet",
    title: "Objet",
    body: (
      <p>
        Les présentes conditions encadrent l’utilisation de l’application Relay par les cabinets dentaires abonnés et les
        personnes qu’ils y invitent (administrateurs, praticiens, assistantes et secrétaires). Relay est un assistant
        d’accueil et d’organisation : il n’est ni un logiciel de dossier médical, ni un dispositif de diagnostic.
      </p>
    ),
  },
  {
    id: "acces",
    title: "Accès et comptes",
    body: (
      <>
        <p>
          L’accès est réservé aux personnes disposant d’un compte. Chaque compte est personnel : ses identifiants ne doivent
          pas être partagés. Le titulaire signale sans délai toute utilisation qu’il pense frauduleuse à{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
        <p>
          Les administrateurs du cabinet invitent les membres, attribuent leurs droits par module et peuvent suspendre un
          accès. Ils veillent à ce que chaque membre n’accède qu’aux informations nécessaires à sa fonction.
        </p>
      </>
    ),
  },
  {
    id: "services",
    title: "Services proposés",
    body: (
      <>
        <p>Selon la configuration du cabinet, l’application permet notamment :</p>
        <ul>
          <li>l’accueil téléphonique par un agent vocal qui se présente comme une intelligence artificielle ;</li>
          <li>la tenue de l’agenda du cabinet (praticiens, fauteuils, soins, créneaux) ;</li>
          <li>la consultation des appels reçus, de leur enregistrement audio et de leur transcription lorsqu’ils sont disponibles ;</li>
          <li>le suivi des rappels à faire et de la liste d’attente ;</li>
          <li>un assistant écrit qui prépare des actions que la personne valide avant leur exécution.</li>
        </ul>
        <p>
          Les fonctions annoncées comme « pas encore disponibles » (par exemple l’envoi de SMS ou de courriels aux patients) ne
          font pas partie du service tant qu’elles n’ont pas été activées pour le cabinet.
        </p>
      </>
    ),
  },
  {
    id: "agent",
    title: "Agent vocal et urgences",
    body: (
      <>
        <p>
          L’agent vocal applique les règles fixées par le cabinet (horaires, soins, délais, praticiens qui acceptent de
          nouveaux patients). Il ne donne aucun avis médical, aucun diagnostic et aucune prescription. Devant une situation
          grave, il oriente l’appelant vers le 15 ou le 112.
        </p>
        <p>
          Un rendez-vous n’est annoncé comme pris qu’après son enregistrement dans l’agenda. Le cabinet reste responsable du
          contrôle des rendez-vous et des demandes de rappel, et de l’information de ses patients sur l’usage d’un agent
          vocal et sur l’enregistrement des appels. <Blank>modalités d’information des appelants, à valider</Blank>
        </p>
      </>
    ),
  },
  {
    id: "usage",
    title: "Usage conforme",
    body: (
      <>
        <p>L’utilisateur s’engage à :</p>
        <ul>
          <li>n’enregistrer que les informations administratives nécessaires à l’accueil et à l’organisation du cabinet ;</li>
          <li>ne pas y verser de compte rendu clinique, d’imagerie ni de document médical ;</li>
          <li>ne pas tenter d’accéder aux données d’un autre cabinet ni de contourner les droits attribués ;</li>
          <li>respecter les règles de déontologie et le secret professionnel qui s’appliquent à sa profession.</li>
        </ul>
      </>
    ),
  },
  {
    id: "assistance",
    title: "Assistance par l’équipe Relay",
    body: (
      <p>
        À la demande du cabinet, l’équipe Relay peut ouvrir une assistance à distance, en lecture ou en modification, pour une
        durée limitée (15 à 120 minutes). Chaque ouverture indique son motif et sa durée ; les actions effectuées sont
        journalisées et consultables.
      </p>
    ),
  },
  {
    id: "donnees",
    title: "Données personnelles",
    body: (
      <p>
        Pour les données des patients et des appelants, le cabinet est responsable du traitement et Relay agit en qualité de
        sous-traitant, dans le cadre d’un accord de sous-traitance conclu avec le cabinet{" "}
        <Blank>référence de l’accord de sous-traitance</Blank>. Le détail figure dans la{" "}
        <Link to="/confidentialite">politique de confidentialité</Link>.
      </p>
    ),
  },
  {
    id: "disponibilite",
    title: "Disponibilité et évolutions",
    body: (
      <p>
        Relay met en œuvre des moyens raisonnables pour assurer l’accès au service. Des interruptions peuvent survenir pour
        maintenance ou en cas d’incident, notamment de téléphonie. <Blank>engagement de disponibilité éventuel</Blank>
      </p>
    ),
  },
  {
    id: "responsabilite",
    title: "Responsabilité",
    body: (
      <p>
        <Blank>limites de responsabilité, à rédiger par un juriste</Blank>
      </p>
    ),
  },
  {
    id: "suspension",
    title: "Suspension et fin d’accès",
    body: (
      <p>
        Un accès peut être suspendu en cas d’usage contraire aux présentes conditions ou à la demande d’un administrateur du
        cabinet. La fin de l’abonnement et le sort des données sont régis par les{" "}
        <Link to="/conditions-vente">conditions de vente</Link>.
      </p>
    ),
  },
  {
    id: "droit",
    title: "Modification et droit applicable",
    body: (
      <p>
        Les utilisateurs sont informés de toute modification de ces conditions avant son entrée en vigueur. Droit applicable et
        juridiction compétente : <Blank>à préciser</Blank>.
      </p>
    ),
  },
];

export default function ConditionsUtilisation() {
  return (
    <LegalLayout
      title="Conditions d’utilisation"
      intro={<p>Règles d’utilisation de l’application Relay par les cabinets et leurs équipes.</p>}
      sections={sections}
    />
  );
}
