import { baseApi } from "../../../shared/api/baseApi";
import type { Register, Receipt } from "../model/movements";
export const transactionsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    financialRegister: build.query<Register, string>({
      async queryFn(day) {
        if (!import.meta.env.DEV) return { data: { rows: [], summary: null } };
        const mode = new URLSearchParams(location.search).get("transactions");
        if (mode === "empty") return { data: { rows: [], summary: null } };
        if (mode === "error")
          return {
            error: { status: "CUSTOM_ERROR", error: "Registre indisponible" },
          };
        return { data: (await import("../model/demo")).sample(day) };
      },
    }),
    networkStatement: build.query<Receipt[], string>({
      async queryFn() {
        if (!import.meta.env.DEV) return { data: [] };
        const mode = new URLSearchParams(location.search).get("statement");
        if (mode === "empty") return { data: [] };
        if (mode === "error")
          return {
            error: { status: "CUSTOM_ERROR", error: "Relevé indisponible" },
          };
        return { data: (await import("../model/demo")).statement };
      },
    }),
  }),
});
