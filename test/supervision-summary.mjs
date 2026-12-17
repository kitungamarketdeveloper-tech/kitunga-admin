import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
test("Fleet summary validates exhaustive zone counts and expires old aggregates", async t => {
  const vite = await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false},optimizeDeps:{noDiscovery:true}});
  t.after(()=>vite.close());
  const { parseFleetSummary, currentFleetSummary }=await vite.ssrLoadModule("/src/features/supervision/model/summary.ts");
  const now=Date.parse("2026-12-17T10:00:00Z");
  const asOf=new Date(now).toISOString();
  const zone={zone:"KIN",total:1200,live:1000,stale:50,missing:50,notExpected:100,attention:100};
  const {zone:_,...counts}=zone;
  const summary={...counts,asOf,zones:[zone]};
  assert.deepEqual(parseFleetSummary(summary),summary);
  assert.equal(currentFleetSummary(summary,now),summary);
  assert.equal(currentFleetSummary(summary,now+60_000),undefined);
  assert.equal(currentFleetSummary(summary,now-15_001),undefined);
  for(const invalid of [{...summary,total:1199},{...summary,attention:99},{...summary,zones:[]},{...summary,zones:[zone,zone]},{...summary,asOf:"bad"},{...summary,live:-1}]) assert.throws(()=>parseFleetSummary(invalid));
  assert.equal(parseFleetSummary({asOf,total:0,live:0,stale:0,missing:0,notExpected:0,attention:0,zones:[]}).total,0);
});
