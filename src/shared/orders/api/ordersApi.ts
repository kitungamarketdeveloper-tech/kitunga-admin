import { baseApi } from "../../api/baseApi";
import type { Order } from "../orders";
export const ordersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    orders: build.query<Order[], string>({
      // Keep simulated assignments until the session cache is cleared.
      keepUnusedDataFor: import.meta.env.DEV ? Infinity : 0,
      async queryFn(day) {
        if (!import.meta.env.DEV) return { data: [] };
        const mode = new URLSearchParams(location.search).get("dashboard");
        if (mode === "empty") return { data: [] };
        if (mode === "error")
          return {
            error: { status: "CUSTOM_ERROR", error: "Simulation indisponible" },
          };
        const { demoOrders } = await import("../demo");
        const orders = demoOrders(day);
        const scenario = new URLSearchParams(location.search).get("riderPay");
        const delivered = orders.find(
          (o) => o.reference === "KT04819",
        )?.mission;
        if (
          delivered &&
          (scenario === "eligible" || scenario === "missing-proof")
        ) {
          delivered.rate = { amount: 250, currency: "USD", effective: day };
          delivered.incidentCleared = true;
          if (scenario === "eligible") delivered.handoverProof = "OTP-KT04819";
        }
        return { data: orders };
      },
    }),
  }),
});
