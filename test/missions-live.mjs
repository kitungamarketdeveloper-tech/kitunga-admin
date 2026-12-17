import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
test("Missions réelles : droits métier et liens", async t => {
 const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true } });
 t.after(() => vite.close());
 const { revocable, canResolve, isMissionId, findMissionId } = await vite.ssrLoadModule("/src/features/missions/model/live.ts");
 const { missionReference } = await vite.ssrLoadModule("/src/app/navigation/routes.ts");
 const id = "01234567-abcd-4000-8000-123456789abc";
 assert.equal(missionReference("#/missions/" + id), id);
 assert.equal(missionReference("#/missions/KT00000001"), "KT00000001");
 assert.ok(isMissionId(id));
 assert.equal(findMissionId([{ orders: [{ reference: "KT00000001", mission: { id } }] }], "KT00000001"), id);
 assert.equal(revocable("AT_PICKUP"), true);
 assert.equal(revocable("PICKUP_ACKNOWLEDGED"), false);
 assert.equal(canResolve({ kind: "OTP_LOCKED", resolvedAt: null }), false);
 assert.equal(canResolve({ kind: "GPS", resolvedAt: null }), true);
});
