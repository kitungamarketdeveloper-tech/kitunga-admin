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
    mfaVerifiedAt: string;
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
