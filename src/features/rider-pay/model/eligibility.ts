import { reports } from "../../../shared/disputes/reports";
import type { Mission } from "../../../shared/orders/mission";
import { daysBefore } from "../../../shared/orders/orders";
import {
  formatRate,
  validRate,
  type Approval,
} from "../../../shared/rider-pay/policy";
export function evaluate(o: Mission, approvals: Approval[]) {
  const m = o.mission,
    rate = m.rate;
  const finished =
    m.status === "complete" &&
    o.state === "complete" &&
    !!m.deliveredOn &&
    m.deliveredOn >= (m.assignedOn || o.day);
  const proof = !!m.handoverProof?.trim();
  const blocked =
    m.status === "blocked" ||
    o.state === "blocked" ||
    o.state === "dispute" ||
    !!reports[o.reference];
  const clear = !blocked && m.incidentCleared === true;
  const applicable =
    rate && validRate(rate) && rate.effective <= (m.assignedOn || o.day)
      ? rate
      : undefined;
  const eligible = finished && proof && clear && !!applicable;
  const approval = eligible
    ? approvals.find(
        (a) =>
          a.reference === o.reference &&
          a.riderId === m.riderId &&
          a.day === m.deliveredOn &&
          a.rate.amount === applicable?.amount &&
          a.rate.currency === applicable.currency &&
          a.rate.effective === applicable.effective,
      )
    : undefined;
  const checks = [
    {
      label: "Mission terminée",
      ok: finished,
      detail: finished
        ? "Livraison terminée et datée"
        : "Livraison non confirmée",
      action: "En attente",
    },
    {
      label: "Preuve de remise / OTP",
      ok: proof,
      detail: proof
        ? "Justificatif de remise joint"
        : "Justificatif absent du dossier de rémunération",
      action: "À vérifier",
    },
    {
      label: "Absence de blocage ou litige",
      ok: clear,
      detail: blocked
        ? "Incident ou litige ouvert"
        : clear
          ? "Absence de litige vérifiée"
          : "Absence de litige non attestée",
      action: "À vérifier",
    },
    {
      label: "Forfait applicable à la mission",
      ok: !!applicable,
      detail: applicable
        ? formatRate(applicable)
        : "Aucun tarif applicable à cette mission",
      action: "À configurer",
    },
    {
      label: "Validation par agent habilité",
      ok: !!approval,
      detail: approval
        ? "Validée par " + approval.actor
        : "Aucune décision enregistrée",
      action: "En attente",
    },
  ];
  const status = approval
    ? "À payer"
    : eligible
      ? "Éligible"
      : blocked
        ? "Suspendue"
        : !finished
          ? "Non acquise"
          : "À vérifier";
  return { order: o, checks, status, eligible, approval, applicable, blocked };
}
export type Row = ReturnType<typeof evaluate>;
const key = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/^#/, "");
export function filterRows(
  rows: Row[],
  q: string,
  state: string,
  period: string,
  day: string,
) {
  const first = period ? daysBefore(day, Number(period) - 1) : "";
  return rows.filter(({ order: o }) => {
    const m = o.mission;
    return (
      (!state ||
        state === m.status ||
        (state === "ongoing" && ["transit", "assigned"].includes(m.status))) &&
      (!period ||
        (!!m.deliveredOn && m.deliveredOn >= first && m.deliveredOn <= day)) &&
      [o.reference, m.rider].some((v) => key(v).includes(key(q)))
    );
  });
}
