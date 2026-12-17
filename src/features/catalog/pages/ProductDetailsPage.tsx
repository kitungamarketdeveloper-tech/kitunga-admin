import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {catalogApi} from "../api/catalogApi";
import {publication} from "../model/live";
import {InventoryPanel} from "../components/InventoryPanel";
import {PriceHistory} from "../components/PriceHistory";
import {ProductModeration} from "../components/ProductModeration";
export function ProductDetailsPage({id,manage,canInventory,canPricing}:{id:string;manage:boolean;canInventory:boolean;canPricing:boolean}){
 const query=catalogApi.useProductDetailQuery(id,{refetchOnMountOrArgChange:true}),p=query.currentData;
 if(query.isError)return <p role="alert">Produit indisponible. <Button onClick={()=>query.refetch()}>Réessayer</Button></p>;
 if(!p)return <p role="status">Chargement…</p>;
 return <div className="live-product-detail"><Card><h2>{p.name}</h2><p>{publication[p.publicationStatus]??p.publicationStatus}</p><dl><dt>Catégorie</dt><dd>{p.category.name}</dd><dt>Origine</dt><dd>{p.origin}</dd><dt>Unité</dt><dd>{p.unit}</dd><dt>Description</dt><dd>{p.description}</dd><dt>Galerie</dt><dd>{p.images.length} image(s)</dd></dl></Card>
  {manage&&<ProductModeration product={p}/>}
  {canInventory&&<InventoryPanel id={id}/>}
  {canPricing&&<PriceHistory id={id}/>}
 </div>;
}
