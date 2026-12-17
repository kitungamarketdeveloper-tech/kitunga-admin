export const states = {
  transit: "En livraison",
  escrow: "Séquestre",
  complete: "Terminée",
  blocked: "Bloquée",
  dispute: "En litige",
};
export type Order = {
  reference: string;
  buyer: string;
  producer: string;
  amount: number;
  held: number;
  state: keyof typeof states;
  delivery: string;
  day: string;
  time: string;
};
export const money = (cents: number) =>
  (cents / 100).toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + " $";
export function today(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Africa/Kinshasa",
  }).format(now);
}
export function daysBefore(day: string, offset: number) {
  return new Date(Date.parse(day) - offset * 86400000)
    .toISOString()
    .slice(0, 10);
}
export function inRange(rows: Order[], day: string, days: number) {
  const start = daysBefore(day, days - 1);
  return rows.filter((row) => row.day >= start && row.day <= day);
}
const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
export function filterRows(rows: Order[], query: string, state: string) {
  const term = normalize(query).replace(/^#/, "");
  return rows.filter(
    (row) =>
      (!state || row.state === state) &&
      [row.reference, row.buyer, row.producer].some((value) =>
        normalize(value).includes(term),
      ),
  );
}
export function summary(rows: Order[], day: string, days: number) {
  const orders = inRange(rows, day, days);
  const activity = Array.from({ length: days === 1 ? 6 : days }, (_, i) => {
    const date = daysBefore(day, days === 1 ? 0 : days - 1 - i);
    const label =
      days === 1
        ? String(i * 4).padStart(2, "0") + " h"
        : date.slice(8) + "/" + date.slice(5, 7);
    const count = orders.filter(
      (row) =>
        row.day === date &&
        (days !== 1 || Math.floor(Number(row.time.slice(0, 2)) / 4) === i),
    ).length;
    return { label, count };
  });
  return {
    activity,
    count: orders.length,
    held: orders.reduce((sum, row) => sum + row.held, 0),
    deliveries: orders.filter((row) => row.state === "complete").length,
    disputes: orders.filter((row) => row.state === "dispute").length,
  };
}
