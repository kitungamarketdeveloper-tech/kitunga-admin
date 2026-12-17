import { baseApi } from "../../../shared/api/baseApi";
import { useDispatch } from "react-redux";
import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
export type Admin = {
  id: string;
  firstName: string;
  lastName: string;
  permissions: string[];
  superAdmin: boolean;
};
export const authApi = baseApi.injectEndpoints({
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
export function useAuthentication() {
  const dispatch =
    useDispatch<ThunkDispatch<unknown, unknown, UnknownAction>>();
  return async function authenticate<T>(
    path: string,
    body: object,
  ): Promise<T> {
    return (await dispatch(
      authApi.endpoints.authenticate.initiate({ path, body }, { track: false }),
    ).unwrap()) as T;
  };
}
