export type Page<T>={items:T[];total:number;page:number;limit:number};
export type Action="DISMISS"|"REFUND_REVIEW"|"RELEASE_VERIFIED";
export type Case={id:string;orderId:string;openedBy:string;reason:string;status:string;createdAt:string;closedAt:string|null};
export type Decision={action:Action;reason:string;proposedBy:string;approvedBy:string|null;approvedAt:string|null};
export type Message={id:string;actorId:string;body:string;createdAt:string};
export type Detail=Case&{decision:Decision|null;messages:Message[];total:number;page:number;limit:number};
export type Escrow={orderId:string;currency:"USD"|"CDF";gross:string;deliveryFee:string;commission:string;net:string;state:"HELD"|"RELEASED"|"DISPUTED";allocatedAt:string;settledAt:string|null;paymentId:string;missionId:string|null};
export type Event={id:string;action:string;actorId:string;actorRole:string|null;targetId:string;createdAt:string;currentAdminName:string|null};
export const labels:Record<Action,string>={DISMISS:"Clôture sans mouvement financier",REFUND_REVIEW:"Instruction de remboursement",RELEASE_VERIFIED:"Libération non homologuée"};
export const states:Record<string,string>={OPEN:"Ouvert",CLOSED:"Clôturé",HELD:"Retenu",DISPUTED:"Bloqué",RELEASED:"Libéré"};
export const date=(s:string|null)=>s?new Intl.DateTimeFormat("fr-FR",{dateStyle:"short",timeStyle:"short",timeZone:"Africa/Kinshasa"}).format(new Date(s)):"—";
export const uuid=(s:string)=>/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(s);
export const validReason=(s:string)=>s.trim().length>=10&&s.trim().length<=2000;
export const mayApprove=(d:Detail,actor:string,allowed:boolean)=>allowed&&d.status==="OPEN"&&!!d.decision&&!d.decision.approvedAt&&d.decision.proposedBy!==actor&&d.decision.action!=="RELEASE_VERIFIED";
export function money(s:string,c:string){const n=BigInt(s),a=n<0n?-n:n;return(n<0n?"−":"")+(a/100n).toLocaleString("fr-FR")+","+(a%100n).toString().padStart(2,"0")+" "+c;}
export function held(rows:Escrow[]){const t={USD:0n,CDF:0n};for(const e of rows)if(e.state!=="RELEASED")t[e.currency]+=BigInt(e.gross)+BigInt(e.deliveryFee);return t;}
