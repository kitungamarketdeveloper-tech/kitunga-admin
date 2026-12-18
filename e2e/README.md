# e2e — parcours Playwright retiré

Le parcours Python/Playwright (`parcours.py`) et le simulateur d'événements (`events.js`) ont été **supprimés**. Ils importaient des modules de démonstration qui n'existent plus (`src/shared/orders/orders.ts`, `src/shared/orders/api/ordersApi.ts`, `src/shared/accounts/decisions.ts`) et interceptaient l'API locale au lieu d'exercer le BFF réel.

Les relancer produirait des erreurs d'import, pas une recette. Ils ne sont pas réécrits contre l'UI live : les parcours métier (KYC, missions, litiges, PSP) exigent un backend de staging, des sessions MFA et des données fictives, déjà couverts par la recette HTTP.

## Recette actuelle

1. Contrôles locaux : `npm run check:architecture` puis `npm test` (et `npm run build` via `npm run check`).
2. Contrats de lecture du backoffice raccordé : `npm run check:staging` — voir [docs/RECETTE-ADMIN.md](../docs/RECETTE-ADMIN.md). Inclut le registre missions, la synthèse flotte et la config Google Maps (sans secrets).
3. Charge supervision bornée (SSE + synthèse), instance isolée uniquement : `npm run check:supervision:load` — voir [docs/supervision-load.md](../docs/supervision-load.md).
4. Parcours visuels et mutations : manuels sur le staging, avec un super-administrateur de test. Aucun paiement de production.

Ne pas réintroduire un harness qui mocke le store Redux ou réinjecte des commandes fictives dans `src/`.
