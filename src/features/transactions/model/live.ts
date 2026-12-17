export type Page<T>={items:T[];total:number;page:number;limit:number};
export type Currency="USD"|"CDF";
export type Payment={id:string;checkoutId:string;operatorCode:string;currency:Currency;amount:string;state:string;provider:string;providerReference:string|null;journalId:string|null;createdAt:string;capturedAt:string|null;requiresReview:boolean};
export type Disbursement={id:string;kind:"WITHDRAWAL"|"REFUND";currency:Currency;gross:string;fee:string;net:string;state:string;provider:string;providerReference:string|null;ownerId:string;destinationId:string|null;paymentId:string|null;requestedBy:string;dispatchedBy:string|null;reason:string|null;reserveJournalId:string|null;finalJournalId:string|null;createdAt:string;settledAt:string|null};
export type Observation={id:string;providerState:string;providerReference:string|null;observedCurrency:string|null;observedAmount:string|null;disposition:string;createdAt:string};
export type Run={id:string;provider:string;currency:Currency;periodStart:string;periodEnd:string;complete:boolean;sourceReference:string;createdAt:string;summary:unknown};
export type Finding={id:string;runId:string;code:string;direction:string;subjectKey:string;evidence:unknown;createdAt:string;review:{actorId:string;note:string;createdAt:string}|null};
export type StatementLine={direction:"IN"|"OUT";providerReference:string;merchantId?:string;amount:string;occurredAt:string};
export type Statement={provider:"mock"|"cinetpay"|"flexpaie";currency:Currency;periodStart:string;periodEnd:string;complete:boolean;sourceReference:string;lines:StatementLine[]};
export type Line=StatementLine&{id:string};
export type Rule={id:string;currency:Currency;fixedFee:string;minimum:string;maximum:string;dailyLimit:string;current:boolean;createdAt:string};
export type Journal={id:string;reference:string;currency:Currency;sourceType:string;sourceId:string;postedAt:string;entries:{id:string;side:string;amount:string;account:{kind:string;scopeKey:string}}[]};
export type Account={id:string;kind:string;currency:Currency;scopeKey:string;balance:string;debitTotal:string;creditTotal:string};
export type Trial={currency:Currency;debitTotal:string;creditTotal:string;difference:string;balanced:boolean;accountCount:number};
export const paymentStates=["INITIATING","PENDING","UNKNOWN","FAILED","CAPTURED","CAPTURED_REVIEW"];
export const disbursementStates=["RESERVED","INITIATING","PENDING","UNKNOWN","SUCCEEDED","FAILED","CANCELLED"];
export const labels:Record<string,string>={INITIATING:"Initiation",PENDING:"En attente réseau",UNKNOWN:"Résultat incertain",FAILED:"Échec",CAPTURED:"Capture vérifiée",CAPTURED_REVIEW:"Capture à examiner",RESERVED:"Fonds réservés",SUCCEEDED:"Succès confirmé",CANCELLED:"Annulé",WITHDRAWAL:"Retrait Farmer",REFUND:"Remboursement"};
export const date=(s:string|null)=>s?new Intl.DateTimeFormat("fr-FR",{dateStyle:"short",timeStyle:"short",timeZone:"Africa/Kinshasa"}).format(new Date(s)):"—";
export const uuid=(s:string)=>/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(s);
export function money(s:string,c:string){const n=BigInt(s),a=n<0n?-n:n;return(n<0n?"−":"")+(a/100n).toLocaleString("fr-FR")+","+(a%100n).toString().padStart(2,"0")+" "+c;}
export const mayDispatch=(d:Disbursement,actor:string,allowed:boolean)=>allowed&&d.state==="RESERVED"&&(d.kind!=="REFUND"||d.requestedBy!==actor);
export const mayCancel=(d:Disbursement,allowed:boolean)=>allowed&&d.state==="RESERVED";
export const mayRefund=(p:Payment,allowed:boolean)=>allowed&&p.state==="CAPTURED_REVIEW"&&!!p.providerReference&&!!p.journalId;
export const mayRefresh=(d:Disbursement)=>!["RESERVED","CANCELLED"].includes(d.state);
export const validNote=(s:string)=>s.trim().length>=5&&s.trim().length<=500;
export function parseStatement(raw:string):Statement{
 const d=JSON.parse(raw);
 const iso=(x:unknown)=>typeof x==="string"&&/(Z|[+-]\d{2}:\d{2})$/.test(x)&&Number.isFinite(Date.parse(x));
 const ref=(x:unknown)=>typeof x==="string"&&x.trim()===x&&x.length>0&&x.length<=128;
 if(!d||!["mock","cinetpay","flexpaie"].includes(d.provider)||!["USD","CDF"].includes(d.currency)||typeof d.complete!=="boolean"||!ref(d.sourceReference)||!iso(d.periodStart)||!iso(d.periodEnd)||!Array.isArray(d.lines)||d.lines.length>500)throw new Error("Format du relevé invalide.");
 const start=Date.parse(d.periodStart),end=Date.parse(d.periodEnd);
 if(start>=end||end> Date.now()||end-start>31*86400000)throw new Error("Période clôturée de 31 jours maximum.");
 const seen=new Set<string>();
 const lines:StatementLine[]=d.lines.map((l:StatementLine)=>{
  if(!l||!["IN","OUT"].includes(l.direction)||!ref(l.providerReference)||(l.merchantId!==undefined&&!ref(l.merchantId))||typeof l.amount!=="string"||!/^[1-9][0-9]{0,15}$/.test(l.amount)||!iso(l.occurredAt)||Date.parse(l.occurredAt)<start||Date.parse(l.occurredAt)>=end)throw new Error("Ligne de relevé invalide.");
  const key=l.direction+":"+l.providerReference;if(seen.has(key))throw new Error("Référence PSP en double.");seen.add(key);
  return {direction:l.direction,providerReference:l.providerReference,...(l.merchantId?{merchantId:l.merchantId}:{}),amount:l.amount,occurredAt:l.occurredAt};
 });
 return {provider:d.provider,currency:d.currency,periodStart:d.periodStart,periodEnd:d.periodEnd,complete:d.complete,sourceReference:d.sourceReference,lines};
}
