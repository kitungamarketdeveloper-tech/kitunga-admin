import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

test("Supervision : expiration et validité des positions GPS", async t => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const { fresh } = await vite.ssrLoadModule("/src/features/supervision/model/fleet.ts");
  const now = Date.parse("2026-12-17T10:00:00Z");
  const location = { latitude: -4.3, longitude: 15.3, observedAt: new Date(now).toISOString(), receivedAt: new Date(now).toISOString(), accuracy: 10 };
  const mission = { location, locationStatus: "LIVE" };
  assert.equal(fresh(mission, now), true);
  assert.equal(fresh(mission, now + 60_000), true);
  assert.equal(fresh(mission, now + 60_001), false);
  assert.equal(fresh({ ...mission, locationStatus: "STALE" }, now), false);
  assert.equal(fresh({ ...mission, location: null }, now), false);
  for (const invalid of [
    { latitude: 91 }, { longitude: Infinity }, { receivedAt: "invalid" },
    { observedAt: new Date(now - 60_001).toISOString() },
    { receivedAt: new Date(now - 60_001).toISOString() },
    { receivedAt: new Date(now + 1).toISOString() },
    { observedAt: new Date(now + 15_001).toISOString() },
  ]) assert.equal(fresh({ ...mission, location: { ...location, ...invalid } }, now), false);
});
