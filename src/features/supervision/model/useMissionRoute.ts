import { useEffect, useRef } from "react";
import { fleetApi } from "../api/fleetApi";
import { fresh, type FleetMission } from "./fleet";
import { activeRoute, routeTarget } from "./route";

export function useMissionRoute(mission: FleetMission | undefined, now: number, enabled: boolean) {
  const [calculate, result] = fleetApi.useCalculateMissionRouteMutation();
  const pending = useRef<ReturnType<typeof calculate> | null>(null);
  const id = mission?.id;
  const target = mission ? routeTarget(mission.status) : null;
  const eligible = !!mission && fresh(mission, now) && !!target && enabled;
  const current = result.originalArgs === id ? result.data : undefined;
  const route = eligible ? activeRoute(current, mission, now) : undefined;
  const reset = result.reset;

  useEffect(() => {
    return () => {
      pending.current?.abort();
      pending.current = null;
      reset();
    };
  }, [id, target, enabled, reset]);

  useEffect(() => {
    if ((!eligible || current?.status === "AVAILABLE" && !route) && !pending.current) reset();
  }, [eligible, current, route, reset]);

  function request() {
    if (!eligible || !id || pending.current) return;
    const action = calculate(id);
    pending.current = action;
    void action.then(() => {
      if (pending.current === action) pending.current = null;
    });
  }

  return {
    route, eligible, request,
    loading: result.isLoading && result.originalArgs === id,
    error: result.isError && result.originalArgs === id,
    unavailable: current?.status === "UNAVAILABLE" ? current.reason : undefined,
  };
}
