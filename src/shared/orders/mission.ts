import type { Order } from "./orders";
export type Mission = Order & { mission: NonNullable<Order["mission"]> };
export function hasMission(order: Order): order is Mission {
  return !!order.mission;
}
export function duration(order: Mission) {
  return order.mission.status === "blocked"
    ? "Suspendue"
    : order.mission.status === "assigned"
      ? "À accepter"
      : order.mission.duration + " min";
}
export const labels = {
  assigned: "Affectée",
  transit: "En livraison",
  blocked: "Bloquée",
  complete: "Terminée",
};
