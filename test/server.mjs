import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
test("MFA, rotation concurrente, droits et déconnexion", async (t) => {
  const recovery = { email: "admin@example.test", password: "test-only-password", code: "ABCD-1234" };
  const challenge = { ticket: "t".repeat(43), expiresIn: 300 };
  const codes = Array.from({ length: 10 }, (_, i) => "ABCD-100" + i);
  let count = 0;
  let mapPermissions = [];
  let routeCalls = 0;
  const uid = "01234567-abcd-4000-8000-123456789abc";
  const personal = "auth/sessions/" + uid + "/revoke";
  const administrative = "admin/users/" + uid + "/sessions/" + uid + "/revoke";
  const upstream = createServer((req, res) => {
    assert.ok(req.url.startsWith("/api/v1/"), "upstream must use versioned API prefix");
    const path = req.url.slice("/api/v1".length);
    if (path.endsWith("/logout")) {
      res.writeHead(204);
      return res.end();
    }
    if (path === "/auth/admin/refresh") {
      count++;
      return res.end(
        JSON.stringify({ accessToken: "next", refreshToken: "rotated" }),
      );
    }
    if (path === "/auth/admin/mfa/recovery" || path === "/auth/admin/activation/complete") {
      assert.equal(req.method, "POST");
      assert.equal(req.headers.authorization, undefined);
      let raw = "";
      req.on("data", chunk => raw += chunk);
      req.on("end", () => {
        const body = JSON.parse(raw);
        if (path.endsWith("/complete")) {
          const recoveryCodes = body.code === "123456" ? codes : Array(10).fill(codes[0]);
          return res.end(JSON.stringify({ recoveryCodes, secret: "never-forward" }));
        }
        if (body.code === "0000-0000") {
          res.writeHead(401);
          return res.end(JSON.stringify({ message: "private upstream error" }));
        }
        if (body.code === "FFFF-FFFF") return res.end(JSON.stringify({ accessToken: "invalid" }));
        assert.deepEqual(body, recovery);
        res.end(JSON.stringify({ ...challenge, refreshToken: "never-forward" }));
      });
      return;
    }
    if (path.endsWith("/verify"))
      return res.end(
        JSON.stringify({ accessToken: "old", refreshToken: "sensitive" }),
      );
    if (req.headers.authorization !== "Bearer next") {
      res.writeHead(401);
      return res.end();
    }
    if (path === "/auth/admin/me") return res.end(JSON.stringify({role:"ADMIN",permissions:mapPermissions,superAdmin:false}));
    if (path === "/admin/missions/"+uid+"/route") routeCalls++;
    if (path === "/admin/tracking/fleet/summary" && req.method === "GET") return res.end(JSON.stringify({path}));
    if (path === "/media") {
      const bytes = [];
      req.on("data", (chunk) => bytes.push(chunk));
      req.on("end", () =>
        res.end(
          JSON.stringify({
            multipart: req.headers["content-type"].startsWith(
              "multipart/form-data;",
            ),
            file: Buffer.concat(bytes).includes(Buffer.from([0, 255, 33, 214])),
          }),
        ),
      );
      return;
    }
    if (path === "/" + personal && req.method === "POST") {
      res.writeHead(204);
      return res.end();
    }
    if (path === "/" + administrative && req.method === "POST") {
      let data = "";
      req.on("data", (chunk) => (data += chunk));
      req.on("end", () => res.end(data));
      return;
    }
    if (/^\/admin\/(users|customers|farmers|riders)(\/|\?|$)/.test(path) && !path.includes("/sessions/")) {
      if (req.method === "PATCH") { let body = ""; req.on("data", chunk => body += chunk); req.on("end", () => res.end(body)); }
      else res.end(JSON.stringify({ path }));
      return;
    }
    if (/^\/admin\/(kyc|business-accounts|pricing\/customers)(\/|\?|$)/.test(path)) {
      if(req.method==="PATCH"){let body="";req.on("data",chunk=>body+=chunk);req.on("end",()=>res.end(body));}
      else res.end(JSON.stringify({path}));
      return;
    }
    if (/^\/(admin\/(catalog\/(categories|products)|inventory|pricing\/products)|catalog\/unit-definitions)(\/|\?|$)/.test(path)) {
      if(req.method==="DELETE"){res.writeHead(204);res.end();}
      else if(req.method==="GET")res.end(JSON.stringify({path}));
      else{let body="";req.on("data",chunk=>body+=chunk);req.on("end",()=>res.end(body));}
      return;
    }
    if (/^\/disputes(\/|\?|$)/.test(path)||/^\/admin\/escrow(\?|$|\/checkouts\/)/.test(path)){
      if(req.method==="POST"){let body="";req.on("data",chunk=>body+=chunk);req.on("end",()=>res.end(body));}
      else res.end(JSON.stringify({path}));
      return;
    }
    if (/^\/admin\/(payments|disbursements|reconciliation|ledger)(\/|\?|$)/.test(path)){
      if(req.method==="POST"){let body="";req.on("data",chunk=>body+=chunk);req.on("end",()=>res.end(body));}
      else res.end(JSON.stringify({path}));
      return;
    }
    if (/^\/admin\/rider-pay(\/|\?|$)/.test(path)){
      if(req.method==="POST"||req.method==="PUT"){let body="";req.on("data",chunk=>body+=chunk);req.on("end",()=>res.end(body));}
      else res.end(JSON.stringify({path}));
      return;
    }
    if (/^\/admin\/alerts(\/|\?|$)/.test(path)){
      if(req.method==="POST"){let body="";req.on("data",chunk=>body+=chunk);req.on("end",()=>res.end(body));}
      else res.end(JSON.stringify({path}));
      return;
    }
    if(path.startsWith("/auth/sessions?")||path.startsWith("/admin/security/login-events"))return res.end(JSON.stringify({path}));
    if(path==="/auth/sessions/revoke-others"&&req.method==="POST"){res.writeHead(204);return res.end();}
    if(path==="/admin/users/"+uid+"/sessions/revoke"&&req.method==="POST"){let body="";req.on("data",chunk=>body+=chunk);req.on("end",()=>res.end(body));return;}
    if (path.startsWith("/admin/missions") || path.startsWith("/admin/mission-incidents")) {
      if (req.method === "POST") { let body = ""; req.on("data", chunk => body += chunk); req.on("end", () => res.end(body)); }
      else res.end(JSON.stringify({ path }));
      return;
    }
    if (path.startsWith("/admin/orders") || path.startsWith("/admin/escrow/orders/")) return res.end(JSON.stringify({ path }));
    if (path.startsWith("/dashboard?")) return res.end(JSON.stringify({ path }));
    if (path.startsWith("/admin/audit"))
      return res.end(JSON.stringify({ path }));
    if (path.includes("sessions")) {
      res.writeHead(403);
      return res.end();
    }
    res.end(JSON.stringify({ role: "ADMIN" }));
  });
  upstream.listen(0, "127.0.0.1");
  await once(upstream, "listening");
  const child = spawn(process.execPath, ["server.mjs"], {
    env: {
      ...process.env,
      PORT: "18139",
      NODE_ENV: "production",
      GOOGLE_MAPS_BROWSER_KEY: "browser-test-key-123456789",
      GOOGLE_MAPS_MAP_ID: "testmap123",
      GOOGLE_ROUTES_API_KEY: "server-secret-not-for-browser",
      API_BASE: "http://127.0.0.1:" + upstream.address().port + "/api/v1",
    },
  });
  t.after(() => {
    child.kill();
    upstream.close();
  });
  let cookie = "";
  const request = (path, method = "GET", body = {}) =>
    fetch("http://127.0.0.1:18139/api/" + path, {
      method,
      headers: { cookie, "X-Kitunga": "admin" },
      body: method === "POST" ? JSON.stringify(body) : undefined,
    });
  for (let i = 0; i < 50; i++) {
    try {
      await request("auth/admin/me");
      break;
    } catch {
      await delay(30);
    }
  }
  assert.equal((await request("auth/admin/me")).status, 401);
  assert.equal((await request("admin/accounts/provision", "POST")).status, 404);
  await t.test("La récupération MFA transmet un ticket unique sans créer de session", async () => {
    const path = "auth/admin/mfa/recovery";
    assert.equal((await request(path)).status, 404);
    const invalid = await request(path, "POST", { ...recovery, code: "0000-0000" });
    assert.equal(invalid.status, 401);
    assert.equal(await invalid.json(), null);
    assert.equal((await request(path, "POST", { ...recovery, code: "FFFF-FFFF" })).status, 502);
    const result = await request(path, "POST", recovery);
    assert.equal(result.status, 200);
    assert.equal(result.headers.get("set-cookie"), null);
    assert.equal(result.headers.get("cache-control"), "no-store");
    assert.deepEqual(await result.json(), challenge);
    const complete = "auth/admin/activation/complete";
    const body = { ...recovery, ticket: challenge.ticket, code: "123456" };
    const activated = await request(complete, "POST", body);
    assert.equal(activated.status, 200);
    assert.equal(activated.headers.get("set-cookie"), null);
    assert.equal(activated.headers.get("cache-control"), "no-store");
    assert.deepEqual(await activated.json(), { recoveryCodes: codes });
    assert.equal((await request(complete, "POST", { ...body, code: "111111" })).status, 502);
    assert.equal((await request("auth/admin/me")).status, 401);
  });
  const mfa = await request("auth/admin/mfa/verify", "POST");
  assert.equal(mfa.status, 204);
  const header = mfa.headers.get("set-cookie");
  assert.match(header, /HttpOnly; SameSite=Strict; Max-Age=28800; Secure/);
  assert.ok(!header.includes("sensitive"));
  cookie = header.split(";")[0];
  const results = await Promise.all([
    request("auth/admin/me"),
    request("auth/admin/me"),
  ]);
  assert.deepEqual(
    results.map((r) => r.status),
    [200, 200],
  );
  assert.equal(count, 1);
  assert.equal((await request("admin/tracking/map/config")).status,403);
  mapPermissions=["missions.read"];
  assert.equal((await request("admin/tracking/map/config")).status,403);
  mapPermissions=["missions.read","riders.location.read"];
  const config=await request("admin/tracking/map/config");
  assert.match(config.headers.get("cache-control"),/no-store/);
  assert.deepEqual(await config.json(),{enabled:true,browserKey:"browser-test-key-123456789",mapId:"testmap123"});
  assert.equal((await request("admin/tracking/map/config?extra=1")).status,400);
  assert.equal((await request("admin/missions/"+uid+"/route")).status,404);
  assert.equal((await request("admin/missions/invalid/route","POST")).status,404);
  assert.equal((await request("admin/missions/"+uid+"/route?from=1","POST")).status,400);
  assert.equal((await request("admin/missions/"+uid+"/route","POST",{latitude:15})).status,400);
  assert.equal(routeCalls,0);
  assert.deepEqual(await(await request("admin/missions/"+uid+"/route","POST")).json(),{});
  assert.equal(routeCalls,1);
  assert.deepEqual(await (await request("admin/tracking/fleet/summary")).json(), {path:"/admin/tracking/fleet/summary"});
  assert.equal((await request("admin/tracking/fleet/summary?limit=10")).status,400);
  assert.equal((await request("admin/tracking/fleet/summary","POST")).status,404);
  const historyPath = "admin/missions/" + uid + "/tracking/history";
  const before = "2026-12-17T10:00:00.000Z";
  assert.deepEqual(await (await request(historyPath + "?limit=500&before=" + before)).json(), { path: "/" + historyPath + "?limit=500&before=" + before });
  for (const suffix of ["?limit=501","?limit=0","?limit=20&limit=30","?before=invalid","?other=1"]) {
    assert.equal((await request(historyPath + suffix)).status,400);
  }
  assert.equal((await request(historyPath,"POST")).status,404);
  assert.equal((await request("admin/missions/invalid/tracking/history")).status,404);
  for(const path of ["auth/sessions?page=1","admin/security/login-events?page=1","admin/users/"+uid+"/sessions?page=1"])assert.deepEqual(await(await request(path)).json(),{path:"/"+path});
  assert.equal((await request("auth/sessions/revoke-others","POST")).status,204);
  assert.equal((await request("admin/users/"+uid+"/sessions/revoke","POST",{reason:"x"})).status,400);
  assert.equal((await request("admin/users/"+uid+"/sessions/revoke","POST",{reason:"motif valide"})).status,200);
  for(const path of ["admin/alerts?status=ACTIVE&page=1","admin/alerts/summary"])assert.deepEqual(await(await request(path)).json(),{path:"/"+path});
  assert.deepEqual(await(await request("admin/alerts/"+uid+"/acknowledge","POST",{status:"CLOSED"})).json(),{});
  assert.equal((await request("admin/alerts/"+uid+"/close","POST")).status,404);
  assert.equal((await request("admin/alerts/invalid/acknowledge","POST")).status,404);
  for(const path of ["admin/rider-pay/rules","admin/rider-pay/earnings?page=1","admin/rider-pay/settlements"])assert.deepEqual(await(await request(path)).json(),{path:"/"+path});
  assert.deepEqual(await(await request("admin/rider-pay/missions/"+uid+"/accrue","POST",{amount:"100"})).json(),{});
  const ruleWrite=body=>fetch("http://127.0.0.1:18139/api/admin/rider-pay/rules",{method:"PUT",headers:{cookie,"X-Kitunga":"admin"},body:JSON.stringify(body)});
  assert.equal((await ruleWrite({currency:"USD",amount:"1.5"})).status,400);
  assert.deepEqual(await(await ruleWrite({currency:"USD",amount:"150"})).json(),{currency:"USD",amount:"150"});
  const settlement={riderId:uid,requestId:uid,currency:"USD",missionIds:[uid],method:"BANK",reference:"ref-test",proofReference:"proof-test",paidAt:"2020-01-01T00:00:00Z"};
  assert.equal((await request("admin/rider-pay/settlements","POST",{...settlement,missionIds:[uid,uid]})).status,400);
  assert.deepEqual(await(await request("admin/rider-pay/settlements","POST",{...settlement,amount:"1"})).json(),settlement);
  assert.equal((await request("admin/rider-pay/settlements/"+uid,"DELETE")).status,404);
  for(const path of ["admin/payments?page=1","admin/payments/"+uid+"/observations","admin/disbursements","admin/disbursements/rules","admin/reconciliation/runs","admin/reconciliation/runs/"+uid+"/lines","admin/reconciliation/findings","admin/reconciliation/controls","admin/ledger/trial-balance","admin/ledger/journals/"+uid])assert.deepEqual(await(await request(path)).json(),{path:"/"+path});
  assert.equal((await request("admin/payments/"+uid+"/force-success","POST")).status,404);
  assert.deepEqual(await(await request("admin/payments/"+uid+"/refresh","POST",{extra:true})).json(),{});
  assert.equal((await request("admin/disbursements/payments/"+uid+"/refund","POST",{requestId:"bad",reason:"motif valide"})).status,400);
  assert.deepEqual(await(await request("admin/disbursements/payments/"+uid+"/refund","POST",{requestId:uid,reason:" motif valide "})).json(),{requestId:uid,reason:"motif valide"});
  assert.deepEqual(await(await request("admin/reconciliation/findings/"+uid+"/review","POST",{note:"note valide"})).json(),{note:"note valide"});
  assert.equal((await request("admin/reconciliation/statements","POST",{provider:"fake"})).status,400);
  for(const path of ["disputes?page=1","disputes/"+uid,"admin/escrow?currency=USD"])assert.deepEqual(await(await request(path)).json(),{path:"/"+path});
  assert.equal((await request("disputes/"+uid,"POST")).status,404);
  assert.equal((await request("disputes","POST",{orderId:"invalid",reason:"motif suffisamment long"})).status,400);
  assert.deepEqual(await(await request("disputes","POST",{orderId:uid,reason:" motif suffisamment long "})).json(),{orderId:uid,reason:"motif suffisamment long"});
  assert.equal((await request("disputes/"+uid+"/decision","POST",{action:"RELEASE_VERIFIED",reason:"motif suffisamment long"})).status,400);
  assert.deepEqual(await(await request("disputes/"+uid+"/decision","POST",{action:"REFUND_REVIEW",reason:"motif suffisamment long"})).json(),{action:"REFUND_REVIEW",reason:"motif suffisamment long"});
  assert.deepEqual(await(await request("disputes/"+uid+"/approve","POST",{extra:true})).json(),{});
  assert.deepEqual(await(await request("admin/escrow/checkouts/"+uid+"/recover","POST")).json(),{});
  assert.equal((await request("admin/escrow/orders/"+uid+"/release","POST")).status,404);
  for(const path of ["catalog/unit-definitions","admin/catalog/products?page=1","admin/catalog/products/"+uid,"admin/inventory/"+uid,"admin/inventory/"+uid+"/movements","admin/inventory/"+uid+"/reservations","admin/pricing/products/"+uid]){
    assert.deepEqual(await(await request(path)).json(),{path:"/"+path});assert.equal((await request(path,"POST")).status,404);
  }
  const catWrite=(path,method,body)=>fetch("http://127.0.0.1:18139/api/"+path,{method,headers:{cookie,"X-Kitunga":"admin"},...(body?{body:JSON.stringify(body)}:{})});
  const categoryInput={name:"Fruits",description:null,position:0,allowedUnits:["KG"]};
  assert.equal((await catWrite("admin/catalog/categories","POST",{...categoryInput,code:"FRUITS",allowedUnits:["sachet"]})).status,400);
  assert.deepEqual(await(await catWrite("admin/catalog/categories","POST",{...categoryInput,code:"FRUITS"})).json(),{...categoryInput,code:"FRUITS"});
  assert.deepEqual(await(await catWrite("admin/catalog/categories/"+uid,"PUT",categoryInput)).json(),categoryInput);
  assert.equal((await catWrite("admin/catalog/categories/"+uid+"/image","DELETE")).status,204);
  assert.equal((await catWrite("admin/catalog/products/"+uid+"/moderation","PATCH",{blocked:true,reason:"x"})).status,400);
  assert.deepEqual(await(await catWrite("admin/catalog/products/"+uid+"/featured","PATCH",{rank:null})).json(),{rank:null});
  for(const path of ["admin/kyc?page=1","admin/kyc/"+uid,"admin/kyc/"+uid+"/documents/"+uid+"/download","admin/business-accounts?status=PENDING","admin/business-accounts/"+uid,"admin/business-accounts/"+uid+"/documents/"+uid+"/download"]){
    assert.deepEqual(await(await request(path)).json(),{path:"/"+path});
    assert.equal((await request(path,"POST")).status,404);
  }
  const patchKyc=(path,body)=>fetch("http://127.0.0.1:18139/api/"+path,{method:"PATCH",headers:{cookie,"X-Kitunga":"admin"},body:JSON.stringify(body)});
  const docReview="admin/kyc/"+uid+"/documents/"+uid+"/review";
  assert.equal((await patchKyc(docReview,{decision:"CHANGES_REQUESTED",reason:"motif valide"})).status,400);
  assert.deepEqual(await(await patchKyc(docReview,{decision:"APPROVED",reason:" motif valide ",extra:true})).json(),{decision:"APPROVED",reason:"motif valide"});
  assert.deepEqual(await(await patchKyc("admin/kyc/"+uid+"/review",{decision:"CHANGES_REQUESTED",reason:"motif valide"})).json(),{decision:"CHANGES_REQUESTED",reason:"motif valide"});
  assert.equal((await patchKyc("admin/pricing/customers/"+uid+"/approval",{approved:true,requestId:"invalid",reason:"motif valide"})).status,400);
  assert.deepEqual(await(await patchKyc("admin/pricing/customers/"+uid+"/approval",{approved:true,requestId:uid,reason:"motif valide"})).json(),{approved:true,requestId:uid,reason:"motif valide"});
  for (const path of ["admin/users?page=1", "admin/users/access-catalog", "admin/users/" + uid, "admin/users/" + uid + "/audit", "admin/customers/" + uid, "admin/farmers/" + uid, "admin/riders/" + uid]) {
    assert.deepEqual(await (await request(path)).json(), { path: "/" + path });
    assert.equal((await request(path, "POST")).status, 404);
  }
  const patchUser = (suffix, body) => fetch("http://127.0.0.1:18139/api/admin/users/" + uid + "/" + suffix, { method: "PATCH", headers: { cookie, "X-Kitunga": "admin" }, body: JSON.stringify(body) });
  assert.equal((await patchUser("status", { active: "false", reason: "motif valide" })).status, 400);
  assert.deepEqual(await (await patchUser("status", { active: false, reason: " motif valide ", extra: true })).json(), { active: false, reason: "motif valide" });
  assert.equal((await patchUser("role", { role: "ADMIN", reason: "motif valide" })).status, 400);
  assert.equal((await patchUser("permissions", { permissions: ["users.read", "users.read"], reason: "motif valide" })).status, 400);
  assert.deepEqual(await (await patchUser("permissions", { permissions: ["users.read"], reason: "motif valide" })).json(), { permissions: ["users.read"], reason: "motif valide" });
  for (const path of ["admin/missions?page=1", "admin/missions/ready-orders", "admin/missions/" + uid, "admin/missions/" + uid + "/tracking?route=true", "admin/missions/orders/" + uid + "/candidates", "admin/mission-incidents"]) {
    assert.deepEqual(await (await request(path)).json(), { path: "/" + path });
    assert.equal((await request(path, "POST")).status, 404);
  }
  const assign = "admin/missions/orders/" + uid + "/assign";
  assert.equal((await request(assign, "POST", { riderId: "invalid" })).status, 400);
  assert.deepEqual(await (await request(assign, "POST", { riderId: uid, requestId: uid, extra: true })).json(), { riderId: uid, requestId: uid });
  const revoke = "admin/missions/" + uid + "/revoke";
  assert.equal((await request(revoke, "POST", { requestId: uid, expectedRevision: 0, reason: "test valide" })).status, 400);
  assert.deepEqual(await (await request(revoke, "POST", { requestId: uid, expectedRevision: 2, reason: "  Motif valide  " })).json(), { requestId: uid, expectedRevision: 2, reason: "Motif valide" });
  assert.equal((await request("admin/mission-incidents/" + uid + "/resolve", "POST", { resolution: "x" })).status, 400);
  for (const path of ["admin/orders?page=2&limit=20", "admin/orders/" + uid, "admin/escrow/orders/" + uid]) {
    assert.deepEqual(await (await request(path)).json(), { path: "/" + path });
    assert.equal((await request(path, "POST")).status, 404);
  }
  assert.equal((await request("admin/orders/not-a-uuid")).status, 404);
  assert.deepEqual(await (await request("dashboard?days=30")).json(), { path: "/dashboard?days=30" });
  assert.equal((await request("dashboard", "POST")).status, 404);
  const data = new FormData();
  data.append("purpose", "CATEGORY");
  data.append(
    "file",
    new Blob([Uint8Array.from([0, 255, 33, 214])], { type: "image/png" }),
    "image.png",
  );
  const response = await fetch("http://127.0.0.1:18139/api/media", {
    headers: { cookie, "X-Kitunga": "admin" },
    body: data,
    method: "POST",
  });
  assert.deepEqual(await response.json(), { multipart: true, file: true });
  assert.equal((await request("media/library")).status, 200);
  assert.equal((await request("media", "POST")).status, 415);
  assert.equal((await request("media/library", "DELETE")).status, 404);
  assert.equal((await request("admin/kyc")).status, 200);
  assert.equal((await request("admin/kyc/invalid")).status, 404);
  assert.equal((await request("admin/security/sessions")).status, 403);
  assert.equal((await request("auth/admin/logout", "POST")).status, 204);
  assert.equal((await request("auth/admin/me")).status, 401);

  cookie = (await request("auth/admin/mfa/verify", "POST")).headers
    .get("set-cookie")
    .split(";")[0];
  for (const path of ["admin/audit?page=2", "admin/audit/" + uid])
    assert.deepEqual(await (await request(path)).json(), { path: "/" + path });
  assert.equal((await request("admin/audit/incorrect")).status, 404);
  assert.equal((await request("admin/audit/" + uid, "POST")).status, 404);
  assert.equal(
    (await request(administrative, "POST", { reason: "   " })).status,
    400,
  );
  assert.deepEqual(
    await (
      await request(administrative + "?x=1", "POST", {
        reason: "  Motif test  ",
        extra: true,
      })
    ).json(),
    { reason: "Motif test" },
  );
  assert.equal((await request(personal, "POST")).status, 204);
  assert.equal((await request("auth/admin/me")).status, 200);
  const revoked = await request(personal + "?current=1", "POST");
  assert.equal(revoked.status, 204);
  assert.match(revoked.headers.get("set-cookie"), /Max-Age=0/);
  assert.equal((await request("auth/admin/me")).status, 401);
});
