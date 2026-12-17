import { baseApi } from "../../../shared/api/baseApi";
import type { Registry, Matrix } from "../model/types";
export const securityApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    matrix: build.query<Matrix, void>({
      query: () => "admin/security/access-matrix",
    }),
    sessions: build.query<Registry, { page: number; status: string }>({
      query: ({ page, status }) => ({
        url: "admin/security/sessions",
        params: { page, limit: 20, status: status || undefined },
      }),
    }),
  }),
});
