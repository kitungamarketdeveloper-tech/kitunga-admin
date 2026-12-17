import {
  isSuspended,
  type Decision,
  type DecisionKind,
} from "../../../shared/accounts/decisions";
export const roles = {
  producer: "Producteur",
  wholesale: "Grossiste",
  buyer: "Acheteur",
  rider: "Livreur",
} as const;
export const checks = {
  approved: "Validé · payout vérifié",
  verified: "Dossier validé",
  rejected: "Dossier rejeté",
  pending: "À valider · pièces reçues",
  sms: "SMS vérifié",
  identity: "Identité vérifiée",
  requested: "Complément demandé",
} as const;
export const statuses = {
  complete: "Terminée",
  initial: "Initialisée",
  suspended: "Suspendu",
} as const;
export type Account = {
  id: string;
  name: string;
  phone: string;
  commune: string;
  role: keyof typeof roles;
  check: keyof typeof checks;
  payout?: { network: string; number: string; holder: string };
};
export type Profile = Account & { status: keyof typeof statuses };
export function profile(a: Account, events: Decision[]): Profile {
  const decision = events
    .filter((e) => e.account === a.id && !e.documentId && e.kind !== "suspend")
    .at(-1)?.kind;
  return {
    ...a,
    check:
      decision === "received"
        ? "pending"
        : decision === "request"
          ? "requested"
          : decision === "approve"
            ? "verified"
            : decision === "reject"
              ? "rejected"
              : a.check,
    status: isSuspended(events, a.id)
      ? "suspended"
      : a.check === "pending"
        ? "initial"
        : "complete",
  };
}
export function permitted(
  user: Profile,
  kind: DecisionKind,
  can: (p: string) => boolean,
) {
  if (kind !== "suspend" && kind !== "request") return false;
  if (user.status === "suspended" || !can("users.read")) return false;
  return kind === "suspend"
    ? can("users.manage")
    : can("kyc.review") &&
        user.check === "pending" &&
        (user.role === "producer" || user.role === "wholesale");
}
export const initial = {
  query: "",
  commune: "",
  role: "",
  status: "",
  page: 1,
};
export type Filters = typeof initial;
const normalize = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
export function register(users: Profile[], filter: Filters) {
  const term = normalize(filter.query).replace(/^#/, "");
  const digits = term.replace(/[\s()+.-]/g, "").replace(/^0/, "243");
  const results = users.filter(
    (user) =>
      (!filter.role || user.role === filter.role) &&
      (!filter.status || user.status === filter.status) &&
      (!filter.commune || user.commune === filter.commune) &&
      (normalize(user.name).includes(term) ||
        normalize(user.id).includes(term) ||
        (/^\d+$/.test(digits) &&
          user.phone.replace(/\D/g, "").includes(digits))),
  );
  const total = Math.ceil(results.length / 4);
  const current = Math.min(filter.page, total || 1);
  return {
    rows: results.slice((current - 1) * 4, current * 4),
    count: results.length,
    total,
    current,
  };
}
