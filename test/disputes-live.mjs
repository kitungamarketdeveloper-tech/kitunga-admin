import test from "node:test";
import assert from "node:assert/strict";
import {createServer} from "vite";
test("Double contrôle et montants distincts",async t=>{
 const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}});t.after(()=>vite.close());
 const {mayApprove,held,money,validReason}=await vite.ssrLoadModule("/src/features/disputes/model/live.ts");
 const d={status:"OPEN",decision:{proposedBy:"one",action:"REFUND_REVIEW",approvedAt:null}};
 assert.equal(mayApprove(d,"one",true),false);assert.equal(mayApprove(d,"two",true),true);
 assert.equal(mayApprove({...d,decision:{...d.decision,action:"RELEASE_VERIFIED"}},"two",true),false);
 assert.equal(mayApprove(d,"two",false),false);
 assert.deepEqual(held([{state:"HELD",currency:"USD",gross:"100",deliveryFee:"20"},{state:"DISPUTED",currency:"CDF",gross:"200",deliveryFee:"50"},{state:"RELEASED",currency:"USD",gross:"1000",deliveryFee:"0"}]),{USD:120n,CDF:250n});
 assert.equal(money("123","USD"),"1,23 USD");assert.equal(validReason("court"),false);
});
