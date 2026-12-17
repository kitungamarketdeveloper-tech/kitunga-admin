# Flux de supervision

Le cache RTK Query possède la connexion EventSource, ouverte sur /api/admin/tracking/live.
L'absence de trame pendant 25 secondes, une erreur ou une trame invalide efface immédiatement l'instantané.
Le transport se reconnecte après 5, 10, 20 puis 30 secondes au maximum ; une trame valide réinitialise ce délai.
La suppression du cache ferme la connexion et annule les timers. Le store existant réinitialise le cache à la déconnexion.
Le mode de secours REST utilise la première page et affiche explicitement le mode dégradé.
Le registre complet est paginé à 200, tandis que le flux direct peut contenir jusqu'à 1000 missions.
Un curseur non nul signale une couverture partielle. Les filtres et compteurs portent uniquement sur la vue chargée.
Les positions périmées sont masquées. Ne pas présenter le registre paginé comme un instantané exhaustif.
La cartographie et les tests de charge restent à intégrer. Le BFF conserve les jetons hors du navigateur.
