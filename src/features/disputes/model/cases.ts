import { daysBefore, type Order } from "../../../shared/orders/orders";
export type FileRow = {
  order: Order;
  report: string;
  description: string;
  blocked: boolean;
};
const reports: Record<string, [string, string]> = {
  KT04821: [
    "Client : produits non conformes",
    "Le client signale des produits non conformes à la commande.",
  ],
  KT04818: [
    "OTP : essais épuisés",
    "La remise est bloquée après quatre tentatives de validation du code.",
  ],
  KT04817: [
    "Livraison non reçue",
    "Le client conteste la remise de la commande.",
  ],
};
// A case is independent of the delivery state. Amounts come from the shared order snapshot.
export function cases(orders: Order[]): FileRow[] {
  return orders.flatMap((order) => {
    const report = reports[order.reference];
    return report
      ? [
          {
            order,
            report: report[0],
            description: report[1],
            blocked: order.state === "blocked",
          },
        ]
      : [];
  });
}
export const total = (rows: FileRow[]) =>
  rows.reduce((n, x) => n + x.order.held, 0);
export const date = (day: string) =>
  new Date(day + "T12:00:00Z").toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    timeZone: "Africa/Kinshasa",
  });
export const opening = (o: Order) => date(o.day) + " · " + o.time;
const key = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim()
    .replace(/^#/, "");
export function search(
  rows: FileRow[],
  day: string,
  q: string,
  state: string,
  period: string,
) {
  return rows.filter(
    ({ order: o, report, blocked }) =>
      (!state || state === (blocked ? "blocked" : "open")) &&
      (!period ||
        (o.day >= daysBefore(day, Number(period) - 1) && o.day <= day)) &&
      [o.reference, report, o.buyer, o.producer].some((v) =>
        key(v).includes(key(q)),
      ),
  );
}
