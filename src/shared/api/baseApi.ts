import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { expireSession } from "../session/session";
const request = fetchBaseQuery({
  baseUrl: "/api/",
  headers: { "X-Kitunga": "admin" },
  timeout: 100000,
  credentials: "same-origin",
});
export const baseApi = createApi({
  reducerPath: "adminApi",
  keepUnusedDataFor: 0,
  baseQuery: async (args, api, options) => {
    const result = await request(args, api, options);
    if (
      result.error?.status === 401 &&
      api.endpoint !== "authenticate" &&
      api.endpoint !== "me" &&
      !api.signal.aborted
    ) {
      api.dispatch(expireSession());
    }
    return result;
  },
  endpoints: () => ({}),
});
