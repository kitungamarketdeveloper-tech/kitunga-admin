import { baseApi } from "../../../shared/api/baseApi";
import { profilePaths, type Role, type DirectoryUser, type DirectoryQuery, type Page, type SpecializedProfile, type AuditEntry, type UserSession } from "../model/directory";

export const usersApi = baseApi.enhanceEndpoints({ addTagTypes: ["DirectoryUser", "DirectoryAudit", "SpecializedUser", "UserSessions", "AdminSessions", "AdminAudit"] }).injectEndpoints({
 endpoints: build => ({
  userSessions: build.query<Page<UserSession>,{id:string;page:number;status:string}>({query:({id,page,status})=>({url:"admin/users/"+encodeURIComponent(id)+"/sessions",params:{page,limit:20,status:status||undefined}}),providesTags:["UserSessions"]}),
  revokeUserSessions: build.mutation<DirectoryUser,{id:string;sessionId?:string;reason:string}>({query:({id,sessionId,reason})=>({url:"admin/users/"+encodeURIComponent(id)+"/sessions/"+(sessionId?encodeURIComponent(sessionId)+"/":"")+"revoke",method:"POST",body:{reason}}),invalidatesTags:()=>["UserSessions","DirectoryAudit","AdminSessions","AdminAudit"]}),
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
   invalidatesTags: (_, error) => error ? [] : ["DirectoryUser", "DirectoryAudit", "SpecializedUser", "UserSessions", "AdminSessions", "AdminAudit"],
  }),
  changeUserRole: build.mutation<DirectoryUser, { id: string; role: "CUSTOMER" | "FARMER"; reason: string }>({
   query: ({ id, ...body }) => ({ url: "admin/users/" + encodeURIComponent(id) + "/role", method: "PATCH", body }),
   invalidatesTags: (_, error) => error ? [] : ["DirectoryUser", "DirectoryAudit", "SpecializedUser"],
  }),
  changeUserPermissions: build.mutation<DirectoryUser, { id: string; permissions: string[]; reason: string }>({
   query: ({ id, ...body }) => ({ url: "admin/users/" + encodeURIComponent(id) + "/permissions", method: "PATCH", body }),
   invalidatesTags: (_, error) => error ? [] : ["DirectoryUser", "DirectoryAudit", "UserSessions", "AdminSessions", "AdminAudit"],
  }),
 }),
});
