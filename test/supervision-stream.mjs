import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
import { configureStore } from "@reduxjs/toolkit";
import { setTimeout as delay } from "node:timers/promises";

class Source extends EventTarget {
  closed = false;
  close() { this.closed = true; }
  snapshot(value) {
    this.dispatchEvent(new MessageEvent("snapshot", { data: JSON.stringify(value) }));
  }
}

const id = "01234567-abcd-4000-8000-123456789abc";
const riderId = "12345678-abcd-4000-8000-123456789abc";
const orderId = "23456789-abcd-4000-8000-123456789abc";
const timestamp = "2026-12-17T10:00:00Z";
function frame() {
  return { asOf: timestamp, nextAfter: null, items: [{
    id, riderId, orderId, reference: "KTM12345", zoneCode: "KIN",
    assignedAt: timestamp, status: "IN_TRANSIT", locationStatus: "LIVE",
    lastObservedAt: timestamp, location: { latitude: -4.3, longitude: 15.3,
      accuracy: 10, observedAt: timestamp, receivedAt: timestamp, approximate: false },
  }] };
}

test("Supervision : validation des instantanés, reconnexion et cycle du cache RTK", async t => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const { parseSnapshot, currentSnapshot } = await vite.ssrLoadModule("/src/features/supervision/model/stream.ts");
  const { connectFleetStream } = await vite.ssrLoadModule("/src/features/supervision/api/fleetStream.ts");

  await t.test("reject malformed, duplicated and inconsistent frames", () => {
    const valid = frame();
    assert.deepEqual(parseSnapshot(JSON.stringify(valid)), valid);
    assert.equal(parseSnapshot("{"), null);
    assert.equal(parseSnapshot(JSON.stringify({ ...valid, nextAfter: id })), null);
    assert.equal(parseSnapshot(JSON.stringify({ ...valid, items: [...valid.items, ...valid.items] })), null);
    for (const patch of [
      { locationStatus: "STALE" },
      { locationStatus: ["LIVE"] },
      { id: "invalid" },
      { location: { ...valid.items[0].location, latitude: 100 } },
      { location: { ...valid.items[0].location, receivedAt: "invalid" } },
    ]) assert.equal(parseSnapshot(JSON.stringify({ ...valid, items: [{ ...valid.items[0], ...patch }] })), null);
    const state = { status: "live", snapshot: valid, receivedAt: 100 };
    assert.equal(currentSnapshot(state, 25_099), valid);
    assert.equal(currentSnapshot(state, 25_100), undefined);
    assert.equal(currentSnapshot({ status: "unavailable", snapshot: null }, 100), undefined);
  });

  await t.test("clear data on error, bound reconnect backoff and discard obsolete events", () => {
    const states = [], sources = [], timers = new Map();
    let clock = 1000, sequence = 0;
    const dispose = connectFleetStream(state => states.push(state), {
      open: () => { const source = new Source(); sources.push(source); return source; },
      now: () => clock,
      schedule: (callback, ms) => { const key = ++sequence; timers.set(key, { callback, ms }); return key; },
      cancel: key => timers.delete(key),
    });
    function advance(ms) {
      assert.equal(timers.size, 1);
      const [key, timer] = [...timers.entries()][0];
      assert.equal(timer.ms, ms);
      timers.delete(key);
      clock += ms;
      timer.callback();
    }
    assert.equal(states.at(-1).status, "connecting");
    sources[0].snapshot(frame());
    assert.equal(states.at(-1).status, "live");
    sources[0].dispatchEvent(new Event("error"));
    assert.deepEqual(states.at(-1), { status: "unavailable", snapshot: null });
    assert.equal(sources[0].closed, true);
    sources[0].snapshot(frame());
    assert.equal(states.at(-1).status, "unavailable");
    advance(5000);
    sources[1].dispatchEvent(new Event("error"));
    advance(10_000);
    sources[2].dispatchEvent(new Event("error"));
    advance(20_000);
    sources[3].dispatchEvent(new Event("error"));
    advance(30_000);
    sources[4].snapshot(frame());
    assert.equal(states.at(-1).status, "live");
    advance(25_000);
    assert.equal(states.at(-1).status, "unavailable");
    advance(5000);
    assert.equal(sources.length, 6);
    dispose();
    assert.ok(sources.every(source => source.closed));
    assert.equal(timers.size, 0);
  });

  await t.test("RTK shares one connection, replaces frames and removes data on logout", async () => {
    const original = globalThis.EventSource;
    const sources = [];
    globalThis.EventSource = class extends Source {
      constructor(url) {
        super();
        assert.equal(url, "/api/admin/tracking/live");
        sources.push(this);
      }
    };
    try {
      const { fleetApi } = await vite.ssrLoadModule("/src/features/supervision/api/fleetApi.ts");
      const store = configureStore({
        reducer: { [fleetApi.reducerPath]: fleetApi.reducer },
        middleware: getDefault => getDefault().concat(fleetApi.middleware),
        devTools: false,
      });
      const first = store.dispatch(fleetApi.endpoints.fleetStream.initiate());
      const second = store.dispatch(fleetApi.endpoints.fleetStream.initiate());
      await Promise.all([first, second]);
      await delay(0);
      assert.equal(sources.length, 1);
      const select = () => fleetApi.endpoints.fleetStream.select()(store.getState()).data;
      sources[0].snapshot(frame());
      assert.equal(select().snapshot.items.length, 1);
      sources[0].snapshot({ ...frame(), items: [] });
      assert.equal(select().snapshot.items.length, 0);
      sources[0].dispatchEvent(new Event("unavailable"));
      assert.deepEqual(select(), { status: "unavailable", snapshot: null });
      first.unsubscribe();
      assert.equal(sources.length, 1);
      store.dispatch(fleetApi.util.resetApiState());
      await delay(0);
      assert.equal(sources[0].closed, true);
      assert.equal(select(), undefined);
      second.unsubscribe();
    } finally {
      globalThis.EventSource = original;
    }
  });
});
