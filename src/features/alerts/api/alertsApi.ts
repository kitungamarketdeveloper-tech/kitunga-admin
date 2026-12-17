import { baseApi } from "../../../shared/api/baseApi";
import type { Incident } from "../model/incidents";
export const alertsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    incidents: build.query<Incident[], string>({
      keepUnusedDataFor: import.meta.env.DEV ? Infinity : 0,
      async queryFn(day) {
        if (!import.meta.env.DEV) return { data: [] };
        const mode = new URLSearchParams(location.search).get("alerts");
        if (mode === "empty") return { data: [] };
        if (mode === "error")
          return {
            error: { status: "CUSTOM_ERROR", error: "Alertes indisponibles" },
          };
        return { data: (await import("../model/demo")).sample(day) };
      },
    }),
  }),
});
