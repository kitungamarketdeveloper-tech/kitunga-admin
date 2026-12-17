import { baseApi } from "../../../shared/api/baseApi";
import type { Target, Asset } from "../model/types";
type Banner = {
  targetId: string;
  mediaId: string;
  title: string | null;
  position: number;
  active: boolean;
  audience: string;
  startsAt: string | null;
  endsAt: string | null;
};
type Category = { id: string; name: string; imageMediaId?: string };
type Operator = { code: string; name: string; logoId?: string };
function bannerTargets(rows: Banner[]): Target[] {
  return rows.map(
    ({
      targetId,
      mediaId,
      title,
      position,
      active,
      audience,
      startsAt,
      endsAt,
    }) => ({
      id: targetId,
      name: title || "Bannière " + targetId.slice(0, 8),
      current: mediaId,
      path: "admin/catalog/banners/" + targetId,
      body: { title, position, active, audience, startsAt, endsAt },
    }),
  );
}

export const mediaApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["Library", "Destinations", "LiveCatalog"] })
  .injectEndpoints({
    endpoints: (build) => ({
      library: build.query<Asset[], void>({
        query: () => "media/library",
        providesTags: ["Library"],
      }),
      categories: build.query<Target[], boolean>({
        query: (all) => (all ? "admin/" : "") + "catalog/categories",
        transformResponse: (rows: Category[]) =>
          rows.map((r) => ({
            id: r.id,
            name: r.name,
            current: r.imageMediaId,
            body: {},
            path: "admin/catalog/categories/" + r.id + "/image",
          })),
        providesTags: ["Destinations"],
      }),
      operators: build.query<Target[], void>({
        query: () => "admin/payment/operators",
        transformResponse: (rows: Operator[]) =>
          rows.map((r) => ({
            id: r.code,
            name: r.name,
            current: r.logoId,
            body: {},
            path: "admin/payment/operators/" + r.code,
          })),
        providesTags: ["Destinations"],
      }),
      banners: build.query<Target[], void>({
        query: () => "admin/catalog/banners",
        transformResponse: bannerTargets,
        providesTags: ["Destinations"],
      }),
      upload: build.mutation<{ id: string; reused: boolean }, FormData>({
        query: (body) => ({ url: "media", method: "POST", body }),
        invalidatesTags: (_, error) => (error ? [] : ["Library"]),
      }),
      bind: build.mutation<
        unknown,
        { url: string; body: object; method: "PUT" | "PATCH" }
      >({
        query: (args) => args,
        invalidatesTags: (_, error) =>
          error ? [] : ["Library", "Destinations", "LiveCatalog"],
      }),
    }),
  });
