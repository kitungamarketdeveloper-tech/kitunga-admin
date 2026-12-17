import { useState } from "react";
import { DataTable } from "../../../shared/ui/data-table";
import { Card } from "../../../shared/ui/card";
import { Label } from "../../../shared/ui/label";
import { Textarea } from "../../../shared/ui/textarea";
import { NativeSelect } from "../../../shared/ui/native-select";
import { CloseDialog } from "../components/CloseDialog";
import { ResolutionSummary } from "../components/ResolutionSummary";
import { conditions, type Incident, type Resolution } from "../model/incidents";
export function CloseIncidentPage({
  item: i,
  save,
}: {
  item: Incident;
  save?: (r: Resolution) => void;
}) {
  const [draft, set] = useState<Resolution>({
    proof: "",
    impact: "",
    reason: "",
    verified: false,
  });
  const checks = conditions(i, i.resolution || draft);
  const ready = checks.every((c) => c.ok);
  return (
    <div className="al-close">
      <h2>Conditions de clôture d’une alerte</h2>
      <div className="ds-note warning">
        <b>Une clôture doit reposer sur des preuves vérifiées</b>
        <small>
          Traiter une alerte ne libère pas les fonds, ne rembourse pas une
          commande et ne termine pas une mission.
        </small>
      </div>
      <Card className="al-checks">
        <h3>Conditions de clôture</h3>
        <DataTable
          caption="Conditions de clôture"
          empty=""
          data={checks}
          columns={[
            { header: "Condition", accessorKey: "title" },
            { header: "Contrôle", accessorKey: "detail" },
            {
              header: "Résultat",
              cell: ({ row }) => (
                <span className={row.original.ok ? "al-ok" : "al-pending"}>
                  {row.original.ok ? "Vérifié" : "À vérifier"}
                </span>
              ),
            },
          ]}
        />
      </Card>
      {i.resolution ? (
        <ResolutionSummary item={i} />
      ) : !save ? (
        <p>Consultation uniquement.</p>
      ) : !i.assignments.length ? (
        <div className="ds-note">
          <a href={"#/alertes/" + i.id}>
            Qualifier et affecter l’incident avant sa clôture
          </a>
        </div>
      ) : (
        <>
          <Card className="al-form">
            <h3>
              {i.title} · {i.reference}
            </h3>
            {(
              [
                [
                  "proof",
                  "Preuve de résolution",
                  "Référence et résultat du contrôle effectué",
                ],
                [
                  "impact",
                  "Conséquences",
                  "Impact constaté sur les opérations ou les fonds",
                ],
                ["reason", "Motif de clôture", "Justification de la décision"],
              ] as const
            ).map(([key, label, hint]) => (
              <div key={key}>
                <Label htmlFor={"al-" + key}>{label} *</Label>
                <Textarea
                  id={"al-" + key}
                  required
                  value={draft[key]}
                  maxLength={1000}
                  placeholder={hint}
                  onChange={(e) => set({ ...draft, [key]: e.target.value })}
                />
              </div>
            ))}
            <Label htmlFor="al-verified">
              Validation de l’équipe responsable *
            </Label>
            <NativeSelect
              id="al-verified"
              value={draft.verified ? "yes" : ""}
              onChange={(e) =>
                set({ ...draft, verified: e.target.value === "yes" })
              }
            >
              <option value="">En attente de validation</option>
              <option value="yes">Validation confirmée · {i.team}</option>
            </NativeSelect>
          </Card>
          <CloseDialog
            item={i}
            ready={ready}
            confirm={() => {
              if (ready) save(draft);
            }}
          />
        </>
      )}
      <div className="ds-note">
        Toute clôture d’alerte nécessite confirmation et journalisation.
      </div>
    </div>
  );
}
