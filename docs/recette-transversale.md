# Recette transversale du backoffice

Ces scénarios vérifient la navigation et la cohérence des écrans en développement. Le navigateur intercepte les appels à l’API locale. Les événements du demandeur, du livreur, du registre financier et du prestataire de paiement proviennent de `e2e/events.js`. Ce fichier est chargé uniquement par le test. Les actions de l’administrateur passent par l’interface.

## Rejouer la recette

Après `npm ci`, lancer `npm run dev -- --host 127.0.0.1 --strictPort`. Dans un autre terminal, depuis la racine du projet, utiliser un environnement Python avec Playwright et Chromium.

```sh
python -m pip install playwright
python -m playwright install chromium
python e2e/parcours.py
```

Le script utilise le port 5173 par défaut. Les variables facultatives `VITE_PORT`, `CHROMIUM` et `CAPTURES` permettent de choisir le port, le binaire et un dossier existant pour les captures. La suite couvre 1 440 × 900, 390 × 844 et 768 × 1 024. Lancer séparément `npm run check` pour les tests Node, les règles d’architecture et la compilation.

## Résultats attendus

| Parcours | Points de contrôle |
|---|---|
| Ferme Mukendi · P3 | Demander l’attestation manquante. La nouvelle soumission liée à cette demande réouvre le dossier. Réexaminer les trois pièces et approuver le dossier. Retrouver les six événements et le profil validé. Le compte de règlement reste à vérifier. |
| Commande KT04820 | Définir le forfait de 2,50 USD avant affectation. Vérifier les 86 USD protégés, la collecte et la livraison. Refuser le droit en l’absence de preuve, puis le valider une seule fois après réception du justificatif. Aucun versement. |
| Litige KT04817 | Préparer un remboursement de 120 USD sans déplacer les fonds. Après simulation de l’écriture interne RF-04817, retrouver la commande et le montant. Exiger un contrôle en l’absence d’accusé ou en présence d’un doublon. Détecter 119,99 USD puis rapprocher un accusé unique de 120 USD. Vérifier les 38 USD encore retenus sur les autres dossiers. |

Les données de simulation sont limitées à la session en mémoire. La persistance après actualisation, les droits serveur, les notifications réelles, les signatures PSP et l’idempotence du traitement restent à valider sur l’environnement d’intégration.
