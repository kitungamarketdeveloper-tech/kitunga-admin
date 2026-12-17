import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { probeConfig,runFleetProbe } from "../scripts/check-supervision-load.mjs";

const cookie="kitunga="+"a".repeat(64);
const config={KITUNGA_STAGING_URL:"https://recette.example.test",KITUNGA_STAGING_CONFIRM:"https://recette.example.test",
 KITUNGA_LOAD_CONFIRM:"ISOLATED_STAGING_ONLY",KITUNGA_LOAD_COOKIES:JSON.stringify([cookie]),KITUNGA_LOAD_SECONDS:"30"};

test("Load probe requires explicit isolated target and bounded distinct sessions",()=>{
 assert.equal(probeConfig(config).durationMs,30000);
 for(const overrides of [{KITUNGA_LOAD_CONFIRM:""},{KITUNGA_STAGING_CONFIRM:"other"},
  {KITUNGA_LOAD_COOKIES:JSON.stringify([cookie,cookie])},{KITUNGA_LOAD_SECONDS:"121"},
  {KITUNGA_LOAD_SECONDS:"29"},{KITUNGA_LOAD_COOKIES:"invalid"}]) assert.throws(()=>probeConfig({...config,...overrides}));
});

test("Probe reports SSE frames and summary latency without leaking session data",async t=>{
 let malformed=false;
 const server=createServer((req,res)=>{
  assert.equal(req.headers.cookie,cookie);
  if(req.url==="/api/admin/tracking/live"){
   res.writeHead(200,{"Content-Type":"text/event-stream"});
   const frame=()=>res.write("event: snapshot\ndata: "+JSON.stringify({asOf:new Date().toISOString(),items:[],nextAfter:null})+"\n\n");
   frame(); const timer=setInterval(frame,25);res.on("close",()=>clearInterval(timer));return;
  }
  if(req.url==="/api/admin/tracking/fleet/summary"){
   return res.end(JSON.stringify({asOf:new Date().toISOString(),total:malformed?1:0,live:0,stale:0,missing:0,notExpected:0,attention:0,zones:[]}));
  }
  res.writeHead(404);res.end();
 });
 server.listen(0,"127.0.0.1");await once(server,"listening");
 t.after(()=>{server.closeAllConnections();return new Promise(resolve=>server.close(resolve));});
 const opts={origin:"http://127.0.0.1:"+server.address().port,cookies:[cookie],durationMs:400,pollMs:50};
 const result=await runFleetProbe(opts);
 assert.equal(result.passed,true);
 assert.ok(result.snapshots>=2);
 assert.ok(result.summaryReads>=1);
 assert.equal(result.summaryErrors,0);
 assert.ok(!JSON.stringify(result).includes(cookie));
 malformed=true;
 const bad=await runFleetProbe(opts);
 assert.equal(bad.passed,false);
 assert.ok(bad.summaryErrors>0);
});
