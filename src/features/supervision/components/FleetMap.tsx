import type {FleetMission} from "../model/fleet";
/** Geographic overview without external tiles; never invent roads or coordinates. */
export function FleetMap({items}:{items:FleetMission[]}){
 const points=items.flatMap(m=>m.location?[{...m.location,id:m.id,reference:m.reference}]:[]);
 if(!points.length)return <div className="fleet-map-empty">Aucune position GPS récente.</div>;
 const minX=Math.min(...points.map(p=>p.longitude)),maxX=Math.max(...points.map(p=>p.longitude)),minY=Math.min(...points.map(p=>p.latitude)),maxY=Math.max(...points.map(p=>p.latitude));
 const dx=Math.max(maxX-minX,.002),dy=Math.max(maxY-minY,.002);
 return <div><svg className="fleet-map" viewBox="0 0 800 420" role="img" aria-label="Vue géographique des positions GPS, sans fond routier">
 <rect width="800" height="420" fill="#edf5ef"/>{points.map(p=><a key={p.id} href={"#/missions/"+p.id} aria-label={p.reference}><circle cx={40+720*(p.longitude-minX)/dx} cy={380-340*(p.latitude-minY)/dy} r="8" fill="#1e7845" stroke="white" strokeWidth="2"/><title>{p.reference}</title></a>)}</svg><small>Vue GPS provisoire sans fond cartographique ni itinéraire.</small></div>;
}
