import { createServer } from "node:http";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import {setTimeout as delay} from "node:timers/promises";
const name="kitunga-admin-smoke-"+process.pid;
const upstream=createServer((req,res)=>{
 if(req.url==="/api/v1/health/ready"){res.setHeader("Content-Type","application/json");return res.end(JSON.stringify({status:"ready"}));}
 res.writeHead(404);res.end();
});
await new Promise(resolve=>upstream.listen(0,"0.0.0.0",resolve));
const port=upstream.address().port;
function docker(...args){const result=spawnSync("docker",args,{encoding:"utf8"});assert.equal(result.status,0,result.stderr);return result.stdout.trim();}
try{
 docker("run","-d","--name",name,"--add-host=host.docker.internal:host-gateway","-p","127.0.0.1::8080","-e","API_BASE=http://host.docker.internal:"+port+"/api/v1","kitunga-admin:ci");
 const published=docker("port",name,"8080/tcp").split("\n")[0].split(":").pop();
 const origin="http://127.0.0.1:"+published;
 let live;for(let i=0;i<30;i++){try{live=await fetch(origin+"/health/live");if(live.ok)break;}catch{}await delay(1000);}
 assert.equal(live?.status,200);assert.equal((await live.json()).status,"ok");
 const ready=await fetch(origin+"/health/ready");assert.equal(ready.status,200);assert.equal((await ready.json()).status,"ready");
 const root=await fetch(origin);assert.equal(root.status,200);assert.match(await root.text(),/type="module"/);
 assert.equal(root.headers.get("x-content-type-options"),"nosniff");
 assert.equal((await fetch(origin+"/api/auth/admin/me")).status,403);
 assert.equal(docker("exec",name,"id","-u"),"1000");
 await new Promise(resolve=>upstream.close(resolve));
 assert.equal((await fetch(origin+"/health/ready")).status,503);
 assert.equal((await fetch(origin+"/health/live")).status,200);
 console.log("Admin runtime smoke: static assets, non-root, upstream readiness, security headers, failure isolation OK");
}finally{spawnSync("docker",["rm","-f",name],{stdio:"ignore"});if(upstream.listening)await new Promise(resolve=>upstream.close(resolve));}
