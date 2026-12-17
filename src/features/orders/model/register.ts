import { filterRows, inRange, type Order } from "../../../shared/orders/orders";
export const initial = { query: "", commune: "", state: "", days: 1, page: 1 };
export type Filters = typeof initial;
export function register(orders: Order[], day: string, filter: Filters) {
  const candidates = inRange(orders, day, filter.days);
  const matches = filterRows(candidates, filter.query, filter.state).filter(
    (o) => !filter.commune || o.commune === filter.commune,
  );
  const total = Math.ceil(matches.length / 6);
  const current = Math.min(filter.page, total || 1);
  return {
    current,
    total,
    count: matches.length,
    rows: matches.slice((current - 1) * 6, current * 6),
  };
}
export const dateLabel = (day: string) =>
  new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(day));
