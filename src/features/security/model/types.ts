export type Matrix = {
  roles: { code: string; label: string }[];
  rows: {
    code: string;
    roles: string[];
    label: string;
    grantedToCurrentAdmin: boolean;
  }[];
};
export const states = {
  ACTIVE: "Active",
  REVOKED: "Révoquée",
  EXPIRED: "Expirée",
};
export type Registry = {
  total: number;
  summary: {
    activeSessions: number;
    verifiedActiveSessions: number;
    failedLogins24h: number;
    mfaVerifiedAt: string | null;
  };
  items: {
    id: string;
    current: boolean;
    userId: string;
    currentAdminName: string | null;
    userAgent: string | null;
    originIp: string | null;
    createdAt: string | null;
    lastSeenAt: string | null;
    status: keyof typeof states;
    accountActive: boolean;
  }[];
};
export type SessionRow = Registry["items"][number];
export type Rights = {
  userId: string;
  superAdmin: boolean;
  can: (permission: string) => boolean;
};
export function revokeMode(row: SessionRow, rights: Rights) {
  if (row.status !== "ACTIVE") return null;
  if (row.current || row.userId === rights.userId) return "personal";
  return rights.superAdmin && rights.can("sessions.revoke")
    ? "administrative"
    : null;
}

export type Page<T>={items:T[];total:number;page:number;limit:number};
export type OwnSession={id:string;current?:boolean;createdAt:string|null;lastSeenAt:string|null;expiresAt:string;revokedAt:string|null;mfaVerifiedAt:string|null;originIp:string|null;userAgent:string|null;status:keyof typeof states};
export type LoginEvent={id:string;userId:string|null;role:string;outcome:string;stage:string;originIp:string|null;userAgent:string|null;sessionId:string|null;createdAt:string};

export const validRevocationReason = (reason: string) => reason.trim().length >= 5 && reason.trim().length <= 500;
