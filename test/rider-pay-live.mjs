import test from "node:test";
import assert from "node:assert/strict";
import {createServer} from "vite";
test("Barèmes, sélection et date de règlement",async t=>{
 const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}});t.after(()=>vite.close());
 const {minor,eligibleSelection,paidAtValid}=await vite.ssrLoadModule("/src/features/rider-pay/model/live.ts");
 assert.equal(minor("12,50"),"1250");assert.equal(minor("0"),null);assert.equal(minor("1.001"),null);
 const row={missionId:"m1",riderId:"r1",currency:"USD",status:"UNPAID",amount:"100",earnedAt:"2020-01-02T00:00:00Z"};
 assert.equal(eligibleSelection([row]),true);assert.equal(eligibleSelection([row,row]),false);
 assert.equal(eligibleSelection([row,{...row,missionId:"m2",currency:"CDF"}]),false);
 assert.equal(eligibleSelection([{...row,status:"PAID"}]),false);
 assert.equal(paidAtValid("2020-01-01T00:00:00Z",[row]),false);
 assert.equal(paidAtValid("2020-01-03T00:00:00Z",[row]),true);
});
