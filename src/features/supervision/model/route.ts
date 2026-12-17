import { fresh, type FleetMission } from "./fleet";

export type RouteTarget = "PICKUP" | "DELIVERY";
export type GoogleMissionRoute = {
  provider: "GOOGLE_ROUTES";
  travelMode: "DRIVE";
  roadDistanceMeters: number;
  durationSeconds: number;
  encodedPolyline: string;
  calculatedAt: string;
  estimatedArrivalAt: string;
};
export type MissionRouteResult =
  | { status: "AVAILABLE"; missionId: string; targetType: RouteTarget; originObservedAt: string; route: GoogleMissionRoute }
  | { status: "UNAVAILABLE"; reason: "NO_FRESH_ROUTE_TARGET" | "PROVIDER_DISABLED" | "PROVIDER_UNAVAILABLE" | "MISSION_CHANGED"; route: null };
export type MapPoint = { lat: number; lng: number };

export function routeTarget(status: string): RouteTarget | null {
  if (["EN_ROUTE_PICKUP", "AT_PICKUP", "PICKUP_ACKNOWLEDGED"].includes(status)) return "PICKUP";
  return status === "IN_TRANSIT" ? "DELIVERY" : null;
}

/** Bounded decoder for Google's encoded polyline format (precision 5). */
export function decodePolyline(encoded: string): MapPoint[] | null {
  if (typeof encoded !== "string" || !encoded.length || encoded.length > 100_000) return null;
  const points: MapPoint[] = [];
  let index = 0, latitude = 0, longitude = 0;
  function delta(): number | null {
    let value = 0;
    for (let shift = 0; shift <= 25; shift += 5) {
      if (index >= encoded.length) return null;
      const byte = encoded.charCodeAt(index++) - 63;
      if (byte < 0 || byte > 63) return null;
      value += (byte & 31) * 2 ** shift;
      if (byte < 32) return value % 2 ? -(Math.floor(value / 2) + 1) : value / 2;
    }
    return null;
  }
  while (index < encoded.length) {
    const dLat = delta(), dLng = delta();
    if (dLat === null || dLng === null) return null;
    latitude += dLat;
    longitude += dLng;
    const lat = latitude / 100_000, lng = longitude / 100_000;
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180 || points.length >= 20_000) return null;
    points.push({ lat, lng });
  }
  return points.length >= 2 ? points : null;
}

export function activeRoute(result: MissionRouteResult | undefined, mission: FleetMission | undefined, now: number) {
  if (!mission || !fresh(mission, now) || result?.status !== "AVAILABLE" || !result.route ||
      result.missionId !== mission.id || result.targetType !== routeTarget(mission.status)) return undefined;
  const route = result.route;
  const calculated = Date.parse(route.calculatedAt);
  if (route.provider !== "GOOGLE_ROUTES" || route.travelMode !== "DRIVE" ||
      !Number.isFinite(calculated) || calculated > now + 15_000 || now - calculated >= 120_000 ||
      !Number.isSafeInteger(route.roadDistanceMeters) || route.roadDistanceMeters < 0 || route.roadDistanceMeters > 20_000_000 ||
      !Number.isSafeInteger(route.durationSeconds) || route.durationSeconds < 0 || route.durationSeconds > 604_800 ||
      !Number.isFinite(Date.parse(route.estimatedArrivalAt))) return undefined;
  const path = decodePolyline(route.encodedPolyline);
  return path ? { ...result, path } : undefined;
}
