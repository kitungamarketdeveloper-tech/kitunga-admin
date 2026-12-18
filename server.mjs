import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { authenticatedRequest } from "./server/authenticated-request.mjs";
import { createFleetRelay } from "./server/fleet-relay.mjs";
import { readMapsConfig, mayReadMaps, mapsCsp, mapsHtml } from "./server/google-maps-config.mjs";
const mapsConfig = readMapsConfig(process.env);
const secure = process.env.NODE_ENV === "production";
const rawBase = process.env.API_BASE || (secure ? "" : "http://localhost:3000/api/v1");
function validBase(raw) {
  try {
    const u = new URL(raw);
    if (!["http:", "https:"].includes(u.protocol) || !u.hostname || u.username || u.password || u.search || u.hash) throw Error();
    if (secure && u.pathname.replace(/\/$/, "") !== "/api/v1") throw Error();
    return u.href.replace(/\/$/, "");
  } catch { throw new Error("API_BASE must be a valid backend URL; production requires /api/v1"); }
}
const base = validBase(rawBase);
const port = Number(process.env.PORT || 8080);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
const cookie = secure ? "__Host-kitunga" : "kitunga";
const sessions = new Map();
const auth = "/auth/admin/";
const open = new Set(
  [
    "login",
    "mfa/verify",
    "mfa/recovery",
    "activation/request",
    "activation/verify",
    "activation/mfa/setup",
    "activation/complete",
    "password/recovery/request",
    "password/recovery/verify",
    "password/recovery/reset",
  ].map((p) => auth + p),
);
const allowed = new Set([
  auth + "me",
  "/dashboard",
  "/admin/orders",
  "/auth/sessions",
  "/admin/security/login-events",
  "/admin/alerts",
  "/admin/alerts/summary",
  "/admin/rider-pay/rules",
  "/admin/rider-pay/earnings",
  "/admin/rider-pay/settlements",
  "/admin/payments",
  "/admin/disbursements",
  "/admin/disbursements/rules",
  "/admin/reconciliation/runs",
  "/admin/reconciliation/findings",
  "/admin/reconciliation/controls",
  "/admin/ledger/accounts",
  "/admin/ledger/journals",
  "/admin/ledger/trial-balance",
  "/disputes",
  "/admin/escrow",
  "/admin/catalog/products",
  "/catalog/unit-definitions",
  "/admin/users",
  "/admin/kyc",
  "/admin/business-accounts",
  "/admin/users/access-catalog",
  "/admin/missions",
  "/admin/tracking/fleet",
  "/admin/tracking/fleet/summary",
  "/admin/tracking/map/config",
  "/admin/missions/ready-orders",
  "/admin/mission-incidents",
  "/admin/audit",
  "/admin/security/access-matrix",
  "/admin/security/sessions",
  "/media/library",
  "/admin/catalog/categories",
  "/catalog/categories",
  "/admin/catalog/banners",
  "/admin/payment/operators",
]);
setInterval(() => {
  for (const [k, s] of sessions) if (s.until <= Date.now()) sessions.delete(k);
}, 60000).unref();
async function call(path, body, token, agent, method, type) {
  const r = await fetch(base + path, {
    method: method || (body ? "POST" : "GET"),
    body,
    headers: {
      "Content-Type": type || "application/json",
      "User-Agent": agent,
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    redirect: "error",
    signal: AbortSignal.timeout(type ? 40000 : 30000),
  });
  const raw = await r.text();
  return { status: r.status, data: r.ok && raw ? JSON.parse(raw) : null };
}
async function api(req, res, url) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json");
  function send(code, data = null) {
    res.writeHead(code);
    res.end(JSON.stringify(data));
  }
  if (
    req.headers["x-kitunga"] !== "admin" ||
    (req.headers["sec-fetch-site"] &&
      req.headers["sec-fetch-site"] !== "same-origin")
  )
    return send(403);
  const uuid = "[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}";
  const path = url.pathname.slice(4),
    auditDetail = new RegExp("^/admin/audit/" + uuid + "$", "i").test(path),
    checkoutDetail = new RegExp("^/admin/orders/" + uuid + "$", "i").test(path),
    orderEscrow = new RegExp("^/admin/escrow/orders/" + uuid + "$", "i").test(path),
    missionRead = new RegExp("^/admin/missions/" + uuid + "(/tracking)?$", "i").test(path) ||
      new RegExp("^/admin/missions/orders/" + uuid + "/candidates$", "i").test(path),
    missionHistory = new RegExp("^/admin/missions/" + uuid + "/tracking/history$", "i").test(path),
    missionRoute = new RegExp("^/admin/missions/" + uuid + "/route$", "i").test(path),
    mapConfig = path === "/admin/tracking/map/config",
    missionAssign = new RegExp("^/admin/missions/orders/" + uuid + "/assign$", "i").test(path),
    missionRevoke = new RegExp("^/admin/missions/" + uuid + "/revoke$", "i").test(path),
    incidentResolve = new RegExp("^/admin/mission-incidents/" + uuid + "/resolve$", "i").test(path),
    missionWrite = missionAssign || missionRevoke || incidentResolve,
    userRead = new RegExp("^/admin/users/" + uuid + "(/audit|/sessions)?$", "i").test(path) ||
      new RegExp("^/admin/(customers|farmers|riders)/" + uuid + "$", "i").test(path),
    userPatch = new RegExp("^/admin/users/" + uuid + "/(status|role|permissions)$", "i").test(path),
    kycRead = new RegExp("^/admin/(kyc|business-accounts)/" + uuid + "(/documents/" + uuid + "/download)?$", "i").test(path) ||
      new RegExp("^/admin/kyc/" + uuid + "/evidence/download$", "i").test(path),
    kycDocumentPatch = new RegExp("^/admin/(kyc|business-accounts)/" + uuid + "/documents/" + uuid + "/review$", "i").test(path),
    kycFinalPatch = new RegExp("^/admin/kyc/" + uuid + "/review$", "i").test(path),
    businessApproval = new RegExp("^/admin/pricing/customers/" + uuid + "/approval$", "i").test(path),
    kycPatch = kycDocumentPatch || kycFinalPatch || businessApproval,
    catalogRead = new RegExp("^/admin/catalog/(categories|products)/" + uuid + "$", "i").test(path) ||
      new RegExp("^/admin/inventory/" + uuid + "(/movements|/reservations)?$", "i").test(path) ||
      new RegExp("^/admin/pricing/products/" + uuid + "$", "i").test(path),
    categoryCreate = path === "/admin/catalog/categories" && req.method === "POST",
    categoryUpdate = new RegExp("^/admin/catalog/categories/" + uuid + "$", "i").test(path) && req.method === "PUT",
    categoryActive = new RegExp("^/admin/catalog/categories/" + uuid + "/active$", "i").test(path),
    categoryImageDelete = new RegExp("^/admin/catalog/categories/" + uuid + "/image$", "i").test(path) && req.method === "DELETE",
    productModeration = new RegExp("^/admin/catalog/products/" + uuid + "/moderation$", "i").test(path),
    productFeatured = new RegExp("^/admin/catalog/products/" + uuid + "/featured$", "i").test(path),
    catalogPatch = categoryActive || productModeration || productFeatured,
    catalogWrite = categoryCreate || categoryUpdate || catalogPatch,
    disputeRead = new RegExp("^/disputes/" + uuid + "$","i").test(path),
    disputeOpen = path === "/disputes" && req.method === "POST",
    disputeMessage = new RegExp("^/disputes/" + uuid + "/messages$","i").test(path),
    disputeDecision = new RegExp("^/disputes/" + uuid + "/decision$","i").test(path),
    disputeApprove = new RegExp("^/disputes/" + uuid + "/approve$","i").test(path),
    escrowRecover = new RegExp("^/admin/escrow/checkouts/" + uuid + "/recover$","i").test(path),
    disputeWrite = disputeOpen || disputeMessage || disputeDecision || disputeApprove || escrowRecover,
    financeRead = new RegExp("^/admin/(payments|disbursements)/"+uuid+"(/observations)?$","i").test(path) ||
      new RegExp("^/admin/reconciliation/runs/"+uuid+"/(lines|findings)$","i").test(path) ||
      new RegExp("^/admin/ledger/journals/"+uuid+"$","i").test(path),
    financeRefresh = new RegExp("^/admin/payments/"+uuid+"/refresh$","i").test(path) ||
      new RegExp("^/admin/disbursements/"+uuid+"/(dispatch|refresh|cancel)$","i").test(path),
    financeRefund = new RegExp("^/admin/disbursements/payments/"+uuid+"/refund$","i").test(path),
    financeReview = new RegExp("^/admin/reconciliation/findings/"+uuid+"/review$","i").test(path),
    financeImport = path === "/admin/reconciliation/statements",
    financeWrite = financeRefresh || financeRefund || financeReview || financeImport,
    riderRuleWrite = path === "/admin/rider-pay/rules" && req.method === "PUT",
    riderSettlement = path === "/admin/rider-pay/settlements" && req.method === "POST",
    riderAccrue = new RegExp("^/admin/rider-pay/missions/"+uuid+"/accrue$","i").test(path),
    riderWrite = riderRuleWrite || riderSettlement || riderAccrue,
    alertAck = new RegExp("^/admin/alerts/"+uuid+"/acknowledge$","i").test(path),
    personalOthers = path === "/auth/sessions/revoke-others",
    personal = new RegExp("^/auth/sessions/" + uuid + "/revoke$", "i").test(
      path,
    ),
    administrative = new RegExp(
      "^/admin/users/" + uuid + "/sessions(?:/" + uuid + ")?/revoke$",
      "i",
    ).test(path),
    logout = path === auth + "logout",
    upload = path === "/media",
    post = open.has(path) || logout || upload || personal || personalOthers || administrative || missionWrite || missionRoute || categoryCreate || disputeWrite || financeWrite || riderSettlement || riderAccrue || alertAck;
  const operator = /^\/admin\/payment\/operators\/[a-zA-Z0-9_-]{1,60}$/.test(
    path,
  );
  const binding =
    path === "/media/profile" ||
    /^\/admin\/catalog\/(categories\/[a-f0-9-]{36}\/image|banners\/[a-f0-9-]{36})$/i.test(
      path,
    );
  const method = post
    ? "POST"
    : categoryImageDelete ? "DELETE" : operator || userPatch || kycPatch || catalogPatch
      ? "PATCH"
      : binding || categoryUpdate || riderRuleWrite
        ? "PUT"
        : allowed.has(path) || auditDetail || checkoutDetail || orderEscrow || missionRead || missionHistory || userRead || kycRead || catalogRead || disputeRead || financeRead
          ? "GET"
          : null;
  if (!method || method !== req.method) return send(404);
  const agent = req.headers["user-agent"] || "Kitunga Admin";
  const id = req.headers.cookie
    ?.split(/; */)
    .find((v) => v.startsWith(cookie + "="))
    ?.slice(cookie.length + 1);
  function setCookie(value, age) {
    res.setHeader(
      "Set-Cookie",
      cookie +
        "=" +
        value +
        "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" +
        age +
        (secure ? "; Secure" : ""),
    );
  }
  if (open.has(path)) {
    let body = "";
    req.setEncoding("utf8");
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 4096) return send(413);
    }
    if (!body) return send(400);
    const { status, data } = await call(path, body, null, agent);
    // Recovery only authorizes re-enrollment. Only mfa/verify starts a session.
    if (path === auth + "mfa/recovery" && status >= 200 && status < 300) {
      if (status !== 200 || typeof data?.ticket !== "string" ||
          !/^[A-Za-z0-9_-]{43}$/.test(data.ticket) ||
          !Number.isSafeInteger(data.expiresIn) || data.expiresIn <= 0 || data.expiresIn > 300)
        return send(502);
      return send(200, { ticket: data.ticket, expiresIn: data.expiresIn });
    }
    if (path === auth + "activation/complete" && status === 200) {
      const codes = data?.recoveryCodes;
      if (!Array.isArray(codes) || codes.length !== 10 || new Set(codes).size !== 10 ||
          !codes.every(code => typeof code === "string" && /^[A-F0-9]{4}-[A-F0-9]{4}$/.test(code)))
        return send(502);
      return send(200, { recoveryCodes: codes });
    }
    if (path === auth + "mfa/verify" && status === 200) {
      if (!data?.accessToken || !data.refreshToken) return send(502);
      const key = randomBytes(32).toString("hex");
      sessions.delete(id);
      sessions.set(key, { ...data, until: Date.now() + 28800000 });
      setCookie(key, 28800);
      return send(204);
    }
    return send(status, data);
  }
  const s = sessions.get(id);
  if (logout) {
    sessions.delete(id);
    setCookie("", 0);
  }
  if (!s || s.until <= Date.now()) {
    sessions.delete(id);
    return send(logout ? 204 : 401);
  }
  if (mapConfig) {
    if (url.search) return send(400);
    const result = await authenticateAdmin(id, s, agent);
    if (sessions.get(id) !== s || s.until <= Date.now()) return send(401);
    if (result.status !== 200) return send(result.status);
    return mayReadMaps(result.data) ? send(200, mapsConfig) : send(403);
  }
  if ((missionRoute || path === "/admin/tracking/fleet/summary") && url.search) return send(400);
  if (missionHistory) {
    const keys = [...url.searchParams.keys()];
    if (keys.some(key => !["limit", "before"].includes(key)) || new Set(keys).size !== keys.length) return send(400);
    const limit = url.searchParams.get("limit");
    const before = url.searchParams.get("before");
    if (limit !== null && (!/^[1-9][0-9]{0,2}$/.test(limit) || Number(limit) > 500)) return send(400);
    if (before !== null && (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(before) || !Number.isFinite(Date.parse(before)))) return send(400);
  }
  let payload = logout ? "{}" : undefined,
    type;
  if (upload || (binding && !categoryImageDelete) || operator || administrative || missionWrite || missionRoute || userPatch || kycPatch || catalogWrite || disputeWrite || financeWrite || riderWrite || alertAck) {
    if (upload) {
      type = req.headers["content-type"];
      if (!type?.toLowerCase().startsWith("multipart/form-data;"))
        return send(415);
    }
    const chunks = [];
    let length = 0;
    for await (const chunk of req) {
      length += chunk.length;
      if (length > (upload ? 5 * 1024 * 1024 + 8192 : (financeImport ? 1048576 : (disputeWrite || riderSettlement) ? 24576 : 4096))) return send(413);
      chunks.push(chunk);
    }
    payload = Buffer.concat(chunks);
    if (missionRoute) {
      try {
        const data = payload.length ? JSON.parse(payload.toString()) : {};
        if (!data || typeof data !== "object" || Array.isArray(data) || Object.keys(data).length) return send(400);
        payload = "{}";
      } catch { return send(400); }
    }
    if (alertAck) payload="{}";
    if (riderWrite) {
      try{
        const d=payload.length?JSON.parse(payload.toString()):{};
        const isUuid=v=>typeof v==="string"&&new RegExp("^"+uuid+"$","i").test(v);
        if(riderRuleWrite){
          if(!["USD","CDF"].includes(d.currency)||typeof d.amount!=="string"||!/^[1-9][0-9]{0,15}$/.test(d.amount)||BigInt(d.amount)>9000000000000000n)return send(400);
          payload=JSON.stringify({currency:d.currency,amount:d.amount});
        }else if(riderSettlement){
          const ref=(v,max)=>typeof v==="string"&&v.trim().length>=3&&v.trim().length<=max;
          if(!isUuid(d.riderId)||!isUuid(d.requestId)||!["USD","CDF"].includes(d.currency)||!["BANK","CASH"].includes(d.method)||!Array.isArray(d.missionIds)||d.missionIds.length<1||d.missionIds.length>100||d.missionIds.some(v=>!isUuid(v))||new Set(d.missionIds).size!==d.missionIds.length||!ref(d.reference,128)||!ref(d.proofReference,500)||typeof d.paidAt!=="string"||!/(Z|[+-]\d{2}:\d{2})$/.test(d.paidAt)||!Number.isFinite(Date.parse(d.paidAt))||Date.parse(d.paidAt)>Date.now())return send(400);
          payload=JSON.stringify({riderId:d.riderId,requestId:d.requestId,currency:d.currency,missionIds:d.missionIds,method:d.method,reference:d.reference.trim(),proofReference:d.proofReference.trim(),paidAt:d.paidAt});
        }else payload="{}";
      }catch{return send(400);}
    }
    if (financeWrite) {
      try {
        const d=payload.length?JSON.parse(payload.toString()):{};
        if(financeRefund||financeReview){
          const note=financeRefund?d.reason:d.note;
          if(typeof note!=="string"||note.trim().length<5||note.trim().length>500)return send(400);
          if(financeRefund){
            if(typeof d.requestId!=="string"||!new RegExp("^"+uuid+"$","i").test(d.requestId))return send(400);
            payload=JSON.stringify({requestId:d.requestId,reason:note.trim()});
          }else payload=JSON.stringify({note:note.trim()});
        }else if(financeImport){
          const iso=x=>typeof x==="string"&&/(Z|[+-]\d{2}:\d{2})$/.test(x)&&Number.isFinite(Date.parse(x));
          const ref=x=>typeof x==="string"&&x.trim()===x&&x.length>0&&x.length<=128;
          if(!["mock","cinetpay","flexpaie"].includes(d.provider)||!["USD","CDF"].includes(d.currency)||typeof d.complete!=="boolean"||!ref(d.sourceReference)||!iso(d.periodStart)||!iso(d.periodEnd)||!Array.isArray(d.lines)||d.lines.length>500)return send(400);
          const start=Date.parse(d.periodStart),end=Date.parse(d.periodEnd),seen=new Set();
          if(start>=end||end>Date.now()||end-start>31*86400000)return send(400);
          const lines=[];
          for(const l of d.lines){
            if(!l||!["IN","OUT"].includes(l.direction)||!ref(l.providerReference)||(l.merchantId!==undefined&&!ref(l.merchantId))||typeof l.amount!=="string"||!/^[1-9][0-9]{0,15}$/.test(l.amount)||!iso(l.occurredAt)||Date.parse(l.occurredAt)<start||Date.parse(l.occurredAt)>=end)return send(400);
            const key=l.direction+":"+l.providerReference;if(seen.has(key))return send(400);seen.add(key);
            lines.push({direction:l.direction,providerReference:l.providerReference,...(l.merchantId?{merchantId:l.merchantId}:{}),amount:l.amount,occurredAt:l.occurredAt});
          }
          payload=JSON.stringify({provider:d.provider,currency:d.currency,periodStart:d.periodStart,periodEnd:d.periodEnd,complete:d.complete,sourceReference:d.sourceReference,lines});
        }else payload="{}";
      }catch{return send(400);}
    }
    if (disputeWrite) {
      try {
        const d=payload.length?JSON.parse(payload.toString()):{};
        if(disputeOpen||disputeDecision){
          if(typeof d.reason!=="string"||d.reason.trim().length<10||d.reason.trim().length>2000)return send(400);
          const reason=d.reason.trim();
          if(disputeOpen){
            if(typeof d.orderId!=="string"||!new RegExp("^"+uuid+"$","i").test(d.orderId))return send(400);
            payload=JSON.stringify({orderId:d.orderId,reason});
          }else{
            if(!["DISMISS","REFUND_REVIEW"].includes(d.action))return send(400);
            payload=JSON.stringify({action:d.action,reason});
          }
        }else if(disputeMessage){
          if(typeof d.body!=="string"||!d.body.trim()||d.body.trim().length>4000)return send(400);
          payload=JSON.stringify({body:d.body.trim()});
        }else payload="{}";
      }catch{return send(400);}
    }
    if (catalogWrite) {
      try {
        const d=JSON.parse(payload.toString());
        if(categoryCreate||categoryUpdate){
          const units=["KG","BOTTE","PLATEAU","CAISSE","SAC","CASIER","PIECE","CAGEOT"];
          if(typeof d.name!=="string"||!d.name.trim()||d.name.trim().length>100||
            !(d.description===null||typeof d.description==="string"&&d.description.length<=500)||
            !Number.isInteger(d.position)||d.position<0||d.position>10000||
            !Array.isArray(d.allowedUnits)||!d.allowedUnits.length||d.allowedUnits.length>8||new Set(d.allowedUnits).size!==d.allowedUnits.length||d.allowedUnits.some(u=>!units.includes(u)))return send(400);
          const input={name:d.name.trim(),description:d.description,position:d.position,allowedUnits:d.allowedUnits};
          if(categoryCreate){
            if(typeof d.code!=="string"||!/^[A-Z][A-Z0-9_]{1,39}$/.test(d.code)||d.parentId!==undefined&&(typeof d.parentId!=="string"||!new RegExp("^"+uuid+"$","i").test(d.parentId)))return send(400);
            payload=JSON.stringify({...input,code:d.code,...(d.parentId?{parentId:d.parentId}:{})});
          }else payload=JSON.stringify(input);
        }else if(categoryActive){
          if(typeof d.active!=="boolean")return send(400);payload=JSON.stringify({active:d.active});
        }else if(productModeration){
          if(typeof d.blocked!=="boolean"||typeof d.reason!=="string"||d.reason.trim().length<5||d.reason.trim().length>500)return send(400);
          payload=JSON.stringify({blocked:d.blocked,reason:d.reason.trim()});
        }else{
          if(d.rank!==null&&(!Number.isInteger(d.rank)||d.rank<0||d.rank>10000))return send(400);payload=JSON.stringify({rank:d.rank});
        }
      }catch{return send(400);}
    }
    if (kycPatch) {
      try {
        const data = JSON.parse(payload.toString());
        if (typeof data.reason !== "string" || data.reason.trim().length < 5 || data.reason.trim().length > 500) return send(400);
        const reason = data.reason.trim();
        if (businessApproval) {
          if (typeof data.approved !== "boolean" || typeof data.requestId !== "string" || !new RegExp("^" + uuid + "$","i").test(data.requestId)) return send(400);
          payload = JSON.stringify({requestId:data.requestId,approved:data.approved,reason});
        } else {
          const decisions = kycFinalPatch ? ["APPROVED","REJECTED","CHANGES_REQUESTED"] : ["APPROVED","REJECTED"];
          if (!decisions.includes(data.decision)) return send(400);
          payload = JSON.stringify({decision:data.decision,reason});
        }
      } catch { return send(400); }
    }
    if (userPatch) {
      try {
        const data = JSON.parse(payload.toString());
        if (typeof data.reason !== "string" || data.reason.trim().length < 5 || data.reason.trim().length > 500) return send(400);
        const reason = data.reason.trim();
        if (path.endsWith("/status")) {
          if (typeof data.active !== "boolean") return send(400);
          payload = JSON.stringify({ active: data.active, reason });
        } else if (path.endsWith("/role")) {
          if (!["CUSTOMER", "FARMER"].includes(data.role)) return send(400);
          payload = JSON.stringify({ role: data.role, reason });
        } else {
          if (!Array.isArray(data.permissions) || data.permissions.length > 100 ||
              data.permissions.some(p => typeof p !== "string" || !/^[a-z][a-z.]{1,80}$/.test(p)) ||
              new Set(data.permissions).size !== data.permissions.length) return send(400);
          payload = JSON.stringify({ permissions: data.permissions, reason });
        }
      } catch { return send(400); }
    }
    if (missionWrite) {
      try {
        const data = JSON.parse(payload.toString());
        const validId = (v) => typeof v === "string" && new RegExp("^" + uuid + "$", "i").test(v);
        const validReason = (v) => typeof v === "string" && v.trim().length >= 5 && v.trim().length <= 500;
        if (missionAssign) {
          if (!validId(data.riderId) || !validId(data.requestId)) return send(400);
          payload = JSON.stringify({ riderId: data.riderId, requestId: data.requestId });
        } else if (missionRevoke) {
          if (!validId(data.requestId) || !Number.isSafeInteger(data.expectedRevision) || data.expectedRevision < 1 || data.expectedRevision > 2000000000 || !validReason(data.reason)) return send(400);
          payload = JSON.stringify({ requestId: data.requestId, expectedRevision: data.expectedRevision, reason: data.reason.trim() });
        } else {
          if (!validReason(data.resolution)) return send(400);
          payload = JSON.stringify({ resolution: data.resolution.trim() });
        }
      } catch { return send(400); }
    }
    if (administrative) {
      try {
        const { reason } = JSON.parse(payload.toString());
        if (
          typeof reason !== "string" ||
          [...reason.trim()].length < 5 ||
          [...reason.trim()].length > 500
        )
          return send(400);
        payload = JSON.stringify({ reason: reason.trim() });
      } catch {
        return send(400);
      }
    }
    if (operator) {
      try {
        const { logoId } = JSON.parse(payload.toString());
        if (typeof logoId !== "string") return send(400);
        payload = JSON.stringify({ logoId });
      } catch {
        return send(400);
      }
    }
  }
  const run = token =>
    call(
      path + (personal || personalOthers || administrative || missionWrite || userPatch || kycPatch || catalogWrite || categoryImageDelete || disputeWrite || financeWrite || riderWrite || alertAck ? "" : url.search),
      payload,
      token,
      agent,
      method,
      type,
    );
  const result = await authenticatedRequest({
    session: s,
    run,
    refresh: refreshToken => call(auth + "refresh", JSON.stringify({ refreshToken }), null, agent),
    invalidate: () => { if (sessions.get(id) === s) sessions.delete(id); },
  });
  if (
    personal &&
    result.status === 204 &&
    url.searchParams.get("current") === "1"
  ) {
    sessions.delete(id);
    setCookie("", 0);
  }
  if (result.status === 401) sessions.delete(id);
  send(result.status, result.data);
}
const authenticateAdmin = (id, session, agent) => authenticatedRequest({
    session,
    run: token => call(auth + "me", undefined, token, agent),
    refresh: refreshToken => call(auth + "refresh", JSON.stringify({ refreshToken }), null, agent),
    invalidate: () => { if (sessions.get(id) === session) sessions.delete(id); },
  });
