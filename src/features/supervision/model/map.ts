import { fresh, type FleetMission } from "./fleet";

export type MapConfig = { enabled: false } | { enabled: true; browserKey: string; mapId: string };
export type EnabledMapConfig = Extract<MapConfig, { enabled: true }>;
export function mapPoints(items: FleetMission[], now: number) {
  return items.flatMap(mission => {
    if (!fresh(mission, now) || !mission.location) return [];
    return [{ id: mission.id, title: mission.reference,
      position: { lat: mission.location.latitude, lng: mission.location.longitude } }];
  });
}
