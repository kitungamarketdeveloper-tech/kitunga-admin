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

test("Mission GPS: route estimate is bound to a current observation and expires", async t => {
 const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false},optimizeDeps:{noDiscovery:true}});t.after(()=>vite.close());
 const {currentEstimate}=await vite.ssrLoadModule("/src/features/missions/model/route-estimate.ts");
 const now=Date.parse("2026-12-17T10:00:00Z"),asOf=new Date(now).toISOString();
 const current={mission:{id:"m",status:"IN_TRANSIT"},locationStatus:"LIVE",lastObservedAt:asOf,location:{latitude:-4.3,longitude:15.3}};
 const route={provider:"GOOGLE_ROUTES",roadDistanceMeters:1500,durationSeconds:120,calculatedAt:asOf,estimatedArrivalAt:new Date(now+120000).toISOString()};
 const response={...current,routing:route};
 assert.equal(currentEstimate(current,response,now),route);
 assert.equal(currentEstimate(current,response,now+60000),undefined);
 assert.equal(currentEstimate({...current,lastObservedAt:new Date(now+10000).toISOString()},response,now+10000),undefined);
 assert.equal(currentEstimate({...current,mission:{id:"other",status:"IN_TRANSIT"}},response,now),undefined);
 assert.equal(currentEstimate({...current,locationStatus:"STALE"},response,now),undefined);
 assert.equal(currentEstimate(current,{...response,routing:{...route,roadDistanceMeters:-1}},now),undefined);
});
