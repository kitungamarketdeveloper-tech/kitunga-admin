import { baseApi } from "../../../shared/api/baseApi";
import type { Page, PageQuery, ReadyOrder, Candidates, Mission, MissionDetail, Incident, Tracking } from "../model/live";

export const missionsApi = baseApi.enhanceEndpoints({ addTagTypes: ["LiveMission", "ReadyMissionOrder", "MissionIncident", "LiveAlerts"] }).injectEndpoints({
 endpoints: build => ({
  missionRegister: build.query<Page<Mission>, PageQuery>({
   query: params => ({ url: "admin/missions", params }), providesTags: ["LiveMission"],
  }),
  readyMissionOrders: build.query<Page<ReadyOrder>, PageQuery>({
   query: params => ({ url: "admin/missions/ready-orders", params }), providesTags: ["ReadyMissionOrder"],
  }),
  missionCandidates: build.query<Candidates, { orderId: string; radiusMeters: number }>({
   query: ({ orderId, radiusMeters }) => ({ url: "admin/missions/orders/" + encodeURIComponent(orderId) + "/candidates", params: { radiusMeters } }),
   providesTags: ["ReadyMissionOrder"],
  }),
  missionDetail: build.query<MissionDetail, string>({
   query: id => "admin/missions/" + encodeURIComponent(id), providesTags: ["LiveMission"],
  }),
  missionLookup: build.query<{ items: { orders: { reference: string; mission: { id: string } | null }[] }[] }, string>({
   query: reference => ({ url: "admin/orders", params: { reference, page: 1, limit: 20 } }), providesTags: ["LiveMission"],
  }),
  missionTracking: build.query<Tracking, string>({
   query: id => ({ url: "admin/missions/" + encodeURIComponent(id) + "/tracking", params: { route: "false" } }),
  }),
  estimateMissionRoute: build.mutation<Tracking, string>({
   query: id => ({ url: "admin/missions/" + encodeURIComponent(id) + "/tracking", params: { route: "true" } }),
  }),
  missionIncidents: build.query<Page<Incident>, PageQuery>({
   query: params => ({ url: "admin/mission-incidents", params }), providesTags: ["MissionIncident"],
  }),
  assignMission: build.mutation<Mission, { orderId: string; riderId: string; requestId: string }>({
   query: ({ orderId, ...body }) => ({ url: "admin/missions/orders/" + encodeURIComponent(orderId) + "/assign", method: "POST", body }),
   invalidatesTags: (_, error) => error ? [] : ["LiveMission", "ReadyMissionOrder"],
  }),
  revokeMission: build.mutation<Mission, { id: string; requestId: string; expectedRevision: number; reason: string }>({
   query: ({ id, ...body }) => ({ url: "admin/missions/" + encodeURIComponent(id) + "/revoke", method: "POST", body }),
   invalidatesTags: (_, error) => error ? [] : ["LiveMission", "ReadyMissionOrder"],
  }),
  resolveMissionIncident: build.mutation<Incident, { id: string; resolution: string }>({
   query: ({ id, resolution }) => ({ url: "admin/mission-incidents/" + encodeURIComponent(id) + "/resolve", method: "POST", body: { resolution } }),
   invalidatesTags: (_, error) => error ? [] : ["MissionIncident", "LiveMission", "LiveAlerts"],
  }),
 }),
});
