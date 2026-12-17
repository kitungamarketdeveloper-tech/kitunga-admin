import test from "node:test";
import assert from "node:assert/strict";
import {stagingTarget,verifyStaging} from "../scripts/check-staging.mjs";
test("Le contrôle de recette n'envoie aucune mutation ni aucun secret dans le rapport",async()=>{
 assert.equal(stagingTarget("https://staging.example.test","https://staging.example.test"),"https://staging.example.test");
 assert.throws(()=>stagingTarget("http://staging.example.test","http://staging.example.test"));
 assert.throws(()=>stagingTarget("https://staging.example.test","https://other.example.test"));
 const cookie="__Host-kitunga="+"a".repeat(64),logs=[],calls=[];
 const failures=await verifyStaging({origin:"https://staging.example.test",cookie,report:x=>logs.push(x),fetcher:async(url,options)=>{calls.push({url,options});return new Response(JSON.stringify({role:"ADMIN",superAdmin:false,permissions:[]}),{status:200});}});
 assert.equal(failures,1);assert.equal(calls.length,1);assert.equal(calls[0].options.method,"GET");assert.equal(calls[0].options.redirect,"error");assert.ok(logs.every(x=>!x.includes(cookie)));
});
