const MAX_TILE_BYTES = 1024 * 1024;
const MAX_PENDING = 64;
const MAX_PER_SESSION = 16;
const GRANT_MS = 120_000;
const PREFIX = "/api/admin/tracking/map";

export function tileBase(raw) {
  if (!raw) return null;
  const url = new URL(raw);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password ||
      url.search || url.hash || !url.hostname) throw new Error("Invalid MAP_TILE_BASE");
  return url.href.replace(/\/+$/, "");
}

export function tileCoordinates(path) {
  const match = /^\/api\/admin\/tracking\/map\/tiles\/(\d{1,2})\/(\d{1,6})\/(\d{1,6})\.png$/.exec(path);
  if (!match) return null;
  const [z, x, y] = match.slice(1).map(Number);
  if (z > 18 || x >= 2 ** z || y >= 2 ** z) return null;
  return { z, x, y };
}

function permitted(admin) {
  return admin?.role === "ADMIN" && (admin.superAdmin === true ||
    Array.isArray(admin.permissions) &&
    ["missions.read", "riders.location.read"].every(permission => admin.permissions.includes(permission)));
}

function reply(response, status, body) {
  if (response.destroyed || response.writableEnded) return;
  response.setHeader("Cache-Control", "private, no-store");
  if (body !== undefined) response.setHeader("Content-Type", "application/json");
  response.writeHead(status);
  response.end(body === undefined ? undefined : JSON.stringify(body));
}

async function readPng(result) {
  if (!result.ok || result.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "image/png") {
    await result.body?.cancel();
    throw new Error("Invalid raster response");
  }
  const length = Number(result.headers.get("content-length") ?? "0");
  if (length > MAX_TILE_BYTES || !result.body) {
    await result.body?.cancel();
    throw new Error("Raster too large");
  }
  const reader = result.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_TILE_BYTES) throw new Error("Raster too large");
      chunks.push(Buffer.from(value));
    }
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error;
  } finally {
    reader.releaseLock();
  }
  const bytes = Buffer.concat(chunks);
  if (bytes.length < 8 || !bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) {
    throw new Error("Invalid PNG signature");
  }
  return bytes;
}

/** A fixed operator-configured raster endpoint, never a user-controlled URL. */
export function createFleetMap({ rawBase, sessions, cookieName, authenticate, requestTile = fetch }) {
  const base = tileBase(rawBase);
  const grants = new WeakMap();
  const pending = new WeakMap();
  const windows = new WeakMap();
  let total = 0;

  return async function mapRequest(request, response, url) {
    if (request.method !== "GET" || url.search) return reply(response, 404);
    if (request.headers["sec-fetch-site"] !== "same-origin") return reply(response, 403);
    const sessionId = request.headers.cookie?.split(/; */)
      .find(value => value.startsWith(cookieName + "="))?.slice(cookieName.length + 1);
    const session = sessions.get(sessionId);
    const current = () => !!session && sessions.get(sessionId) === session && session.until > Date.now();
    if (!current()) return reply(response, 401);

    if (url.pathname === PREFIX + "/config") {
      if (request.headers["x-kitunga"] !== "admin") return reply(response, 403);
      const result = await authenticate(sessionId, session, request.headers["user-agent"] || "Kitunga Admin");
      if (!current() || result.status === 401) return reply(response, 401);
      if (result.status === 403 || result.status === 200 && !permitted(result.data)) {
        grants.delete(session);
        return reply(response, 403);
      }
      if (result.status !== 200) return reply(response, 502);
      if (base) grants.set(session, Date.now() + GRANT_MS);
      return reply(response, 200, { enabled: !!base, maxZoom: 18 });
    }

    const tile = tileCoordinates(url.pathname);
    if (!tile || !base) return reply(response, 404);
    if ((grants.get(session) ?? 0) <= Date.now()) return reply(response, 403);
    if (total >= MAX_PENDING || (pending.get(session) ?? 0) >= MAX_PER_SESSION) return reply(response, 429);
    const now = Date.now();
    let window = windows.get(session);
    if (!window || now - window.start >= 60_000) {
      window = { start: now, count: 0 };
      windows.set(session, window);
    }
    if (window.count >= 300) return reply(response, 429);
    window.count++;
    total++;
    pending.set(session, (pending.get(session) ?? 0) + 1);
    const abort = new AbortController();
    const onClose = () => abort.abort();
    response.once("close", onClose);
    try {
      const raster = await requestTile(base + "/" + tile.z + "/" + tile.x + "/" + tile.y + ".png", {
        redirect: "error",
        signal: AbortSignal.any([abort.signal, AbortSignal.timeout(5000)]),
        headers: { Accept: "image/png" },
      });
      const bytes = await readPng(raster);
      if (!current() || (grants.get(session) ?? 0) <= Date.now()) return reply(response, 403);
      if (response.destroyed || response.writableEnded) return;
      response.writeHead(200, { "Content-Type": "image/png", "Cache-Control": "private, no-store",
        "Content-Length": bytes.length });
      response.end(bytes);
    } catch {
      reply(response, 502);
    } finally {
      response.removeListener("close", onClose);
      total--;
      pending.set(session, (pending.get(session) ?? 1) - 1);
    }
  };
}
