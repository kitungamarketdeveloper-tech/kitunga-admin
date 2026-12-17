import { baseApi } from "../../../shared/api/baseApi";
import type { CatalogData } from "../model/catalog";
export const catalogApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    catalog: build.query<CatalogData, void>({
      keepUnusedDataFor: import.meta.env.DEV ? Infinity : 0,
      async queryFn() {
        const mode = new URLSearchParams(location.search).get("catalog");
        if (!import.meta.env.DEV || mode === "empty")
          return { data: { categories: [], products: [] } };
        if (mode === "error")
          return {
            error: { status: "CUSTOM_ERROR", error: "Catalogue indisponible" },
          };
        return { data: (await import("../model/demo")).sample() };
      },
    }),
  }),
});
