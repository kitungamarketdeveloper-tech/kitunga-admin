import { baseApi } from "../../api/baseApi";
import type { Order } from "../orders";
export const ordersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    orders: build.query<Order[], string>({
      async queryFn(day) {
        if (!import.meta.env.DEV) return { data: [] };
        const mode = new URLSearchParams(location.search).get("dashboard");
        if (mode === "empty") return { data: [] };
        if (mode === "error")
          return {
            error: { status: "CUSTOM_ERROR", error: "Simulation indisponible" },
          };
        const { demoOrders } = await import("../demo");
        return { data: demoOrders(day) };
      },
    }),
  }),
});
