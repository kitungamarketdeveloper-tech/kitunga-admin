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

## Supervision en direct
- Relais BFF : `GET /api/admin/tracking/live` (SSE même origine), connexion Socket.IO serveur vers le namespace `/tracking` à la racine de l'API. Le proxy de l'API doit accepter l'upgrade WebSocket sur `/socket.io/`. Utiliser le service API interne de préférence.
- Les tokens restent côté serveur. Prévalidation `/auth/admin/me`, rotation partagée des jetons, revalidation du backend pour chaque instantané. Une session locale fermée coupe le relais. Maximum 2 flux par session, 50 par instance ; à ajuster après tests de charge. Pas de stockage des trames ni d'envoi à un tiers.
- Le flux SSE exige Sec-Fetch-Site: same-origin et Accept: text/event-stream. Désactiver le buffering du proxy pour cette route et prévoir un timeout supérieur à 60 secondes ; les heartbeats maintiennent le flux. Coupure après 25 secondes sans trame, reconnexion EventSource à 5 secondes. Les réponses REST restent disponibles.
- Le client Socket.IO est isolé dans server/ avec son lockfile. Pour le développement/test: npm ci puis npm ci --prefix server ; npm test et npm --prefix server test. L'image runtime installe seulement les dépendances de production du serveur.

## Google Maps Platform
- Configurer GOOGLE_MAPS_BROWSER_KEY (clé publique web, restreinte au domaine HTTPS exact, Maps JavaScript API uniquement) et GOOGLE_MAPS_MAP_ID (ID de carte JavaScript du projet). Sans ces deux valeurs, le registre reste accessible et la carte est désactivée. Ne jamais renseigner GOOGLE_ROUTES_API_KEY dans le BFF : cette clé est uniquement dans le backend NestJS.
- Le chargeur officiel Google Maps est chargé uniquement dans la supervision, après validation des permissions. CSP à nonce, origines Google autorisées quand la carte est configurée, pas d'unsafe-eval ni d'unsafe-inline. Referrer-Policy strict-origin-when-cross-origin permet la restriction par origine sans transmettre le chemin. Vérifier la compatibilité CSP sur navigateur réel avant activation en production ; Google documente des exemples plus permissifs, ne pas élargir automatiquement.
- Le fond cartographique est fourni par Google ; le navigateur peut communiquer la zone visualisée à Google. Le calcul Routes API transmet l'origine GPS et la destination au fournisseur. Vérifier les obligations de confidentialité, restrictions des clés, facturation et quotas Google Cloud.
- Le calcul POST /api/admin/missions/:id/route est explicite, sans coordonnées client, et soumis aux limites backend. Pas de recalcul automatique à chaque trame. La polyligne Google reste transitoire ; ne pas la persister. Le parcours GPS réel est distinct.
