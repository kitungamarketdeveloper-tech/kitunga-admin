import type { Tracking } from "./live";

export function currentEstimate(current: Tracking | undefined, result: Tracking | undefined, now: number) {
  const route = result?.routing;
  if (!current || !result || !route || current.locationStatus !== "LIVE" || result.locationStatus !== "LIVE" ||
      !current.location || !result.location || !current.mission || !result.mission ||
      current.mission.id !== result.mission.id || current.mission.status !== result.mission.status ||
      !["EN_ROUTE_PICKUP","AT_PICKUP","PICKUP_ACKNOWLEDGED","IN_TRANSIT"].includes(current.mission.status) ||
      current.lastObservedAt !== result.lastObservedAt) return undefined;
  const age = now - Date.parse(route.calculatedAt);
  if (!Number.isFinite(age) || age < -15000 || age >= 60000 ||
      !Number.isSafeInteger(route.roadDistanceMeters) || route.roadDistanceMeters < 0 || route.roadDistanceMeters > 20000000 ||
      !Number.isSafeInteger(route.durationSeconds) || route.durationSeconds < 0 || route.durationSeconds > 604800 ||
      !Number.isFinite(Date.parse(route.estimatedArrivalAt))) return undefined;
  return route;
}
