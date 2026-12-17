# Conventions UI de Kitunga Admin
- Création ou import : privilégier le Drawer partagé. Les confirmations irréversibles restent explicites dans le module métier.
- Drawer contrôlé : intitulé, description, bouton de fermeture, focus clavier, fermeture bloquée pendant une mutation. Les données restent dans le composant métier.
- Registres : DataTable sémantique, défilement horizontal local à largeur réduite, état vide explicite, pagination serveur et libellés accessibles.
- StatusBadge : texte obligatoire ; couleur en complément uniquement. Le sens du statut reste défini par le module.
- Réutiliser Button, Card, NativeSelect et Pagination ; ne pas créer de variantes métier globales.
- Recette à effectuer sur 360, 768, 1024 et 1440 px : absence de débordement de page, tableaux défilables, fermeture clavier et focus des drawers, boutons désactivés pendant les mutations, authentification et navigation par permissions. Valider sur Chrome et Firefox avec les données de staging. Les tests SSR ne constituent pas une recette visuelle.
