export type PartnerRole = "FARMER" | "RIDER";
export type Decision = "APPROVED" | "REJECTED" | "CHANGES_REQUESTED";
export type DocumentDecision = Exclude<Decision, "CHANGES_REQUESTED">;
export type Page<T> = { items: T[]; total: number; page: number; limit: number };
export type Document = { id: string; kind: string; required?: boolean; status: string; reason?: string | null; reviewedAt?: string | null; media?: { mime: string; size: number } };
export type Snapshot = { firstName?: string; lastName?: string; farmName?: string; commune?: string; pickupCity?: string; vehicleType?: string; businessName?: string; businessType?: string };
export type Dossier = { id: string; userId: string; role: PartnerRole; status: string; revision: number; policyVersion: number; profileSnapshot: Snapshot | null; createdAt: string; reviewedAt: string | null; reviewReason: string | null; previousRequestId: string | null; documents: Document[] };
export type BusinessEntry = { customerId: string; requestId: string | null; status: string; submittedAt: string | null; customer: { displayName: string; businessName: string | null; businessType: string | null } };
export type BusinessDossier = { id: string; customerId: string; revision: number; documents: Document[]; profileSnapshot?: Snapshot | null };
export type Scope = "partner" | "business";
export const labels: Record<string,string> = { PENDING:"En attente", APPROVED:"Approuvé", REJECTED:"Rejeté", CHANGES_REQUESTED:"Compléments demandés", SUPERSEDED:"Remplacé", REVOKED:"Révoqué" };
export const kinds: Record<string,string> = { IDENTITY:"Pièce d’identité", FARM_ATTESTATION:"Attestation d’exploitation", FARM_PHOTO:"Photo de l’exploitation", RIDER_PHOTO:"Photo du Rider", VEHICLE_DOCUMENT:"Document du véhicule", BUSINESS_PROOF:"Justificatif professionnel", OTHER:"Autre justificatif" };
export const roleLabel = (r: PartnerRole) => r === "FARMER" ? "Farmer" : "Rider";
export const name = (d: Dossier) => [d.profileSnapshot?.firstName,d.profileSnapshot?.lastName].filter(Boolean).join(" ") || d.profileSnapshot?.farmName || d.userId;
export const date = (value: string | null) => value ? new Intl.DateTimeFormat("fr-FR",{dateStyle:"short",timeStyle:"short",timeZone:"Africa/Kinshasa"}).format(new Date(value)) : "—";
export const validReason = (v: string) => v.trim().length >= 5 && v.trim().length <= 500;
export function ready(docs: Document[], scope: Scope, role?: PartnerRole, vehicle?: string) {
 const required = scope === "business" ? ["IDENTITY","BUSINESS_PROOF"] : role === "FARMER" ? ["IDENTITY","FARM_ATTESTATION","FARM_PHOTO"] : ["IDENTITY","RIDER_PHOTO",...(["MOTORCYCLE","CAR"].includes(vehicle ?? "") ? ["VEHICLE_DOCUMENT"] : [])];
 return docs.length > 0 && docs.every(d => d.status === "APPROVED") && required.every(k => docs.some(d => d.kind === k && (scope === "business" || d.required === true)));
}
export function signedHttps(value: string) {
 try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password; } catch { return false; }
}
