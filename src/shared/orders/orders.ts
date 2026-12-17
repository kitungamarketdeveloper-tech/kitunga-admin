import type { Rate } from "../rider-pay/policy";
export const states = {
  transit: "En livraison",
  escrow: "Séquestre",
  complete: "Terminée",
  blocked: "Bloquée",
  dispute: "En litige",
};
export type Order = {
  ready?: boolean;
  refundReference?: string;
  mission?: {
    riderId: string;
    rider: string;
    status: "assigned" | "transit" | "blocked" | "complete";
    duration: number;
    rate?: Rate;
    handoverProof?: string;
    incidentCleared?: boolean;
    deliveredOn?: string;
    assignedOn?: string;
    reason?: string;
  };
  reference: string;
  commune: string;
  origin: string;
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
