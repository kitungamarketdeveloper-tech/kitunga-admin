# Recette transversale du backoffice — obsolète

Ce document et le parcours Playwright/Python associé (`e2e/parcours.py`, `e2e/events.js`) sont **obsolètes**. Ils s'appuyaient sur des modules de démonstration retirés (`src/shared/orders`, `src/shared/accounts`) et ne reflètent plus l'UI raccordée au backend.

La recette du backoffice est décrite dans **[RECETTE-ADMIN.md](RECETTE-ADMIN.md)** :

- `npm run check:architecture`, `npm test`, `npm run build` et la CI ;
- `npm run check:staging` pour les contrats HTTP de lecture (y compris missions, synthèse flotte et config carte) ;
- `npm run check:supervision:load` pour le banc SSE/synthèse borné, sur instance isolée.

Ne pas relancer l'ancien script Python : il échouerait sur des imports inexistants et donnerait un faux positif ou un échec hors sujet. Voir `e2e/README.md`.
