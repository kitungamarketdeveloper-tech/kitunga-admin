import { ApplicationsPage } from "./pages/ApplicationsPage";
import { DossierPage } from "./pages/DossierPage";
import { BusinessPage } from "./pages/BusinessPage";
import "./kyc.css";
export function Kyc({id,can}:{id?:string;can:(key:string)=>boolean;actor:string}){
 if(id==="b2b"||(!id&&!can("kyc.read")))return can("pricing.approve")?<BusinessPage canPartners={can("kyc.read")}/>:<p>Accès refusé.</p>;
 if(!can("kyc.read"))return <p>Accès refusé.</p>;
 return id?<DossierPage key={id} id={id} can={can}/>:<ApplicationsPage canBusiness={can("pricing.approve")}/>;
}
