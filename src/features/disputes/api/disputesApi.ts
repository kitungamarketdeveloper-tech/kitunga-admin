import {baseApi} from "../../../shared/api/baseApi";
import type {Page,Case,Detail,Decision,Action,Message,Escrow,Event} from "../model/live";
export const disputesApi=baseApi.enhanceEndpoints({addTagTypes:["LiveDisputes","LiveEscrow","DisputeAudit","LiveAlerts"]}).injectEndpoints({endpoints:b=>({
 casesRegister:b.query<Page<Case>,number>({query:page=>({url:"disputes",params:{page,limit:20}}),providesTags:["LiveDisputes"]}),
 caseDetail:b.query<Detail,{id:string;page:number}>({query:({id,page})=>({url:"disputes/"+id,params:{page,limit:20}}),providesTags:["LiveDisputes"]}),
 openCase:b.mutation<Case,{orderId:string;reason:string}>({query:body=>({url:"disputes",method:"POST",body}),invalidatesTags:(_,e)=>e?[]:["LiveDisputes","DisputeAudit","LiveAlerts"]}),
 caseMessage:b.mutation<Message,{id:string;body:string}>({query:({id,body})=>({url:"disputes/"+id+"/messages",method:"POST",body:{body}}),invalidatesTags:(_,e)=>e?[]:["LiveDisputes"]}),
 proposeCase:b.mutation<Decision,{id:string;action:Exclude<Action,"RELEASE_VERIFIED">;reason:string}>({query:({id,...body})=>({url:"disputes/"+id+"/decision",method:"POST",body}),invalidatesTags:(_,e)=>e?[]:["LiveDisputes","DisputeAudit"]}),
 approveCase:b.mutation<Decision,string>({query:id=>({url:"disputes/"+id+"/approve",method:"POST",body:{}}),invalidatesTags:(_,e)=>e?[]:["LiveDisputes","LiveEscrow","DisputeAudit","LiveAlerts"]}),
 escrowRegister:b.query<Page<Escrow>,{page:number;state?:string;currency?:string}>({query:params=>({url:"admin/escrow",params:{...params,limit:20}}),providesTags:["LiveEscrow"]}),
 caseEscrow:b.query<{orderId:string;reference:string;escrow:Escrow|null},string>({query:id=>"admin/escrow/orders/"+id,providesTags:["LiveEscrow"]}),
 recoverEscrow:b.mutation<{checkoutId:string;status:string;replayed:boolean},string>({query:id=>({url:"admin/escrow/checkouts/"+id+"/recover",method:"POST",body:{}}),invalidatesTags:(_,e)=>e?[]:["LiveEscrow","DisputeAudit"]}),
 disputeAudit:b.query<{items:Event[];summary:{total:number};limit:number},{page:number;term:string}>({query:params=>({url:"admin/audit",params:{...params,limit:20}}),providesTags:["DisputeAudit"]}),
})});
