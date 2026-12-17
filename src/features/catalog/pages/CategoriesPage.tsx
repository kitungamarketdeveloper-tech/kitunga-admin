import {useState} from "react";
import {Button} from "../../../shared/ui/button";
import {Card} from "../../../shared/ui/card";
import {DataTable} from "../../../shared/ui/data-table";
import {NativeSelect} from "../../../shared/ui/native-select";
import {SearchBox} from "../components/Controls";
import {LiveCategoryEditor} from "../components/LiveCategoryEditor";
import {catalogApi} from "../api/catalogApi";
import type {Category} from "../model/live";
import type {Picker} from "../model/catalog";
export function CategoriesPage({manage,ImagePicker}:{manage:boolean;ImagePicker:Picker}){
 const query=catalogApi.useCategoryRegisterQuery(),units=catalogApi.useUnitDefinitionsQuery();
 const [setStatus,result]=catalogApi.useCategoryStatusMutation();
 const [q,setQ]=useState(""),[filter,setFilter]=useState(""),[editor,setEditor]=useState<Category|"new"|null>(null),[notice,setNotice]=useState("");
 const rows=query.currentData??[];
 const filtered=rows.filter(c=>(c.name+" "+c.code).toLowerCase().includes(q.trim().toLowerCase())&&(!filter||String(c.effectiveActive)===filter));
 async function toggle(c:Category){try{await setStatus({id:c.id,active:!c.active}).unwrap();setNotice("Visibilité actualisée.");}catch{setNotice("Modification non confirmée.");}}
 return <>
  <div className="cat-stats">{[["Catégories",rows.length],["Visibles",rows.filter(c=>c.effectiveActive).length],["Masquées",rows.filter(c=>!c.effectiveActive).length]].map(([label,n])=><Card key={label}>{label}<strong>{query.currentData?n:"—"}</strong></Card>)}</div>
  <div className="cat-row"><h2>Catégories et sous-catégories</h2>{manage&&<Button disabled={!units.currentData||!query.currentData} onClick={()=>setEditor("new")}>Ajouter une catégorie</Button>}</div>
  <Card className="cat-filter"><SearchBox value={q} change={setQ} placeholder="Nom ou code…"/><NativeSelect value={filter} aria-label="Visibilité" onChange={e=>setFilter(e.target.value)}><option value="">Toutes</option><option value="true">Visibles</option><option value="false">Masquées</option></NativeSelect></Card>
  {query.isError?<p role="alert">Catalogue indisponible. <Button onClick={()=>query.refetch()}>Réessayer</Button></p>:!query.currentData?<p role="status">Chargement…</p>:<Card className="cat-table"><DataTable caption="Catégories" data={filtered} empty="Aucune catégorie." columns={[
   {header:"Nom",accessorKey:"name"},{header:"Code",accessorKey:"code"},{header:"Parent",accessorFn:c=>rows.find(p=>p.id===c.parentId)?.name??"—"},
   {header:"Unités",accessorFn:c=>c.allowedUnits.join(", ")},{header:"Visibilité",accessorFn:c=>c.effectiveActive?"Visible":c.active?"Parent inactif":"Inactive"},
   {header:"Actions",id:"actions",cell:({row})=>manage?<><Button disabled={!units.currentData} onClick={()=>setEditor(row.original)}>Modifier</Button>{" "}<Button variant="outline" disabled={result.isLoading} onClick={()=>toggle(row.original)}>{row.original.active?"Désactiver":"Activer"}</Button></>:"Lecture seule"}
  ]}/></Card>}
  {units.isError&&<p role="alert">Unités indisponibles. <Button onClick={()=>units.refetch()}>Réessayer</Button></p>}
  {notice&&<p role="status">{notice}</p>}
  {editor&&units.currentData&&<LiveCategoryEditor initial={editor==="new"?undefined:editor} categories={rows} units={units.currentData} ImagePicker={ImagePicker} close={()=>setEditor(null)}/>}
 </>;
}
