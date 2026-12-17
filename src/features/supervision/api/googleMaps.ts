import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import type { EnabledMapConfig } from "../model/map";

let loader: { key: string; promise: Promise<GoogleLibraries> } | undefined;
const authListeners = new Set<() => void>();
type GoogleLibraries = { maps: google.maps.MapsLibrary; markers: google.maps.MarkerLibrary };

export function onMapsAuthFailure(listener: () => void) {
  authListeners.add(listener);
  return () => { authListeners.delete(listener); };
}

export function loadGoogleMaps(config: EnabledMapConfig): Promise<GoogleLibraries> {
  if (loader) {
    if (loader.key !== config.browserKey) return Promise.reject(new Error("Maps configuration changed; reload required"));
    return loader.promise;
  }
  (window as Window & { gm_authFailure?: () => void }).gm_authFailure = () => {
    for (const listener of authListeners) listener();
  };
  setOptions({ key: config.browserKey, v: "quarterly", language: "fr", region: "CD", authReferrerPolicy: "origin" });
  const promise = Promise.all([importLibrary("maps"), importLibrary("marker")]).then(([maps, markers]) => ({
    maps: maps as google.maps.MapsLibrary, markers: markers as google.maps.MarkerLibrary,
  }));
  loader = { key: config.browserKey, promise };
  return promise;
}
