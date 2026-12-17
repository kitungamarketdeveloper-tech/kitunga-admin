import { baseApi } from "../../../shared/api/baseApi";
import { profilePaths, type Role, type DirectoryUser, type DirectoryQuery, type Page, type SpecializedProfile, type AuditEntry } from "../model/directory";

export const usersApi = baseApi.enhanceEndpoints({ addTagTypes: ["DirectoryUser", "DirectoryAudit", "SpecializedUser"] }).injectEndpoints({
 endpoints: build => ({
  directory: build.query<Page<DirectoryUser>, DirectoryQuery>({
   query: params => ({ url: "admin/users", params }), providesTags: ["DirectoryUser"],
  }),
  directoryUser: build.query<DirectoryUser, string>({
   query: id => "admin/users/" + encodeURIComponent(id), providesTags: ["DirectoryUser"],
  }),
  specializedUser: build.query<SpecializedProfile, { id: string; role: Exclude<Role, "ADMIN"> }>({
   query: ({ id, role }) => "admin/" + profilePaths[role] + "/" + encodeURIComponent(id), providesTags: ["SpecializedUser"],
  }),
  directoryAudit: build.query<AuditEntry[], string>({
   query: id => "admin/users/" + encodeURIComponent(id) + "/audit", providesTags: ["DirectoryAudit"],
  }),
  userAccessCatalog: build.query<{ roles: Role[]; permissions: string[] }, void>({
   query: () => "admin/users/access-catalog",
  }),
  changeUserStatus: build.mutation<DirectoryUser, { id: string; active: boolean; reason: string }>({
   query: ({ id, ...body }) => ({ url: "admin/users/" + encodeURIComponent(id) + "/status", method: "PATCH", body }),
   invalidatesTags: (_, error) => error ? [] : ["DirectoryUser", "DirectoryAudit", "SpecializedUser"],
  }),
  changeUserRole: build.mutation<DirectoryUser, { id: string; role: "CUSTOMER" | "FARMER"; reason: string }>({
   query: ({ id, ...body }) => ({ url: "admin/users/" + encodeURIComponent(id) + "/role", method: "PATCH", body }),
   invalidatesTags: (_, error) => error ? [] : ["DirectoryUser", "DirectoryAudit", "SpecializedUser"],
  }),
  changeUserPermissions: build.mutation<DirectoryUser, { id: string; permissions: string[]; reason: string }>({
   query: ({ id, ...body }) => ({ url: "admin/users/" + encodeURIComponent(id) + "/permissions", method: "PATCH", body }),
   invalidatesTags: (_, error) => error ? [] : ["DirectoryUser", "DirectoryAudit"],
  }),
 }),
});
