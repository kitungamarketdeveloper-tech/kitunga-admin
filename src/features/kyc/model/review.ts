import type {
  Decision,
  DecisionKind,
} from "../../../shared/accounts/decisions";
export const statuses = {
  pending: "En attente",
  requested: "Complément demandé",
  approved: "Validé",
  rejected: "Rejeté",
  suspended: "Suspendu",
};
export type Status = keyof typeof statuses;
export type DocumentInfo = {
  id: string;
  label: string;
  received: boolean;
  description: string;
};
export type Dossier = {
  id: string;
  name: string;
  role: "Producteur" | "Grossiste";
  day: string;
  status: Status;
  facts?: [string, string][];
  documents: DocumentInfo[];
  history?: string;
};
export type FileView = Dossier & { events: Decision[] };
export function project(file: Dossier, records: Decision[]): FileView {
  const events = records.filter((e) => e.account === file.id);
  const final = events.filter((e) => !e.documentId).at(-1);
  const status = final
    ? (
        {
          approve: "approved",
          request: "requested",
          reject: "rejected",
          suspend: "suspended",
        } as const
      )[final.kind]
    : file.status;
  return { ...file, status, events };
}
export function review(file: FileView, id: string) {
  return file.events.filter((e) => e.documentId === id).at(-1)?.kind;
}
export function complete(file: FileView) {
  return (
    file.documents.length > 0 &&
    file.documents.every(
      (d) => d.received && review(file, d.id) === "approve",
    ) &&
    (file.role !== "Producteur" ||
      ["identity", "attestation", "photo"].every((key) =>
        file.documents.some((d) => d.id === key),
      ))
  );
}
export type Decide = (
  kind: DecisionKind,
  reason: string,
  documentId?: string,
) => void;
export function permitted(
  file: FileView,
  can: (key: string) => boolean,
  kind: DecisionKind,
  documentId?: string,
) {
  if (!can("kyc.read")) return false;
  if (kind === "suspend")
    return !documentId && file.status === "approved" && can("users.manage");
  if (!can("kyc.review") || file.status !== "pending") return false;
  if (documentId)
    return (
      (kind === "approve" || kind === "reject") &&
      file.documents.some((d) => d.received && d.id === documentId) &&
      review(file, documentId) !== kind
    );
  return kind !== "approve" || complete(file);
}
export const dateLabel = (day: string) =>
  new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(day));
export function currentDay() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Africa/Kinshasa",
  }).format(new Date());
}
const normalize = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
export const initial = { query: "", role: "", status: "", period: 0, page: 1 };
export function register(
  files: FileView[],
  filter: typeof initial,
  day: string,
) {
  const results = files.filter(
    (f) =>
      (!filter.role || filter.role === f.role) &&
      (!filter.status || filter.status === f.status) &&
      (!filter.period ||
        (Date.parse(day) - Date.parse(f.day)) / 86400000 < filter.period) &&
      normalize(f.name + " " + f.role + " " + f.id).includes(
        normalize(filter.query),
      ),
  );
  const total = Math.ceil(results.length / 5),
    page = Math.min(filter.page, total || 1);
  return {
    total,
    page,
    count: results.length,
    rows: results.slice((page - 1) * 5, page * 5),
  };
}
