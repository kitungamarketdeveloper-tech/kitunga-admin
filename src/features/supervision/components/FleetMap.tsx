import { useEffect, useMemo, useRef, useState } from "react";
import { Map as LibreMap, NavigationControl, ScaleControl, LngLatBounds, setWorkerUrl, type GeoJSONSource } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import { Button } from "../../../shared/ui/button";
import { FLEET_SOURCE, FLEET_POINTS, FLEET_CLUSTERS, fleetFeatures } from "../model/map";
import type { FleetMission } from "../model/fleet";

setWorkerUrl(workerUrl);

type Props = { items: FleetMission[]; now: number; maxZoom: number; selectedId: string | null; onSelect: (id: string) => void };

export function FleetMap({ items, now, maxZoom, selectedId, onSelect }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const instance = useRef<LibreMap | null>(null);
  const selection = useRef(onSelect);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [generation, retry] = useState(0);
  const fitted = useRef(false);
  const applied = useRef<string | null>(null);
  const centered = useRef<string | null>(null);
  const features = useMemo(() => fleetFeatures(items, now), [items, now]);

  useEffect(() => { selection.current = onSelect; }, [onSelect]);

  useEffect(() => {
    if (!container.current) return;
    let map: LibreMap | undefined;
    let active = true;
    setReady(false);
    setError(false);
    fitted.current = false;
    applied.current = null;
    centered.current = null;
    try {
      map = new LibreMap({
        container: container.current,
        center: [23.65, -2.9],
        zoom: 5,
        maxZoom,
        renderWorldCopies: false,
        attributionControl: { compact: true },
        style: {
          version: 8,
          sources: {
            base: {
              type: "raster", tiles: [window.location.origin + "/api/admin/tracking/map/tiles/{z}/{x}/{y}.png"],
              tileSize: 256, maxzoom: maxZoom,
              attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>',
            },
            [FLEET_SOURCE]: {
              type: "geojson", data: { type: "FeatureCollection", features: [] },
              cluster: true, clusterMaxZoom: Math.max(0, maxZoom - 2), clusterRadius: 45,
            },
          },
          layers: [
            { id: "base", type: "raster", source: "base" },
            { id: FLEET_CLUSTERS, type: "circle", source: FLEET_SOURCE, filter: ["has", "point_count"],
              paint: { "circle-radius": ["step", ["get", "point_count"], 17, 20, 23, 100, 30],
                "circle-color": "#176b45", "circle-opacity": 0.85, "circle-stroke-color": "#ffffff", "circle-stroke-width": 2 } },
            { id: FLEET_POINTS, type: "circle", source: FLEET_SOURCE, filter: ["!", ["has", "point_count"]],
              paint: { "circle-radius": 7, "circle-color": "#176b45", "circle-stroke-color": "#ffffff", "circle-stroke-width": 2 } },
          ],
        },
      });
      instance.current = map;
      map.addControl(new NavigationControl({ showCompass: false }), "top-right");
      map.addControl(new ScaleControl({ unit: "metric" }), "bottom-left");
      map.on("load", () => { if (active) setReady(true); });
      map.on("error", () => { if (active) setError(true); });
      map.on("click", FLEET_POINTS, event => {
        const id = event.features?.[0]?.properties?.missionId;
        if (typeof id === "string") selection.current(id);
      });
      map.on("click", FLEET_CLUSTERS, async event => {
        const clusterId = Number(event.features?.[0]?.properties?.cluster_id);
        const source = map?.getSource<GeoJSONSource>(FLEET_SOURCE);
        if (!source || !Number.isInteger(clusterId)) return;
        try {
          const zoom = await source.getClusterExpansionZoom(clusterId);
          if (active) map?.easeTo({ center: event.lngLat, zoom: Math.min(maxZoom, zoom) });
        } catch { /* A subsequent snapshot may have removed this cluster. */ }
      });
    } catch {
      setError(true);
    }
    return () => {
      active = false;
      instance.current = null;
      map?.remove();
    };
  }, [maxZoom, generation]);

  function fit() {
    const map = instance.current;
    if (!map || !features.features.length) return;
    const bounds = new LngLatBounds();
    for (const feature of features.features) {
      const [longitude, latitude] = feature.geometry.coordinates;
      bounds.extend([longitude, latitude]);
    }
    map.fitBounds(bounds, { padding: 45, maxZoom: Math.min(maxZoom, 15), duration: 0 });
  }

  useEffect(() => {
    const map = instance.current;
    if (!map || !ready) return;
    const source = map.getSource<GeoJSONSource>(FLEET_SOURCE);
    if (!source) return;
    const key = JSON.stringify(features);
    if (applied.current === key) return;
    applied.current = key;
    try {
      void Promise.resolve(source.setData(features)).catch(() => {
        if (instance.current === map && applied.current === key) { applied.current = null; setError(true); }
      });
    } catch {
      applied.current = null;
      setError(true);
      return;
    }
    if (!fitted.current && features.features.length) {
      fitted.current = true;
      const bounds = new LngLatBounds();
      for (const feature of features.features) {
        const [longitude, latitude] = feature.geometry.coordinates;
        bounds.extend([longitude, latitude]);
      }
      map.fitBounds(bounds, { padding: 45, maxZoom: Math.min(maxZoom, 15), duration: 0 });
    }
  }, [features, ready, maxZoom]);

  useEffect(() => {
    const map = instance.current;
    if (!map || !ready) return;
    if (!selectedId) { centered.current = null; return; }
    if (centered.current === selectedId) return;
    const selected = features.features.find(feature => feature.id === selectedId);
    if (!selected) return;
    centered.current = selectedId;
    const [longitude, latitude] = selected.geometry.coordinates;
    map.jumpTo({ center: [longitude, latitude], zoom: Math.max(map.getZoom(), Math.min(maxZoom, 15)) });
  }, [selectedId, ready, maxZoom, features]);

  return (
    <section className="grid gap-2" aria-label="Cartographie des courses">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{features.features.length} positions GPS récentes</p>
        <Button size="sm" variant="outline" disabled={!ready || !features.features.length} onClick={fit}>Recentrer</Button>
      </div>
      {error && <div role="status" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        Fond cartographique ou moteur graphique indisponible. Le registre reste accessible.
        <Button size="sm" variant="outline" onClick={() => retry(value => value + 1)}>Réessayer la carte</Button>
      </div>}
      <div ref={container} className="h-[420px] min-h-[280px] w-full overflow-hidden rounded-lg border bg-muted" aria-label="Carte interactive des positions disponibles" />
    </section>
  );
}
