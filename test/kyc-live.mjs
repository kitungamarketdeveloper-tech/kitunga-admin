import test from "node:test";
import assert from "node:assert/strict";
import {createServer} from "vite";
test("KYC documentaire et liens privés",async t=>{
 const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}});t.after(()=>vite.close());
 const {ready,signedHttps,validReason}=await vite.ssrLoadModule("/src/features/kyc/model/live.ts");
 const docs=["IDENTITY","FARM_ATTESTATION","FARM_PHOTO"].map(kind=>({kind,required:true,status:"APPROVED"}));
 assert.equal(ready(docs,"partner","FARMER"),true);
 assert.equal(ready(docs.slice(0,2),"partner","FARMER"),false);
 assert.equal(ready([...docs,{kind:"OTHER",status:"PENDING"}],"partner","FARMER"),false);
 assert.equal(ready([{kind:"IDENTITY",required:true,status:"APPROVED"},{kind:"RIDER_PHOTO",required:true,status:"APPROVED"}],"partner","RIDER","MOTORCYCLE"),false);
 assert.equal(ready([{kind:"IDENTITY",status:"APPROVED"},{kind:"BUSINESS_PROOF",status:"APPROVED"}],"business"),true);
 assert.equal(signedHttps("javascript:alert(1)"),false);
 assert.equal(signedHttps("https://storage.example/file?signature=example"),true);
 assert.equal(validReason("  "),false);
});
