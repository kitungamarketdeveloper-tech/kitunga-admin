import {baseApi} from "../../../shared/api/baseApi";
import type {Currency,Page,Rule,Earning,Settlement,SettlementInput,Account} from "../model/live";
export const riderPayApi=baseApi.enhanceEndpoints({addTagTypes:["RiderRules","RiderEarnings","RiderSettlements","LiveLedger"]}).injectEndpoints({endpoints:b=>({
 rules:b.query<Rule[],void>({query:()=>"admin/rider-pay/rules",providesTags:["RiderRules"]}),
 saveRule:b.mutation<Rule,{currency:Currency;amount:string}>({query:body=>({url:"admin/rider-pay/rules",method:"PUT",body}),invalidatesTags:(_,e)=>e?[]:["RiderRules"]}),
 earnings:b.query<Page<Earning>,number>({query:page=>({url:"admin/rider-pay/earnings",params:{page,limit:100}}),providesTags:["RiderEarnings"]}),
 accrue:b.mutation<Earning,string>({query:id=>({url:"admin/rider-pay/missions/"+id+"/accrue",method:"POST",body:{}}),invalidatesTags:(_,e)=>e?[]:["RiderEarnings","LiveLedger"]}),
 settlements:b.query<Page<Settlement>,number>({query:page=>({url:"admin/rider-pay/settlements",params:{page,limit:20}}),providesTags:["RiderSettlements"]}),
 settle:b.mutation<Settlement,SettlementInput>({query:body=>({url:"admin/rider-pay/settlements",method:"POST",body}),invalidatesTags:(_,e)=>e?[]:["RiderEarnings","RiderSettlements","LiveLedger"]}),
 riderBalances:b.query<Page<Account>,{page:number;currency?:Currency;ownerId?:string}>({query:p=>({url:"admin/ledger/accounts",params:{...p,kind:"RIDER_PAYABLE",limit:20}}),providesTags:["LiveLedger"]}),
})});
