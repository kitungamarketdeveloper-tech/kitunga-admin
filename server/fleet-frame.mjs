const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const LIMIT = 1000;
const isUuid = value => typeof value === "string" && UUID.test(value);
const text = (value, max) => typeof value === "string" && value.length > 0 && value.length <= max;
const date = value => typeof value === "string" && Number.isFinite(Date.parse(value));

/** Allowlist the exact fleet contract; never relay arbitrary backend JSON. */
export function fleetFrame(value) {
  if (!value || !date(value.asOf) || !Array.isArray(value.items) || value.items.length > LIMIT ||
      !(value.nextAfter === null || isUuid(value.nextAfter))) throw new Error("Invalid frame");
  const ids = new Set();
  const items = value.items.map(mission => {
    if (!mission || !isUuid(mission.id) || ids.has(mission.id) ||
        !isUuid(mission.riderId) || !isUuid(mission.orderId) ||
        !text(mission.reference, 128) || !text(mission.status, 64) || !text(mission.zoneCode, 128) ||
        !date(mission.assignedAt) || !["LIVE", "STALE", "UNAVAILABLE"].includes(mission.locationStatus) ||
        !(mission.lastObservedAt === null || date(mission.lastObservedAt))) throw new Error("Invalid mission");
    ids.add(mission.id);
    let location = null;
    if (mission.locationStatus === "LIVE") {
      const point = mission.location;
      if (!point || !Number.isFinite(point.latitude) || Math.abs(point.latitude) > 90 ||
          !Number.isFinite(point.longitude) || Math.abs(point.longitude) > 180 ||
          !(point.accuracy === null || Number.isFinite(point.accuracy) && point.accuracy >= 0) ||
          !date(point.observedAt) || !date(point.receivedAt) || point.approximate !== false) throw new Error("Invalid point");
      location = { latitude: point.latitude, longitude: point.longitude, accuracy: point.accuracy,
        observedAt: point.observedAt, receivedAt: point.receivedAt, approximate: false };
    } else if (mission.location !== null) throw new Error("Unexpected location");
    return { id: mission.id, reference: mission.reference, status: mission.status,
      riderId: mission.riderId, zoneCode: mission.zoneCode, assignedAt: mission.assignedAt,
      orderId: mission.orderId, location, locationStatus: mission.locationStatus,
      lastObservedAt: mission.lastObservedAt };
  });
  if (value.nextAfter !== null && (items.length !== LIMIT || items.at(-1)?.id !== value.nextAfter)) {
    throw new Error("Invalid continuation cursor");
  }
  const json = JSON.stringify({ asOf: value.asOf, items, nextAfter: value.nextAfter });
  if (Buffer.byteLength(json) > 1024 * 1024) throw new Error("Frame too large");
  return json;
}
