import {useEffect,useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {NativeSelect} from "../../../shared/ui/native-select";
import {DataTable} from "../../../shared/ui/data-table";
import {Pagination} from "../../../shared/ui/pagination";
import {SearchBox} from "../components/Controls";
import {catalogApi} from "../api/catalogApi";
import {publication} from "../model/live";
export function ProductsPage(){
 const [q,setQ]=useState(""),[term,setTerm]=useState(""),[categoryId,setCategory]=useState(""),[sort,setSort]=useState("newest"),[page,setPage]=useState(1);
 useEffect(()=>{const timer=setTimeout(()=>{setTerm(q.trim().slice(0,100));setPage(1);},300);return()=>clearTimeout(timer);},[q]);
 const categories=catalogApi.useCategoryRegisterQuery();
 const query=catalogApi.useProductRegisterQuery({page,limit:20,sort,...(term?{search:term}:{}),...(categoryId?{categoryId}:{})});
 const data=query.currentData,pages=data?Math.ceil(data.total/data.limit):0;
 useEffect(()=>{if(data&&page>Math.max(1,pages))setPage(Math.max(1,pages));},[data,page,pages]);
 return <><h2>Produits du catalogue</h2><div className="cat-filter"><SearchBox value={q} change={setQ} placeholder="Produit ou origine…"/>
  <NativeSelect aria-label="Catégorie" value={categoryId} onChange={e=>{setCategory(e.target.value);setPage(1);}}><option value="">Toutes catégories</option>{categories.currentData?.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</NativeSelect>
  <NativeSelect aria-label="Tri" value={sort} onChange={e=>{setSort(e.target.value);setPage(1);}}><option value="newest">Récents</option><option value="name">Nom</option></NativeSelect></div>
  <Card className="cat-table">{query.isError?<p role="alert">Produits indisponibles. <Button onClick={()=>query.refetch()}>Réessayer</Button></p>:!data?<p role="status">Chargement…</p>:<>
   <DataTable caption="Produits" data={data.items} empty="Aucun produit." columns={[
    {header:"Produit",accessorKey:"name"},{header:"Catégorie",accessorFn:p=>p.category.name},{header:"Origine",accessorKey:"origin"},{header:"Unité",accessorKey:"unit"},{header:"Publication",accessorFn:p=>publication[p.publicationStatus]??p.publicationStatus},
    {header:"Actions",id:"actions",cell:({row})=><Button asChild><a href={"#/catalogue/produits/"+row.original.id}>Voir</a></Button>}
   ]}/><div className="cat-row">{data.total} produit(s)<Pagination page={page} total={pages} onChange={setPage}/></div>
  </>}</Card></>;
}
