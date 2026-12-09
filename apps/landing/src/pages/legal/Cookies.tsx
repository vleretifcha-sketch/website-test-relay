import { Link } from "react-router-dom";
import { Blank } from "@/components/site/LegalMarks";
import { LegalLayout, type LegalSection } from "./LegalLayout";

const APP_STORAGE = [
  {
    name: "relay_audio",
    kind: "Cookie (inaccessible aux scripts)",
    purpose: "Autoriser la lecture d’un enregistrement d’appel que vous venez d’ouvrir",
    duration: "2 minutes",
  },
  {
    name: "relay.apiSession.v1",
    kind: "Stockage de l’onglet",
    purpose: "Vous garder connecté dans l’onglet ouvert",
    duration: "Fermeture de l’onglet (session de 12 heures au plus)",
  },
  {
    name: "relay.device.v1",
    kind: "Stockage local",
    purpose: "Reconnaître un appareil de confiance pour la vérification en deux étapes, lorsqu’elle est activée",
    duration: "30 jours",
  },
  {
    name: "relay.preferences.v1",
    extra: " et choix d’affichage",
    kind: "Stockage local",
    purpose: "Mémoriser vos réglages : thème, densité, menu replié, vues et tris choisis",
    duration: "Jusqu’à ce que vous les changiez ou effaciez les données du navigateur",
  },
  {
    name: "Brouillons et actions en cours",
    plain: true,
    kind: "Stockage local ou de l’onglet",
    purpose: "Ne pas perdre un brouillon (dictée, demande au support) ou une action en cours d’envoi",
    duration: "Jusqu’à l’envoi ou l’abandon",
  },
];

const sections: LegalSection[] = [
  {
    id: "principe",
    title: "Notre choix",
    body: (
      <>
        <p>
          Relay ne dépose <strong>aucun traceur de mesure d’audience, de publicité ou de réseau social</strong>, ni sur ce site,
          ni dans l’application. Les seuls éléments enregistrés dans votre navigateur sont strictement nécessaires au service
          que vous utilisez ; ils ne requièrent pas votre consentement. C’est pourquoi aucune bannière de cookies ne s’affiche.
        </p>
        <p>
          Si un traceur soumis à consentement devait être ajouté, il resterait désactivé tant que vous ne l’auriez pas accepté,
          et cette page serait mise à jour.
        </p>
      </>
    ),
  },
  {
    id: "site",
    title: "Sur ce site",
    body: (
      <p>
        Ce site ne dépose aucun cookie et n’écrit rien dans le stockage de votre navigateur. Sa police de caractères et ses
        images sont servies par le site lui-même. Le formulaire de contact n’envoie rien : il prépare un message dans votre
        logiciel de messagerie, que vous restez libre d’envoyer.
      </p>
    ),
  },
  {
    id: "application",
    title: "Dans l’application Relay",
    body: (
      <>
        <p>Réservés aux utilisateurs connectés, ces éléments servent uniquement au fonctionnement de l’application :</p>
        <div className="site-table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Nom</th>
                <th scope="col">Type</th>
                <th scope="col">Finalité</th>
                <th scope="col">Durée</th>
              </tr>
            </thead>
            <tbody>
              {APP_STORAGE.map((item) => (
                <tr key={item.name}>
                  <td data-label="Nom">{"plain" in item ? item.name : <><code>{item.name}</code>{"extra" in item ? item.extra : null}</>}</td>
                  <td data-label="Type">{item.kind}</td>
                  <td data-label="Finalité">{item.purpose}</td>
                  <td data-label="Durée">{item.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          L’application peut aussi s’installer sur l’appareil (service d’arrière-plan sans mise en cache des données) et, si
          vous les activez, recevoir des notifications.
        </p>
      </>
    ),
  },
  {
    id: "tiers",
    title: "Services tiers appelés par l’application",
    body: (
      <>
        <p>Sans déposer de traceur, deux services externes reçoivent l’adresse IP de votre navigateur :</p>
        <ul>
          <li>
            Google Fonts (Google), auprès duquel l’application charge sa police de caractères à l’ouverture.{" "}
            <Blank>remplacement par une police hébergée par Relay, à décider</Blank>
          </li>
          <li>
            Le service de géocodage de la Géoplateforme (IGN), uniquement lorsque vous saisissez une adresse dans les
            réglages, afin de vous proposer des adresses.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "maitrise",
    title: "Garder la main",
    body: (
      <p>
        Vous pouvez à tout moment effacer les cookies et les données de site depuis les réglages de votre navigateur. Vous
        serez alors déconnecté et vos préférences d’affichage reviendront aux valeurs par défaut. Pour toute question,
        consultez la <Link to="/confidentialite">politique de confidentialité</Link>.
      </p>
    ),
  },
];

export default function Cookies() {
  return (
    <LegalLayout
      title="Cookies et traceurs"
      intro={<p>Ce que Relay enregistre dans votre navigateur, pourquoi, et combien de temps.</p>}
      sections={sections}
    />
  );
}
