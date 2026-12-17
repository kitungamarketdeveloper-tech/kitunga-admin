export type Counts = { total: number; live: number; stale: number; missing: number; notExpected: number; attention: number };
export type FleetSummary = Counts & { asOf: string; zones: (Counts & { zone: string })[] };

const keys = ["total", "live", "stale", "missing", "notExpected", "attention"] as const;
function counts(value: unknown): Counts {
  if (!value || typeof value !== "object") throw new Error("Invalid fleet summary");
  const source = value as Record<string, unknown>;
  const result = {} as Counts;
  for (const key of keys) {
    const n = source[key];
    if (typeof n !== "number" || !Number.isSafeInteger(n) || n < 0) throw new Error("Invalid fleet count");
    result[key] = n;
  }
  if (result.total !== result.live + result.stale + result.missing + result.notExpected ||
      result.attention !== result.stale + result.missing) throw new Error("Inconsistent fleet count");
  return result;
}
export function parseFleetSummary(value: unknown): FleetSummary {
  if (!value || typeof value !== "object") throw new Error("Invalid fleet summary");
  const source = value as Record<string, unknown>;
  if (typeof source.asOf !== "string" || !Number.isFinite(Date.parse(source.asOf)) || !Array.isArray(source.zones)) throw new Error("Invalid fleet summary");
  const total = counts(source);
  const seen = new Set<string>();
  const zones = source.zones.map((value: unknown) => {
    if (!value || typeof value !== "object") throw new Error("Invalid zone");
    const zone = (value as Record<string, unknown>).zone;
    if (typeof zone !== "string" || !zone || seen.has(zone)) throw new Error("Invalid zone");
    seen.add(zone);
    return { zone, ...counts(value) };
  });
  for (const key of keys) if (zones.reduce((sum, row) => sum + row[key], 0) !== total[key]) throw new Error("Inconsistent fleet zones");
  return { asOf: source.asOf, ...total, zones };
}
export function currentFleetSummary(data: FleetSummary | undefined, now: number) {
  if (!data) return undefined;
  const age = now - Date.parse(data.asOf);
  return Number.isFinite(age) && age >= -15_000 && age < 60_000 ? data : undefined;
}
