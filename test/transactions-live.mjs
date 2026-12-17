import test from "node:test";
import assert from "node:assert/strict";
import {createServer} from "vite";
test("Contrôles financiers et rapprochement",async t=>{
 const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}});t.after(()=>vite.close());
 const {mayDispatch,mayCancel,mayRefund,money,parseStatement}=await vite.ssrLoadModule("/src/features/transactions/model/live.ts");
 const d={kind:"REFUND",state:"RESERVED",requestedBy:"one"};
 assert.equal(mayDispatch(d,"one",true),false);assert.equal(mayDispatch(d,"two",true),true);assert.equal(mayDispatch({...d,state:"UNKNOWN"},"two",true),false);
 assert.equal(mayCancel({...d,state:"PENDING"},true),false);assert.equal(mayRefund({state:"CAPTURED",providerReference:"p",journalId:"j"},true),false);
 assert.equal(money("123456","USD"),"1\u202f234,56 USD");
 const s={provider:"flexpaie",currency:"USD",complete:false,sourceReference:"test",periodStart:"2020-01-01T00:00:00Z",periodEnd:"2020-01-02T00:00:00Z",lines:[{direction:"IN",providerReference:"abc",amount:"100",occurredAt:"2020-01-01T12:00:00Z"}]};
 assert.equal(parseStatement(JSON.stringify(s)).lines.length,1);
 assert.throws(()=>parseStatement(JSON.stringify({...s,lines:[...s.lines,...s.lines]})));
 assert.throws(()=>parseStatement(JSON.stringify({...s,lines:[{...s.lines[0],amount:"1.00"}]})));
});
