export type Unit = { code:string; label:string; symbol:string; kind:string };
export type Category = { id:string; code:string; name:string; parentId:string|null; description:string|null; position:number; active:boolean; effectiveActive:boolean; allowedUnits:string[]; imageMediaId:string|null };
export type CategoryInput = { name:string; description:string|null; position:number; allowedUnits:string[] };
export type CategoryCreate = CategoryInput & {code:string;parentId?:string};
export type Price = {id:string;segment:string;currency:string;saleUnit:string;stockUnit:string;stockPerSale:number;tiers:{minQuantity:number;unitAmount:number|string}[];current:boolean;createdAt:string};
export type Product = {id:string;name:string;description:string;origin:string;unit:string;farmerId:string;category:{id:string;name:string};publicationStatus:string;blocked:boolean;moderationReason:string|null;featuredRank:number|null;prices:Price[];images:{mediaId:string;position:number}[]};
export type Inventory = {physical:number;reserved:number;available:number;lowThreshold:number;status:string;unit:string};
export type Movement = {id:string;kind:string;physicalDelta:number;reservedDelta:number;physicalAfter:number;reservedAfter:number;createdAt:string;reason:string};
export type Reservation = {id:string;reference:string;quantity:number;status:string;expiresAt:string;awaitingExpiry:boolean};
export type Page<T> = {items:T[];total:number;page:number;limit:number};
export const publication:Record<string,string>={PUBLISHED:"Publié",PAUSED:"En pause",DRAFT:"Brouillon",BLOCKED:"Bloqué"};
export function amount(value:number|string,currency:string){
 const n=BigInt(value),abs=n<0n?-n:n;
 return (n<0n?"−":"")+(abs/100n).toLocaleString("fr-FR")+","+(abs%100n).toString().padStart(2,"0")+" "+currency;
}
export const date=(v:string)=>new Intl.DateTimeFormat("fr-FR",{dateStyle:"short",timeStyle:"short",timeZone:"Africa/Kinshasa"}).format(new Date(v));
export function validCategory(input:CategoryInput,units:Unit[]){
 return !!input.name.trim()&&input.name.trim().length<=100&&(input.description?.length??0)<=500&&Number.isInteger(input.position)&&input.position>=0&&input.position<=10000&&input.allowedUnits.length>0&&input.allowedUnits.length<=8&&new Set(input.allowedUnits).size===input.allowedUnits.length&&input.allowedUnits.every(code=>units.some(u=>u.code===code));
}
export const validCode=(s:string)=>/^[A-Z][A-Z0-9_]{1,39}$/.test(s);
