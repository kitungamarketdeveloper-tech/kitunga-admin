# Recette technique Kitunga Admin
## Exécution
Node 22, npm ci, npm run check:architecture, npm test, npm run build.
La CI exécute les contrôles à chaque push main et pull request. Aucun secret ni PSP réel n'est nécessaire. Le test BFF utilise un serveur HTTP local simulant les réponses API ; il ne valide pas la logique métier NestJS.
## Critères de sortie
- CI verte (architecture, TypeScript, tests et build).
- Recette avec backend de staging, base de test migrée et PSP sandbox ou désactivé.
- Vérification des 13 modules avec profils administrateurs à permissions réduites.
- Test de renouvellement et révocation de session, contrôle MFA, permissions directes par URL.
- Vérification des opérations financières avec unités mineures, deux devises et cas réseau incertains. Aucun paiement de production.
- Contrats API et scénarios métier validés par module ; test de navigation responsive.
- Validation du déploiement Docker/Dokploy, HTTPS, variables et sauvegardes.
## Limites
Le raccordement des modules ne constitue pas une homologation de production. Les fonctionnalités non couvertes par le backend (notamment remboursements alloués, paiement Rider automatique, sondes PSP, preuves jointes aux litiges) restent distinctes.

## Contrôle HTTP du backoffice raccordé
Sur une instance de **recette isolée**, se connecter avec un super-administrateur de test, puis utiliser depuis un terminal local le cookie de session temporaire (ne jamais l'enregistrer dans Git ou le transmettre dans un message). Le contrôle est strictement en lecture ; il ne provoque ni versement, ni SMS, ni modification de dossier.

```sh
export KITUNGA_STAGING_URL=https://admin-recette.example.org
export KITUNGA_STAGING_CONFIRM="$KITUNGA_STAGING_URL"
read -rs KITUNGA_STAGING_COOKIE; export KITUNGA_STAGING_COOKIE
npm run check:staging
unset KITUNGA_STAGING_COOKIE
```
Le cookie doit être au format `__Host-kitunga=<valeur>` (HTTPS) ou `kitunga=<valeur>` (local). Le script ne journalise ni cookie ni contenu des réponses. La validation sur un registre vide contrôle seulement l'enveloppe, pas les champs des lignes : prévoir des données fictives représentatives. L'origine doit être celle du backoffice, non celle de l'API NestJS. Ne pas utiliser en production.

`check:staging` lit notamment le registre des missions (`GET admin/missions?page=1&limit=20`), la synthèse de flotte (`GET admin/tracking/fleet/summary` : compteurs numériques `total`, `live`, `stale`, `missing`, `notExpected`, `attention`, horodatage `asOf` et zones) et la configuration carte (`GET admin/tracking/map/config` : `enabled` booléen, et si activé `browserKey` + `mapId`, sans clé Routes). Le flux SSE et la charge ne font pas partie de ce script : utiliser `npm run check:supervision:load` sur une instance isolée, voir docs/supervision-load.md. L'ancien parcours Playwright/Python (`e2e/`) est retiré ; voir e2e/README.md.

## Nettoyage des simulations
Les anciens modèles et écrans de démonstration ont été supprimés de `src` et restent consultables dans l'historique Git. Les tests de ces simulations retirées sont remplacés par les tests des contrats actifs et des routes réelles. Redux ne conserve que la session et le cache RTK Query. Les liens fictifs anciens ne sont plus reconnus ; les références de commande KT/KTC et les UUID métier restent supportés.
