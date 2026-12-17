import { Card } from "../../../shared/ui/card";
import {
  compare,
  statuses,
  type Movement,
  type Receipt,
} from "../model/movements";
export function Comparison({
  item: m,
  receipts,
}: {
  item: Movement;
  receipts: Receipt[];
}) {
  const result = compare(m, receipts),
    r = result.receipt;
  return (
    <Card className="tx-comparison">
      <div className="ds-row">
        <h3>
          {m.reference}
          {m.orderReference && <small>Commande #{m.orderReference}</small>}
        </h3>
        <span className={"tx-result " + result.tone}>{result.label}</span>
      </div>
      <div className="tx-sides">
        <div>
          <small>Registre interne</small>
          <b>{statuses[m.status]}</b>
          <p>
            {(m.amount / 100).toLocaleString("fr-FR", {
              minimumFractionDigits: 2,
            })}{" "}
            {m.currency} · {m.beneficiary} · {m.network}
          </p>
        </div>
        <div>
          <small>Relevé PSP simulé {r && "· " + r.external}</small>
          {r ? (
            <>
              <b>{statuses[r.status]}</b>
              <p>
                {(r.amount / 100).toLocaleString("fr-FR", {
                  minimumFractionDigits: 2,
                })}{" "}
                {r.currency} · {r.beneficiary} · {r.network}
              </p>
            </>
          ) : (
            <b>Aucune preuve exploitable</b>
          )}
        </div>
      </div>
      <p>{result.reason}</p>
    </Card>
  );
}
