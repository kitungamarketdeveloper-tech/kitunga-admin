import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {DataTable} from "../../../shared/ui/data-table";
import {catalogApi} from "../api/catalogApi";
export function UnitsPage(){
 const units=catalogApi.useUnitDefinitionsQuery(),categories=catalogApi.useCategoryRegisterQuery();
 return <Card className="cat-table"><h3>Référentiel des unités</h3><p>Défini côté backend. Les catégories déterminent les unités autorisées.</p>
  {units.isError||categories.isError?<p role="alert">Référentiel indisponible. <Button onClick={()=>{units.refetch();categories.refetch();}}>Réessayer</Button></p>:!units.currentData||!categories.currentData?<p role="status">Chargement…</p>:<DataTable caption="Unités" empty="Aucune unité." data={units.currentData} columns={[
   {header:"Code",accessorKey:"code"},{header:"Unité",accessorKey:"label"},{header:"Symbole",accessorKey:"symbol"},{header:"Type",accessorKey:"kind"},{header:"Catégories",accessorFn:u=>categories.currentData?.filter(c=>c.allowedUnits.includes(u.code)).map(c=>c.name).join(", ")||"—"}
  ]}/>}
 </Card>;
}
