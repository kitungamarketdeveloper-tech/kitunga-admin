/** The browser key is deliberately public to authorized web clients. Never read the Routes key here. */
export function readMapsConfig(env) {
  const browserKey = env.GOOGLE_MAPS_BROWSER_KEY?.trim() || "";
  const mapId = env.GOOGLE_MAPS_MAP_ID?.trim() || "";
  if (!browserKey && !mapId) return { enabled: false };
  if (!/^[A-Za-z0-9_-]{20,200}$/.test(browserKey) || !/^[A-Za-z0-9_-]{4,128}$/.test(mapId) ||
      mapId === "DEMO_MAP_ID") throw new Error("Invalid Google Maps browser key or production map ID");
  return { enabled: true, browserKey, mapId };
}

export function mayReadMaps(admin) {
  return admin?.role === "ADMIN" && (admin.superAdmin === true ||
    Array.isArray(admin.permissions) &&
    ["missions.read", "riders.location.read"].every(permission => admin.permissions.includes(permission)));
}

/** Preserve the original policy when Maps is disabled. No unsafe-inline or unsafe-eval. */
export function mapsCsp(nonce, enabled) {
  const common = "frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'";
  if (!enabled) return `default-src 'self'; style-src 'self' 'nonce-${nonce}'; img-src 'self' https:; ${common}`;
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://maps.googleapis.com https://maps.gstatic.com`,
    `style-src 'self' 'nonce-${nonce}' https://fonts.googleapis.com`,
    "img-src 'self' https: data: blob:",
    "connect-src 'self' https://*.googleapis.com https://*.gstatic.com https://*.google.com data: blob:",
    "font-src 'self' https://fonts.gstatic.com",
    "worker-src 'self' blob:",
    "frame-src https://*.google.com",
    common,
  ].join("; ");
}

export function mapsHtml(html, nonce, enabled) {
  const head = `<head><meta name="style-nonce" content="${nonce}">`;
  if (!enabled) return html.replace("<head>", head);
  // Only modify trusted, compiled HTML. Seed Google Maps' nonce discovery.
  return html.replace("<head>", head + `<style nonce="${nonce}"></style>`)
    .replace(/<script\b(?![^>]*\bnonce=)/g, `<script nonce="${nonce}"`);
}
