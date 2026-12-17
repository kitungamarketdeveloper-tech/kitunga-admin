import { useState } from "react";
import { Card } from "../../../shared/ui/card";
import { NativeSelect } from "../../../shared/ui/native-select";
import type { Order } from "../../../shared/orders/orders";
import { eligible, candidates, type Assignment } from "../model/dispatch";
import type { Rider } from "../model/dispatch";
import { AssignmentDialog } from "./AssignmentDialog";
export function AssignmentPanel({
  fleet,
  orders,
  confirm,
  canLocate,
  canAssign,
}: {
  fleet: Rider[];
  orders: Order[];
  confirm: (request: Assignment) => void;
  canAssign: boolean;
  canLocate: boolean;
}) {
  const [ref, select] = useState(""),
    [riderId, choose] = useState("");
  const ready = orders.filter(eligible);
  const order = ready.find((item) => item.reference === ref) ?? ready[0];
  const list = order && canLocate ? candidates(order, orders, fleet) : [];
  const rider = list.find((item) => item.id === riderId) ?? list[0];
  return (
    <div className="dispatch-grid">
      <Card>
        <h3>Affecter un livreur</h3>
        {!canAssign ? (
          <p>Vous ne disposez pas des droits d’affectation.</p>
        ) : !order ? (
          <p>Aucune commande prête à affecter.</p>
        ) : (
          <div className="dispatch-fields">
            <label>
              Commande éligible · PAID_ESCROW
              <NativeSelect
                value={order.reference}
                onChange={(e) => {
                  select(e.target.value);
                  choose("");
                }}
              >
                {ready.map((o) => (
                  <option key={o.reference} value={o.reference}>
                    #{o.reference} · {o.producer} → {o.buyer}
                  </option>
                ))}
              </NativeSelect>
            </label>
            <label>
              Livreur disponible
              <NativeSelect
                disabled={!rider}
                value={rider?.id ?? ""}
                onChange={(e) => choose(e.target.value)}
              >
                {!rider && <option value="">Aucun livreur éligible</option>}
                {list.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} · {r.zone} · 0 mission
                  </option>
                ))}
              </NativeSelect>
            </label>
            {rider && (
              <AssignmentDialog
                key={order.reference + rider.id}
                order={order}
                rider={rider}
                confirm={confirm}
              />
            )}
          </div>
        )}
      </Card>
      <Card className="capacity">
        <h3>Capacité & disponibilité</h3>
        {list.length ? (
          list.slice(0, 3).map((item) => (
            <div key={item.id} data-selected={item === rider}>
              <b>{item.name}</b>
              <span>
                {item.zone} · {item.vehicle}
              </span>
            </div>
          ))
        ) : (
          <p>
            {!canLocate
              ? "Accès aux positions restreint."
              : order
                ? "Aucun candidat disponible dans la zone."
                : "Aucune commande en attente."}
          </p>
        )}
        <small>Commande payée et non bloquée uniquement</small>
      </Card>
    </div>
  );
}
