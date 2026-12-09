# Relay — site commercial

Mis à jour le 27 octobre 2026, D815Y–D818Y. Site React 18 / Vite 6 du monorepo, distinct de l’application cabinet. L’[état actuel du projet](../../docs/relay/etat-actuel.md) décrit la livraison technique ; une illustration commerciale n’en constitue pas une preuve.

La page d’accueil est [src/pages/Index.tsx](src/pages/Index.tsx), avec [relay-landing.css](src/styles/relay-landing.css) et les composants d’animation ; elle décrit le produit en service (accueil téléphonique, agenda, appels, suivi, assistant écrit) et ce qui n’est pas encore disponible ([D816Y](../../docs/collaboration/D816Y-site-produit-livre.md)). Les pages légales (`/mentions-legales`, `/confidentialite`, `/cookies`, `/conditions-utilisation`, `/conditions-vente`) sont des **projets à faire valider par un juriste**, avec des emplacements « [À compléter : …] » pour les informations non fournies ([D815Y](../../docs/collaboration/D815Y-pages-legales-site.md)). Les anciens composants de sections du dossier `components/landing` ne sont pas montés.

Depuis la racine :

```sh
npm ci --ignore-scripts
npm run dev:landing
```

Vite écoute par défaut sur `http://127.0.0.1:5173`. Les contrôles, prérequis et preuves se trouvent dans le [README racine](../../README.md) et le [Way of Working](../../WAY_OF_WORKING.md). Le [guide de développement](SETUP-CURSOR.md) décrit les fichiers et les commandes ciblées.

Les demandes de démonstration et de proposition ouvrent un lien de contact ; aucun email n’est envoyé automatiquement par la page. `VITE_DEMO_URL` peut définir un lien HTTPS de réservation. Si `VITE_PRIVACY_URL` ou `VITE_LEGAL_URL` désignent des documents approuvés publiés ailleurs, le pied de page renvoie vers eux au lieu des projets du site. Le code ne génère ni identité légale ni attestation de conformité. Le site ne pose aucun cookie, n’écrit rien dans le navigateur et ne charge aucune ressource tierce : aucune bannière n’est donc affichée. Le serveur doit renvoyer `index.html` pour une adresse inconnue (routes des pages légales et page introuvable).

`VITE_APP_URL` désigne l’application : le défaut du code est `http://127.0.0.1:5174` en développement et `https://app.relaydentaire.com` en production (D857Y). Fixer explicitement l’URL du serveur réellement lancé. Les builds de validation peuvent imposer une destination locale.

Les démonstrations sont fictives. Les montants affichés dans `Index.tsx` et les conditions de vente sont marqués « à confirmer par Yaniss et Evan » ; ce ne sont ni des prix contractuels vérifiés ni un paiement en ligne actif. Le domaine confirmé en D857Y est `relaydentaire.com` ; l’adresse de contact unique (`CONTACT_EMAIL`, `src/lib/contact.ts`) est `contact@relaydentaire.com`. Cette décision ne publie pas le site commercial : périmètre, tarifs et engagements restent à valider. Les constats D5 restent [historiques](../../docs/collaboration/D5-landing-documentation.md).
