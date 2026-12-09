import { Link } from "react-router-dom";
import { Blank, ToConfirm } from "@/components/site/LegalMarks";
import { LegalLayout, type LegalSection } from "./LegalLayout";

const sections: LegalSection[] = [
  {
    id: "champ",
    title: "Champ d’application",
    body: (
      <p>
        Les présentes conditions générales de vente s’appliquent aux abonnements à Relay souscrits par des professionnels de
        santé (cabinets dentaires) pour les besoins de leur activité. Elles complètent la proposition commerciale acceptée par
        le cabinet ; en cas de contradiction, <Blank>ordre de priorité des documents</Blank>.
      </p>
    ),
  },
  {
    id: "offre",
    title: "Offre",
    body: (
      <>
        <p>
          L’abonnement donne accès à l’application Relay et à l’accueil téléphonique décrits dans les{" "}
          <Link to="/conditions-utilisation">conditions d’utilisation</Link>, pour le nombre de praticiens prévu dans la
          proposition. La mise en service comprend la configuration du cabinet (horaires, équipe, soins) et l’accompagnement
          au renvoi de la ligne du cabinet vers Relay.
        </p>
        <p>
          Les fonctions non encore activées (notamment les messages aux patients par SMS ou courriel) ne sont pas comprises
          dans l’offre tant qu’elles ne sont pas disponibles.
        </p>
      </>
    ),
  },
  {
    id: "commande",
    title: "Souscription",
    body: (
      <p>
        La souscription en ligne n’est pas encore ouverte : l’abonnement est conclu par l’acceptation écrite d’une proposition
        commerciale. <Blank>modalités de souscription en ligne, lorsqu’elle sera ouverte</Blank>
      </p>
    ),
  },
  {
    id: "prix",
    title: "Prix",
    body: (
      <>
        <p>Les prix sont indiqués hors taxes ; la TVA applicable s’y ajoute.</p>
        <ul>
          <li>
            Installation et configuration : 849 € HT, payés une fois. <ToConfirm />
          </li>
          <li>
            Abonnement : 120 € HT par mois. <ToConfirm />
          </li>
        </ul>
        <p>
          Révision des prix : <Blank>conditions et préavis</Blank>.
        </p>
      </>
    ),
  },
  {
    id: "paiement",
    title: "Facturation et paiement",
    body: (
      <p>
        <Blank>périodicité de facturation, moyen et délai de paiement, pénalités de retard et indemnité forfaitaire de
        recouvrement</Blank>
      </p>
    ),
  },
  {
    id: "duree",
    title: "Durée, résiliation et changement de formule",
    body: (
      <p>
        <Blank>durée d’engagement, reconduction, préavis et modalités de résiliation ou de changement de formule</Blank>
      </p>
    ),
  },
  {
    id: "donnees",
    title: "Données et réversibilité",
    body: (
      <p>
        Le traitement des données des patients par Relay pour le compte du cabinet est régi par l’accord de sous-traitance{" "}
        <Blank>référence de l’accord</Blank>. À la fin de l’abonnement : <Blank>restitution, durée de conservation puis
        suppression des données</Blank>.
      </p>
    ),
  },
  {
    id: "responsabilite",
    title: "Responsabilité",
    body: (
      <p>
        <Blank>limites de responsabilité et garanties, à rédiger par un juriste</Blank>
      </p>
    ),
  },
  {
    id: "droit",
    title: "Droit applicable et litiges",
    body: (
      <p>
        <Blank>droit applicable, médiation éventuelle et tribunal compétent</Blank>
      </p>
    ),
  },
];

export default function ConditionsVente() {
  return (
    <LegalLayout
      title="Conditions générales de vente"
      intro={<p>Conditions de l’abonnement à Relay pour les cabinets dentaires.</p>}
      sections={sections}
    />
  );
}
