import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

test("Google Maps: route polyline, freshness and mission binding", async t => {
  const vite = await createServer({ configFile:false,server:{middlewareMode:true,hmr:false,ws:false},optimizeDeps:{noDiscovery:true} });
  t.after(()=>vite.close());
  const { decodePolyline, activeRoute, routeTarget } = await vite.ssrLoadModule("/src/features/supervision/model/route.ts");
  const { mapPoints } = await vite.ssrLoadModule("/src/features/supervision/model/map.ts");
  const encoded = "_p~iF~ps|U_ulLnnqC_mqNvxq`@";
  assert.deepEqual(decodePolyline(encoded),[{lat:38.5,lng:-120.2},{lat:40.7,lng:-120.95},{lat:43.252,lng:-126.453}]);
  for (const invalid of ["", "_", "??", "???????????????????????????????????????????~", "<script>", "~~~~~~??","?".repeat(100_001)]) assert.equal(decodePolyline(invalid),null);
  const now = Date.parse("2026-12-17T10:00:00Z");
  const time = new Date(now).toISOString();
  const mission = { id:"m",reference:"KTM001",status:"IN_TRANSIT",locationStatus:"LIVE",location:{latitude:-4.3,longitude:15.3,accuracy:8,observedAt:time,receivedAt:time} };
  const result = { status:"AVAILABLE",missionId:"m",targetType:"DELIVERY",originObservedAt:time,route:{
    provider:"GOOGLE_ROUTES",travelMode:"DRIVE",roadDistanceMeters:1000,durationSeconds:60,encodedPolyline:encoded,calculatedAt:time,estimatedArrivalAt:new Date(now+60_000).toISOString()
  } };
  assert.equal(activeRoute(result,mission,now).path.length,3);
  assert.equal(activeRoute(result,{...mission,id:"other"},now),undefined);
  assert.equal(activeRoute(result,{...mission,status:"EN_ROUTE_PICKUP"},now),undefined);
  assert.equal(activeRoute(result,{...mission,locationStatus:"STALE"},now),undefined);
  const later = now + 120_000;
  assert.equal(activeRoute(result,{...mission,location:{...mission.location,observedAt:new Date(later).toISOString(),receivedAt:new Date(later).toISOString()}},later),undefined);
  assert.equal(routeTarget("AWAITING_OTP"),null);
  assert.equal(routeTarget("EN_ROUTE_PICKUP"),"PICKUP");
  assert.deepEqual(mapPoints([mission,{...mission,id:"stale",locationStatus:"STALE"}],now),[{id:"m",title:"KTM001",position:{lat:-4.3,lng:15.3}}]);
  assert.deepEqual(mapPoints([mission],now+60_001),[]);
});
