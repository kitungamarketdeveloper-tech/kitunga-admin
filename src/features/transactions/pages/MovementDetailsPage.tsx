import { ArrowRight } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { FinanceMetrics } from "../../../shared/ui/finance-metrics";
import { money } from "../../../shared/orders/orders";
import { date, kindLabel, statuses, type Movement } from "../model/movements";
import { Result } from "../components/Result";
export function MovementDetailsPage({
  item: m,
  canReconcile,
}: {
  item: Movement;
  canReconcile: boolean;
}) {
  const amount = money(m.amount);
  const description = {
    paid:
      amount +
      " versés selon le registre" +
      (m.balance !== undefined ? " · solde restant " + money(m.balance) : "") +
      ".",
    pending: amount + " réservés. La confirmation du réseau reste en attente.",
    failed:
      "Le versement a échoué. Le registre indique un recrédit de " +
      amount +
      ".",
    refunded: "Le registre indique un remboursement de " + amount + ".",
  };
  return (
    <div className="tx-detail">
      <div className="ds-row">
        <h2 className="ds-ref">{m.reference}</h2>
        <Result status={m.status} />
      </div>
      <FinanceMetrics
        items={[
          ["Montant", amount],
          ["Type", kindLabel(m)],
          ["Date", date(m, true)],
        ]}
      />
      <div className="ds-grid">
        <Card>
          <h3>Identification du mouvement</h3>
          <dl>
            <dt>Bénéficiaire</dt>
            <dd>{m.beneficiary}</dd>
            <dt>Réseau</dt>
            <dd>{m.network}</dd>
            {m.orderReference && (
              <>
                <dt>Commande</dt>
                <dd>#{m.orderReference}</dd>
              </>
            )}
            <dt>Référence interne</dt>
            <dd>{m.reference}</dd>
            <dt>Référence PSP</dt>
            <dd>Non renseignée dans le registre</dd>
          </dl>
        </Card>
        <Card>
          <h3>Statut & fonds</h3>
          <div className={"ds-note tx-state " + m.status}>
            <small>Résultat interne</small>
            <b>{statuses[m.status]}</b>
          </div>
          <p>{description[m.status]}</p>
        </Card>
      </div>
      <Card className="tx-proof">
        <h3>Preuve réseau et rapprochement</h3>
        <p>Une confirmation du réseau est requise pour tout paiement réel.</p>
        <div className="ds-note warning">
          Le registre interne ne contient aucun accusé réseau.{" "}
          {canReconcile
            ? "Consultez le relevé simulé pour comparer les statuts."
            : "Accès au rapprochement restreint."}
        </div>
      </Card>
      {canReconcile && (
        <Button asChild>
          <a
            className="tx-compare"
            href={"#/transactions/rapprochements/" + m.reference}
          >
            Consulter les règles de rapprochement <ArrowRight />
          </a>
        </Button>
      )}
    </div>
  );
}
