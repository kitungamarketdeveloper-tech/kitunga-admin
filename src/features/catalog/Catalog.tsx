import {ArrowLeft} from "lucide-react";
import {Button} from "../../shared/ui/button";
import type {Picker} from "./model/catalog";
import {CategoriesPage} from "./pages/CategoriesPage";
import {ProductsPage} from "./pages/ProductsPage";
import {ProductDetailsPage} from "./pages/ProductDetailsPage";
import {UnitsPage} from "./pages/UnitsPage";
import "./catalog.css";
export function Catalog({hash,manage,canInventory,canPricing,ImagePicker}:{hash:string;manage:boolean;canInventory:boolean;canPricing:boolean;ImagePicker:Picker}){
 const [,,tab="",id]=hash.split("/");
 return <div className="catalog"><div className="cat-head">{id&&<Button asChild><a href="#/catalogue/produits"><ArrowLeft/>Retour</a></Button>}<div><h1>Catalogue & catégories</h1><p>Structure, unités, produits et visibilité</p></div></div><div className="cat-body">
  {!id&&<div className="cat-tabs">{[["","Catégories"],["produits","Produits"],["unites","Unités"]].map(([k,label])=><Button asChild key={k}><a aria-current={tab===k?"page":undefined} href={"#/catalogue"+(k?"/"+k:"")}>{label}</a></Button>)}<Button asChild><a href="#/mediatheque">Médiathèque & bannières</a></Button></div>}
  {tab==="produits"?(id?<ProductDetailsPage key={id} id={id} manage={manage} canInventory={canInventory} canPricing={canPricing}/>:<ProductsPage/>):tab==="unites"?<UnitsPage/>:<CategoriesPage manage={manage} ImagePicker={ImagePicker}/>}
 </div></div>;
}
