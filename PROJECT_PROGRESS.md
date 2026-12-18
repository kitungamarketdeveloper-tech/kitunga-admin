# Kitunga Admin — suivi recette / supervision

**Dernière mise à jour :** 18 décembre 2026  
**Branche :** `cursor/recette-supervision-47c9`  
**Lots :** C (supervision), E (intégration / check:staging), F (docs recette)

## État

Le backoffice 0.1.0-alpha.5 (13 modules) est raccordé au backend alpha.51. Cette branche ne change pas le runtime de production : elle aligne la recette de lecture, les tests de validateurs et la documentation sur l’état réel (Google Maps, synthèse flotte, alertes persistantes, charge SSE).

| Livrable | Statut |
|---|---|
| `GET admin/missions?page=1&limit=20` dans `check:staging` | Déjà présent, conservé |
| `GET admin/tracking/fleet/summary` | Ajouté (compteurs + zones, contrat `parseFleetSummary`) |
| `GET admin/tracking/map/config` | Ajouté (`enabled` + `browserKey`/`mapId`, rejet des clés Routes) |
| Tests unitaires `test/staging-contract.mjs` | Fixtures valides / hors contrat |
| Docs live, diagnostics, RECETTE-ADMIN | Corrigés |
| `docs/recette-transversale.md` | Marqué obsolète |
| e2e Playwright/Python | Scripts morts supprimés, `e2e/README.md` |

## Contrats contrôlés (lots C / E)

Champs lus uniquement, sans invention :

- Synthèse flotte : `asOf`, `total`, `live`, `stale`, `missing`, `notExpected`, `attention`, `zones[].zone` + mêmes compteurs. Cohérence `total = live + stale + missing + notExpected` et `attention = stale + missing`.
- Config carte BFF : `{ enabled: false }` ou `{ enabled: true, browserKey, mapId }`. Aucune clé Routes, aucun secret journalisé.
- Missions : enveloppe paginée déjà validée (`items`, `total`, `page=1`, `limit=20`, `id` par ligne).

Le flux SSE n’est pas rejoué par `check:staging`. La charge isolée reste `npm run check:supervision:load`.

## Recette (lot F)

- Locale : `npm run check:architecture` et `npm test` (prérequis du pretest).
- Staging lecture : `npm run check:staging` (docs/RECETTE-ADMIN.md).
- Staging charge supervision : `npm run check:supervision:load` (docs/supervision-load.md).
- Alertes GPS_SIGNAL, GPS_STATIONARY, PICKUP_DELAY, DELIVERY_DELAY : module Alertes, pas un reste à faire de la carte.

## Hors périmètre

- Next.js, mocks de production, secrets dans Git ou les journaux.
- Réécriture d’un e2e Playwright contre l’UI live (données MFA + backend requis).
- Activation PSP, déploiement production.
