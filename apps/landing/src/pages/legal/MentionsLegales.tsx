import { Link } from "react-router-dom";
import { Blank } from "@/components/site/LegalMarks";
import { CONTACT_EMAIL } from "@/lib/contact";
import { LegalLayout, type LegalSection } from "./LegalLayout";

const sections: LegalSection[] = [
  {
    id: "editeur",
    title: "Éditeur du site",
    body: (
      <dl>
        <dt>Raison sociale</dt>
        <dd><Blank>raison sociale</Blank></dd>
        <dt>Forme juridique et capital</dt>
        <dd><Blank>forme juridique et montant du capital social</Blank></dd>
        <dt>Siège social</dt>
        <dd><Blank>adresse du siège</Blank></dd>
        <dt>Immatriculation</dt>
        <dd><Blank>RCS ou RNE, numéro SIREN</Blank></dd>
        <dt>TVA intracommunautaire</dt>
        <dd><Blank>numéro de TVA</Blank></dd>
        <dt>Téléphone</dt>
        <dd><Blank>numéro de téléphone de l’éditeur</Blank></dd>
        <dt>Adresse électronique</dt>
        <dd>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </dd>
      </dl>
    ),
  },
  {
    id: "publication",
    title: "Directeur de la publication",
    body: (
      <p>
        <Blank>nom et qualité du directeur de la publication</Blank>
      </p>
    ),
  },
  {
    id: "hebergement",
    title: "Hébergement",
    body: (
      <>
        <p>Le site et l’application Relay sont hébergés par :</p>
        <dl>
          <dt>Hébergeur</dt>
          <dd><Blank>raison sociale de l’hébergeur</Blank></dd>
          <dt>Adresse</dt>
          <dd><Blank>adresse de l’hébergeur</Blank></dd>
          <dt>Téléphone</dt>
          <dd><Blank>téléphone de l’hébergeur</Blank></dd>
          <dt>Localisation des serveurs</dt>
          <dd><Blank>pays ou région du centre de données</Blank></dd>
        </dl>
      </>
    ),
  },
  {
    id: "donnees",
    title: "Données personnelles et cookies",
    body: (
      <p>
        Le traitement des données personnelles est décrit dans la <Link to="/confidentialite">politique de confidentialité</Link>,
        et l’usage des cookies dans la <Link to="/cookies">politique relative aux cookies</Link>. Ce site ne dépose aucun
        traceur de mesure d’audience ni publicitaire.
      </p>
    ),
  },
  {
    id: "propriete",
    title: "Propriété intellectuelle",
    body: (
      <>
        <p>
          Les textes, éléments graphiques, logos et vidéos de ce site sont la propriété de l’éditeur ou utilisés avec
          l’autorisation de leurs titulaires. Toute reproduction sans autorisation préalable est interdite.
        </p>
        <p>
          Crédits des photographies et illustrations : <Blank>auteurs, banques d’images et licences</Blank>. Les captures de
          l’application présentent des données fictives.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        Pour toute question sur ce site : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    ),
  },
];

export default function MentionsLegales() {
  return (
    <LegalLayout
      title="Mentions légales"
      intro={<p>Informations sur l’éditeur et l’hébergeur du site Relay.</p>}
      sections={sections}
    />
  );
}
