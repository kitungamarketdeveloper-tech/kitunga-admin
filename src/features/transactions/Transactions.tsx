import { ArrowLeft } from "lucide-react";
import { today } from "../../shared/orders/orders";
import { Button } from "../../shared/ui/button";
import { transactionsApi } from "./api/transactionsApi";
import { TransactionsPage } from "./pages/TransactionsPage";
import { MovementDetailsPage } from "./pages/MovementDetailsPage";
import { ReconciliationPage } from "./pages/ReconciliationPage";
import "../../shared/ui/finance.css";
import "./transactions.css";
export function Transactions({
  hash,
  canReconcile,
}: {
  hash: string;
  canReconcile: boolean;
}) {
  const day = today(),
    {
      currentData: data,
      isError,
      refetch,
    } = transactionsApi.useFinancialRegisterQuery(day);
  const [, , path, id] = hash.split("/"),
    journal = path === "rapprochements";
  const reference = journal ? id : path;
  const item = data?.rows.find((m) => m.reference === reference);
  const [title, subtitle] = journal
    ? [
        "Rapprochement PSP",
        "Contrôle des statuts monétiques et écritures réseau",
      ]
    : path
      ? [
          "Détail du mouvement",
          "Statut monétique, réservations et rapprochement financier",
        ]
      : [
          "Transactions & payouts",
          "Encaissements, versements marchands et rapprochement financier",
        ];
  const back =
    journal && item ? "#/transactions/" + item.reference : "#/transactions";
  if (isError)
    return (
      <article role="alert">
        Registre indisponible.{" "}
        <Button onClick={() => refetch()}>Réessayer</Button>
      </article>
    );
  if (!data) return <article role="status">Chargement des mouvements…</article>;
  return (
    <div className="ds tx">
      <div className="ds-head">
        {path && (
          <Button asChild>
            <a href={back}>
              <ArrowLeft />
              Retour
            </a>
          </Button>
        )}
        <div>
          <h1>{title}</h1>
          <small>{subtitle}</small>
        </div>
      </div>
      <div className="ds-body">
        {!import.meta.env.DEV ? (
          <p>Connexion au service des transactions en attente.</p>
        ) : (
          <>
            <div hidden={!!path}>
              <TransactionsPage
                day={day}
                data={data}
                canReconcile={canReconcile}
              />
            </div>
            {journal && !canReconcile ? (
              <p role="alert">Accès au rapprochement non autorisé.</p>
            ) : reference && !item ? (
              <h2>Mouvement introuvable</h2>
            ) : journal ? (
              <ReconciliationPage rows={data.rows} selected={item} day={day} />
            ) : item ? (
              <MovementDetailsPage item={item} canReconcile={canReconcile} />
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
