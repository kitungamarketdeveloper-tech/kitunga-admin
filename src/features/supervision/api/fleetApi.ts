import { baseApi } from "../../../shared/api/baseApi";
import { parseFleetSummary, type FleetSummary } from "../model/summary";
import type { FleetPage } from "../model/fleet";
import type { FleetStreamState } from "../model/stream";
import { connectFleetStream } from "./fleetStream";
import type { MapConfig } from "../model/map";
import type { MissionRouteResult } from "../model/route";
import { parseArchive, type ArchivePage, type ArchiveStatus } from "../model/archive";
import { HISTORY_PAGE_SIZE, parseHistoryPage, type HistoryPage } from "../model/history";

export const fleetApi = baseApi.injectEndpoints({
  endpoints: build => ({
    fleetSummary: build.query<FleetSummary, void>({ query: () => "admin/tracking/fleet/summary", transformResponse: parseFleetSummary }),
    archivedMissions: build.query<ArchivePage, { status: ArchiveStatus; page: number }>({
      query: ({ status, page }) => ({ url: "admin/missions", params: { status, page, limit: 20 } }),
      transformResponse: (value: unknown, _meta, arg) => parseArchive(value, arg.status, arg.page),
    }),
    mapConfig: build.query<MapConfig, void>({ query: () => "admin/tracking/map/config" }),
    readMissionHistory: build.mutation<HistoryPage, { id: string; before?: string }>({
      query: ({ id, before }) => ({ url: "admin/missions/" + id + "/tracking/history", params: { limit: HISTORY_PAGE_SIZE, ...(before ? { before } : {}) } }),
      transformResponse: (value: unknown, _meta, arg) => parseHistoryPage(value, arg.before),
    }),
    calculateMissionRoute: build.mutation<MissionRouteResult, string>({
      query: id => ({ url: "admin/missions/" + id + "/route", method: "POST", body: {} }),
    }),
    fleet: build.query<FleetPage, string | undefined>({
      query: after => ({ url: "admin/tracking/fleet", params: after ? { after } : undefined }),
    }),
    fleetStream: build.query<FleetStreamState, void>({
      queryFn: () => ({ data: { status: "connecting", snapshot: null } }),
      async onCacheEntryAdded(_, { cacheDataLoaded, cacheEntryRemoved, updateCachedData }) {
        let dispose: (() => void) | undefined;
        try {
          await cacheDataLoaded;
          dispose = connectFleetStream(state => updateCachedData(() => state));
          await cacheEntryRemoved;
        } catch {
          // Cache entry may be removed before its initial value is available.
        } finally {
          dispose?.();
        }
      },
    }),
  }),
});
