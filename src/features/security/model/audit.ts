import { daysBefore } from "../../../shared/date/kinshasa";
export const categories = {
  APPROVAL: "Approbations",
  REQUEST: "Infos demandées",
  REJECTION: "Rejets",
  SUSPENSION: "Suspensions",
  SETTINGS: "Paramètres",
  OTHER: "Autres",
};
export type Category = keyof typeof categories;
export const badges: Record<Category, string> = {
  APPROVAL: "Approuvé",
  REQUEST: "Infos demandées",
  REJECTION: "Rejeté",
  SUSPENSION: "Suspendu",
  SETTINGS: "Paramètres",
  OTHER: "Autre",
};
export type AuditEvent = {
  id: string;
  actorId: string | null;
  actorRole: string | null;
  currentAdminName: string | null;
  targetId: string | null;
  createdAt: string;
  action: string;
  category: Category;
  details: {
    reason?: string;
    documentId?: string;
    requestId?: string;
    before?: unknown;
    after?: unknown;
  };
};
export type Register = {
  summary: { total: number; administrators: number; categories: number };
  items: AuditEvent[];
};
export function filters(
  day: string,
  period: number,
  term: string,
  category: string,
  page: number,
) {
  return {
    from: daysBefore(day, period - 1),
    to: day,
    term: term.trim() || undefined,
    category: category || undefined,
    page,
    limit: 20,
  };
}
export const actor = (e: AuditEvent) =>
  e.currentAdminName || e.actorId || "Non renseigné";
export const target = (e: AuditEvent) =>
  e.targetId || e.details.requestId || "Non renseignée";
export const reason = (e: AuditEvent) => e.details.reason || "Motif non fourni";
export function stamp(value: string | null, full = false) {
  if (!value || !Number.isFinite(Date.parse(value))) return "Non renseigné";
  return new Date(value).toLocaleString("fr-FR", {
    timeZone: "Africa/Kinshasa",
    day: "numeric",
    month: "short",
    year: full ? "numeric" : undefined,
    hour: "2-digit",
    minute: "2-digit",
  });
}
const labels: Record<string, string> = {
  SESSION_REVOKED: "Session révoquée",
  SELF_SESSION_REVOKED: "Session personnelle révoquée",
  SESSIONS_REVOKED: "Sessions révoquées",
  USER_ROLE: "Rôle modifié",
  USER_PERMISSIONS: "Permissions modifiées",
  USER_STATUS: "Statut du compte modifié",
  KYC_DOCUMENT_REVIEW: "Pièce examinée",
  ALERT_ACKNOWLEDGED: "Alerte prise en charge",
};
export function describe(e: AuditEvent) {
  if (e.action === "KYC_REVIEW")
    return (
      {
        APPROVAL: "Compte approuvé",
        REQUEST: "Complément demandé",
        REJECTION: "Dossier rejeté",
      }[e.category as "APPROVAL" | "REQUEST" | "REJECTION"] || "Dossier examiné"
    );
  if (e.category === "SUSPENSION") return "Compte suspendu";
  return labels[e.action] || e.action.replaceAll("_", " ");
}
export function resource(e: AuditEvent) {
  if (e.action.startsWith("KYC_")) return "Dossier d’inscription";
  if (e.action.includes("SESSION")) return "Session";
  if (e.action.startsWith("USER_")) return "Compte utilisateur";
  if (e.action.startsWith("ALERT_")) return "Alerte";
  if (e.action.startsWith("DISPUTE_")) return "Litige";
  if (e.action.startsWith("RIDER_")) return "Rémunération Rider";
  if (e.action.startsWith("ESCROW_")) return "Séquestre";
  if (e.action.startsWith("RECONCILIATION_")) return "Rapprochement";
  if (e.action.startsWith("DELIVERY_") || e.action.startsWith("MISSION_")) return "Mission";
  return "Paramètre ou opération";
}
export function change(value: unknown) {
  if (typeof value === "boolean") return value ? "Actif" : "Inactif";
  if (typeof value === "string") return value;
  if (Array.isArray(value))
    return (
      value.filter((x) => typeof x === "string").join(", ") || "Aucun droit"
    );
  return "Non renseigné";
}
