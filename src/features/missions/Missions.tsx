import { currentRate, selectPay } from "../../shared/rider-pay/policy";
import { isSuspended, type Decision } from "../../shared/accounts/decisions";
import { useDispatch, useSelector } from "react-redux";
import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import { ordersApi } from "../../shared/orders/api/ordersApi";
import { today } from "../../shared/orders/orders";
import { Button } from "../../shared/ui/button";
import { MissionsPage } from "./pages/MissionsPage";
import { MissionDetailsPage } from "./pages/MissionDetailsPage";
import { BlockedMissionPage } from "./pages/BlockedMissionPage";
import { assign, hasMission, type Assignment } from "./model/dispatch";
import { fleet as roster } from "./model/fleet";
import "./missions.css";
export function Missions({
  reference,
  canAssign,
  canPay,
  canLocate,
}: {
  reference?: string;
  canAssign: boolean;
  canPay: boolean;
  canLocate: boolean;
}) {
  const events = useSelector(
    (state: { decisions: Decision[] }) => state.decisions,
  );
  const fleet = roster.filter((r) => !isSuspended(events, r.id));
  const day = today();
  const { rates } = useSelector(selectPay);
  const {
    currentData: orders,
    isError,
    refetch,
  } = ordersApi.useOrdersQuery(day);
  const dispatch =
    useDispatch<
      ThunkDispatch<
        { adminApi: ReturnType<typeof ordersApi.reducer> },
        unknown,
        UnknownAction
      >
    >();
  function confirm(request: Assignment) {
    if (!import.meta.env.DEV || !canAssign || !canLocate) return false;
    const updated = dispatch(
      ordersApi.util.updateQueryData("orders", day, (draft) => {
        assign(draft, fleet, request, currentRate(rates, day), day);
      }),
    );
    return updated.patches.length > 0;
  }
  if (isError)
    return (
      <article>
        <p role="alert">Chargement des missions impossible.</p>
        <Button onClick={() => refetch()}>Réessayer</Button>
      </article>
    );
  if (!orders) return <article role="status">Chargement des missions…</article>;
  const order = orders.find((o) => o.reference === reference);
  return (
    <>
      <div hidden={!!reference}>
        <MissionsPage
          fleet={fleet}
          orders={orders}
          canAssign={canAssign}
          canLocate={canLocate}
          confirm={confirm}
        />
      </div>
      {reference &&
        (!order || !hasMission(order) ? (
          <article>
            <h2>Mission introuvable</h2>
            <a href="#/missions">Retour aux missions</a>
          </article>
        ) : order.mission.status === "blocked" ? (
          <BlockedMissionPage order={order} />
        ) : (
          <MissionDetailsPage canPay={canPay} order={order} />
        ))}
    </>
  );
}
