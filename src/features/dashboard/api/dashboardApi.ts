import { baseApi } from "../../../shared/api/baseApi";
import type { DashboardSnapshot } from "../model/snapshot";

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    dashboard: build.query<DashboardSnapshot, number>({
      query: (days) => ({ url: "dashboard", params: { days } }),
    }),
  }),
});
