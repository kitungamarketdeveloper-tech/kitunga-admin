import { useEffect, useState } from "react";
import { fleetApi } from "../api/fleetApi";
import { currentSnapshot, FRAME_TIMEOUT_MS, type FleetConnectionStatus } from "./stream";

export function useFleetSupervision() {
  const [mode, setMode] = useState<"live" | "register">("live");
  const [after, setAfter] = useState<string>();
  const [now, setNow] = useState(Date.now);
  const stream = fleetApi.useFleetStreamQuery(undefined, { skip: mode === "register" });
  const snapshot = mode === "live" ? currentSnapshot(stream.currentData, now) : undefined;
  const rest = fleetApi.useFleetQuery(mode === "register" ? after : undefined, {
    skip: !!snapshot,
    pollingInterval: 10_000,
    refetchOnMountOrArgChange: true,
  });

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  const restData = !rest.isError && rest.fulfilledTimeStamp !== undefined &&
    now - rest.fulfilledTimeStamp < FRAME_TIMEOUT_MS ? rest.currentData : undefined;
  const data = snapshot ?? restData;
  const status: FleetConnectionStatus = snapshot ? "live" : rest.isError ? "error" :
    mode === "register" ? "register" : "fallback";

  function changeMode(next: typeof mode) {
    setAfter(undefined);
    setMode(next);
  }

  return {
    mode, changeMode, after, setAfter, now, data, status,
    refreshing: !snapshot && rest.isFetching,
    refresh: () => { if (!snapshot && !rest.isUninitialized) void rest.refetch(); },
  };
}
