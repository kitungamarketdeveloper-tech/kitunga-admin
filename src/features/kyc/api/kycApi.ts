import { baseApi } from "../../../shared/api/baseApi";
import type { Dossier, Page, PartnerRole, Scope, Decision, DocumentDecision, BusinessEntry, BusinessDossier } from "../model/live";
const prefix = (scope: Scope) => scope === "business" ? "admin/business-accounts" : "admin/kyc";
const docPath = (scope: Scope, id: string, documentId: string) => prefix(scope) + "/" + encodeURIComponent(id) + "/documents/" + encodeURIComponent(documentId);
export const kycApi = baseApi.enhanceEndpoints({addTagTypes:["LiveKyc","BusinessKyc"]}).injectEndpoints({
 endpoints: build => ({
  kycRegister: build.query<Page<Dossier>, {page:number;limit:number;role?:PartnerRole;status?:string;search?:string}>({query: params=>({url:"admin/kyc",params}),providesTags:["LiveKyc"]}),
  kycDossier: build.query<Dossier,string>({query:id=>"admin/kyc/"+encodeURIComponent(id),providesTags:["LiveKyc"]}),
  businessRegister: build.query<Page<BusinessEntry>, {page:number;limit:number;status:string}>({query:params=>({url:"admin/business-accounts",params}),providesTags:["BusinessKyc"]}),
  businessDossier: build.query<BusinessDossier,string>({query:id=>"admin/business-accounts/"+encodeURIComponent(id),providesTags:["BusinessKyc"]}),
  requestKycLink: build.mutation<{url:string;expiresIn:number},{scope:Scope;id:string;documentId?:string}>({
   query:({scope,id,documentId})=>({url:documentId?docPath(scope,id,documentId)+"/download":"admin/kyc/"+encodeURIComponent(id)+"/evidence/download",method:"GET"}),
  }),
  reviewKycDocument: build.mutation<unknown,{scope:Scope;id:string;documentId:string;decision:DocumentDecision;reason:string}>({
   query:({scope,id,documentId,...body})=>({url:docPath(scope,id,documentId)+"/review",method:"PATCH",body}),
   invalidatesTags:(_,error,args)=>error?[]:[args.scope==="business"?"BusinessKyc":"LiveKyc"],
  }),
  reviewKycDossier: build.mutation<unknown,{id:string;decision:Decision;reason:string}>({
   query:({id,...body})=>({url:"admin/kyc/"+encodeURIComponent(id)+"/review",method:"PATCH",body}),invalidatesTags:(_,error)=>error?[]:["LiveKyc"],
  }),
  reviewBusinessDossier: build.mutation<unknown,{customerId:string;requestId:string;approved:boolean;reason:string}>({
   query:({customerId,...body})=>({url:"admin/pricing/customers/"+encodeURIComponent(customerId)+"/approval",method:"PATCH",body}),invalidatesTags:(_,error)=>error?[]:["BusinessKyc"],
  }),
 }),
});
