import { HISTORY_MAX_GAP_MS, type HistoryPoint } from "./history";

export const REPLAY_SPEEDS = [1, 10, 30, 60] as const;
export type ReplaySpeed = typeof REPLAY_SPEEDS[number];

export function replayTimeline(points: HistoryPoint[]) {
  const samples = [...points].reverse().map(point => ({ point, time: Date.parse(point.observedAt) }));
  const start = samples[0]?.time ?? 0;
  const end = samples.at(-1)?.time ?? start;
  return { samples, start, end, duration: Math.max(0, end - start) };
}

export type ReplayTimeline = ReturnType<typeof replayTimeline>;

/** Only recorded samples. No invented location or interpolation across missing GPS. */
export function replaySample(timeline: ReplayTimeline, elapsed: number): HistoryPoint | null {
  if (!timeline.samples.length || !Number.isFinite(elapsed)) return null;
  const target = timeline.start + Math.max(0, Math.min(elapsed, timeline.duration));
  let low = 0;
  let high = timeline.samples.length - 1;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (timeline.samples[mid].time <= target) low = mid;
    else high = mid - 1;
  }
  const sample = timeline.samples[low];
  const next = timeline.samples[low + 1];
  if (next && target > sample.time && next.time - sample.time > HISTORY_MAX_GAP_MS) return null;
  return sample.point;
}
