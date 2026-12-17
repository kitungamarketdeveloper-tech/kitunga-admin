export type Currency = "USD" | "CDF";
export type RecentOrder = {
  id: string;
  reference: string;
  allocatedAt: string;
  buyer: string | null;
  currency: Currency;
  total: string;
  preparation: string;
  delivery: string | null;
};
export type DashboardSnapshot = {
  role: "ADMIN";
  period: { timezone: string; labels: string[]; start: string; today: string; asOf: string };
  ordersToday: number | null;
  activity: { day: string; orders: number }[] | null;
  recentOrders: RecentOrder[] | null;
  protectedFunds: { currency: Currency; held: string; disputed: string; total: string }[] | null;
  deliveries: number | null;
  openDisputes: number | null;
};
// The ledger uses two decimal places for both currencies. Never coerce to Number.
export function formatAmount(amount: string, currency: Currency) {
  const value = BigInt(amount);
  const abs = value < 0n ? -value : value;
  return (value < 0n ? "−" : "") + (abs / 100n).toLocaleString("fr-FR") +
    "," + (abs % 100n).toString().padStart(2, "0") + " " + currency;
}
export function activitySeries(activity: DashboardSnapshot["activity"]) {
  return activity?.map(({ day, orders }) => ({
    label: day.slice(8) + "/" + day.slice(5, 7), count: orders,
  })) ?? [];
}
export function countOrders(activity: DashboardSnapshot["activity"]) {
  return activity === null ? null : activity.reduce((sum, row) => sum + row.orders, 0);
}
