import { ArrowRight } from "lucide-react";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { state, type Incident } from "../model/incidents";
export function NetworksPage({ orange }: { orange?: Incident }) {
  return (
    <div className="al-net">
      <h2>Disponibilité des opérateurs</h2>
      <div className="ds-metrics">
        {["M-Pesa", "Airtel Money", "Orange Money"].map((name, index) => (
          <Card key={name}>
            <h3>{name}</h3>
            <div className={"ds-note " + (index === 2 ? "warning" : "")}>
              {index === 2 ? "Réponses retardées" : "Opérationnel"}
            </div>
            <small>
              {index === 2 && orange
                ? "Alerte · " + state(orange)
                : index === 2
                  ? "Alerte non disponible"
                  : "Aucune alerte réseau ouverte"}
            </small>
          </Card>
        ))}
      </div>
      <div className="ds-note warning">
        <b>Ces statuts ne proviennent pas de sondes réseau en temps réel</b>
        <small>
          Données simulées. Vérifier les retours des prestataires avant toute
          annonce de rétablissement.
        </small>
      </div>
      <Card className="al-controls">
        <h3>Contrôles recommandés</h3>
        <ol>
          {[
            "Tracer la référence de chaque tentative et le statut réseau",
            "Surveiller les retards et les codes d’erreur par opérateur",
            "Éviter les doubles débits et les paiements simultanés",
            "Appliquer l’idempotence avant toute relance",
          ].map((v) => (
            <li key={v}>{v}</li>
          ))}
        </ol>
      </Card>
      {orange && (
        <Button asChild>
          <a
            className="al-wide al-primary"
            href={"#/alertes/" + orange.id + "?from=reseaux"}
          >
            Ouvrir l’alerte Orange Money <ArrowRight />
          </a>
        </Button>
      )}
      <Button asChild>
        <a href="#/alertes/journal?from=reseaux">
          Consulter le journal de traitement <ArrowRight />
        </a>
      </Button>
    </div>
  );
}
