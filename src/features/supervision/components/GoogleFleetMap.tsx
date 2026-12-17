import { useEffect, useMemo, useRef, useState } from "react";
import { loadGoogleMaps, onMapsAuthFailure } from "../api/googleMaps";
import { mapPoints, type EnabledMapConfig } from "../model/map";
import type { FleetMission } from "../model/fleet";
import type { MapPoint } from "../model/route";
import { Button } from "../../../shared/ui/button";

type Props = {
  config: EnabledMapConfig;
  items: FleetMission[];
  now: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onReady: (ready: boolean) => void;
  routePath?: MapPoint[];
  historyPaths: MapPoint[][];
  replayPoint?: MapPoint;
};

type Marker = {
  element: google.maps.marker.AdvancedMarkerElement;
  listener: google.maps.MapsEventListener;
  position: MapPoint;
};
type Instance = {
  map: google.maps.Map;
  markers: google.maps.MarkerLibrary;
  line: google.maps.Polyline;
  points: Map<string, Marker>;
  historyLines: google.maps.Polyline[];
  replayMarker?: google.maps.marker.AdvancedMarkerElement;
};

function removeMarker(marker: Marker) {
  marker.listener.remove();
  marker.element.map = null;
}
function fit(instance: Instance) {
  if (!instance.points.size) return;
  const bounds = new google.maps.LatLngBounds();
  for (const marker of instance.points.values()) bounds.extend(marker.position);
  if (instance.points.size === 1) {
    instance.map.setCenter(bounds.getCenter());
    instance.map.setZoom(15);
  } else instance.map.fitBounds(bounds, 48);
}

