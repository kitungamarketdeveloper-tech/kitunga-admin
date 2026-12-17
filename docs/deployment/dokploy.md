# Kitunga Admin — déploiement Dokploy

## Application
- Dépôt privé kitungamarketdeveloper-tech/kitunga-admin, branche main, build Dockerfile, contexte racine.
- Domaine HTTPS dédié, port interne 8080 ; aucun port hôte public supplémentaire.
- Runtime : NODE_ENV=production, PORT=8080, API_BASE=https://api-recette.example.org/api/v1 (remplacer). Pour une liaison privée, utiliser le nom DNS stable du service API, vérifié depuis le conteneur, et le port 3000. Ne pas supposer que le nom "api" est résolu entre deux projets Compose.
- Une seule instance BFF. Les sessions et les jetons sont en mémoire : redémarrage = reconnexion. Ne pas configurer de réplicas avant stockage partagé sûr.
- Aucun secret fournisseur ni identifiant PostgreSQL dans le frontend. API_BASE est une variable runtime du BFF, pas VITE_API_BASE.
- Proxy HTTPS : autoriser plus de 5 Mio pour les imports multipart et un délai de réponse compatible avec le BFF (au moins 100 s). Ne pas faire confiance aux X-Forwarded-For arbitraires ; l'IP vue par le backend reste celle du BFF tant que le relais de confiance n'est pas implémenté.

## Vérifications
- GET /health/live : processus vivant, Docker HEALTHCHECK.
- GET /health/ready : fichiers compilés et API prête (HTTP 503 si indisponible). Contrôle de disponibilité, pas vérification des services externes.
- GET / : vérifier les ressources Vite, HTTPS et les en-têtes de sécurité.
- Activer un administrateur de recette via Resend et TOTP, puis suivre docs/RECETTE-ADMIN.md et lancer npm run check:staging.
- Tester l'import d'image, les permissions et les registres sur données fictives ; vérifier les expirations de session et la reconnexion après redéploiement.

## Retour arrière
Conserver le SHA et l'image précédents. Redéployer la version précédente si la compatibilité avec le schéma API est confirmée. Ne pas restaurer une base de production sans procédure de sauvegarde et décision explicite. Ne pas activer les paiements avant homologation des PSP.
