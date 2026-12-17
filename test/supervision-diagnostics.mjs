import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

test("Supervision: GPS coverage, indicative route deviation and stationary patterns", async t => {
  const vite = await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false},optimizeDeps:{noDiscovery:true}});
  t.after(()=>vite.close());
  const { gpsHealth, matchesSignal, fleetDiagnostics, distanceToPath, routeDeviation, stationaryPattern } =
    await vite.ssrLoadModule("/src/features/supervision/model/diagnostics.ts");
  const now = Date.parse("2026-12-17T10:00:00Z");
  const time = ms => new Date(ms).toISOString();
  const mission = {id:"m1",reference:"KTM001",zoneCode:"KIN",status:"IN_TRANSIT",locationStatus:"LIVE",
    location:{latitude:-4.3,longitude:15.3,accuracy:8,observedAt:time(now),receivedAt:time(now)}};
  const stale = {...mission,id:"m2",locationStatus:"STALE",location:null};
  const missing = {...mission,id:"m3",zoneCode:"KOL",locationStatus:"UNAVAILABLE",location:null};
  const assigned = {...missing,id:"m4",status:"ASSIGNED"};
  assert.equal(gpsHealth(mission,now),"live");
  assert.equal(gpsHealth(mission,now+60_001),"stale");
  assert.equal(gpsHealth(stale,now),"stale");
  assert.equal(gpsHealth(missing,now),"missing");
  assert.equal(gpsHealth(assigned,now),"not-expected");
  assert.equal(gpsHealth({...assigned,status:"ACCEPTED"},now),"not-expected");
  assert.equal(matchesSignal(assigned,now,"attention"),false);
  assert.equal(matchesSignal(missing,now,"attention"),true);
  assert.equal(matchesSignal(mission,now,"live"),true);
  assert.deepEqual(fleetDiagnostics([mission,stale,missing,assigned],now),{
    total:4,live:1,stale:1,missing:1,notExpected:1,attention:2,
    zones:[{zone:"KIN",total:2,live:1,attention:1,notExpected:0},{zone:"KOL",total:2,live:0,attention:1,notExpected:1}]
  });
  assert.equal(fleetDiagnostics([],now).total,0);
  const path = [{lat:-4.3,lng:15.29},{lat:-4.3,lng:15.31}];
  assert.ok(distanceToPath({lat:-4.3,lng:15.3},path)<1);
  assert.ok(distanceToPath({lat:-4.303,lng:15.3},path)>330);
  assert.equal(distanceToPath({lat:-4.3,lng:15.3},[]),null);
  assert.equal(distanceToPath({lat:-4.3,lng:15.3},[{lat:-4.3,lng:14},{lat:-4.3,lng:17}]),null);
  const route={originObservedAt:time(now-10_000),path};
  assert.equal(routeDeviation(mission,route,now).possible,false);
  const deviated={...mission,location:{...mission.location,latitude:-4.303}};
  assert.equal(routeDeviation(deviated,route,now).possible,true);
  assert.equal(routeDeviation({...deviated,location:{...deviated.location,accuracy:60}},route,now),null);
  assert.equal(routeDeviation({...deviated,location:{...deviated.location,accuracy:null}},route,now),null);
  assert.equal(routeDeviation(deviated,{...route,originObservedAt:time(now)},now),null);
  assert.equal(routeDeviation({...deviated,status:"AT_PICKUP"},route,now),null);
  assert.equal(routeDeviation(deviated,route,now+60_001),null);
  const sample=(seconds,lat=-4.3,accuracy=8)=>({lat,lng:15.3,accuracy,observedAt:time(now-seconds*1000),receivedAt:time(now-seconds*1000)});
  const points=[sample(0),sample(100),sample(200),sample(300)];
  assert.deepEqual(stationaryPattern(mission,points,now),{durationSeconds:300,samples:4});
  assert.equal(stationaryPattern(mission,points.slice(1),now),null);
  assert.equal(stationaryPattern(mission,[sample(0),sample(100),sample(250),sample(350)],now),null);
  assert.equal(stationaryPattern(mission,[sample(0),sample(100,-4.31),sample(200),sample(300)],now),null);
  assert.equal(stationaryPattern(mission,[sample(0),sample(100,-4.3,26),sample(200),sample(300)],now),null);
  assert.equal(stationaryPattern({...mission,status:"AWAITING_OTP"},points,now),null);
  assert.equal(stationaryPattern(mission,points,now+60_001),null);
});
