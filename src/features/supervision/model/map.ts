import { fresh, type FleetMission } from "./fleet";

export const FLEET_SOURCE = "fleet";
export const FLEET_POINTS = "fleet-points";
export const FLEET_CLUSTERS = "fleet-clusters";

export type FleetMapConfig = { enabled: boolean; maxZoom: number };

export function fleetFeatures(items: FleetMission[], now: number) {
  return {
    type: "FeatureCollection" as const,
    features: items.flatMap(mission => {
      const point = mission.location;
      if (!point || !fresh(mission, now) || Math.abs(point.latitude) > 85.051129) return [];
      return [{
        type: "Feature" as const,
        id: mission.id,
        properties: { missionId: mission.id },
        geometry: { type: "Point" as const, coordinates: [point.longitude, point.latitude] },
      }];
    }),
  };
}
