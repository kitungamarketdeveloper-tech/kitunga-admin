import { ArrowRight } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { money } from "../../../shared/orders/orders";
import { total, type FileRow } from "../model/cases";
import { CaseTable } from "../components/CaseTable";
import { Metrics } from "../components/Metrics";
export function EscrowPage({
  rows,
  can,
}: {
  rows: FileRow[];
  can: (p: string) => boolean;
}) {
  return (
    <>
      <div className="ds-row">
        <h2>Fonds retenus dans les dossiers</h2>
        {can("audit.read") && (
          <Button asChild>
            <a href="#/litiges/journal">
              Voir le journal d’audit <ArrowRight />
            </a>
          </Button>
        )}
      </div>
      <Metrics
        items={[
          ["Dossiers ouverts", rows.length],
          ["Total en séquestre", money(total(rows))],
          [
            "Sortie de fonds",
            rows.some((r) => r.order.refundReference)
              ? "Rapprochement requis"
              : "Aucune sortie constatée",
          ],
        ]}
      />
      <div className="ds-note warning">
        <b>Décision et transfert de fonds</b>
        <small>
          Tout remboursement ou libération nécessite des preuves, une
          approbation habilitée et une confirmation du prestataire de paiement.
        </small>
      </div>
      <CaseTable rows={rows} funds readOrder={can("orders.read")} />
      <div className="ds-note">
        Les montants retenus proviennent des dossiers. Seul le rapprochement
        avec le prestataire de paiement confirme les mouvements effectifs.
      </div>
    </>
  );
}
