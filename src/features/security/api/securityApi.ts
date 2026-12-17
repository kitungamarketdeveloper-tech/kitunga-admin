import { baseApi } from "../../../shared/api/baseApi";
import type { Registry, Matrix, OwnSession, LoginEvent, Page } from "../model/types";
import type { AuditEvent, Register, filters } from "../model/audit";
export const securityApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["AdminSessions", "AdminAudit"] })
  .injectEndpoints({
    endpoints: (build) => ({
      ownSessions: build.query<Page<OwnSession>,{page:number;status:string}>({query:({page,status})=>({url:"auth/sessions",params:{page,limit:20,status:status||undefined}}),providesTags:["AdminSessions"]}),
      revokeOthers: build.mutation<void,void>({query:()=>({url:"auth/sessions/revoke-others",method:"POST"}),invalidatesTags:()=>["AdminSessions","AdminAudit"]}),
      loginEvents: build.query<Page<LoginEvent>,{page:number;role?:string;outcome?:string}>({query:params=>({url:"admin/security/login-events",params:{...params,limit:20}})}),
      matrix: build.query<Matrix, void>({
        query: () => "admin/security/access-matrix",
      }),
      sessions: build.query<Registry, { page: number; status: string }>({
        query: ({ page, status }) => ({
          url: "admin/security/sessions",
          params: { page, limit: 20, status: status || undefined },
        }),
        providesTags: ["AdminSessions"],
      }),
      audit: build.query<Register, ReturnType<typeof filters>>({
        query: (params) => ({ url: "admin/audit", params }),
        providesTags: ["AdminAudit"],
      }),
      event: build.query<AuditEvent, string>({
        query: (id) => "admin/audit/" + encodeURIComponent(id),
      }),
      revoke: build.mutation<
        void,
        {
          userId: string;
          id: string;
          personal: boolean;
          current: boolean;
          reason: string;
        }
      >({
        query: ({ userId, id, personal, current, reason }) => ({
          url: personal
            ? "auth/sessions/" + encodeURIComponent(id) + "/revoke"
            : "admin/users/" +
              encodeURIComponent(userId) +
              "/sessions/" +
              encodeURIComponent(id) +
              "/revoke",
          method: "POST",
          params: personal && current ? { current: 1 } : undefined,
          body: personal ? undefined : { reason: reason.trim() },
        }),
        invalidatesTags: (_, error, args) =>
          error || args.current ? [] : ["AdminSessions", "AdminAudit"],
      }),
    }),
  });
