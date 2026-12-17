import { useEffect, useRef, useState } from "react";
import { fleetApi } from "../api/fleetApi";
import { appendHistory, HISTORY_MAX_POINTS, type HistoryTrack } from "./history";

type State = { missionId: string; track: HistoryTrack; readAt: number };
const MAX_VIEW_AGE = 120_000;

/** History is an explicit, short-lived consultation, not a continuously growing cache. */
export function useMissionHistory(id: string | undefined, enabled: boolean, now: number) {
  const [request, result] = fleetApi.useReadMissionHistoryMutation();
  const [state, setState] = useState<State>();
  const [error, setError] = useState(false);
  const pending = useRef<ReturnType<typeof request> | null>(null);
  const reset = result.reset;
  const current = enabled && state && state.missionId === id && now - state.readAt < MAX_VIEW_AGE ? state : undefined;

  useEffect(() => {
    setState(undefined);
    setError(false);
    return () => {
      const action = pending.current;
      pending.current = null;
      action?.abort();
      reset();
    };
  }, [id, enabled, reset]);

  useEffect(() => {
    if (state && now - state.readAt >= MAX_VIEW_AGE) setState(undefined);
  }, [state, now]);

  function clear() {
    const action = pending.current;
    pending.current = null;
    action?.abort();
    reset();
    setState(undefined);
    setError(false);
  }

  function load(older = false) {
    if (!id || !enabled || pending.current) return;
    const existing = older ? current?.track : undefined;
    if (older && (!existing?.nextBefore || existing.items.length >= HISTORY_MAX_POINTS)) return;
    if (!older) setState(undefined);
    setError(false);
    const action = request({ id, before: existing?.nextBefore ?? undefined });
    pending.current = action;
    void action.unwrap().then(page => {
      if (pending.current !== action) return;
      const track = appendHistory(existing, page);
      setState({ missionId: id, track, readAt: Date.now() });
    }).catch(() => {
      if (pending.current !== action) return;
      // Permission changes or malformed data must not leave old GPS visible.
      setState(undefined);
      setError(true);
    }).finally(() => {
      if (pending.current === action) {
        pending.current = null;
        reset();
      }
    });
  }

  return {
    track: current?.track, error: enabled && error,
    loading: enabled && result.isLoading && result.originalArgs?.id === id,
    enabled: enabled && !!id, load, clear,
  };
}
