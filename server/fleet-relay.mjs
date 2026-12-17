import { io } from "socket.io-client";
import { fleetFrame } from "./fleet-frame.mjs";

const MAX_STREAMS = 50;
const MAX_PER_SESSION = 2;
const FRAME_TIMEOUT = 25_000;
const RETRY_MS = 5_000;

function allowed(admin) {
  return admin?.role === "ADMIN" && (admin.superAdmin === true ||
    Array.isArray(admin.permissions) &&
    ["missions.read", "riders.location.read"].every(permission => admin.permissions.includes(permission)));
}

function reject(response, status) {
  if (!response.destroyed && !response.headersSent) {
    response.writeHead(status, { "Cache-Control": "no-store" });
    response.end();
  }
}

/**
 * One server-side Socket.IO subscription per connected SSE client.
 * Only the opaque, HttpOnly BFF cookie authenticates the browser.
 */
export function createFleetRelay({ base, sessions, cookieName, authenticate }) {
  const namespace = new URL("/tracking", base).href;
  const active = new Map();
  let total = 0;

  return async function relay(request, response, url) {
    if (request.method !== "GET" || url.search) return reject(response, 404);
    if (request.headers["sec-fetch-site"] !== "same-origin" ||
        !request.headers.accept?.split(",").some(value => value.trim() === "text/event-stream")) {
      return reject(response, 403);
    }
    const id = request.headers.cookie?.split(/; */)
      .find(value => value.startsWith(cookieName + "="))?.slice(cookieName.length + 1);
    const session = sessions.get(id);
    const current = () => !!session && sessions.get(id) === session && session.until > Date.now();
    if (!current()) return reject(response, 401);
    if (total >= MAX_STREAMS || (active.get(id) ?? 0) >= MAX_PER_SESSION) return reject(response, 429);

    total++;
    active.set(id, (active.get(id) ?? 0) + 1);
    let socket;
    let timer;
    let closed = false;
    let lastFrame = Date.now();
    let lastHeartbeat = Date.now();
    let subscribed = false;
    let blockedSince = 0;

    function write(chunk) {
      if (response.destroyed || response.writableEnded) return false;
      if (response.writableNeedDrain) {
        if (!blockedSince) blockedSince = Date.now();
        return false;
      }
      blockedSince = response.write(chunk) ? 0 : Date.now();
      return true;
    }

    function close(notify = false) {
      if (closed) return;
      closed = true;
      clearInterval(timer);
      if (socket) {
        socket.removeAllListeners();
        socket.disconnect();
      }
      total--;
      const remaining = (active.get(id) ?? 1) - 1;
      if (remaining) active.set(id, remaining);
      else active.delete(id);
      if (!response.destroyed && !response.writableEnded) {
        if (notify && response.headersSent && !response.writableNeedDrain) response.write("event: unavailable\ndata: {}\n\n");
        response.end();
      }
    }

    response.once("close", () => close());
    response.once("error", () => close());

    try {
      const result = await authenticate(id, session, request.headers["user-agent"] || "Kitunga Admin");
      if (closed) return;
      if (!current() || result.status === 401) {
        reject(response, 401);
        return close();
      }
      if (result.status === 403 || result.status === 200 && !allowed(result.data)) {
        reject(response, 403);
        return close();
      }
      if (result.status !== 200) {
        reject(response, 502);
        return close();
      }

      response.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "private, no-store, no-transform",
        "X-Accel-Buffering": "no",
      });
      response.flushHeaders();
      if (!write("retry: " + RETRY_MS + "\n\n")) return close();

      socket = io(namespace, {
        transports: ["websocket"],
        autoConnect: false,
        reconnection: false,
        forceNew: true,
        timeout: 10_000,
        auth: { token: session.accessToken },
      });
      lastFrame = Date.now();
      socket.on("tracking:ready", () => {
        if (closed || !current()) return close(true);
        if (!subscribed) {
          subscribed = true;
          socket.emit("subscribe:fleet");
        }
      });
      socket.on("tracking:fleet", payload => {
        if (closed || !current() || !subscribed) return close(true);
        try {
          const json = fleetFrame(payload);
          lastFrame = Date.now();
          if (!write("event: snapshot\ndata: " + json + "\n\n")) {
            close();
            response.destroy();
          }
        } catch { close(true); }
      });
      socket.on("tracking:error", () => close(true));
      socket.on("connect_error", () => close(true));
      socket.on("disconnect", () => close(true));
      timer = setInterval(() => {
        const now = Date.now();
        if (response.writableNeedDrain && blockedSince && now - blockedSince >= 5_000) {
          close();
          response.destroy();
          return;
        }
        if (!response.writableNeedDrain) blockedSince = 0;
        if (!current() || now - lastFrame >= FRAME_TIMEOUT) return close(true);
        if (now - lastHeartbeat >= 15_000) {
          lastHeartbeat = now;
          if (!write(": heartbeat\n\n")) { close(); response.destroy(); }
        }
      }, 1000);
      timer.unref();
      socket.connect();
    } catch {
      if (!response.headersSent) reject(response, 502);
      close(true);
    }
  };
}
