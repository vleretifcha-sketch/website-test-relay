import { Link } from "react-router-dom";
import { Blank } from "@/components/site/LegalMarks";
import { CONTACT_EMAIL } from "@/lib/contact";
import { LegalLayout, type LegalSection } from "./LegalLayout";

const PROVIDERS = [
  {
    name: <Blank>hébergeur des serveurs</Blank>,
    role: "Hébergement de l’application, de la base de données et des enregistrements",
    state: "Utilisé",
  },
  {
    name: "OpenAI",
    role: "Compréhension et synthèse de la voix pendant les appels traités par l’agent vocal ; selon l’activation par le cabinet, assistant écrit, dictée et fiche d’appel",
    state: "Utilisé pour l’agent vocal",
  },
  { name: "OVHcloud", role: "Téléphonie (ligne SIP reliée à l’agent vocal)", state: "Utilisé" },
  {
    name: "Géoplateforme (IGN)",
    role: "Suggestion d’adresses lors de la saisie d’une adresse dans les réglages",
    state: "Utilisé",
  },
  { name: "Google Fonts", role: "Police de caractères de l’application", state: "Utilisé" },
  { name: "Stripe", role: "Paiement de l’abonnement", state: "Prévu, non activé" },
  { name: <Blank>prestataire d’envoi de courriels</Blank>, role: "Courriels aux membres et aux patients", state: "Prévu, non choisi" },
  { name: "OVHcloud SMS", role: "SMS aux patients", state: "Prévu, non activé" },
];

