export type Role = "CUSTOMER" | "FARMER" | "RIDER" | "ADMIN";
export type Status = "ACTIVE" | "SUSPENDED" | "PENDING_ACTIVATION";
type Name = { firstName: string | null; lastName: string | null };
export type DirectoryUser = {
 id: string; phone: string; role: Role; active: boolean; status: Status; superAdmin: boolean;
 createdAt: string; updatedAt: string; lastActivityAt: string | null;
 permissions: { permission: string }[];
 customerProfile: (Name & { displayName: string; businessName: string | null; email: string | null }) | null;
 farmerIdentity: (Name & { farmName: string }) | null;
 riderIdentity: (Name & { employeeCode: string; activatedAt: string | null }) | null;
 adminIdentity: (Name & { email: string; activatedAt: string | null }) | null;
};
export type Page<T> = { items: T[]; total: number; page: number; limit: number };
export type DirectoryQuery = { page: number; limit: number; role?: Role; status?: Status; search?: string };
export type SpecializedProfile = {
 firstName?: string | null; lastName?: string | null; commune?: string | null; farmName?: string | null;
 pickupCity?: string | null; vehicleType?: string | null; vehiclePlate?: string | null; employeeCode?: string | null;
 professionalProfileCompleted?: boolean; kyc?: { status: string; payoutVerified: boolean };
 displayName?: string; businessName?: string | null; segments?: string[];
 addresses?: { id: string; label: string; city: string; commune: string; isDefault: boolean }[];
};
export type AuditEntry = { id: string; action: string; actorRole: string | null; actorId: string | null; createdAt: string; details: { reason?: string } };
export const roles: Record<Role, string> = { CUSTOMER: "Market", FARMER: "Farmer", RIDER: "Rider", ADMIN: "Administrateur" };
export const statuses: Record<Status, string> = { ACTIVE: "Actif", SUSPENDED: "Suspendu", PENDING_ACTIVATION: "En attente d’activation" };
export const profilePaths = { CUSTOMER: "customers", FARMER: "farmers", RIDER: "riders" } as const;
export function userName(u: DirectoryUser) {
 const identity = u.role === "CUSTOMER" ? u.customerProfile : u.role === "FARMER" ? u.farmerIdentity : u.role === "RIDER" ? u.riderIdentity : u.adminIdentity;
 return (u.role === "CUSTOMER" ? u.customerProfile?.displayName : null) || [identity?.firstName, identity?.lastName].filter(Boolean).join(" ") || u.phone;
}
export function statusClass(status: Status) { return status === "SUSPENDED" ? "suspended" : status === "PENDING_ACTIVATION" ? "pending" : "complete"; }
export function mayManage(user: DirectoryUser, actorId: string, superAdmin: boolean, hasPermission: boolean) {
 return hasPermission && user.id !== actorId && !user.superAdmin && (user.role !== "ADMIN" || superAdmin);
}
export function mayChangeRole(user: DirectoryUser, actorId: string, superAdmin: boolean, hasPermission: boolean) {
 return superAdmin && mayManage(user, actorId, superAdmin, hasPermission) && (user.role === "CUSTOMER" || user.role === "FARMER");
}
export function validReason(s: string) { return s.trim().length >= 5 && s.trim().length <= 500; }
export const date = (s: string | null) => s && Number.isFinite(Date.parse(s)) ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Kinshasa" }).format(new Date(s)) : "—";

export type UserSession={id:string;createdAt:string|null;lastSeenAt:string|null;expiresAt:string;revokedAt:string|null;mfaVerifiedAt:string|null;originIp:string|null;userAgent:string|null;status:"ACTIVE"|"REVOKED"|"EXPIRED"};
