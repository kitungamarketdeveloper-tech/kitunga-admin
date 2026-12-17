import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { endSession } from "./session";
const request = fetchBaseQuery({
  baseUrl: "/api/",
  headers: { "X-Kitunga": "admin" },
  timeout: 40000,
  credentials: "same-origin",
});
export const adminApi = createApi({
  reducerPath: "adminApi",
  baseQuery: async (args, api, options) => {
    const result = await request(args, api, options);
    if (
      result.error?.status === 401 &&
      api.endpoint !== "authenticate" &&
      api.endpoint !== "me" &&
      !api.signal.aborted
    ) {
      api.dispatch(endSession("Session expirée. Reconnectez-vous."));
    }
    return result;
  },
  tagTypes: ["Library", "Destinations"],
  keepUnusedDataFor: 0,
  endpoints: (build) => ({
    me: build.query<Admin, void>({ query: () => "auth/admin/me" }),
    authenticate: build.mutation<unknown, { path: string; body: object }>({
      query: ({ path, body }) => ({
        url: "auth/admin/" + path,
        method: "POST",
        body,
      }),
    }),
    logout: build.mutation<void, void>({
      query: () => ({ url: "auth/admin/logout", method: "POST", body: {} }),
    }),
  }),
});
export function statusOf(error: unknown) {
  return error && typeof error === "object" && "status" in error
    ? error.status
    : error;
}
export type Admin = {
  firstName: string;
  lastName: string;
  permissions: string[];
  superAdmin: boolean;
};
export function message(e: unknown) {
  switch (statusOf(e)) {
    case 400:
      return "Vérifiez le format des informations saisies.";
    case 401:
      return "Identifiants ou code invalides. Si le délai est dépassé, recommencez la connexion.";
    case 403:
      return "Vous n’avez pas accès à cette page.";
    case 429:
      return "Trop de tentatives. Réessayez plus tard.";
    default:
      return "Service indisponible. Vérifiez votre connexion et réessayez.";
  }
}
