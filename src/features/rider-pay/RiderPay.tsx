import { ArrowLeft } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { ordersApi } from "../../shared/orders/api/ordersApi";
import { today } from "../../shared/orders/orders";
import { hasMission } from "../../shared/orders/mission";
import {
  currentRate,
  selectPay,
  riderPay,
  type Rate,
} from "../../shared/rider-pay/policy";
import { Button } from "../../shared/ui/button";
import { evaluate } from "./model/eligibility";
import { RiderPayPage } from "./pages/RiderPayPage";
import { PayDetailsPage } from "./pages/PayDetailsPage";
import { EligibilityPage } from "./pages/EligibilityPage";
import { PayPolicyPage } from "./pages/PayPolicyPage";
import { PayablePage } from "./pages/PayablePage";
import "../../shared/ui/finance.css";
import "./rider-pay.css";
export function RiderPay({
  hash,
  can,
  actor,
}: {
  hash: string;
  can: (p: string) => boolean;
  actor: string;
}) {
  const day = today(),
    { currentData: orders, isError, refetch } = ordersApi.useOrdersQuery(day);
  const { rates, approvals } = useSelector(selectPay);
  const dispatch = useDispatch();
  const manage = import.meta.env.DEV && can("rider.pay.manage");
  const [, , path, sub] = hash.split("/");
  const ref = path?.startsWith("KT") ? path : undefined;
  const policy = (sub || path) === "politique",
    rights = path === "droits",
    control = sub === "controle";
  const [title, subtitle] = policy
    ? [
        "Politique de rémunération Rider",
        "Montant fixe par livraison et conditions d’application",
      ]
    : rights
      ? ["Droits à payer", "Droits validés en attente de règlement"]
      : control
        ? [
            "Contrôle d’éligibilité",
            "Vérifier la livraison terminée et ses conditions de rémunération",
          ]
        : ref
          ? [
              "Détail rémunération Rider",
              "Droits potentiels, preuve de livraison et décision administrative",
            ]
          : [
              "Rémunérations Rider",
              "Forfait fixe par livraison, éligibilité et règlement par l’administrateur",
            ];
  if (isError)
    return (
      <article role="alert">
        Missions indisponibles.{" "}
        <Button onClick={() => refetch()}>Réessayer</Button>
      </article>
    );
  if (!orders) return <article role="status">Chargement des missions…</article>;
  const rows = orders.filter(hasMission).map((o) => evaluate(o, approvals));
  const row = rows.find((r) => r.order.reference === ref);
  const back = sub && row ? "#/remunerations/" + ref : "#/remunerations";
  function save(rate: Rate) {
    if (manage)
      dispatch(
        riderPay.actions.schedule({
          day: today(),
          change: { ...rate, actor, at: new Date().toISOString() },
        }),
      );
  }
  function approve() {
    if (
      !manage ||
      !row?.eligible ||
      !row.applicable ||
      row.approval ||
      !row.order.mission.deliveredOn
    )
      return;
    dispatch(
      riderPay.actions.approve({
        actor,
        day: row.order.mission.deliveredOn,
        at: new Date().toISOString(),
        rate: row.applicable,
        reference: row.order.reference,
        riderId: row.order.mission.riderId,
      }),
    );
  }
  return (
    <div className="ds rp">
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
          <p>Connexion au service de rémunération en attente.</p>
        ) : (
          <>
            <div hidden={!!path}>
              <RiderPayPage
                rows={rows}
                rate={currentRate(rates, day)}
                day={day}
                manage={manage}
              />
            </div>
            {ref && !row ? (
              <h2>Mission introuvable</h2>
            ) : policy ? (
              <PayPolicyPage
                day={day}
                rates={rates}
                save={manage ? save : undefined}
              />
            ) : rights ? (
              <PayablePage rows={rows} />
            ) : row ? (
              control ? (
                <EligibilityPage
                  row={row}
                  approve={manage ? approve : undefined}
                />
              ) : (
                <PayDetailsPage row={row} readMission={can("missions.read")} />
              )
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
