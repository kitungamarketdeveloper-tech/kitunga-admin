import type { MapPoint } from "./route";

export const HISTORY_PAGE_SIZE = 500;
export const HISTORY_MAX_POINTS = 2000;
export const HISTORY_MAX_GAP_MS = 120_000;

export type HistoryPoint = MapPoint & { observedAt: string; receivedAt: string; accuracy: number | null };
export type HistoryPage = { items: HistoryPoint[]; nextBefore: string | null };
export type HistoryTrack = HistoryPage;

function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function timestamp(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

/** Decode exact GPS history, in strict newest-first order. Never infer missing positions. */
export function parseHistoryPage(value: unknown, before?: string): HistoryPage {
  if (!object(value) || !Array.isArray(value.items) || value.items.length > HISTORY_PAGE_SIZE ||
      !(value.nextBefore === null || timestamp(value.nextBefore))) throw new Error("Invalid GPS history");
  let previous = before ? Date.parse(before) : Infinity;
  const items = value.items.map((point: unknown): HistoryPoint => {
    if (!object(point) || typeof point.latitude !== "number" || !Number.isFinite(point.latitude) ||
        Math.abs(point.latitude) > 90 || typeof point.longitude !== "number" || !Number.isFinite(point.longitude) ||
        Math.abs(point.longitude) > 180 || !timestamp(point.observedAt) || !timestamp(point.receivedAt) ||
        point.approximate !== false ||
        !(point.accuracy === null || typeof point.accuracy === "number" && Number.isFinite(point.accuracy) && point.accuracy >= 0)) {
      throw new Error("Invalid GPS point");
    }
    const observed = Date.parse(point.observedAt);
    if (observed >= previous) throw new Error("Invalid GPS order");
    previous = observed;
    return { lat: point.latitude, lng: point.longitude, observedAt: point.observedAt,
      receivedAt: point.receivedAt, accuracy: point.accuracy };
  });
  if (value.nextBefore !== null && (items.length !== HISTORY_PAGE_SIZE ||
      Date.parse(value.nextBefore) !== Date.parse(items.at(-1)!.observedAt))) throw new Error("Invalid GPS cursor");
  return { items, nextBefore: value.nextBefore };
}

export function appendHistory(track: HistoryTrack | undefined, page: HistoryPage): HistoryTrack {
  if (!track) return page;
  if (!track.nextBefore || track.items.length + page.items.length > HISTORY_MAX_POINTS ||
      page.items.some(point => Date.parse(point.observedAt) >= Date.parse(track.nextBefore!))) {
    throw new Error("Invalid GPS continuation");
  }
  return { items: [...track.items, ...page.items], nextBefore: page.nextBefore };
}

/** Draw only adjacent recorded samples; split on gaps rather than suggesting a continuous route. */
export function historySegments(points: HistoryPoint[]): MapPoint[][] {
  const chronological = [...points].reverse();
  const segments: MapPoint[][] = [];
  let segment: MapPoint[] = [];
  let previous: HistoryPoint | undefined;
  for (const point of chronological) {
    if (previous && Date.parse(point.observedAt) - Date.parse(previous.observedAt) > HISTORY_MAX_GAP_MS) {
      if (segment.length > 1) segments.push(segment);
      segment = [];
    }
    segment.push({ lat: point.lat, lng: point.lng });
    previous = point;
  }
  if (segment.length > 1) segments.push(segment);
  return segments;
}
