import {baseApi} from "../../../shared/api/baseApi";
import type {Alert,Group,Page,Source,AuditEvent} from "../model/live";
type Filter={page:number;status:"ACTIVE"|"OPEN"|"ACKNOWLEDGED"|"CLOSED";source?:Source;priority?:1|2};
export const alertsApi=baseApi.enhanceEndpoints({addTagTypes:["LiveAlerts","AlertAudit","LiveReconciliation"]}).injectEndpoints({endpoints:b=>({
 alertRegister:b.query<Page<Alert>,Filter>({query:p=>({url:"admin/alerts",params:{...p,limit:20}}),providesTags:["LiveAlerts"]}),
 alertSummary:b.query<Group[],void>({query:()=>"admin/alerts/summary",providesTags:["LiveAlerts"]}),
 acknowledgeAlert:b.mutation<Alert,string>({query:id=>({url:"admin/alerts/"+id+"/acknowledge",method:"POST",body:{}}),invalidatesTags:()=>["LiveAlerts","AlertAudit"]}),
 alertAudit:b.query<{items:AuditEvent[];summary:{total:number};limit:number},number>({query:page=>({url:"admin/audit",params:{page,limit:20,action:"ALERT_ACKNOWLEDGED"}}),providesTags:["AlertAudit"]}),
 alertControls:b.query<{asOf:string;controls:{code:string;count:string}[]},void>({query:()=>"admin/reconciliation/controls",providesTags:["LiveReconciliation"]}),
})});
