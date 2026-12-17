import { useState } from "react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { money } from "../../../shared/orders/orders";
import { labels, type Kind, type Draft } from "../../../shared/disputes/drafts";
import { opening, type FileRow } from "../model/cases";
import { Metrics } from "../components/Metrics";
import { Status } from "../components/CaseTable";
import { ProposalDialog } from "../components/ProposalDialog";
export function CasePage({
  file,
  draft,
  can,
  prepare,
}: {
  file: FileRow;
  draft?: Draft;
  can: (p: string) => boolean;
  prepare: (kind: Kind, reason: string) => void;
}) {
  const [kind, set] = useState<Kind>();
  const { order: o, report, description, blocked } = file;
  return (
    <>
      <div className="ds-row">
        <h2 className="ds-ref">
          {can("orders.read") ? (
            <a data-order={o.reference} href={"#/commandes/" + o.reference}>
              #{o.reference}
            </a>
          ) : (
            "#" + o.reference
          )}
        </h2>
        <Status blocked={blocked} />
      </div>
      <Metrics
        items={[
          ["Signalement", report],
          ["Montant retenu", money(o.held)],
          ["Ouverture", opening(o)],
        ]}
      />
      <div className="ds-grid">
        <Card>
          <h3>Signalement et parties</h3>
          <dl>
            <dt>Client</dt>
            <dd>{o.buyer}</dd>
            <dt>Producteur</dt>
            <dd>{o.producer}</dd>
            <dt>Motif</dt>
            <dd>{report}</dd>
          </dl>
          <p>{description}</p>
        </Card>
        <Card>
          <h3>Fonds protégés</h3>
          <div className="ds-note">
            Montant retenu<strong>{money(o.held)}</strong>
          </div>
          {o.refundReference ? (
            <>
              <p>Remboursement enregistré. Vérification réseau distincte.</p>
              {can("disbursements.read") && (
                <Button asChild variant="outline">
                  <a href={"#/transactions/" + o.refundReference}>
                    Voir le remboursement {o.refundReference}
                  </a>
                </Button>
              )}
            </>
          ) : (
            <>
              <p>{o.held > 0 ? "Fonds retenus" : "Aucun montant retenu"}</p>
              <small>Aucun remboursement enregistré.</small>
            </>
          )}
        </Card>
        <Card>
          <h3>Preuves & vérifications</h3>
          <p>Aucun document de preuve joint.</p>
          <div className="ds-note warning">
            <b>Instruction obligatoire</b>
            <small>
              Vérifier les versions du client, du producteur et du livreur.
            </small>
          </div>
        </Card>
        <Card>
          <h3>Décision administrative</h3>
          {o.refundReference ? (
            <div className="ds-note" role="status">
              <b>Remboursement enregistré</b>
              {draft && can("disputes.manage") && (
                <p>
                  {draft.actor} · {draft.reason}
                </p>
              )}
            </div>
          ) : draft ? (
            <div className="ds-note" role="status">
              <b>{labels[draft.kind]} · brouillon préparé</b>
              <small>Approbation en attente. Fonds retenus.</small>
              {can("disputes.manage") && <p>{draft.reason}</p>}
            </div>
          ) : can("disputes.manage") && o.held > 0 ? (
            <>
              <small>Autorisation, justification et audit requis.</small>
              <Button className="primary" onClick={() => set("refund")}>
                Préparer remboursement
              </Button>
              <Button onClick={() => set("release")}>
                Libération conditionnelle
              </Button>
            </>
          ) : (
            <p>Lecture seule</p>
          )}
        </Card>
      </div>
      <div className="ds-note">
        Chaque décision doit préciser l’acteur, le motif, les preuves,
        l’autorisation et l’état avant et après examen.
      </div>
      {kind && !draft && !o.refundReference && (
        <ProposalDialog
          kind={kind}
          order={o}
          close={() => set(undefined)}
          submit={(reason) => {
            prepare(kind, reason);
            set(undefined);
          }}
        />
      )}
    </>
  );
}
