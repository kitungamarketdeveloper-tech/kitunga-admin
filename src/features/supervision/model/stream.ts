import type { FleetPage } from "./fleet";

export type FleetStreamState =
  | { status: "connecting" | "unavailable"; snapshot: null }
  | { status: "live"; snapshot: FleetPage; receivedAt: number };

export type FleetConnectionStatus = "live" | "fallback" | "register" | "error";

export const FRAME_TIMEOUT_MS = 25_000;

const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
const id = (value: unknown): value is string => typeof value === "string" && uuid.test(value);
const date = (value: unknown): value is string =>
  typeof value === "string" && Number.isFinite(Date.parse(value));
const text = (value: unknown): value is string => typeof value === "string" && value.length > 0;

/** Reject malformed frames rather than displaying partially decoded GPS. */
export function parseSnapshot(raw: string): FleetPage | null {
  if (raw.length > 1_048_576) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!record(value) || !date(value.asOf) || !Array.isArray(value.items) ||
        value.items.length > 1000 || !(value.nextAfter === null || id(value.nextAfter))) return null;
    const seen = new Set<string>();
    for (const mission of value.items) {
      if (!record(mission) || !id(mission.id) || seen.has(mission.id) ||
          !id(mission.riderId) || !id(mission.orderId) || !text(mission.reference) ||
          !text(mission.zoneCode) || !text(mission.status) || !date(mission.assignedAt) ||
          !(mission.lastObservedAt === null || date(mission.lastObservedAt))) return null;
      seen.add(mission.id);
      if (mission.locationStatus === "LIVE") {
        const p = mission.location;
        if (!record(p) || typeof p.latitude !== "number" || !Number.isFinite(p.latitude) ||
            Math.abs(p.latitude) > 90 || typeof p.longitude !== "number" ||
            !Number.isFinite(p.longitude) || Math.abs(p.longitude) > 180 ||
            !(p.accuracy === null || typeof p.accuracy === "number" && Number.isFinite(p.accuracy) && p.accuracy >= 0) ||
            !date(p.observedAt) || !date(p.receivedAt) || p.approximate !== false) return null;
      } else if ((mission.locationStatus !== "STALE" && mission.locationStatus !== "UNAVAILABLE") ||
          mission.location !== null) return null;
    }
    if (value.nextAfter !== null &&
        (value.items.length !== 1000 || value.items.at(-1)?.id !== value.nextAfter)) return null;
    return { asOf: value.asOf, items: value.items as FleetPage['items'], nextAfter: value.nextAfter };
  } catch {
    return null;
  }
}

export function currentSnapshot(state: FleetStreamState | undefined, now: number): FleetPage | undefined {
  return state?.status === "live" && now - state.receivedAt < FRAME_TIMEOUT_MS
    ? state.snapshot : undefined;
}
