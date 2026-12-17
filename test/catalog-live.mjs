import test from "node:test";
import assert from "node:assert/strict";
import {createServer} from "vite";
test("Référentiel réel et prix en unités minimales",async t=>{
 const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}});t.after(()=>vite.close());
 const {amount,validCategory,validCode}=await vite.ssrLoadModule("/src/features/catalog/model/live.ts");
 assert.equal(amount("123","CDF"),"1,23 CDF");
 assert.equal(amount(100,"USD"),"1,00 USD");
 const input={name:"Fruits",description:null,position:0,allowedUnits:["KG"]},units=[{code:"KG"}];
 assert.equal(validCategory(input,units),true);assert.equal(validCategory({...input,allowedUnits:["sachet"]},units),false);
 assert.equal(validCategory({...input,allowedUnits:["KG","KG"]},units),false);
 assert.equal(validCode("FRUITS_1"),true);assert.equal(validCode("fruits"),false);
});
