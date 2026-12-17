import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

test("Cartographie : GeoJSON local, coordonnées longitude/latitude et suppression des points périmés", async t => {
  const vite = await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false},optimizeDeps:{noDiscovery:true}});
  t.after(()=>vite.close());
  const { fleetFeatures } = await vite.ssrLoadModule("/src/features/supervision/model/map.ts");
  const now=Date.parse("2026-12-17T10:00:00Z");
  const time=new Date(now).toISOString();
  const mission={id:"mission-1",reference:"KTM12345",riderId:"rider-secret",locationStatus:"LIVE",
    location:{latitude:-4.3,longitude:15.3,accuracy:10,observedAt:time,receivedAt:time}};
  const result=fleetFeatures([mission,{...mission,id:"stale",locationStatus:"STALE"},{...mission,id:"polar",location:{...mission.location,latitude:89}}],now);
  assert.deepEqual(result,{type:"FeatureCollection",features:[{type:"Feature",id:"mission-1",properties:{missionId:"mission-1"},geometry:{type:"Point",coordinates:[15.3,-4.3]}}]});
  assert.equal(fleetFeatures([mission],now+60_001).features.length,0);
  assert.equal(fleetFeatures([] ,now).features.length,0);
});