const relay = createFleetRelay({ base, sessions, cookieName: cookie, authenticate: authenticateAdmin });
const types = {
  html: "text/html; charset=utf-8",
  css: "text/css",
  js: "text/javascript",
  woff2: "font/woff2",
  svg: "image/svg+xml",
};
createServer(async (req, res) => {
  const nonce = randomBytes(18).toString("base64");
  res.setHeader(
    "Content-Security-Policy",
    mapsCsp(nonce, mapsConfig.enabled),
  );
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", mapsConfig.enabled ? "strict-origin-when-cross-origin" : "no-referrer");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (secure) res.setHeader("Strict-Transport-Security","max-age=31536000");
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/health/live" || url.pathname === "/health/ready") {
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Content-Type", "application/json");
      if (req.method !== "GET" && req.method !== "HEAD") { res.setHeader("Allow","GET, HEAD"); res.writeHead(405); return res.end(); }
      let ready = true;
      if (url.pathname.endsWith("/ready")) {
        try {
          await readFile(new URL("./dist/index.html", import.meta.url));
          const upstream = await fetch(base + "/health/ready", { redirect: "error", signal: AbortSignal.timeout(4000) });
          ready = upstream.ok && (await upstream.json()).status === "ready";
        } catch { ready = false; }
      }
      res.writeHead(ready ? 200 : 503);
      return res.end(req.method === "HEAD" ? undefined : JSON.stringify({ status: ready ? (url.pathname.endsWith("/ready") ? "ready" : "ok") : "unavailable", service: "kitunga-admin" }));
    }
    if (url.pathname === "/api/admin/tracking/live") return await relay(req, res, url);
    if (url.pathname.startsWith("/api/")) return await api(req, res, url);
    const file = url.pathname === "/" ? "/index.html" : url.pathname;
    if (
      file !== "/index.html" &&
      !/^\/assets\/[\w.-]+\.(css|js|woff2|svg)$/.test(file)
    ) {
      res.writeHead(404);
      return res.end();
    }
    const bytes = await readFile(new URL("./dist" + file, import.meta.url));
    res.setHeader("Content-Type", types[file.split(".").pop()]);
    if (file === "/index.html") {
      res.setHeader("Cache-Control", "no-store");
      return res.end(mapsHtml(bytes.toString(), nonce, mapsConfig.enabled));
    }
    res.end(bytes);
  } catch {
    res.writeHead(502);
    res.end();
  }
}).listen(port, "0.0.0.0");
