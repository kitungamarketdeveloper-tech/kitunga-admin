import { Users, Truck, BadgeDollarSign } from "lucide-react";
import { useRef, useState } from "react";
import { Card } from "../../../shared/ui/card";
import { Pagination } from "../../../shared/ui/pagination";
import type { Order } from "../../../shared/orders/orders";
import { available, hasMission, type Assignment } from "../model/dispatch";
import type { Rider } from "../model/dispatch";
import { AssignmentPanel } from "../components/AssignmentPanel";
import { MissionTable } from "../components/MissionTable";
export function MissionsPage({
  fleet,
  orders,
  canAssign,
  canLocate,
  confirm,
}: {
  fleet: Rider[];
  orders: Order[];
  canAssign: boolean;
  canLocate: boolean;
  confirm: (request: Assignment) => boolean;
}) {
  const [page, turn] = useState(1),
    [message, note] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const missions = orders
    .filter(hasMission)
    .sort(
      (a, b) =>
        Number(b.mission.status === "assigned") -
        Number(a.mission.status === "assigned"),
    );
  const free = available(orders, fleet).length;
  const total = Math.ceil(missions.length / 3);
  const metrics = [
    ["Livreurs en service", fleet.length, Users, ""],
    ["Disponibles", free, Truck, "Affectables selon capacité"],
    [
      "En mission",
      missions.filter((o) => o.mission.status !== "complete").length,
      BadgeDollarSign,
      "Livraisons en cours",
    ],
  ] as const;
  return (
    <div className="missions">
      <div className="mission-heading">
        <div>
          <h1>Missions & livraisons</h1>
          <small>Affectations, suivi des livreurs et incidents</small>
        </div>
      </div>
      <div className="mission-body">
        <h2>Affectation et suivi</h2>
        <div className="fleet">
          {metrics.map(([label, value, Icon, hint]) => (
            <Card key={label}>
              <Icon />
              {label}
              <div>
                <b>{fleet.length ? value : "—"}</b>
                <small>{hint}</small>
              </div>
            </Card>
          ))}
        </div>
        <AssignmentPanel
          fleet={fleet}
          orders={orders}
          canAssign={canAssign}
          canLocate={canLocate}
          confirm={(request) => {
            if (confirm(request)) {
              turn(1);
              note(
                "Commande #" +
                  request.reference +
                  " affectée à " +
                  fleet.find((r) => r.id === request.riderId)?.name +
                  ". En attente d’acceptation.",
              );
            } else note("Affectation impossible. Vérifiez les disponibilités.");
          }}
        />
        {message && <p role="status">{message}</p>}
        <Card className="mission-table" ref={panel}>
          <h3>Missions actives</h3>
          <MissionTable rows={missions.slice((page - 1) * 3, page * 3)} />
          <div className="mission-footer">
            <span aria-live="polite">
              {missions.length} mission{missions.length === 1 ? "" : "s"}
              {total > 0 && " · Page " + page + " / " + total}
            </span>
            <Pagination
              alwaysVisible
              page={page}
              total={total}
              onChange={(n) => {
                turn(n);
                panel.current?.scrollIntoView({ block: "start" });
              }}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
