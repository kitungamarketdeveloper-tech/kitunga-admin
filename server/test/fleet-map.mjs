import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { createFleetMap, tileBase, tileCoordinates } from "../fleet-map.mjs";

const prefix = "/api/admin/tracking/map";
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aJ1sAAAAASUVORK5CYII=", "base64");

test("Map configuration restricts the upstream and validates XYZ tile coordinates", () => {
  assert.equal(tileBase(undefined), null);
  assert.equal(tileBase("http://tiles:8080/tiles/"), "http://tiles:8080/tiles");
  for (const raw of ["file:///etc/passwd", "https://user:pass@tiles/", "https://tiles/?token=secret", "https://tiles/#fragment"]) assert.throws(() => tileBase(raw));
  assert.deepEqual(tileCoordinates(prefix + "/tiles/18/262143/262143.png"), {z:18,x:262143,y:262143});
  for (const path of ["/tiles/19/0/0.png", "/tiles/2/4/0.png", "/tiles/2/0/4.png", "/tiles/2/-1/0.png", "/tiles/2/0/0.svg", "/tiles/2/0/0.png/extra"]) assert.equal(tileCoordinates(prefix + path), null);
});

test("Raster relay requires an active granted session and serves only bounded PNG", async t => {
  const session = { until: Date.now()+60_000, accessToken:"secret" };
  const sessions = new Map([["opaque",session]]);
  let permissions = ["missions.read","riders.location.read"];
  let requested = [];
  let result = () => new Response(png,{headers:{"Content-Type":"image/png"}});
  const handler = createFleetMap({
    rawBase: "http://private-tiles:8080/tiles",
    sessions, cookieName: "kitunga",
    authenticate: async () => ({ status:200,data:{role:"ADMIN",permissions} }),
    requestTile: async (url, options) => { requested.push({url,options}); return result(); },
  });
  const server = createServer((req,res)=>void handler(req,res,new URL(req.url,"http://localhost")));
  server.listen(0,"127.0.0.1");
  await once(server,"listening");
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const origin = "http://127.0.0.1:"+server.address().port;
  const headers = { "sec-fetch-site":"same-origin", "x-kitunga":"admin", cookie:"kitunga=opaque" };
  const get = (path, h=headers)=>fetch(origin+prefix+path,{headers:h});
  assert.equal((await get("/config",{"sec-fetch-site":"same-origin","x-kitunga":"admin"})).status,401);
  assert.equal((await get("/config",{...headers,"sec-fetch-site":"cross-site"})).status,403);
  assert.equal((await get("/tiles/2/1/1.png")).status,403);
  permissions = ["missions.read"];
  assert.equal((await get("/config")).status,403);
  assert.equal(requested.length,0);
  permissions = ["missions.read","riders.location.read"];
  assert.deepEqual(await (await get("/config")).json(),{enabled:true,maxZoom:18});
  assert.equal((await get("/tiles/2/4/1.png")).status,404);
  assert.equal((await get("/tiles/2/1/1.png?target=https://evil.invalid")).status,404);
  const tile = await get("/tiles/2/1/1.png");
  assert.equal(tile.status,200);
  assert.equal(tile.headers.get("content-type"),"image/png");
  assert.match(tile.headers.get("cache-control"),/no-store/);
  assert.deepEqual(Buffer.from(await tile.arrayBuffer()),png);
  assert.equal(requested[0].url,"http://private-tiles:8080/tiles/2/1/1.png");
  assert.equal(requested[0].options.redirect,"error");
  assert.deepEqual(requested[0].options.headers,{Accept:"image/png"});
  result=()=>new Response("<svg/>",{headers:{"Content-Type":"image/svg+xml"}});
  assert.equal((await get("/tiles/2/1/1.png")).status,502);
  result=()=>new Response(new Uint8Array(1024*1024+1),{headers:{"Content-Type":"image/png"}});
  assert.equal((await get("/tiles/2/1/1.png")).status,502);
  permissions=[];
  assert.equal((await get("/config")).status,403);
  assert.equal((await get("/tiles/2/1/1.png")).status,403);
  sessions.delete("opaque");
  assert.equal((await get("/tiles/2/1/1.png")).status,401);
});
