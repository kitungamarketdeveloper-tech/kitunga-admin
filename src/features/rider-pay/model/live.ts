export type Currency="USD"|"CDF";
export type Page<T>={items:T[];total:number;page:number;limit:number};
export type Rule={id:string;currency:Currency;amount:string;current:boolean;createdAt:string;retiredAt:string|null;createdBy:string};
export type Earning={missionId:string;riderId:string;ruleId:string;currency:Currency;amount:string;journalId:string;earnedAt:string;status:"PAID"|"UNPAID";settlementId:string|null};
export type Settlement={id:string;riderId:string;currency:Currency;amount:string;method:"BANK"|"CASH";reference:string;proofReference:string;paidAt:string;recordedBy:string;journalId:string;lines:{missionId:string}[]};
export type SettlementInput={riderId:string;currency:Currency;missionIds:string[];requestId:string;method:"BANK"|"CASH";reference:string;proofReference:string;paidAt:string};
export type Account={id:string;ownerId:string;currency:Currency;balance:string;debitTotal:string;creditTotal:string};
export const uuid=(s:string)=>/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(s);
export const date=(s:string|null)=>s?new Intl.DateTimeFormat("fr-FR",{dateStyle:"short",timeStyle:"short",timeZone:"Africa/Kinshasa"}).format(new Date(s)):"—";
export function money(s:string,c:string){const n=BigInt(s),a=n<0n?-n:n;return(n<0n?"−":"")+(a/100n).toLocaleString("fr-FR")+","+(a%100n).toString().padStart(2,"0")+" "+c;}
export function minor(s:string){const v=s.trim().replace(",",".");if(!/^(0|[1-9][0-9]{0,13})(\.[0-9]{1,2})?$/.test(v))return null;const [whole,frac=""]=v.split(".");const n=BigInt(whole)*100n+BigInt(frac.padEnd(2,"0"));return n>0n&&n<=9000000000000000n?n.toString():null;}
export function eligibleSelection(rows:Earning[]){return rows.length>0&&rows.length<=100&&new Set(rows.map(r=>r.missionId)).size===rows.length&&rows.every(r=>r.status==="UNPAID"&&r.riderId===rows[0].riderId&&r.currency===rows[0].currency)&&rows.reduce((n,r)=>n+BigInt(r.amount),0n)<=9000000000000000n;}
export function paidAtValid(value:string,rows:Earning[]){const t=Date.parse(value);return Number.isFinite(t)&&t<=Date.now()&&rows.every(r=>t>=Date.parse(r.earnedAt));}
