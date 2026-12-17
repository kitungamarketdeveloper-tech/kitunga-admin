import { pathToFileURL } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";
import { stagingTarget } from "./check-staging.mjs";
import { fleetFrame } from "../server/fleet-frame.mjs";

const COOKIE = /^(?:__Host-kitunga|kitunga)=[a-f0-9]{64}$/i;
const MAX_FRAME = 1024 * 1024 + 1024;
const MAX_SUMMARY = 256 * 1024;
const FRAME_TIMEOUT = 25_000;
const integer = value => Number.isSafeInteger(value) && value >= 0;

export function probeConfig(env) {
  const origin = stagingTarget(env.KITUNGA_STAGING_URL ?? "", env.KITUNGA_STAGING_CONFIRM);
  if (env.KITUNGA_LOAD_CONFIRM !== "ISOLATED_STAGING_ONLY") throw Error("Confirmer le test de charge isolé.");
  let cookies;
  try { cookies = JSON.parse(env.KITUNGA_LOAD_COOKIES ?? "[]"); }
  catch { throw Error("Liste de sessions invalide."); }
  if (!Array.isArray(cookies) || cookies.length < 1 || cookies.length > 10 ||
      cookies.some(value => typeof value !== "string" || !COOKIE.test(value)) ||
      new Set(cookies.map(value => value.split("=")[1].toLowerCase())).size !== cookies.length) {
    throw Error("Fournir 1 à 10 cookies de sessions de test distinctes.");
  }
  const raw = env.KITUNGA_LOAD_SECONDS ?? "60";
  const seconds = Number(raw);
  if (!/^\d{2,3}$/.test(raw) || seconds < 30 || seconds > 120) throw Error("Durée autorisée : 30 à 120 secondes.");
  return { origin, cookies, durationMs: seconds * 1000 };
}

function headers(cookie, accept) {
  return { "Cookie": cookie, "Accept": accept, "X-Kitunga": "admin", "Sec-Fetch-Site": "same-origin" };
}

async function summaryBody(response) {
  if (!response.ok || !response.body) throw Error("summary unavailable");
  const reader = response.body.getReader();
  try {
    let total = 0;
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let text = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_SUMMARY) throw Error("summary too large");
      text += decoder.decode(value, { stream: true });
    }
    const data = JSON.parse(text + decoder.decode());
    const keys = ["total","live","stale","missing","notExpected","attention"];
    const valid = row => row && keys.every(key => integer(row[key])) &&
      row.total === row.live + row.stale + row.missing + row.notExpected &&
      row.attention === row.stale + row.missing;
    if (!valid(data) || !Number.isFinite(Date.parse(data.asOf)) || !Array.isArray(data.zones) ||
        !data.zones.every(row => valid(row) && typeof row.zone === "string") ||
        keys.some(key => data.zones.reduce((sum,row) => sum + row[key],0) !== data[key])) throw Error("invalid summary");
  } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
}

