import test from "node:test";
import assert from "node:assert/strict";
import { readMapsConfig, mapsCsp, mapsHtml, mayReadMaps } from "../google-maps-config.mjs";

test("Google Maps browser configuration never exposes server key and enforces paired configuration",()=>{
  const env = { GOOGLE_ROUTES_API_KEY:"server-secret" };
  assert.deepEqual(readMapsConfig(env),{enabled:false});
  const key = "browser-test-key-123456789";
  assert.throws(()=>readMapsConfig({...env,GOOGLE_MAPS_BROWSER_KEY:key}));
  assert.throws(()=>readMapsConfig({...env,GOOGLE_MAPS_BROWSER_KEY:key,GOOGLE_MAPS_MAP_ID:"DEMO_MAP_ID"}));
  assert.deepEqual(readMapsConfig({...env,GOOGLE_MAPS_BROWSER_KEY:key,GOOGLE_MAPS_MAP_ID:"prod1234"}),{enabled:true,browserKey:key,mapId:"prod1234"});
  assert.equal(mayReadMaps({role:"RIDER",superAdmin:true}),false);
  assert.equal(mayReadMaps({role:"ADMIN",permissions:["missions.read"]}),false);
  assert.equal(mayReadMaps({role:"ADMIN",permissions:["missions.read","riders.location.read"]}),true);
});
test("Nonce CSP is conditional and keeps the original security rules",()=>{
  const off=mapsCsp("testnonce",false),on=mapsCsp("testnonce",true);
  assert.ok(!off.includes("googleapis"));
  assert.match(on,/script-src 'self' 'nonce-testnonce' 'strict-dynamic'/);
  assert.match(on,/frame-ancestors 'none'/);
  assert.ok(!on.includes("unsafe-inline")&&!on.includes("unsafe-eval"));
  const html='<html><head><script type="module" src="/assets/index.js"></script></head></html>';
  assert.match(mapsHtml(html,"testnonce",true),/<script nonce="testnonce" type="module"/);
  assert.match(mapsHtml(html,"testnonce",true),/<style nonce="testnonce"><\/style>/);
  assert.ok(!mapsHtml(html,"testnonce",false).includes('script nonce='));
});
