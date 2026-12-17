import {useRef,useState} from "react";
import {Button} from "../../../shared/ui/button";
import {Input} from "../../../shared/ui/input";
import {NativeSelect} from "../../../shared/ui/native-select";
import {Textarea} from "../../../shared/ui/textarea";
import {Dialog,DialogContent,DialogTitle,DialogDescription} from "../../../shared/ui/dialog";
import {catalogApi} from "../api/catalogApi";
import {validCategory,validCode,type Category,type CategoryInput,type Unit} from "../model/live";
import type {Picker} from "../model/catalog";
export function LiveCategoryEditor({initial,categories,units,ImagePicker,close}:{initial?:Category;categories:Category[];units:Unit[];ImagePicker:Picker;close:()=>void}){
 const [id,setId]=useState(initial?.id??""),[code,setCode]=useState(initial?.code??""),[parent,setParent]=useState(initial?.parentId??"");
 const [input,setInput]=useState<CategoryInput>({name:initial?.name??"",description:initial?.description??null,position:initial?.position??0,allowedUnits:initial?.allowedUnits??[]});
 const [image,setImage]=useState(initial?.imageMediaId??undefined),[savedImage,setSavedImage]=useState(initial?.imageMediaId??undefined);
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState("");
 const lock=useRef(false);
 const [create]=catalogApi.useCreateCategoryMutation(),[update]=catalogApi.useUpdateCategoryMutation(),[bind]=catalogApi.useCategoryImageMutation();
 async function save(){
  if(lock.current||!validCategory(input,units)||(!id&&!validCode(code)))return;
  lock.current=true;setBusy(true);setNotice("");
  let target=id;
  try{
   const normalized={...input,name:input.name.trim(),description:input.description?.trim()||null};
   if(!target){const row=await create({...normalized,code,...(parent?{parentId:parent}:{})}).unwrap();target=row.id;setId(target);}
   else await update({id:target,input:normalized}).unwrap();
   if(image!==savedImage){await bind({id:target,mediaId:image??null}).unwrap();setSavedImage(image);}
   close();
  }catch{setNotice(target?"Enregistrement partiel possible. Vérifiez les données ; l’image peut être réessayée sans recréer la catégorie.":"Création non confirmée. Vérifiez le registre avant de réessayer.");}
  finally{lock.current=false;setBusy(false);}
 }
 return <Dialog open onOpenChange={v=>{if(!v&&!busy)close();}}><DialogContent className="cat-dialog live-category-drawer">
  <DialogTitle>{id?"Modifier la catégorie":"Nouvelle catégorie"}</DialogTitle>
  <DialogDescription>Deux niveaux maximum. Les unités utilisées par un produit ou tarif ne peuvent pas être retirées.</DialogDescription>
  <form onSubmit={e=>{e.preventDefault();void save();}}>
   <label>Code <Input value={code} disabled={!!id||busy} maxLength={40} onChange={e=>setCode(e.target.value.toUpperCase())}/></label>
   <label>Nom <Input value={input.name} disabled={busy} maxLength={100} onChange={e=>setInput({...input,name:e.target.value})}/></label>
   <label>Catégorie parente <NativeSelect value={parent} disabled={!!id||busy} onChange={e=>setParent(e.target.value)}><option value="">Catégorie principale</option>{categories.filter(c=>!c.parentId).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</NativeSelect></label>
   <label>Description <Textarea value={input.description??""} maxLength={500} disabled={busy} onChange={e=>setInput({...input,description:e.target.value})}/></label>
   <label>Position <Input type="number" min={0} max={10000} value={input.position} disabled={busy} onChange={e=>setInput({...input,position:Number(e.target.value)})}/></label>
   <fieldset><legend>Unités autorisées</legend><div className="cat-chips">{units.map(u=><Button key={u.code} type="button" disabled={busy} aria-pressed={input.allowedUnits.includes(u.code)} onClick={()=>setInput({...input,allowedUnits:input.allowedUnits.includes(u.code)?input.allowedUnits.filter(x=>x!==u.code):[...input.allowedUnits,u.code]})}>{u.label}</Button>)}</div></fieldset>
   <details><summary>Image · Médiathèque</summary><ImagePicker value={image} onChange={v=>{if(!busy)setImage(v);}}/></details>
   {notice&&<p role="alert">{notice}</p>}
   <div className="cat-actions"><Button type="button" disabled={busy} onClick={close}>Annuler</Button><Button type="submit" disabled={busy||!validCategory(input,units)||(!id&&!validCode(code))}>{busy?"Enregistrement…":"Enregistrer"}</Button></div>
  </form>
 </DialogContent></Dialog>;
}
