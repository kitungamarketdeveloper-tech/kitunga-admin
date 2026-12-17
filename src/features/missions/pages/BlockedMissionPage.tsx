import { TriangleAlert } from "lucide-react";
import { Card } from "../../../shared/ui/card";
import { Alert, AlertTitle, AlertDescription } from "../../../shared/ui/alert";
import { Trip } from "../components/Trip";
import { MissionHeader } from "../components/MissionHeader";
import type { Mission } from "../model/dispatch";
const checks = [
  ["Identifier le motif", "Consulter les événements de la mission."],
  ["Vérifier la remise", "OTP ou preuve alternative selon procédure."],
  ["Contrôler les fonds", "Aucune libération automatique."],
  ["Journaliser la décision", "Agent, motif, action et autorisation."],
];
export function BlockedMissionPage({ order }: { order: Mission }) {
  return (
    <div className="missions">
      <MissionHeader order={order} />
      <div className="mission-content suspended">
        <Alert variant="destructive" className="suspension">
          <TriangleAlert />
          <AlertTitle>Livraison suspendue — vérification nécessaire</AlertTitle>
          <AlertDescription>
            Mission bloquée · {order.mission.reason || "Motif non renseigné"}
            <small>
              Aucune validation de remise ni opération de règlement ne doit être
              déduite de cet état seul.
            </small>
          </AlertDescription>
        </Alert>
        <div className="blocked-grid">
          <Trip order={order} />
          <Card>
            <h3>Contrôles avant toute décision</h3>
            <ol>
              {checks.map(([label, hint], i) => (
                <li key={label}>
                  <span>{i + 1}</span>
                  <div>
                    <b>{label}</b>
                    <small>{hint}</small>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
        <Card>
          <h3>Règle OTP applicable en cas d’échecs de validation</h3>
          <div className="mission-rule">
            Après 4 tentatives incorrectes, la validation est suspendue et une
            investigation est requise. Ce motif n’est pas attribué
            automatiquement à cette mission.
          </div>
        </Card>
        <div className="incident-audit">
          <h3>Journal d’audit et permissions</h3>
          <p>
            Toute reprise, annulation ou résolution nécessite une décision
            autorisée et tracée.
          </p>
        </div>
      </div>
    </div>
  );
}
