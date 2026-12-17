export type Source="INCIDENT"|"DISPUTE"|"RECONCILIATION";
export type Status="OPEN"|"ACKNOWLEDGED"|"CLOSED";
export type Alert={id:string;source:Source;sourceId:string;priority:1|2;status:Status;createdAt:string;acknowledgedAt:string|null;acknowledgedBy:string|null;closedAt:string|null};
export type Group={source:Source;priority:1|2;status:Status;count:number};
export type Page<T>={items:T[];total:number;page:number;limit:number};
export type AuditEvent={id:string;actorId:string;currentAdminName:string|null;targetId:string;action:string;createdAt:string};
export const sources:Record<Source,{label:string;permission:string;closure:string}>={INCIDENT:{label:"Incident de livraison",permission:"missions.read",closure:"Résolution de l’incident dans le module Missions. Un blocage OTP ne peut pas être résolu par la procédure générique."},DISPUTE:{label:"Litige",permission:"disputes.read",closure:"Clôture du dossier de litige après décision autorisée."},RECONCILIATION:{label:"Écart de rapprochement",permission:"reconciliation.read",closure:"Enregistrement de la revue de l’écart. Examiné ne signifie pas corrigé."}};
export const statuses:Record<Status,string>={OPEN:"À prendre en charge",ACKNOWLEDGED:"Prise en charge",CLOSED:"Clôturée"};
export const allowedSources=(can:(p:string)=>boolean)=>(Object.keys(sources) as Source[]).filter(s=>can(sources[s].permission));
export const date=(s:string|null)=>s?new Intl.DateTimeFormat("fr-FR",{dateStyle:"short",timeStyle:"short",timeZone:"Africa/Kinshasa"}).format(new Date(s)):"—";
export function totals(groups:Group[]){return groups.reduce((t,g)=>{if(g.status==="CLOSED")return t;t.active+=g.count;if(g.priority===1)t.critical+=g.count;if(g.status==="OPEN")t.open+=g.count;if(g.status==="ACKNOWLEDGED")t.acknowledged+=g.count;return t;},{active:0,critical:0,open:0,acknowledged:0});}
export const canAcknowledge=(a:Alert,can:(p:string)=>boolean)=>a.status==="OPEN"&&can("alerts.read")&&can("alerts.acknowledge")&&can(sources[a.source].permission);
export function sourceLink(a:Alert){return a.source==="DISPUTE"?"#/litiges/"+a.sourceId:a.source==="INCIDENT"?"#/missions":"#/transactions/rapprochements";}
export const controlLabels:Record<string,string>={PAYMENT_UNCERTAIN:"Encaissements incertains depuis plus de 15 min",DISBURSEMENT_UNCERTAIN:"Décaissements incertains depuis plus de 15 min",LATE_CAPTURE_UNREFUNDED:"Captures tardives non remboursées",PAYMENT_MISMATCH_OBSERVATIONS:"Observations d’encaissement discordantes",DISBURSEMENT_MISMATCH_OBSERVATIONS:"Observations de décaissement discordantes",ORPHAN_CAPTURE_JOURNALS:"Journaux de capture sans intention associée",LEDGER_PROJECTION_MISMATCH:"Écarts de projection comptable"};
