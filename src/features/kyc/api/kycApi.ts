import { baseApi } from "../../../shared/api/baseApi";
import type { Dossier } from "../model/review";
export const kycApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    dossiers: build.query<Dossier[], string>({
      async queryFn(day) {
        if (!import.meta.env.DEV) return { data: [] };
        const mode = new URLSearchParams(location.search).get("kyc");
        if (mode === "empty") return { data: [] };
        if (mode === "error")
          return {
            error: { status: "CUSTOM_ERROR", error: "Registre indisponible" },
          };
        return { data: (await import("../model/demo")).samples(day) };
      },
    }),
  }),
});
