import { daysBefore } from "../../../shared/orders/orders";
export const statuses = {
  paid: "Réussi · fonds versés",
  pending: "En cours · fonds réservés",
  failed: "Échoué · solde recrédité",
  refunded: "Remboursement réussi",
};
export type Status = keyof typeof statuses;
export type Movement = {
  reference: string;
  kind: "payout" | "refund";
  orderReference?: string;
  beneficiary: string;
  network: string;
  amount: number;
  currency: "USD";
  day: string;
  time: string;
  status: Status;
  balance?: number;
};
export type Receipt = Pick<
  Movement,
  "reference" | "amount" | "beneficiary" | "network" | "status"
> & { currency: string; external: string; verified: boolean };
export type Summary = {
  protected: number;
  orders: number;
  paid: number;
  payouts: number;
  pending: number;
  requests: number;
};
export type Register = { rows: Movement[]; summary: Summary | null };
export const kindLabel = (m: Movement) =>
  m.kind === "refund" ? "Remboursement" : "Versement producteur";
export const date = (m: Movement, full = false) =>
  new Date(m.day + "T12:00:00Z").toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: full ? "numeric" : undefined,
    timeZone: "Africa/Kinshasa",
  }) +
  " · " +
  m.time;
export const tabs = {
  all: "Toutes",
  payout: "Versements",
  pending: "Réservées",
  failed: "Échecs",
  refund: "Remboursements",
};
export type Tab = keyof typeof tabs;
const key = (s: string) =>
  s.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
export function movements(
  rows: Movement[],
  day: string,
  tab: Tab,
  q: string,
  status: string,
  period: string,
) {
  const term = key(q),
    start = period ? daysBefore(day, Number(period) - 1) : "";
  return rows.filter(
    (m) =>
      (tab === "all" || m.kind === tab || m.status === tab) &&
      (!status || m.status === status) &&
      (!period || (m.day >= start && m.day <= day)) &&
      [m.reference, m.beneficiary, m.network].some((v) =>
        key(v).includes(term),
      ),
  );
}
export function compare(m: Movement, receipts: Receipt[]) {
  const matches = receipts.filter((r) => r.reference === m.reference);
  const r = matches[0];
  if (!r)
    return {
      label: "Contrôle externe requis",
      tone: "waiting",
      reason: "Accusé réseau non fourni.",
    };
  if (
    matches.length !== 1 ||
    !r.external.trim() ||
    !r.verified ||
    receipts.some(
      (other) => other !== r && other.external.trim() === r.external.trim(),
    )
  )
    return {
      label: "Contrôle externe requis",
      tone: "waiting",
      reason: "Référence ambiguë ou accusé non vérifié.",
    };
  const fields = [
    "amount",
    "currency",
    "beneficiary",
    "network",
    "status",
  ] as const;
  const names = {
    amount: "le montant",
    currency: "la devise",
    beneficiary: "le bénéficiaire",
    network: "le réseau",
    status: "le statut",
  };
  const differences = fields.filter((k) => r[k] !== m[k]).map((k) => names[k]);
  return differences.length
    ? {
        label: "Écart à examiner",
        tone: "failed",
        reason:
          "Écart sur " + differences.join(", ") + ". Aucun statut modifié.",
        receipt: r,
      }
    : {
        label: "Concordance",
        tone: "paid",
        reason: "Montant, devise, bénéficiaire, réseau et statut concordent.",
        receipt: r,
      };
}
