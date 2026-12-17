import { useEffect,useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { Input } from "../../../shared/ui/input";
import { NativeSelect } from "../../../shared/ui/native-select";
import { DataTable } from "../../../shared/ui/data-table";
import { Pagination } from "../../../shared/ui/pagination";
import { kycApi } from "../api/kycApi";
import { labels,roleLabel,name,date,type Dossier,type PartnerRole } from "../model/live";
const columns:ColumnDef<Dossier>[]=[
 {header:"Demandeur",accessorFn:name},{header:"Profil",accessorKey:"role",cell:({row})=>roleLabel(row.original.role)},
 {header:"Reçu le",accessorKey:"createdAt",cell:({row})=>date(row.original.createdAt)},
 {header:"Statut",accessorKey:"status",cell:({row})=>labels[row.original.status]??row.original.status},
 {header:"Pièces",accessorFn:d=>d.documents.length},
 {header:"Actions",id:"actions",cell:({row})=><Button variant="ghost" asChild><a className="kyc-link" data-file={row.original.id} href={"#/inscriptions/"+row.original.id}>Examiner</a></Button>},
];
export function ApplicationsPage({canBusiness}:{canBusiness:boolean}){
 const [page,setPage]=useState(1),[role,setRole]=useState<PartnerRole|"">(""),[status,setStatus]=useState(""),[search,setSearch]=useState(""),[term,setTerm]=useState("");
 useEffect(()=>{const timer=setTimeout(()=>{setTerm(search.trim());setPage(1);},300);return()=>clearTimeout(timer);},[search]);
 const query=kycApi.useKycRegisterQuery({page,limit:20,...(role?{role}:{}),...(status?{status}:{}),...(term?{search:term}:{})});
 const data=query.currentData,pages=data?Math.ceil(data.total/data.limit):0;
 useEffect(()=>{if(data&&page>Math.max(1,pages))setPage(Math.max(1,pages));},[data,page,pages]);
 return <div className="kyc"><div className="kyc-head"><div><h1>Inscriptions & dossiers</h1><small>Conformité des Farmers et Riders</small></div></div>
  <div className="kyc-body">
   {canBusiness&&<Button variant="outline" asChild><a href="#/inscriptions/b2b">Dossiers professionnels B2B</a></Button>}
   <Card className="kyc-filters"><Input type="search" aria-label="Recherche KYC" placeholder="Téléphone ou référence de justificatif" maxLength={100} value={search} onChange={e=>setSearch(e.target.value)}/>
    <NativeSelect aria-label="Profil" value={role} onChange={e=>{setRole(e.target.value as PartnerRole|"");setPage(1);}}><option value="">Tous profils</option><option value="FARMER">Farmer</option><option value="RIDER">Rider</option></NativeSelect>
    <NativeSelect aria-label="Statut" value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}}><option value="">Tous statuts</option>{Object.entries(labels).filter(([k])=>k!=="REVOKED").map(([k,v])=><option key={k} value={k}>{v}</option>)}</NativeSelect>
   </Card>
   <Card className="kyc-table"><h3>Dossiers reçus</h3>
    {query.isError?<p role="alert">Registre indisponible. <Button onClick={()=>query.refetch()}>Réessayer</Button></p>:!data?<p role="status">Chargement…</p>:<>
     <DataTable columns={columns} data={data.items} caption="Dossiers KYC" empty="Aucun dossier trouvé."/>
     <div className="kyc-footer"><span>{data.total} dossier(s)</span><Pagination alwaysVisible page={page} total={pages} onChange={setPage}/></div>
    </>}
   </Card>
  </div></div>;
}
