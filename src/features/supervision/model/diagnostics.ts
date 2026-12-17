import { fresh, type FleetMission } from "./fleet";
import { activeRoute } from "./route";
import type { MapPoint } from "./route";
import type { HistoryPoint } from "./history";

const EXPECTED_GPS = new Set(["EN_ROUTE_PICKUP", "AT_PICKUP", "PICKUP_ACKNOWLEDGED", "COLLECTED", "IN_TRANSIT", "AWAITING_OTP"]);
const MOVING = new Set(["EN_ROUTE_PICKUP", "IN_TRANSIT"]);
export type GpsHealth = "live" | "stale" | "missing" | "not-expected";
export type SignalFilter = "all" | "attention" | GpsHealth;

export const GPS_HEALTH_LABELS: Record<GpsHealth, string> = {
  live: "GPS actif",
  stale: "Signal périmé",
  missing: "Signal indisponible",
  "not-expected": "GPS non attendu",
};

export function gpsHealth(mission: FleetMission, now: number): GpsHealth {
  if (!EXPECTED_GPS.has(mission.status)) return "not-expected";
  if (fresh(mission, now)) return "live";
  if (mission.locationStatus === "STALE" || mission.locationStatus === "LIVE") return "stale";
  return "missing";
}

export function needsAttention(health: GpsHealth) {
  return health === "stale" || health === "missing";
}

export function matchesSignal(mission: FleetMission, now: number, filter: SignalFilter) {
  const health = gpsHealth(mission, now);
  return filter === "all" || (filter === "attention" ? needsAttention(health) : filter === health);
}

export function fleetDiagnostics(items: FleetMission[], now: number) {
  const counts = { total: items.length, live: 0, stale: 0, missing: 0, notExpected: 0, attention: 0 };
  const zones = new Map<string, { zone: string; total: number; live: number; attention: number; notExpected: number }>();
  for (const mission of items) {
    const health = gpsHealth(mission, now);
    const zone = zones.get(mission.zoneCode) ?? { zone: mission.zoneCode, total: 0, live: 0, attention: 0, notExpected: 0 };
    zone.total++;
    if (health === "live") { counts.live++; zone.live++; }
    else if (health === "not-expected") { counts.notExpected++; zone.notExpected++; }
    else { counts[health]++; counts.attention++; zone.attention++; }
    zones.set(mission.zoneCode, zone);
  }
  return { ...counts, zones: [...zones.values()].sort((a, b) => b.attention - a.attention || a.zone.localeCompare(b.zone)) };
}

const EARTH_RADIUS = 6_371_000;
const radians = Math.PI / 180;
function relative(point: MapPoint, origin: MapPoint) {
  const longitudeDelta = ((point.lng - origin.lng + 540) % 360) - 180;
  return { x: EARTH_RADIUS * longitudeDelta * radians * Math.cos(origin.lat * radians),
    y: EARTH_RADIUS * (point.lat - origin.lat) * radians };
}

/** Local metric approximation for short segments near the observed point. */
export function distanceToPath(point: MapPoint, path: MapPoint[]): number | null {
  if (path.length < 2 || Math.abs(point.lat) > 80) return null;
  let best = Infinity;
  for (let i = 1; i < path.length; i++) {
    const a = relative(path[i - 1], point), b = relative(path[i], point);
    const dx = b.x - a.x, dy = b.y - a.y;
    const length = dx * dx + dy * dy;
    // Very long or discontinuous geometry is not a reliable local road segment.
    if (length > 100_000 ** 2) continue;
    const t = length === 0 ? 0 : Math.max(0, Math.min(1, -(a.x * dx + a.y * dy) / length));
    best = Math.min(best, Math.hypot(a.x + t * dx, a.y + t * dy));
  }
  return Number.isFinite(best) ? best : null;
}

export function routeDeviation(mission: FleetMission | undefined, route: ReturnType<typeof activeRoute>, now: number) {
  if (!mission || !route || !MOVING.has(mission.status) || !fresh(mission, now) || !mission.location) return null;
  const p = mission.location;
  const observed = Date.parse(p.observedAt), origin = Date.parse(route.originObservedAt);
  if (!Number.isFinite(origin) || observed <= origin || p.accuracy === null || !Number.isFinite(p.accuracy) || p.accuracy < 0 || p.accuracy > 50) return null;
  const meters = distanceToPath({ lat: p.latitude, lng: p.longitude }, route.path);
  if (meters === null) return null;
  return { meters: Math.round(meters), possible: meters - p.accuracy > 250 };
}

/** Informational stationary pattern only, based on recently loaded actual samples. */
export function stationaryPattern(mission: FleetMission | undefined, points: HistoryPoint[] | undefined, now: number) {
  if (!mission || !points?.length || !MOVING.has(mission.status) || !fresh(mission, now) || !mission.location) return null;
  const current = mission.location;
  const anchorTime = Date.parse(current.observedAt);
  // Require the history to include the currently displayed observation, not an old track.
  if (Date.parse(points[0].observedAt) !== anchorTime ||
      points[0].lat !== current.latitude || points[0].lng !== current.longitude) return null;
  const anchor = { lat: current.latitude, lng: current.longitude };
  let previous = anchorTime, count = 0;
  for (const point of points) {
    const time = Date.parse(point.observedAt);
    if (!Number.isFinite(time) || time > previous || previous - time > 120_000 ||
        point.accuracy === null || !Number.isFinite(point.accuracy) || point.accuracy < 0 || point.accuracy > 25) return null;
    const offset = relative(point, anchor);
    if (Math.hypot(offset.x, offset.y) > 50) return null;
    count++;
    if (count >= 4 && anchorTime - time >= 300_000) return { durationSeconds: Math.floor((anchorTime - time) / 1000), samples: count };
    previous = time;
  }
  return null;
}
