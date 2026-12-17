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
