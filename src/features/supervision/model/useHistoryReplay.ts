import { useEffect, useMemo, useState } from "react";
import type { HistoryPoint } from "./history";
import { replaySample, replayTimeline, type ReplaySpeed } from "./replay";

const EMPTY: HistoryPoint[] = [];

export function useHistoryReplay(points: HistoryPoint[] | undefined) {
  const timeline = useMemo(() => replayTimeline(points ?? EMPTY), [points]);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<ReplaySpeed>(30);
  const [active, setActive] = useState(false);
  // A new data set is a different timeline; do not carry its previous playback state.
  const [source, setSource] = useState(points);
  if (source !== points) {
    setSource(points);
    setPlaying(false);
    setActive(false);
    setElapsed(0);
  }
  const duration = timeline.duration;
  const available = timeline.samples.length > 0;
  useEffect(() => {
    if (!playing || !available || duration === 0) return;
    let previous = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const delta = Math.min(now - previous, 1000) * speed;
      previous = now;
      setElapsed(value => Math.min(duration, value + delta));
    }, 200);
    return () => clearInterval(timer);
  }, [playing, available, duration, speed, points]);

  useEffect(() => {
    if (playing && elapsed >= duration) setPlaying(false);
  }, [playing, elapsed, duration]);

  function seek(value: number) {
    setActive(true);
    setElapsed(Math.min(duration, Math.max(0, value)));
  }
  function toggle() {
    if (!available || !duration) return;
    setActive(true);
    if (!playing && elapsed >= duration) setElapsed(0);
    setPlaying(value => !value);
  }
  function stop() {
    setPlaying(false);
    setActive(false);
    setElapsed(0);
  }
  return {
    available, duration, elapsed, playing, active, speed, setSpeed, seek, toggle, stop,
    time: timeline.start + elapsed,
    sample: active ? replaySample(timeline, elapsed) : null,
  };
}
