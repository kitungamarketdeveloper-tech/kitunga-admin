import { baseApi } from "../../../shared/api/baseApi";
import type { FleetPage } from "../model/fleet";
import type { FleetStreamState } from "../model/stream";
import { connectFleetStream } from "./fleetStream";
import type { FleetMapConfig } from "../model/map";

export const fleetApi = baseApi.injectEndpoints({
  endpoints: build => ({
    mapConfig: build.query<FleetMapConfig, void>({ query: () => 'admin/tracking/map/config' }),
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
