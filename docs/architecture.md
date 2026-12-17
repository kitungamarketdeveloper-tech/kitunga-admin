# Architecture du backoffice Kitunga Market

Le backoffice est une SPA React, TypeScript et Vite. Redux Toolkit coordonne l’état partagé et RTK Query gère les données distantes. Le serveur Node sert les fichiers statiques et relaie les requêtes de session.

## Où placer un changement

| Emplacement | Responsabilité |
| --- | --- |
| `src/main.tsx` | Monter React, les fournisseurs globaux et les aperçus de développement. |
| `src/app/` | Composer les domaines, le store, les layouts et les styles de base. |
| `src/features/<domaine>/index.ts` | Exposer uniquement les points d’entrée nécessaires à l’application. |
| `pages/XxxPage.tsx` | Composer un seul écran avec ses textes, ses champs et ses actions. |
| `components/` | Regrouper les éléments de présentation propres au domaine. |
| `model/` | Définir les types, états, transitions, règles et hooks métier. |
| `api/` | Déclarer les endpoints du domaine, les types de transport et les transformations. |
| `src/shared/` | Héberger les primitives shadcn/ui, la marque, le transport RTK Query et la session commune. |
| `src/assets/` | Conserver les logos, polices et ressources statiques. |
| `test/` | Vérifier les comportements et les frontières entre modules. |

## Dépendances

1. Seul `main.tsx` se trouve à la racine de src avec les répertoires app, assets, features et shared.
2. L’application importe un domaine par son index public. Les domaines ne s’importent pas entre eux. Pour une interaction entre catalogue et médiathèque, composer les deux dans app et transmettre la sélection par propriété ou callback.
3. Les composants partagés restent indépendants des domaines et du store applicatif. Déplacer un composant dans shared quand son contrat est réellement commun.
4. Les pages sont composées par le layout ou le contrôleur du parcours. Une page ne doit pas rendre une autre page. Isoler un état qui remplace tout l’écran dans son propre fichier. Une erreur de champ reste dans le formulaire.
5. Utiliser les imports relatifs internes, sans repasser par l’index du domaine. Éviter tout cycle, y compris entre types.

## État, réseau et présentation

- Utiliser l’instance unique de `shared/api/baseApi.ts` avec `injectEndpoints`. Définir les tags et invalidations dans le domaine concerné. Garder les requêtes hors des composants de présentation.
- Conserver les champs, mots de passe, codes OTP, tickets et secrets MFA dans le parcours local. Ne pas les journaliser ni les persister. Les mutations d’authentification utilisent `track: false`. La fin de session vide le cache.
- Utiliser Redux pour l’état applicatif partagé. Éviter de recopier une réponse RTK Query dans un slice ou un effet React.
- Personnaliser les primitives shadcn/ui dans `shared/ui`. Conserver EverydaySans pour les titres et Inter pour le texte. Limiter les styles spécifiques au domaine concerné.
- Préserver l’import et la sélection dans la médiathèque pour les images. Les pièces KYC suivent leur propre circuit.

## Ajouter un écran

Pour une page de détail de commande, créer `features/orders/pages/OrderDetailsPage.tsx`, extraire les éléments communs dans components, puis placer les règles dans model. Déclarer les appels dans api et exposer la page via `features/orders/index.ts`. Brancher la navigation dans app. Prévoir les états de chargement, d’erreur, de liste vide et de refus d’accès qui s’appliquent.

Pour le lot A14, ajouter la page dans `features/auth/pages`, relier son nom à l’étape dans AuthFlow et conserver la numérotation des aperçus dans model/steps. Les simulations ne doivent jamais appeler une API réelle.

## Contrôle avant fusion

Exécuter `npm run check` avec Node 22. Les scripts pretest et prebuild lancent `npm run check:architecture`, y compris pendant la construction Docker. Le contrôle parcourt les imports TypeScript relatifs, les cycles, les emplacements des pages et les appels directs à fetch. Les tests de régression vérifient aussi que les exemples interdits échouent.

En revue, vérifier les responsabilités de chaque composant, les permissions, les invalidations du cache et les états mobiles. Comparer les écrans touchés aux exports Figma. Le contrôle statique ne peut pas juger la fidélité visuelle ou détecter toute logique placée dans un composant.
