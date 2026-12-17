export const ARCHIVE_STATUSES = [
  { value: "DELIVERED", label: "Livrées" },
  { value: "REJECTED", label: "Refusées" },
  { value: "REVOKED", label: "Révoquées" },
] as const;

export type ArchiveStatus = typeof ARCHIVE_STATUSES[number]["value"];
export type ArchivedMission = {
  id: string;
  reference: string;
  orderReference: string;
  status: ArchiveStatus;
  assignedAt: string;
  closedAt: string;
};
export type ArchivePage = { items: ArchivedMission[]; total: number; page: number; limit: number };

export function parseArchive(value: unknown, status: ArchiveStatus, page: number): ArchivePage {
  if (!value || typeof value !== "object") throw new Error("Invalid mission register");
  const result = value as Record<string, unknown>;
  if (!Array.isArray(result.items) || result.items.length > 20 ||
      typeof result.total !== "number" || !Number.isSafeInteger(result.total) || result.total < 0 ||
      result.page !== page || result.limit !== 20) throw new Error("Invalid mission register");
  const items = result.items.map((row: unknown): ArchivedMission => {
    if (!row || typeof row !== "object") throw new Error("Invalid archived mission");
    const m = row as Record<string, unknown>;
    if (typeof m.id !== "string" || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(m.id) ||
        typeof m.reference !== "string" || typeof m.orderReference !== "string" ||
        m.status !== status || typeof m.assignedAt !== "string" || !Number.isFinite(Date.parse(m.assignedAt)) ||
        typeof m.closedAt !== "string" || !Number.isFinite(Date.parse(m.closedAt)) ||
        Date.parse(m.closedAt) < Date.parse(m.assignedAt)) throw new Error("Invalid archived mission");
    return { id: m.id, reference: m.reference, orderReference: m.orderReference,
      status, assignedAt: m.assignedAt, closedAt: m.closedAt };
  });
  if (new Set(items.map(item => item.id)).size !== items.length) throw new Error("Duplicate mission");
  return { items, total: result.total, page, limit: 20 };
}
