export type Page<T> = { items: T[]; total: number; page: number; limit: number };
export type PageQuery = { page: number; limit: number; status?: string };
export type ReadyOrder = { id: string; reference: string; checkoutId: string; farmerId: string; preparation: { readyAt: string | null } };
export type Candidate = { riderId: string; employeeCode: string; firstName: string; lastName: string; vehicleType: string; distanceMeters: number };
export type Candidates = { orderId: string; zone: string; method: string; radiusMeters: number; items: Candidate[] };
export type Mission = { id: string; reference: string; orderReference: string; orderId: string; riderId: string; status: string; revision: number; assignedAt: string; closedAt: string | null };
export type MissionDetail = Mission & { checkoutId: string; paymentStatus: string; preparationStatus: string | null; events: { action: string; revision: number; reason: string | null; createdAt: string }[]; pickupSnapshot?: unknown; deliverySnapshot?: unknown };
export type Incident = { id: string; missionId: string; kind: string; reason: string; createdAt: string; resolvedAt: string | null; resolution: string | null; mission: { reference: string; status: string; orderId: string } };
export type Tracking = { mission: { id?: string; reference: string; status: string } | null; locationStatus: "LIVE" | "STALE" | "UNAVAILABLE"; lastObservedAt: string | null; location: { latitude: number; longitude: number; accuracy?: number | null; observedAt: string } | null; routing: { provider: "GOOGLE_ROUTES" | "OSRM"; roadDistanceMeters: number; durationSeconds: number; calculatedAt: string; estimatedArrivalAt: string } | null };
export const states: Record<string, string> = {
 ASSIGNED: "Affectée", ACCEPTED: "Acceptée", EN_ROUTE_PICKUP: "Vers la collecte", AT_PICKUP: "Arrivée à la collecte", PICKUP_ACKNOWLEDGED: "Collecte à confirmer", COLLECTED: "Collectée", IN_TRANSIT: "En livraison", AWAITING_OTP: "En attente OTP", DELIVERED: "Livrée", REJECTED: "Refusée", REVOKED: "Révoquée",
};
export const revocable = (status: string) => ["ASSIGNED", "ACCEPTED", "EN_ROUTE_PICKUP", "AT_PICKUP"].includes(status);
export const canResolve = (incident: Pick<Incident, "resolvedAt" | "kind">) => !incident.resolvedAt && incident.kind !== "OTP_LOCKED";
export const date = (value: string | null) => value ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Kinshasa" }).format(new Date(value)) : "—";
export const isMissionId = (value: string) => /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);
export const findMissionId = (items: { orders: { reference: string; mission: { id: string } | null }[] }[], reference: string) =>
 items.flatMap(item => item.orders).find(order => order.reference === reference)?.mission?.id;