const sections: LegalSection[] = [
  {
    id: "roles",
    title: "Qui est responsable de quoi",
    body: (
      <>
        <p>
          Relay intervient dans deux rôles distincts, selon les personnes concernées :
        </p>
        <ul>
          <li>
            <strong>Responsable de traitement</strong> pour les visiteurs de ce site, les personnes qui nous contactent et les
            membres des cabinets qui utilisent l’application (gestion de leur compte).
          </li>
          <li>
            <strong>Sous-traitant du cabinet</strong> pour les données des patients et des appelants : c’est le cabinet qui
            décide de leur usage. Relay les traite sur ses instructions, dans le cadre d’un accord de sous-traitance{" "}
            <Blank>référence de l’accord de sous-traitance</Blank>. Les patients exercent leurs droits auprès de leur cabinet,
            que Relay assiste.
          </li>
        </ul>
        <dl>
          <dt>Responsable</dt>
          <dd><Blank>raison sociale et adresse de l’éditeur</Blank></dd>
          <dt>Délégué à la protection des données</dt>
          <dd><Blank>nom et contact du DPO, ou mention de l’absence de DPO</Blank></dd>
        </dl>
      </>
    ),
  },
  {
    id: "visiteurs",
    title: "Visiteurs du site et prospects",
    body: (
      <>
        <p>
          Ce site ne mesure pas l’audience et ne dépose aucun traceur (voir la <Link to="/cookies">politique cookies</Link>).
          Le formulaire de contact ne transmet rien à Relay : il prépare un courriel dans votre messagerie. Si vous l’envoyez,
          nous recevons les informations que vous y avez mises (nom, adresse électronique, téléphone, logiciel utilisé,
          nombre de praticiens, message).
        </p>
        <ul>
          <li>Finalité : répondre à votre demande et, si vous le souhaitez, vous présenter Relay.</li>
          <li>Base légale : mesures précontractuelles prises à votre demande, ou intérêt légitime à répondre aux demandes.</li>
          <li>Durée de conservation : <Blank>durée de conservation des échanges avec les prospects</Blank>.</li>
        </ul>
      </>
    ),
  },
  {
    id: "membres",
    title: "Membres des cabinets",
    body: (
      <>
        <p>
          Pour chaque compte : identité, adresse électronique, rôle et droits, poste et planning, photo si elle est ajoutée,
          journaux de connexion et d’actions. Ces données servent à fournir le service, à le sécuriser et à tracer les
          modifications (base légale : exécution du contrat avec le cabinet ; sécurité : intérêt légitime).
        </p>
        <ul>
          <li>Session de connexion : 1 heure d’inactivité, 12 heures au plus.</li>
          <li>Notifications internes : 60 jours ; défis de connexion : 1 jour ; invitations : 48 heures.</li>
          <li>Conversations avec l’assistant écrit : 30 jours par défaut (15 à 90 jours selon le réglage).</li>
          <li>Comptes et journaux d’actions : <Blank>durée après la fin de l’abonnement</Blank>.</li>
        </ul>
      </>
    ),
  },
  {
    id: "patients",
    title: "Patients et appelants (pour le compte du cabinet)",
    body: (
      <>
        <p>
          Données traitées : identité et coordonnées, proches qui prennent rendez-vous pour eux, rendez-vous et leur
          historique, demandes de rappel, consentements aux messages, enregistrements audio et transcriptions des appels
          reçus par l’agent vocal. Le motif d’un rendez-vous peut révéler une information de santé : Relay n’a pas vocation à
          recevoir de compte rendu clinique.
        </p>
        <p>
          L’agent vocal se présente comme une intelligence artificielle au début de chaque appel. Information des appelants
          sur l’enregistrement : <Blank>texte et moment de l’annonce, à valider</Blank>.
        </p>
        <ul>
          <li>Enregistrements audio des appels : 14 jours par défaut, réglable par le cabinet de 7 à 28 jours.</li>
          <li>Transcriptions et fiches d’appel : <Blank>durée de conservation</Blank>.</li>
          <li>Fiches patients et rendez-vous : <Blank>durée de conservation fixée avec le cabinet</Blank>.</li>
          <li>Journal des messages envoyés aux patients, lorsque les envois seront activés : 90 jours.</li>
        </ul>
        <p>
          Hébergement de données de santé : <Blank>statut au regard de la certification HDS, à valider</Blank>.
        </p>
      </>
    ),
  },
  {
    id: "destinataires",
    title: "Destinataires et prestataires",
    body: (
      <>
        <p>
          Les données sont accessibles aux membres habilités du cabinet, selon leurs droits, et à l’équipe Relay lors d’une
          assistance demandée et journalisée. Prestataires techniques identifiés à ce jour :
        </p>
        <div className="site-table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Prestataire</th>
                <th scope="col">Rôle</th>
                <th scope="col">État</th>
              </tr>
            </thead>
            <tbody>
              {PROVIDERS.map((provider) => (
                <tr key={provider.role}>
                  <td data-label="Prestataire">{provider.name}</td>
                  <td data-label="Rôle">{provider.role}</td>
                  <td data-label="État">{provider.state}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Transferts hors de l’Union européenne et garanties appliquées : <Blank>pays concernés et garanties (clauses
          contractuelles types ou décision d’adéquation)</Blank>.
        </p>
      </>
    ),
  },
  {
    id: "securite",
    title: "Sécurité",
    body: (
      <p>
        Connexions chiffrées (HTTPS), données de chaque cabinet séparées, droits attribués par module, sessions limitées dans
        le temps, journal des modifications et des assistances. Aucune donnée n’est vendue ni utilisée à des fins
        publicitaires.
      </p>
    ),
  },
  {
    id: "droits",
    title: "Vos droits",
    body: (
      <>
        <p>
          Vous disposez des droits d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité.
          Écrivez à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> <Blank>adresse dédiée éventuelle</Blank>. Si vous
          êtes patient d’un cabinet, adressez-vous d’abord à votre cabinet.
        </p>
        <p>
          Vous pouvez aussi introduire une réclamation auprès de la CNIL (
          <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer">www.cnil.fr</a>).
        </p>
      </>
    ),
  },
];

export default function Confidentialite() {
  return (
    <LegalLayout
      title="Politique de confidentialité"
      intro={<p>Quelles données Relay traite, pour qui, pourquoi et combien de temps.</p>}
      sections={sections}
    />
  );
}
