# Kitunga Market · Administration

Version 0.1.0-alpha.5. Client React et TypeScript pour le backend Kitunga alpha.51. Les 13 modules du backoffice sont raccordés au backend ; la recette de staging reste obligatoire. 

## Démarrage local

Avec Node 22 et un backend démarré sur le port 3000, exécuter les commandes suivantes.

```sh
npm ci
npm run build
npm test
npm start
```

Ouvrir http://localhost:8080. Relancer la compilation après modification du frontend. Le serveur sert la compilation et relaie les requêtes vers API_BASE, par défaut http://localhost:3000/api/v1. Aucun mode de démonstration ni compte prédéfini. Les tests Node utilisent un serveur amont simulé.

## Recette

Utiliser un compte administrateur provisionné par le backend. L’activation exige la réception de l’e-mail puis la configuration TOTP. Le QR code est calculé dans le navigateur. La récupération du mot de passe conserve le second facteur.

- Vérifier la connexion par mot de passe et code TOTP, le rechargement puis la déconnexion.
- Avec users.read, comparer les droits du profil et les droits personnels dans la matrice.
- Avec security.read et sessions.read, contrôler les filtres, les compteurs et la pagination. Les noms nécessitent aussi users.read.
- Sans ces droits, vérifier le message de refus.

## Déploiement de test

Utiliser le Dockerfile, le port interne 8080 et un domaine HTTPS. Renseigner API_BASE avec l’adresse complète du service NestJS, préfixe /api/v1 inclus. Utiliser HTTPS si la liaison sort du réseau privé. NODE_ENV=production active le cookie Secure. Ne pas exposer le serveur local de développement.

Le serveur Node conserve les jetons en mémoire et donne au navigateur un identifiant opaque HttpOnly et SameSite Strict. Session de huit heures maximum. Une seule instance est prise en charge. Un redémarrage demande une reconnexion. La déconnexion locale supprime la session du serveur même si l’API distante est indisponible.

Avant mise en production, valider les parcours sur le backend réel, le relais des adresses IP via des proxys de confiance et les limites de tentatives. Actuellement le backend voit l’adresse du serveur intermédiaire. Prévoir un stockage partagé avec rotation atomique avant de multiplier les instances.

## Médiathèque

Utiliser le backend 0.3.0-alpha.51 ou ultérieur. Dans Médiathèque, choisir un usage avant l’import, puis une vignette et sa destination. Les catégories et bannières nécessitent catalog.manage et les logos payment.operators.manage. Sans catalog.read, seules les catégories visibles publiquement sont proposées. Une nouvelle bannière reste inactive. Les photos de profil sont personnelles. La bibliothèque est limitée au compte connecté.

Le serveur réutilise automatiquement les images identiques du même usage après conversion WebP. L’association d’une vignette existante transmet seulement sa référence et les paramètres de la destination. Les aperçus utilisent des liens HTTPS signés valables 60 secondes. Actualiser la galerie pour les renouveler. Prévoir une limite d’envoi supérieure à 5 Mio sur le proxy pour inclure l’enveloppe multipart.

## Identité visuelle et lot A14

EverydaySans Bold pour les titres, Inter pour les textes courants. Le sous-ensemble WOFF2 latin est réservé à l’usage web autorisé de Kitunga Market. Les composants du dossier src/shared/ui proviennent du registre shadcn/ui (new-york-v4), adaptés au projet. Voir LICENSE.shadcn.

Après npm ci, lancer npm run dev et ouvrir /?a14=1 jusqu’à /?a14=11 pour comparer les onze états aux exports Figma. Ces aperçus sont isolés des API et disponibles uniquement en développement. Utiliser des valeurs fictives. La réauthentification sensible et la page de refus restent des aperçus. Le parcours connecté utilise le code TOTP de l’application, la récupération par code e-mail et un lien d’activation supplémentaire.

## Architecture du backoffice

Application monopage React + TypeScript compilée avec Vite. Le navigateur assure le rendu. Le serveur Node sert les fichiers statiques et relaie les appels authentifiés. Aucun rendu serveur ni dépendance Next.js.

Redux Toolkit centralise la session dans src/app/store.ts et src/shared/session/session.ts. RTK Query gère les données distantes via baseApi. Ajouter les nouvelles routes avec injectEndpoints et utiliser les hooks générés dans les composants. Les mutations de la médiathèque invalident les données concernées. La fermeture de session vide le cache. Les champs de formulaires et les secrets temporaires restent locaux. Les aperçus A14 ne sollicitent pas le backend.

La [politique d’architecture React](docs/architecture.md) définit les règles de contribution. Lancer `npm run check` avant publication.

## Dokploy et disponibilité
Voir [guide de déploiement](docs/deployment/dokploy.md). En production, API_BASE est obligatoire et doit se terminer par /api/v1. /health/live contrôle le processus ; /health/ready vérifie la compilation statique et la disponibilité PostgreSQL/Redis via le backend. Les sondes ne divulguent pas la configuration.