async function stream({origin,cookie,signal,fetcher}) {
  const started = performance.now();
  let frames = 0, firstMs = null, maxGapMs = 0, lastFrame = started, maxAgeMs = 0, failed = false;
  let reader;
  try {
    const response = await fetcher(origin + "/api/admin/tracking/live", {
      headers: headers(cookie,"text/event-stream"),redirect:"error",signal
    });
    if (!response.ok || !response.headers.get("content-type")?.startsWith("text/event-stream") || !response.body) {
      await response.body?.cancel();
      throw Error("stream unavailable");
    }
    reader = response.body.getReader();
    let buffer = "";
    const decoder = new TextDecoder("utf-8",{fatal:true});
    for (;;) {
      const {done,value} = await reader.read();
      if (done) { if (!signal.aborted) failed = true; break; }
      buffer += decoder.decode(value,{stream:true});
      for (;;) {
        const match = /\r?\n\r?\n/.exec(buffer);
        if (!match) break;
        const frame = buffer.slice(0,match.index);
        buffer = buffer.slice(match.index+match[0].length);
        if (Buffer.byteLength(frame)>MAX_FRAME) throw Error("oversized frame");
        const lines = frame.split(/\r?\n/);
        const event = lines.find(line=>line.startsWith("event:"))?.slice(6).trim();
        if (event === "unavailable") throw Error("stream unavailable");
        if (event !== "snapshot") continue;
        const data = lines.filter(line=>line.startsWith("data:")).map(line=>line.slice(5).replace(/^ /,"")).join("\n");
        const parsed = JSON.parse(data);
        fleetFrame(parsed);
        const age = Date.now()-Date.parse(parsed.asOf);
        if (!Number.isFinite(age)||age>30_000||age< -15_000) throw Error("old snapshot");
        const now = performance.now();
        if (!frames) firstMs = now-started;
        else maxGapMs = Math.max(maxGapMs,now-lastFrame);
        maxAgeMs = Math.max(maxAgeMs,age);
        lastFrame=now; frames++;
      }
      if (Buffer.byteLength(buffer)>MAX_FRAME) throw Error("oversized frame");
    }
  } catch { if (!signal.aborted) failed=true; }
  finally { if(reader){await reader.cancel().catch(()=>{});reader.releaseLock();} }
  return {frames,firstMs,maxGapMs,maxAgeMs,failed:failed||frames<2||
    (firstMs??Infinity)>=FRAME_TIMEOUT||maxGapMs>=FRAME_TIMEOUT||performance.now()-lastFrame>=FRAME_TIMEOUT};
}

async function summaries({origin,cookie,signal,fetcher,pollMs}) {
  const timings=[]; let errors=0;
  while (!signal.aborted) {
    const started=performance.now();
    try {
      const response=await fetcher(origin+"/api/admin/tracking/fleet/summary",{
        headers:headers(cookie,"application/json"),redirect:"error",
        signal:AbortSignal.any([signal,AbortSignal.timeout(8000)])
      });
      await summaryBody(response);
      timings.push(performance.now()-started);
    } catch { if (!signal.aborted) errors++; }
    try { await sleep(pollMs,undefined,{signal}); } catch { break; }
  }
  return {timings,errors};
}

function percentile(values,fraction) {
  if (!values.length) return null;
  const ordered=[...values].sort((a,b)=>a-b);
  return Math.round(ordered[Math.ceil(ordered.length*fraction)-1]);
}

/** CLI enforces test-only target and concurrency. Short durations are injectable for local tests. */
export async function runFleetProbe({origin,cookies,durationMs,pollMs=10_000,fetcher=fetch}) {
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),durationMs);
  try {
    const [streams,reads]=await Promise.all([
      Promise.all(cookies.map(cookie=>stream({origin,cookie,signal:controller.signal,fetcher}))),
      Promise.all(cookies.map(cookie=>summaries({origin,cookie,signal:controller.signal,fetcher,pollMs})))
    ]);
    const timings=reads.flatMap(read=>read.timings);
    const failures=streams.filter(s=>s.failed).length;
    const errors=reads.reduce((sum,read)=>sum+read.errors,0);
    return {sessions:cookies.length,streamsFailed:failures,snapshots:streams.reduce((sum,s)=>sum+s.frames,0),
      firstFrameP95Ms:percentile(streams.flatMap(s=>s.firstMs===null?[]:[s.firstMs]),.95),
      maxGapMs:Math.round(Math.max(0,...streams.map(s=>s.maxGapMs))),
      maxSnapshotAgeMs:Math.round(Math.max(0,...streams.map(s=>s.maxAgeMs))),
      summaryReads:timings.length,summaryErrors:errors,summaryP95Ms:percentile(timings,.95),
      passed:failures===0&&errors===0&&reads.every(read=>read.timings.length>0)};
  } finally { clearTimeout(timer);controller.abort(); }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try {
    const config=probeConfig(process.env);
    const result=await runFleetProbe(config);
    // No cookies, response bodies, coordinates or mission IDs in logs.
    console.log(JSON.stringify(result,null,2));
    process.exitCode=result.passed?0:1;
  }catch{console.error("Configuration ou mesure invalide. Vérifier les variables de recette.");process.exitCode=1;}
}
