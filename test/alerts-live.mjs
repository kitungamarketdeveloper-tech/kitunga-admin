import test from "node:test";
import assert from "node:assert/strict";
import {createServer} from "vite";
test("Alertes réelles : périmètre, compteurs et prise en charge",async t=>{
 const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}});t.after(()=>vite.close());
 const {totals,allowedSources,canAcknowledge,sourceLink}=await vite.ssrLoadModule("/src/features/alerts/model/live.ts");
 const can=p=>["alerts.read","alerts.acknowledge","missions.read"].includes(p);
 assert.deepEqual(allowedSources(can),["INCIDENT"]);
 const row={source:"INCIDENT",status:"OPEN",sourceId:"id"};
 assert.equal(canAcknowledge(row,can),true);
 assert.equal(canAcknowledge({...row,status:"ACKNOWLEDGED"},can),false);
 assert.equal(canAcknowledge({...row,source:"DISPUTE"},can),false);
 assert.equal(sourceLink({...row,source:"DISPUTE"}),"#/litiges/id");
 assert.deepEqual(totals([{priority:1,status:"OPEN",count:3},{priority:2,status:"ACKNOWLEDGED",count:2},{priority:1,status:"CLOSED",count:5}]),{active:5,critical:3,open:3,acknowledged:2});
});
