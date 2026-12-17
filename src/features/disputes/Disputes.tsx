import { ArrowLeft } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { ordersApi } from "../../shared/orders/api/ordersApi";
import { today } from "../../shared/orders/orders";
import { drafts, type Draft, type Kind } from "../../shared/disputes/drafts";
import { Button } from "../../shared/ui/button";
import { cases } from "./model/cases";
import { DisputesPage } from "./pages/DisputesPage";
import { CasePage } from "./pages/CasePage";
import { EscrowPage } from "./pages/EscrowPage";
import { CaseJournalPage } from "./pages/CaseJournalPage";
import "../../shared/ui/finance.css";
import "./disputes.css";
export function Disputes({
  hash,
  can,
  actor,
}: {
  hash: string;
  can: (p: string) => boolean;
  actor: string;
}) {
  const day = today(),
    { currentData, isError, refetch } = ordersApi.useOrdersQuery(day);
  const events = useSelector(
    (s: { disputeDrafts: Draft[] }) => s.disputeDrafts,
  ).filter((d) => d.day === day);
  const dispatch = useDispatch();
  const path = hash.split("?")[0].split("/")[2],
    funds = path === "fonds",
    journal = path === "journal";
  const back =
    (journal || hash.endsWith("?from=fonds")) && can("escrow.read")
      ? "#/litiges/fonds"
      : "#/litiges";
  const [title, subtitle] = funds
    ? ["Fonds en séquestre", "Positions retenues et contrôle des mouvements"]
    : journal
      ? [
          "Journal des litiges",
          "Historique de simulation · aucun mouvement de fonds",
        ]
      : path
        ? [
            "Examen d’un litige",
            "Instruction, preuves et arbitrage distinct du mouvement des fonds",
          ]
        : [
            "Litiges & protection des fonds",
            "Examen des signalements, fonds retenus et décisions contrôlées",
          ];
  if (isError)
    return (
      <article role="alert">
        Impossible de charger les dossiers.{" "}
        <Button onClick={() => refetch()}>Réessayer</Button>
      </article>
    );
  if (!currentData)
    return <article role="status">Chargement des dossiers…</article>;
  const rows = cases(currentData),
    file = rows.find((f) => f.order.reference === path);
  function prepare(kind: Kind, reason: string) {
    if (
      !file ||
      file.order.refundReference ||
      !import.meta.env.DEV ||
      !can("disputes.manage")
    )
      return;
    dispatch(
      drafts.actions.prepare({
        day,
        kind,
        reason,
        actor,
        at: new Date().toISOString(),
        reference: file.order.reference,
        amount: file.order.held,
      }),
    );
  }
  return (
    <div className="ds">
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
          <p>Connexion au service des litiges en attente.</p>
        ) : (
          <>
            <div hidden={!!path}>
              <DisputesPage rows={rows} day={day} can={can} />
            </div>
            {(funds && !can("escrow.read")) ||
            (journal && (!can("audit.read") || !can("escrow.read"))) ? (
              <p role="alert">Accès non autorisé.</p>
            ) : funds ? (
              <EscrowPage rows={rows} can={can} />
            ) : journal ? (
              <CaseJournalPage events={events} />
            ) : path ? (
              file ? (
                <CasePage
                  key={path}
                  file={file}
                  can={can}
                  prepare={prepare}
                  draft={events.find((d) => d.reference === path)}
                />
              ) : (
                <h2>Dossier introuvable</h2>
              )
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
