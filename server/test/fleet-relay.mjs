import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { Server } from "socket.io";
import { fleetFrame } from "../fleet-frame.mjs";
import { authenticatedRequest } from "../authenticated-request.mjs";

const missionId = "01234567-abcd-4000-8000-123456789abc";
const riderId = "12345678-abcd-4000-8000-123456789abc";
const orderId = "23456789-abcd-4000-8000-123456789abc";

function frame() {
  const now = new Date().toISOString();
  return { asOf: now, nextAfter: null, items: [{
    id: missionId, riderId, orderId, reference: "KTM12345", status: "IN_TRANSIT",
    zoneCode: "KIN", assignedAt: now, locationStatus: "LIVE", lastObservedAt: now,
    location: { latitude: -4.32, longitude: 15.31, accuracy: 10, observedAt: now,
      receivedAt: now, approximate: false },
  }] };
}

test("Fleet frames expose only the documented contract", () => {
  const input = frame();
  input.accessToken = "do-not-relay";
  input.items[0].customer = { phone: "private" };
  input.items[0].location.secret = "private";
  const output = fleetFrame(input);
  assert.ok(!output.includes("do-not-relay"));
  assert.ok(!output.includes("private"));
  assert.equal(JSON.parse(output).items[0].id, missionId);
  assert.throws(() => fleetFrame({ ...frame(), nextAfter: missionId }));
  assert.throws(() => fleetFrame({ ...frame(), items: [input.items[0], input.items[0]] }));
  assert.throws(() => fleetFrame({ ...frame(), items: [{ ...input.items[0], locationStatus: "STALE" }] }));
  assert.throws(() => fleetFrame({ ...frame(), items: [{ ...input.items[0], location: { ...input.items[0].location, latitude: 91 } }] }));
});

test("Concurrent HTTP and relay calls rotate the same session only once", async () => {
  const session = { accessToken: "old", refreshToken: "old-refresh" };
  let calls = 0;
  const options = {
    session,
    run: async token => ({ status: token === "new" ? 200 : 401, data: null }),
    refresh: async token => {
      assert.equal(token, "old-refresh");
      calls++;
      await delay(20);
      return { status: 200, data: { accessToken: "new", refreshToken: "new-refresh" } };
    },
    invalidate: () => assert.fail("unexpected invalidation"),
  };
  const results = await Promise.all([authenticatedRequest(options), authenticatedRequest(options)]);
  assert.equal(calls, 1);
  assert.deepEqual(results.map(result => result.status), [200, 200]);
  assert.equal(session.refreshToken, "new-refresh");
});

test("Real HTTP BFF and Socket.IO relay preserve authentication and terminate on logout", { timeout: 20_000 }, async t => {
  let rights = ["missions.read", "riders.location.read"];
  let refreshes = 0;
  let opened = 0;
  let disconnected = 0;
  const tokens = [];
  const upstream = createServer((req, res) => {
    res.setHeader("Content-Type", "application/json");
    if (req.url === "/api/v1/auth/admin/mfa/verify") {
      return res.end(JSON.stringify({ accessToken: "expired", refreshToken: "refresh-secret" }));
    }
    if (req.url === "/api/v1/auth/admin/refresh") {
      refreshes++;
      return res.end(JSON.stringify({ accessToken: "active-access", refreshToken: "rotated-secret" }));
    }
    if (req.url === "/api/v1/auth/admin/logout") {
      res.writeHead(204);
      return res.end();
    }
    if (req.url === "/api/v1/auth/admin/me") {
      if (req.headers.authorization !== "Bearer active-access") {
        res.writeHead(401);
        return res.end();
      }
      return res.end(JSON.stringify({ role: "ADMIN", superAdmin: false, permissions: rights }));
    }
    res.writeHead(404);
    res.end();
  });
  const sockets = new Server(upstream, { transports: ["websocket"] });
  sockets.of("/tracking").on("connection", socket => {
    opened++;
    tokens.push(socket.handshake.auth.token);
    socket.on("disconnect", () => disconnected++);
    socket.on("subscribe:fleet", () => socket.emit("tracking:fleet", frame()));
    socket.emit("tracking:ready", { intervalMs: 10000 });
  });
  upstream.listen(0, "127.0.0.1");
  await once(upstream, "listening");
  const reserve = createServer();
  reserve.listen(0, "127.0.0.1");
  await once(reserve, "listening");
  const port = reserve.address().port;
  await new Promise(resolve => reserve.close(resolve));
  const child = spawn(process.execPath, ["server.mjs"], {
    cwd: fileURLToPath(new URL("../../", import.meta.url)),
    env: { ...process.env, NODE_ENV: "production", PORT: String(port),
      API_BASE: "http://127.0.0.1:" + upstream.address().port + "/api/v1" },
    stdio: ["ignore", "ignore", "pipe"],
  });
  let stderr = "";
  child.stderr.on("data", chunk => { stderr += chunk.toString(); });
  t.after(async () => {
    child.kill();
    await new Promise(resolve => sockets.close(resolve));
  });
  const base = "http://127.0.0.1:" + port;
  let ready = false;
  for (let n = 0; n < 100; n++) {
    try { ready = (await fetch(base + "/health/live")).ok; if (ready) break; }
    catch {}
    await delay(30);
  }
  assert.ok(ready, stderr);
  const streamUrl = base + "/api/admin/tracking/live";
  const headers = { accept: "text/event-stream", "sec-fetch-site": "same-origin" };
  assert.equal((await fetch(streamUrl, { headers })).status, 401);
  assert.equal((await fetch(streamUrl, { headers: { ...headers, "sec-fetch-site": "cross-site" } })).status, 403);
  const login = await fetch(base + "/api/auth/admin/mfa/verify", {
    method: "POST", headers: { "X-Kitunga": "admin" }, body: "{}",
  });
  assert.equal(login.status, 204);
  const cookie = login.headers.get("set-cookie").split(";")[0];
  assert.ok(!cookie.includes("refresh-secret"));
  const authHeaders = { ...headers, cookie };
  rights = ["missions.read"];
  assert.equal((await fetch(streamUrl, { headers: authHeaders })).status, 403);
  assert.equal(opened, 0);
  rights = ["missions.read", "riders.location.read"];
  assert.equal((await fetch(streamUrl + "?token=bad", { headers: authHeaders })).status, 404);
  const response = await fetch(streamUrl, { headers: authHeaders, signal: AbortSignal.timeout(10_000) });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /^text\/event-stream/);
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.equal(response.headers.get("x-accel-buffering"), "no");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let message = "";
  while (!message.includes("event: snapshot\n") || !message.includes('"nextAfter":null}\n\n')) {
    const part = await reader.read();
    assert.equal(part.done, false);
    message += decoder.decode(part.value, { stream: true });
  }
  assert.match(message, /"reference":"KTM12345"/);
  assert.ok(!message.includes("active-access") && !message.includes("rotated-secret"));
  assert.deepEqual(tokens, ["active-access"]);
  assert.equal(refreshes, 1);
  const logout = await fetch(base + "/api/auth/admin/logout", {
    method: "POST", headers: { "X-Kitunga": "admin", cookie }, body: "{}",
  });
  assert.equal(logout.status, 204);
  for (;;) {
    const part = await reader.read();
    if (part.done) break;
    message += decoder.decode(part.value, { stream: true });
  }
  assert.match(message, /event: unavailable/);
  for (let n = 0; n < 50 && !disconnected; n++) await delay(20);
  assert.equal(disconnected, 1);
  assert.equal((await fetch(streamUrl, { headers: authHeaders })).status, 401);
});
