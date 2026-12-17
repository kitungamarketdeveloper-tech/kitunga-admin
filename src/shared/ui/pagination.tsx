import { Button } from "./button";
import { ChevronLeft, ChevronRight } from "lucide-react";
export function Pagination({page,alwaysVisible=false,total,onChange}:{
 page:number;alwaysVisible?:boolean;total:number;onChange:(page:number)=>void;
}){
 const last=Number.isSafeInteger(total)&&total>0?total:0;
 const current=Number.isSafeInteger(page)&&page>0?page:1;
 if(!alwaysVisible&&last<2&&current<=1)return null;
 return <nav data-slot="pagination" aria-label="Pagination">
  <Button type="button" variant="outline" aria-label="Page précédente" disabled={current<=1} onClick={()=>onChange(Math.max(1,Math.min(current-1,last||1)))}><ChevronLeft aria-hidden/><span>Précédent</span></Button>
  <span aria-live="polite" aria-atomic="true">{last===0?"Aucun résultat":current>last?"Page hors registre":"Page "+current+" / "+last}</span>
  <Button type="button" variant="outline" aria-label="Page suivante" disabled={current>=last} onClick={()=>onChange(current+1)}><span>Suivant</span><ChevronRight aria-hidden/></Button>
 </nav>;
}
