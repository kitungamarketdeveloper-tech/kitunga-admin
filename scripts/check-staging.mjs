import { pathToFileURL } from "node:url";
const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const str=x=>typeof x==="string"&&x.length>0;
const integer=x=>Number.isSafeInteger(x)&&x>=0;
const minor=x=>typeof x==="string"&&/^-?\d+$/.test(x);
const currency=x=>["USD","CDF"].includes(x);
const page=(x,row=()=>true)=>obj(x)&&Array.isArray(x.items)&&integer(x.total)&&x.total>=x.items.length&&x.page===1&&x.limit===20&&x.items.length<=20&&x.items.every(row);
const moneyRows=(...keys)=>x=>obj(x)&&currency(x.currency)&&keys.every(k=>minor(x[k]));
const id=x=>obj(x)&&str(x.id);
const FLEET_COUNTS=["total","live","stale","missing","notExpected","attention"];
const fleetCounts=x=>obj(x)&&FLEET_COUNTS.every(k=>integer(x[k]))&&x.total===x.live+x.stale+x.missing+x.notExpected&&x.attention===x.stale+x.missing;
/** Contrat GET /admin/tracking/fleet/summary : parseFleetSummary (model/summary). */
export function isFleetSummary(x){
 if(!fleetCounts(x)||!str(x.asOf)||!Number.isFinite(Date.parse(x.asOf))||!Array.isArray(x.zones))return false;
 const seen=new Set();
 if(!x.zones.every(z=>fleetCounts(z)&&str(z.zone)&&!seen.has(z.zone)&&(seen.add(z.zone),true)))return false;
 return FLEET_COUNTS.every(k=>x.zones.reduce((s,z)=>s+z[k],0)===x[k]);
}
/** Contrat GET /admin/tracking/map/config : {enabled:false} | {enabled:true,browserKey,mapId}. Jamais la clé Routes. */
export function isMapConfig(x){
 if(!obj(x)||typeof x.enabled!=="boolean")return false;
 const keys=Object.keys(x);
 if(keys.some(k=>/secret|routes|server.?key/i.test(k)))return false;
 if(x.enabled===false)return keys.length===1&&keys[0]==="enabled";
 return str(x.browserKey)&&str(x.mapId)&&keys.every(k=>["enabled","browserKey","mapId"].includes(k));
}
export const checks=[
 ["Authentification","auth/admin/me",x=>obj(x)&&x.role==="ADMIN"&&x.superAdmin===true&&Array.isArray(x.permissions)],
 ["Médiathèque","media/library",x=>Array.isArray(x)&&x.every(id)],
 ["Tableau de bord","dashboard?days=7",x=>obj(x)&&x.role==="ADMIN"&&Array.isArray(x.activity)&&x.activity.length===7&&Array.isArray(x.recentOrders)&&Array.isArray(x.protectedFunds)&&x.protectedFunds.every(moneyRows("held","disputed","total"))],
 ["Commandes","admin/orders?page=1&limit=20",x=>page(x,r=>id(r)&&str(r.reference)&&Array.isArray(r.orders)&&currency(r.currency)&&minor(r.subtotal))],
 ["Missions","admin/missions?page=1&limit=20",x=>page(x,id)],
 ["Synthèse flotte","admin/tracking/fleet/summary",isFleetSummary],
 ["Config carte","admin/tracking/map/config",isMapConfig],
 ["Incidents","admin/mission-incidents?page=1&limit=20",x=>page(x,id)],
 ["Utilisateurs","admin/users?page=1&limit=20",x=>page(x,r=>id(r)&&str(r.role)&&Array.isArray(r.permissions))],
 ["KYC","admin/kyc?page=1&limit=20",x=>page(x,id)],
 ["Catalogue","admin/catalog/categories",x=>Array.isArray(x)&&x.every(id)],
 ["Produits","admin/catalog/products?page=1&limit=20",x=>page(x,id)],
 ["Litiges","disputes?page=1&limit=20",x=>page(x,id)],
 ["Séquestre","admin/escrow?page=1&limit=20",x=>page(x,moneyRows("gross","deliveryFee","commission","net"))],
 ["Encaissements","admin/payments?page=1&limit=20",x=>page(x,moneyRows("amount"))],
 ["Décaissements","admin/disbursements?page=1&limit=20",x=>page(x,moneyRows("gross","fee","net"))],
 ["Rapprochement","admin/reconciliation/controls",x=>obj(x)&&str(x.asOf)&&Array.isArray(x.controls)&&x.controls.length===7&&x.controls.every(c=>str(c.code)&&minor(c.count))],
 ["Comptabilité","admin/ledger/trial-balance",x=>obj(x)&&Array.isArray(x.currencies)&&x.currencies.length===2&&new Set(x.currencies.map(c=>c.currency)).size===2&&x.currencies.every(c=>moneyRows("debitTotal","creditTotal","difference")(c)&&typeof c.balanced==="boolean")],
 ["Rémunérations Rider","admin/rider-pay/earnings?page=1&limit=20",x=>page(x,r=>moneyRows("amount")(r)&&str(r.missionId)&&["PAID","UNPAID"].includes(r.status))],
 ["Alertes","admin/alerts?status=ACTIVE&page=1&limit=20",x=>page(x,r=>id(r)&&["OPEN","ACKNOWLEDGED"].includes(r.status)&&[1,2].includes(r.priority))],
 ["Audit","admin/audit?page=1&limit=20",x=>obj(x)&&obj(x.summary)&&page({...x,total:x.summary.total},id)],
 ["Sessions","admin/security/sessions?page=1&limit=20",x=>page(x,id)&&obj(x.summary)&&integer(x.summary.activeSessions)],
 ["Matrice des droits","admin/security/access-matrix",x=>obj(x)&&Array.isArray(x.roles)&&Array.isArray(x.rows)],
 ["Sessions personnelles","auth/sessions?page=1&limit=20",x=>page(x,id)]
];
export function stagingTarget(raw,confirm){
 const u=new URL(raw);
 if(u.username||u.password||u.search||u.hash||u.pathname!=="/"||!["https:","http:"].includes(u.protocol))throw Error("Origine de recette invalide.");
 if(u.protocol==="http:"&&!["localhost","127.0.0.1","[::1]"].includes(u.hostname))throw Error("HTTPS obligatoire hors machine locale.");
 if(confirm!==u.origin)throw Error("Confirmez explicitement l’origine de recette (KITUNGA_STAGING_CONFIRM).");
 return u.origin;
}
export async function verifyStaging({origin,cookie,fetcher=fetch,report=console.log}){
 if(!/^(?:__Host-kitunga|kitunga)=[a-f0-9]{64}$/i.test(cookie))throw Error("Cookie de session de recette invalide.");
 let failed=0;
 for(const [label,path,validate] of checks){
  try{
   const res=await fetcher(origin+"/api/"+path,{method:"GET",headers:{"X-Kitunga":"admin","Cookie":cookie,"Accept":"application/json"},redirect:"error",signal:AbortSignal.timeout(100000)});
   if(res.status!==200){failed++;report("ÉCHEC "+label+" · HTTP "+res.status);if(label==="Authentification")break;continue;}
   const body=await res.json();
   if(!validate(body)){failed++;report("ÉCHEC "+label+" · contrat de réponse non conforme");if(label==="Authentification")break;continue;}
   report("OK "+label+(Array.isArray(body?.items)?" · "+body.items.length+" ligne(s) vérifiée(s)":""));
  }catch{failed++;report("ÉCHEC "+label+" · réponse indisponible ou invalide");if(label==="Authentification")break;}
 }
 return failed;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const origin=stagingTarget(process.env.KITUNGA_STAGING_URL??"",process.env.KITUNGA_STAGING_CONFIRM);
  const failures=await verifyStaging({origin,cookie:process.env.KITUNGA_STAGING_COOKIE??""});
  console.log(failures?"Recette incomplète : "+failures+" échec(s).":"Contrats de lecture contrôlés. Les mutations et les parcours visuels restent à tester.");
  process.exitCode=failures?1:0;
 }catch(e){console.error(e instanceof Error?e.message:"Configuration invalide.");process.exitCode=1;}
}
