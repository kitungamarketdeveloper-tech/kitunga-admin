import { baseApi } from "../../../shared/api/baseApi";
import type { Order } from "../model/orders";
export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    dashboardOrders: build.query<Order[], string>({
      async queryFn(day) {
        if (!import.meta.env.DEV) return { data: [] };
        const mode = new URLSearchParams(location.search).get("dashboard");
        if (mode === "empty") return { data: [] };
        if (mode === "error")
          return {
            error: { status: "CUSTOM_ERROR", error: "Simulation indisponible" },
          };
        const { demoOrders } = await import("../model/demo");
        return { data: demoOrders(day) };
      },
    }),
  }),
});
