import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { DataTable } from "../../../shared/ui/data-table";
import { transactionsApi } from "../api/transactionsApi";
import { compare, statuses, type Movement } from "../model/movements";
import { Comparison } from "../components/Comparison";
export function ReconciliationPage({
  rows,
  selected,
  day,
}: {
  rows: Movement[];
  selected?: Movement;
  day: string;
}) {
  const {
    currentData: receipts,
    isError,
    refetch,
  } = transactionsApi.useNetworkStatementQuery(day);
  if (isError)
    return (
      <div role="alert">
        Relevé indisponible.{" "}
        <Button onClick={() => refetch()}>Réessayer</Button>
      </div>
    );
  if (!receipts) return <div role="status">Chargement du relevé…</div>;
  const lines = rows.map((m) => ({ ...m, result: compare(m, receipts) }));
  return (
    <div className="tx-journal">
      <h2>Journal de rapprochement réseau</h2>
      <div className="ds-note warning">
        <b>Une décision administrative ne vaut pas confirmation réseau</b>
        <small>
          Seuls un accusé PSP vérifié, une référence externe et le rapprochement
          des écritures permettent de confirmer un règlement.
        </small>
      </div>
      {selected && <Comparison item={selected} receipts={receipts} />}
      <Card className="ds-table">
        <h3>
          Mouvements à rapprocher<small>Relevé simulé · Lecture seule</small>
        </h3>
        <DataTable
          data={lines}
          caption="Mouvements à rapprocher"
          empty="Aucun mouvement à rapprocher."
          columns={[
            {
              header: "Référence",
              cell: ({ row }) => (
                <a href={"#/transactions/" + row.original.reference}>
                  {row.original.reference}
                </a>
              ),
            },
            {
              header: "Résultat interne",
              cell: ({ row }) => statuses[row.original.status],
            },
            {
              header: "Accusé PSP",
              cell: ({ row }) => {
                const r = row.original.result.receipt;
                return r ? (
                  <span>
                    {statuses[r.status]}
                    <small>{r.external}</small>
                  </span>
                ) : (
                  <span className="tx-missing">Non vérifié</span>
                );
              },
            },
            {
              header: "Décision technique",
              cell: ({ row: { original: m } }) => (
                <a
                  className={m.result.tone}
                  href={"#/transactions/rapprochements/" + m.reference}
                  aria-current={
                    m.reference === selected?.reference ? "page" : undefined
                  }
                >
                  {m.result.label} <ArrowUpRight size={13} aria-hidden />
                </a>
              ),
            },
          ]}
        />
      </Card>
      <Card className="tx-rules" id="payout-rules">
        <h3>Conditions minimales avant rapprochement</h3>
        <ol>
          <li>Référence et signature de la réponse réseau</li>
          <li>Montant, devise et bénéficiaire</li>
          <li>Idempotence et rapprochement des écritures</li>
          <li>Statut de règlement confirmé</li>
          <li>
            Journal d’audit et résolution des écarts avant toute relance de
            paiement.
          </li>
        </ol>
      </Card>
      <details className="tx-terms">
        <summary>
          Consulter les conditions de payout <ArrowRight size={15} />
        </summary>
        <p>
          Vérifier le compte du bénéficiaire, la disponibilité du solde et
          l’autorisation du versement. En cas d’écart, contrôler le relevé avant
          toute nouvelle tentative.
        </p>
      </details>
    </div>
  );
}
