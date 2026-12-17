import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

test("Historique GPS: validation, ordre, pagination et séparation des interruptions", async t => {
  const vite = await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false},optimizeDeps:{noDiscovery:true}});
  t.after(()=>vite.close());
  const { parseHistoryPage, appendHistory, historySegments, HISTORY_MAX_POINTS } = await vite.ssrLoadModule("/src/features/supervision/model/history.ts");
  const start = Date.parse("2026-12-17T10:00:00Z");
  const raw = (seconds, latitude = -4.3) => {
    const time = new Date(start + seconds * 1000).toISOString();
    return {latitude,longitude:15.3,accuracy:10,observedAt:time,receivedAt:time,approximate:false};
  };
  const points = [raw(320,-4.34),raw(300,-4.33),raw(60,-4.32),raw(0,-4.31)];
  const page = parseHistoryPage({items:points,nextBefore:null});
  assert.deepEqual(historySegments(page.items),[
    [{lat:-4.31,lng:15.3},{lat:-4.32,lng:15.3}],
    [{lat:-4.33,lng:15.3},{lat:-4.34,lng:15.3}],
  ]);
  assert.deepEqual(historySegments(page.items.slice(0,1)),[]);
  assert.deepEqual(parseHistoryPage({items:[],nextBefore:null}).items,[]);
  for (const invalid of [
    {items:[raw(0),raw(60)],nextBefore:null},
    {items:[raw(60),raw(60)],nextBefore:null},
    {items:[{...raw(60),approximate:true}],nextBefore:null},
    {items:[{...raw(60),accuracy:-1}],nextBefore:null},
    {items:[raw(60,91)],nextBefore:null},
    {items:[raw(60)],nextBefore:raw(60).observedAt},
    {items:[{...raw(60),receivedAt:"bad"}],nextBefore:null},
  ]) assert.throws(()=>parseHistoryPage(invalid));
  const firstRaw = Array.from({length:500},(_,i)=>raw(2000-i));
  const first = parseHistoryPage({items:firstRaw,nextBefore:firstRaw.at(-1).observedAt});
  const next = parseHistoryPage({items:[raw(1500)],nextBefore:null},first.nextBefore);
  assert.equal(appendHistory(first,next).items.length,501);
  assert.throws(()=>parseHistoryPage({items:[firstRaw.at(-1)],nextBefore:null},first.nextBefore));
  assert.throws(()=>appendHistory(first,{items:[first.items.at(-1)],nextBefore:null}));
  assert.throws(()=>appendHistory({items:Array(HISTORY_MAX_POINTS).fill(first.items[0]),nextBefore:first.nextBefore},next));
});
