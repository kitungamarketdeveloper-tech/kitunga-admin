import test from "node:test";
import assert from "node:assert/strict";
import {createServer} from "vite";
test("Alertes réelles : périmètre, compteurs et prise en charge",async t=>{
 const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}});t.after(()=>vite.close());
 const {totals,allowedSources,canAcknowledge,sourceLink}=await vite.ssrLoadModule("/src/features/alerts/model/live.ts");
 const can=p=>["alerts.read","alerts.acknowledge","missions.read"].includes(p);
 assert.deepEqual(allowedSources(can),["INCIDENT","PICKUP_DELAY","DELIVERY_DELAY"]);
 const gpsCan=p=>can(p)||p==="riders.location.read";
 assert.deepEqual(allowedSources(gpsCan),["INCIDENT","GPS_SIGNAL","GPS_STATIONARY","PICKUP_DELAY","DELIVERY_DELAY"]);
 const missionId="01234567-abcd-4000-8000-123456789abc";
 const gps={source:"GPS_SIGNAL",status:"OPEN",sourceId:"episode",missionId};
 assert.equal(canAcknowledge(gps,can),false);
 assert.equal(canAcknowledge(gps,gpsCan),true);
 assert.equal(sourceLink(gps),"#/missions/"+missionId);
 const stationary={...gps,source:"GPS_STATIONARY"};
 assert.equal(canAcknowledge(stationary,can),false);
 assert.equal(canAcknowledge(stationary,gpsCan),true);
 assert.equal(sourceLink(stationary),"#/missions/"+missionId);
 assert.equal(canAcknowledge({...stationary,status:"CLOSED"},gpsCan),false);
 assert.equal(sourceLink({...gps,missionId:"invalid"}),"#/supervision");
 for(const source of ["PICKUP_DELAY","DELIVERY_DELAY"]){
  const delay={...gps,source};
  assert.equal(canAcknowledge(delay,can),true);
  assert.equal(canAcknowledge(delay,p=>can(p)&&p!=="missions.read"),false);
  assert.equal(sourceLink(delay),"#/missions/"+missionId);
  assert.equal(sourceLink({...delay,missionId:null}),"#/missions");
 }
 const row={source:"INCIDENT",status:"OPEN",sourceId:"id"};
 assert.equal(canAcknowledge(row,can),true);
 assert.equal(canAcknowledge({...row,status:"ACKNOWLEDGED"},can),false);
 assert.equal(canAcknowledge({...row,source:"DISPUTE"},can),false);
 assert.equal(sourceLink({...row,source:"DISPUTE"}),"#/litiges/id");
 assert.deepEqual(totals([{priority:1,status:"OPEN",count:3},{priority:2,status:"ACKNOWLEDGED",count:2},{priority:1,status:"CLOSED",count:5}]),{active:5,critical:3,open:3,acknowledged:2});
});
