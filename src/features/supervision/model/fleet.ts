export type FleetMission = {
  id: string;
  reference: string;
  status: string;
  riderId: string;
  zoneCode: string;
  assignedAt: string;
  orderId: string;
  location: {
    latitude: number;
    longitude: number;
    accuracy: number | null;
    observedAt: string;
    receivedAt: string;
  } | null;
  locationStatus: "LIVE" | "STALE" | "UNAVAILABLE";
  lastObservedAt: string | null;
};

export type FleetPage = {
  asOf: string;
  items: FleetMission[];
  nextAfter: string | null;
};

export function fresh(mission: FleetMission, now: number): boolean {
  const point = mission.location;
  if (mission.locationStatus !== "LIVE" || !point) return false;
  const observed = Date.parse(point.observedAt);
  const received = Date.parse(point.receivedAt);
  return (
    Number.isFinite(point.latitude) &&
    Number.isFinite(point.longitude) &&
    Math.abs(point.latitude) <= 90 &&
    Math.abs(point.longitude) <= 180 &&
    Number.isFinite(observed) &&
    Number.isFinite(received) &&
    received <= now &&
    now - received <= 60_000 &&
    observed <= now + 15_000 &&
    now - observed <= 60_000
  );
}
