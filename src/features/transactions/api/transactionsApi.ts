import {baseApi} from "../../../shared/api/baseApi";
import type {Page,Payment,Disbursement,Observation,Run,Line,Finding,Statement,Rule,Journal,Account,Trial} from "../model/live";
type Filter={page:number;currency?:string;state?:string;kind?:string};
const params=(p:object)=>({...p,limit:20});
export const transactionsApi=baseApi.enhanceEndpoints({addTagTypes:["LivePayments","LiveDisbursements","LiveObservations","LiveReconciliation","LiveLedger","LiveAlerts"]}).injectEndpoints({endpoints:b=>({
 payments:b.query<Page<Payment>,Filter>({query:p=>({url:"admin/payments",params:params(p)}),providesTags:["LivePayments"]}),
 payment:b.query<Payment,string>({query:id=>"admin/payments/"+id,providesTags:["LivePayments"]}),
 disbursements:b.query<Page<Disbursement>,Filter>({query:p=>({url:"admin/disbursements",params:params(p)}),providesTags:["LiveDisbursements"]}),
 disbursement:b.query<Disbursement,string>({query:id=>"admin/disbursements/"+id,providesTags:["LiveDisbursements"]}),
 observations:b.query<Page<Observation>,{scope:"payments"|"disbursements";id:string;page:number}>({query:({scope,id,page})=>({url:"admin/"+scope+"/"+id+"/observations",params:params({page})}),providesTags:["LiveObservations"]}),
 refreshPayment:b.mutation<unknown,string>({query:id=>({url:"admin/payments/"+id+"/refresh",method:"POST",body:{}}),invalidatesTags:(_,e)=>e?[]:["LivePayments","LiveObservations","LiveLedger","LiveReconciliation"]}),
 requestRefund:b.mutation<Disbursement,{id:string;requestId:string;reason:string}>({query:({id,...body})=>({url:"admin/disbursements/payments/"+id+"/refund",method:"POST",body}),invalidatesTags:(_,e)=>e?[]:["LiveDisbursements","LivePayments","LiveLedger","LiveReconciliation"]}),
 disbursementAction:b.mutation<unknown,{id:string;action:"dispatch"|"refresh"|"cancel"}>({query:({id,action})=>({url:"admin/disbursements/"+id+"/"+action,method:"POST",body:{}}),invalidatesTags:(_,e)=>e?[]:["LiveDisbursements","LiveObservations","LiveLedger","LiveReconciliation"]}),
 withdrawalRules:b.query<Rule[],void>({query:()=>"admin/disbursements/rules"}),
 reconciliationRuns:b.query<Page<Run>,number>({query:page=>({url:"admin/reconciliation/runs",params:params({page})}),providesTags:["LiveReconciliation"]}),
 reconciliationLines:b.query<Page<Line>,{id:string;page:number}>({query:({id,page})=>({url:"admin/reconciliation/runs/"+id+"/lines",params:params({page})}),providesTags:["LiveReconciliation"]}),
 reconciliationFindings:b.query<Page<Finding>,{page:number;id?:string;review?:string}>({query:({id,...p})=>({url:id?"admin/reconciliation/runs/"+id+"/findings":"admin/reconciliation/findings",params:params(p)}),providesTags:["LiveReconciliation"]}),
 reconciliationControls:b.query<{asOf:string;controls:{code:string;count:string}[]},void>({query:()=>"admin/reconciliation/controls",providesTags:["LiveReconciliation"]}),
 reviewFinding:b.mutation<unknown,{id:string;note:string}>({query:({id,note})=>({url:"admin/reconciliation/findings/"+id+"/review",method:"POST",body:{note}}),invalidatesTags:(_,e)=>e?[]:["LiveReconciliation","LiveAlerts"]}),
 importStatement:b.mutation<unknown,Statement>({query:body=>({url:"admin/reconciliation/statements",method:"POST",body}),invalidatesTags:(_,e)=>e?[]:["LiveReconciliation"]}),
 ledgerAccounts:b.query<Page<Account>,{page:number;currency?:string}>({query:p=>({url:"admin/ledger/accounts",params:params(p)}),providesTags:["LiveLedger"]}),
 ledgerJournals:b.query<Page<Journal>,{page:number;currency?:string}>({query:p=>({url:"admin/ledger/journals",params:params(p)}),providesTags:["LiveLedger"]}),
 ledgerJournal:b.query<Journal,string>({query:id=>"admin/ledger/journals/"+id,providesTags:["LiveLedger"]}),
 trialBalance:b.query<{currencies:Trial[]},void>({query:()=>"admin/ledger/trial-balance",providesTags:["LiveLedger"]}),
})});
