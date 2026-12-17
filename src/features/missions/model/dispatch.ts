import type { Rate } from "../../../shared/rider-pay/policy";
import { hasMission } from "../../../shared/orders/mission";
export {
  duration,
  hasMission,
  labels,
  type Mission,
} from "../../../shared/orders/mission";
import type { Order } from "../../../shared/orders/orders";
export type Rider = {
  id: string;
  name: string;
  zone: string;
  vehicle: string;
  verified: boolean;
  gpsMinutes: number;
  distanceKm: number;
};
export type Assignment = { reference: string; riderId: string };
export function eligible(order: Order) {
  return order.state === "escrow" && order.ready === true && !order.mission;
}
export function available(orders: Order[], riders: Rider[]) {
  const occupied = new Set(
    orders
      .filter(hasMission)
      .filter((o) => o.mission.status !== "complete")
      .map((o) => o.mission.riderId),
  );
  return riders.filter(
    (r) => !occupied.has(r.id) && r.verified && r.gpsMinutes <= 5,
  );
}
export function candidates(order: Order, orders: Order[], riders: Rider[]) {
  if (!eligible(order)) return [];
  return available(orders, riders)
    .filter((r) => r.zone === order.origin && r.distanceKm <= 10)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
export function assign(
  orders: Order[],
  riders: Rider[],
  request: Assignment,
  rate?: Rate,
  assignedOn?: string,
) {
  const order = orders.find((o) => o.reference === request.reference);
  if (!order) return false;
  const rider = candidates(order, orders, riders).find(
    (r) => r.id === request.riderId,
  );
  if (!rider) return false;
  order.mission = {
    status: "assigned",
    riderId: rider.id,
    rider: rider.name,
    duration: 0,
    assignedOn,
    rate: rate
      ? {
          amount: rate.amount,
          currency: rate.currency,
          effective: rate.effective,
        }
      : undefined,
  };
  order.delivery = "Affectée";
  return true;
}
