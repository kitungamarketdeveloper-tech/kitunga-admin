import { baseApi } from "../../../shared/api/baseApi";
import type { Account } from "../model/accounts";
export const usersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    accounts: build.query<Account[], void>({
      async queryFn() {
        if (!import.meta.env.DEV) return { data: [] };
        const mode = new URLSearchParams(location.search).get("users");
        if (mode === "empty") return { data: [] };
        if (mode === "error")
          return {
            error: { status: "CUSTOM_ERROR", error: "Registre indisponible" },
          };
        return { data: (await import("../model/demo")).accounts };
      },
    }),
  }),
});
