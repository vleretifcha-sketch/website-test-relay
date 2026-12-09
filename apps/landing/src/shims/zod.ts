/**
 * Relais de chargement pour les composants Relay repris sur la landing.
 * `zod` est une dépendance de l’application, absente de ce `node_modules`.
 * Les aperçus n’analysent aucune donnée : ils appellent seulement le rendu.
 * Chaque méthode renvoie la même chaîne, assez pour évaluer les schémas au chargement du module.
 */
const chaine: unknown = new Proxy(
  function zodChaine() {
    return chaine;
  },
  {
    get: () => chaine,
    apply: () => chaine,
  },
);

export const z = chaine;
export default chaine;