export function GoogleFleetMap({ config, items, now, selectedId, onSelect, onReady, routePath, historyPaths, replayPoint }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const select = useRef(onSelect);
  const [instance, setInstance] = useState<Instance | null>(null);
  const [error, setError] = useState(false);
  const [generation, retry] = useState(0);
  const fitted = useRef(false);
  const centered = useRef<string | null>(null);
  const points = useMemo(() => mapPoints(items, now), [items, now]);

  useEffect(() => { select.current = onSelect; }, [onSelect]);

  useEffect(() => {
    let active = true;
    let current: Instance | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let idle: google.maps.MapsEventListener | undefined;
    const element = container.current;
    if (!element) return;
    setError(false);
    setInstance(null);
    onReady(false);
    fitted.current = false;
    centered.current = null;

    function disposeMap() {
      if (timer !== undefined) clearTimeout(timer);
      idle?.remove();
      if (current) {
        for (const marker of current.points.values()) removeMarker(marker);
        current.points.clear();
        current.line.setMap(null);
        for (const line of current.historyLines) line.setMap(null);
        current.historyLines = [];
        if (current.replayMarker) current.replayMarker.map = null;
        google.maps.event.clearInstanceListeners(current.map);
        current = undefined;
      }
      element?.replaceChildren();
    }
    function fail() {
      if (!active) return;
      active = false;
      disposeMap();
      setInstance(null);
      setError(true);
      onReady(false);
    }
    const unsubscribe = onMapsAuthFailure(fail);
    timer = setTimeout(fail, 20_000);
    void loadGoogleMaps(config).then(({ maps, markers }) => {
      if (!active) return;
      const map = new maps.Map(element, {
        center: { lat: -2.9, lng: 23.65 },
        zoom: 5, mapId: config.mapId,
        mapTypeControl: false, streetViewControl: false,
        fullscreenControl: true, gestureHandling: "cooperative",
      });
      const line = new maps.Polyline({
        strokeColor: "#2563eb", strokeOpacity: 0.9, strokeWeight: 5, clickable: false,
      });
      current = { map, markers, line, points: new Map(), historyLines: [] };
      idle = map.addListener("idle", () => {
        if (!active || !current) return;
        if (timer !== undefined) clearTimeout(timer);
        idle?.remove();
        setInstance(current);
        onReady(true);
      });
    }).catch(fail);

    return () => {
      active = false;
      unsubscribe();
      disposeMap();
      onReady(false);
    };
  }, [config.browserKey, config.mapId, generation, onReady]);

  useEffect(() => {
    if (!instance) return;
    const wanted = new Set(points.map(point => point.id));
    for (const [id, marker] of instance.points) {
      if (!wanted.has(id)) {
        removeMarker(marker);
        instance.points.delete(id);
      }
    }
    for (const point of points) {
      const existing = instance.points.get(point.id);
      if (existing) {
        if (existing.position.lat !== point.position.lat || existing.position.lng !== point.position.lng) {
          existing.element.position = point.position;
          existing.position = point.position;
        }
        existing.element.title = point.title;
        existing.element.zIndex = point.id === selectedId ? 1000 : 1;
      } else {
        const element = new instance.markers.AdvancedMarkerElement({
          map: instance.map, position: point.position, title: point.title,
          zIndex: point.id === selectedId ? 1000 : 1,
        });
        const listener = element.addListener("click", () => select.current(point.id));
        instance.points.set(point.id, { element, listener, position: point.position });
      }
    }
    if (!fitted.current && instance.points.size) {
      fitted.current = true;
      fit(instance);
    }
    if (!selectedId) centered.current = null;
    else if (centered.current !== selectedId) {
      const marker = instance.points.get(selectedId);
      if (marker) {
        centered.current = selectedId;
        instance.map.panTo(marker.position);
        if ((instance.map.getZoom() ?? 0) < 15) instance.map.setZoom(15);
      }
    }
  }, [instance, points, selectedId]);

  useEffect(() => {
    if (!instance) return;
    instance.line.setPath(routePath ?? []);
    instance.line.setMap(routePath?.length ? instance.map : null);
    if (routePath?.length) {
      const bounds = new google.maps.LatLngBounds();
      for (const point of routePath) bounds.extend(point);
      instance.map.fitBounds(bounds, 48);
    }
    return () => { instance.line.setMap(null); };
  }, [instance, routePath]);

  useEffect(() => {
    if (!instance) return;
    const lines = historyPaths.map(path => new google.maps.Polyline({ map: instance.map, path, strokeColor: "#15803d", strokeOpacity: 0.9, strokeWeight: 4, clickable: false }));
    instance.historyLines = lines;
    if (lines.length && !instance.points.size) {
      const bounds = new google.maps.LatLngBounds();
      for (const path of historyPaths) for (const point of path) bounds.extend(point);
      instance.map.fitBounds(bounds, 48);
    }
    return () => { for (const line of lines) line.setMap(null); instance.historyLines = []; };
  }, [instance, historyPaths]);

  useEffect(() => {
    if (!instance) return;
    if (!replayPoint) {
      if (instance.replayMarker) instance.replayMarker.map = null;
      return;
    }
    if (!instance.replayMarker) {
      const pin = new instance.markers.PinElement({ background: "#b45309", borderColor: "#78350f", glyphColor: "#fff" });
      instance.replayMarker = new instance.markers.AdvancedMarkerElement({
        position: replayPoint, map: instance.map, title: "Relecture GPS (historique)", zIndex: 2000, content: pin.element,
      });
    } else {
      instance.replayMarker.position = replayPoint;
      instance.replayMarker.map = instance.map;
    }
    return () => { if (instance.replayMarker) instance.replayMarker.map = null; };
  }, [instance, replayPoint]);

  return (
    <section className="grid gap-2" aria-label="Carte Google Maps des livraisons">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <p className="text-sm text-muted-foreground">{points.length} positions GPS récentes</p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" disabled={!instance || !points.length} onClick={() => { if (instance) fit(instance); }}>Recentrer</Button>
          {historyPaths.length > 0 && <Button size="sm" variant="outline" disabled={!instance} onClick={() => {
            if (!instance) return;
            const bounds = new google.maps.LatLngBounds();
            for (const path of historyPaths) for (const point of path) bounds.extend(point);
            instance.map.fitBounds(bounds, 48);
          }}>Cadrer le parcours GPS</Button>}
        </div>
      </div>
      {(!!routePath?.length || historyPaths.length > 0) && <div className="flex flex-wrap gap-4 text-xs">
        {!!routePath?.length && <span className="flex items-center gap-2"><span className="h-1 w-5 bg-blue-600" />Itinéraire prévu (Google)</span>}
        {historyPaths.length > 0 && <span className="flex items-center gap-2"><span className="h-1 w-5 bg-green-700" />Parcours GPS enregistré</span>}
        {replayPoint && <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-amber-700" />Position historique</span>}
      </div>}
      {error ? <div role="alert" className="flex flex-wrap items-center gap-2 text-sm">
        Google Maps indisponible. Vérifiez les clés, la facturation, la connexion et la politique de sécurité.
        <Button size="sm" variant="outline" onClick={() => retry(value => value + 1)}>Réessayer</Button>
      </div> : !instance && <p role="status">Chargement de Google Maps…</p>}
      <div ref={container} className="h-[420px] min-h-[280px] w-full overflow-hidden rounded-lg border bg-muted" aria-label="Positions des missions actives" />
    </section>
  );
}
