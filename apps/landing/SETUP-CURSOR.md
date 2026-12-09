# Relay — développement du site commercial

Mis à jour le 27 octobre 2026, D815Y–D818Y. Le site est une application du monorepo ; utiliser son lockfile racine, pas une installation npm indépendante dans `apps/landing`. Voir le [README racine](../../README.md), l’[état actuel](../../docs/relay/etat-actuel.md) et le [Way of Working](../../WAY_OF_WORKING.md).

## Stack et démarrage

React 18, TypeScript, Vite 6, Tailwind, Radix/shadcn et Framer Motion. Lottie et React Query figurent parmi les dépendances ; leur présence n’implique aucun backend commercial. Les versions exactes sont celles du manifeste et du lockfile.

Depuis la racine :

```sh
npm ci --ignore-scripts
npm run dev:landing
```

Le serveur écoute par défaut en boucle locale sur `http://127.0.0.1:5173`. Pour une application API cabinet lancée séparément sur 5174 :

```sh
VITE_APP_URL=http://127.0.0.1:5174 npm run dev:landing
```

Sans cette variable, le code de développement dirige le lien **Se connecter** vers le banc persistant 5180. Ce lien n’active pas le backend à lui seul. Le frontend cabinet cible se lance avec `VITE_RELAY_API=1 npm run dev -w @relay/app` et nécessite son API ; voir le [guide app](../app/SETUP-CURSOR.md).

## Fichiers actifs

| Fichier | Rôle |
| --- | --- |
| `src/pages/Index.tsx` | Page d’accueil : fonctions livrées, « Pas encore disponible », tarifs à confirmer, FAQ et contact |
| `src/pages/legal/` | Gabarit `LegalLayout` et cinq projets de pages légales, chargés à la demande |
| `src/pages/NotFound.tsx` | Page introuvable, dans l’identité du site |
| `src/components/site/` | Pied de page commun, en-tête des pages secondaires, marqueurs `Blank` (« À compléter ») et `ToConfirm` (« À confirmer par Yaniss et Evan ») |
| `src/components/landing/Reveal.tsx` | Animations de révélation |
| `src/lib/app-url.ts` | Destination vers l’application cabinet |
| `src/lib/contact.ts` | Adresse de contact unique, liens démo, proposition, confidentialité et mentions légales configurables |
| `src/lib/legal.ts` | Liste des pages légales et date des projets |
| `src/styles/relay-landing.css` | Styles spécifiques en complément de Tailwind |
| `src/styles/site-pages.css` | Pages secondaires et marqueurs |
| `src/App.tsx` | Routes `/`, pages légales et page introuvable ; retour en haut à chaque page |

Des composants de sections historiques restent dans `components/landing` sans être montés ; vérifier les imports de `Index.tsx` avant de modifier une section. Le tarif actif est dans cette page et dans les conditions de vente, pas dans l’ancien `PricingSection.tsx`. Les exemples ne sont pas des captures de données d’un cabinet réel. Avant d’ajouter une affirmation, la confronter au [guide des fonctions](../../docs/relay/guide-fonctions.md) : rien de simulé, désactivé ou non déployé.

## Configuration et limites

- `.env.example` décrit les variables publiques de liens. Aucune clé serveur ne doit être placée dans `VITE_*`.
- `VITE_DEMO_URL`, `VITE_PRIVACY_URL` et `VITE_LEGAL_URL` acceptent des liens HTTPS ; les valeurs non valides retombent sur le contact prévu par le code.
- Le pilote utilise un lien email ; cliquer un CTA ne prouve ni l’envoi d’un email ni la création d’une réservation.
- Aucune ressource externe n’est chargée par les pages montées (police et images servies par le site) ; l’e2e `landing-flows` relève toute requête vers un tiers. Les photos Unsplash du composant non monté `TestimonialsSection.tsx` restent externes.
- Aucun traceur : ajouter un outil d’analyse imposerait une bannière de consentement et la mise à jour de la page Cookies.
- La page affiche les conditions commerciales stockées dans le dépôt. Elle ne prouve pas une activation de Stripe, un engagement fournisseur ou une disponibilité de la version visuelle D338 en production.

## Validation

```sh
npm run test -w @relay/landing
npm run lint -w @relay/landing
npm run build -w @relay/landing
```

Les tests comprennent `src/pages/legal/legal.test.tsx` (pages légales, pied de page, page introuvable) et `DemoPreview.test.tsx` ; l’e2e `e2e/landing-flows.spec.ts` (groupe « web ») parcourt la page et les pages légales à 1280, 390 et 320 px. Compléter par les contrôles partagés et la vérification navigateur prévus pour le changement. Consigner les résultats réels dans la fiche D du chantier. Les commandes ci-dessus sont une procédure, pas une déclaration de tests exécutés ni une publication du site.
