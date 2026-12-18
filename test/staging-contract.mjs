import test from "node:test";
import assert from "node:assert/strict";
import {stagingTarget,verifyStaging,checks,isFleetSummary,isMapConfig} from "../scripts/check-staging.mjs";

const cookie="__Host-kitunga="+"a".repeat(64);
const emptyPage={items:[],total:0,page:1,limit:20};
const zone={zone:"KIN",total:4,live:2,stale:1,missing:1,notExpected:0,attention:2};
const {zone:_zone,...counts}=zone;
const fleetSummary={...counts,asOf:"2026-12-17T10:00:00.000Z",zones:[zone]};
const mapEnabled={enabled:true,browserKey:"browser-test-key-123456789",mapId:"testmap123"};
const mapDisabled={enabled:false};

function validator(label){
 const row=checks.find(([name])=>name===label);
 assert.ok(row,label);
 return row[2];
}

function json(body,status=200){
 return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json"}});
}

function fixture(url){
 const path=new URL(url).pathname.replace(/^\/api\//,"");
 if(path==="auth/admin/me")return {role:"ADMIN",superAdmin:true,permissions:[]};
 if(path==="media/library")return [];
 if(path==="dashboard")return {role:"ADMIN",activity:Array.from({length:7},()=>({})),recentOrders:[],protectedFunds:[]};
 if(path==="admin/catalog/categories")return [];
 if(path==="admin/tracking/fleet/summary")return fleetSummary;
 if(path==="admin/tracking/map/config")return mapDisabled;
 if(path==="admin/reconciliation/controls")return {asOf:"2026-12-17T10:00:00.000Z",controls:Array.from({length:7},(_,i)=>({code:"C"+i,count:"0"}))};
 if(path==="admin/ledger/trial-balance")return {currencies:["USD","CDF"].map(currency=>({currency,debitTotal:"0",creditTotal:"0",difference:"0",balanced:true}))};
 if(path==="admin/security/access-matrix")return {roles:[],rows:[]};
 if(path==="admin/audit")return {...emptyPage,summary:{total:0}};
 if(path==="admin/security/sessions")return {...emptyPage,summary:{activeSessions:0}};
 return emptyPage;
}

test("Le contrôle de recette n'envoie aucune mutation ni aucun secret dans le rapport",async()=>{
 assert.equal(stagingTarget("https://staging.example.test","https://staging.example.test"),"https://staging.example.test");
 assert.throws(()=>stagingTarget("http://staging.example.test","http://staging.example.test"));
 assert.throws(()=>stagingTarget("https://staging.example.test","https://other.example.test"));
 const logs=[],calls=[];
 const failures=await verifyStaging({origin:"https://staging.example.test",cookie,report:x=>logs.push(x),fetcher:async(url,options)=>{calls.push({url,options});return json({role:"ADMIN",superAdmin:false,permissions:[]});}});
 assert.equal(failures,1);assert.equal(calls.length,1);assert.equal(calls[0].options.method,"GET");assert.equal(calls[0].options.redirect,"error");assert.ok(logs.every(x=>!x.includes(cookie)));
});

test("Les validateurs de synthèse flotte et de config carte suivent les contrats BFF",()=>{
 assert.equal(isFleetSummary,validator("Synthèse flotte"));
 assert.equal(isMapConfig,validator("Config carte"));
 assert.ok(checks.some(([label,path])=>label==="Missions"&&path==="admin/missions?page=1&limit=20"));
 assert.ok(isFleetSummary(fleetSummary));
 assert.ok(isFleetSummary({asOf:fleetSummary.asOf,total:0,live:0,stale:0,missing:0,notExpected:0,attention:0,zones:[]}));
 for(const invalid of [
  null,[],{...fleetSummary,total:3},{...fleetSummary,attention:1},{...fleetSummary,asOf:"hier"},
  {...fleetSummary,live:-1},{...fleetSummary,zones:[]},{...fleetSummary,zones:[zone,zone]},
  {...fleetSummary,zones:[{...zone,zone:""}]},{...counts,asOf:fleetSummary.asOf}
 ]) assert.equal(isFleetSummary(invalid),false);
 assert.ok(isMapConfig(mapDisabled));
 assert.ok(isMapConfig(mapEnabled));
 for(const invalid of [
  null,[],{enabled:"true"},{enabled:false,browserKey:mapEnabled.browserKey},
  {enabled:true},{enabled:true,browserKey:mapEnabled.browserKey},
  {enabled:true,mapId:mapEnabled.mapId},{enabled:true,browserKey:"",mapId:mapEnabled.mapId},
  {enabled:true,...mapEnabled,routesKey:"server-secret"},
  {enabled:true,...mapEnabled,GOOGLE_ROUTES_API_KEY:"server-secret"},
  {enabled:false,secret:"x"}
 ]) assert.equal(isMapConfig(invalid),false);
 assert.ok(validator("Missions")({items:[{id:"m1"}],total:1,page:1,limit:20}));
 assert.equal(validator("Missions")({items:[{}],total:1,page:1,limit:20}),false);
});

test("verifyStaging accepte les fixtures de lecture supervision sans journaliser les clés carte",async()=>{
 const logs=[],calls=[];
 const failures=await verifyStaging({
  origin:"https://staging.example.test",cookie,report:x=>logs.push(x),
  fetcher:async(url,options)=>{
   calls.push({url,method:options.method});
   const path=new URL(url).pathname;
   const body=path.endsWith("/admin/tracking/map/config")?mapEnabled:fixture(url);
   return json(body);
  }
 });
 assert.equal(failures,0);
 assert.equal(calls.length,checks.length);
 assert.ok(calls.every(c=>c.method==="GET"));
 assert.ok(calls.some(c=>c.url.endsWith("/api/admin/tracking/fleet/summary")));
 assert.ok(calls.some(c=>c.url.endsWith("/api/admin/tracking/map/config")));
 assert.ok(calls.some(c=>c.url.includes("/api/admin/missions?page=1&limit=20")));
 assert.ok(logs.some(x=>x.startsWith("OK Synthèse flotte")));
 assert.ok(logs.some(x=>x.startsWith("OK Config carte")));
 assert.ok(logs.some(x=>x.startsWith("OK Missions")));
 assert.ok(logs.every(x=>!x.includes(cookie)&&!x.includes(mapEnabled.browserKey)&&!x.includes("server-secret")));
});

test("verifyStaging refuse une synthèse ou une carte hors contrat",async()=>{
 const logs=[];
 const failures=await verifyStaging({
  origin:"https://staging.example.test",cookie,report:x=>logs.push(x),
  fetcher:async url=>{
   const path=new URL(url).pathname;
   if(path.endsWith("/admin/tracking/fleet/summary"))return json({asOf:fleetSummary.asOf,total:1,live:0,stale:0,missing:0,notExpected:0,attention:0,zones:[]});
   if(path.endsWith("/admin/tracking/map/config"))return json({enabled:true,browserKey:mapEnabled.browserKey,mapId:mapEnabled.mapId,routesKey:"leaked"});
   return json(fixture(url));
  }
 });
 assert.equal(failures,2);
 assert.ok(logs.some(x=>x.includes("Synthèse flotte")&&x.includes("contrat")));
 assert.ok(logs.some(x=>x.includes("Config carte")&&x.includes("contrat")));
 assert.ok(logs.every(x=>!x.includes("leaked")&&!x.includes(mapEnabled.browserKey)));
});
