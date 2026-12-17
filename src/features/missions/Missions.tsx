import { MissionsPage } from "./pages/MissionsPage";
import { MissionDetailsPage } from "./pages/MissionDetailsPage";
import "./missions.css";
export function Missions({ reference, canAssign, canPay, canLocate, canManageIncidents, canReadOrders }: {
 reference?: string; canAssign: boolean; canPay: boolean; canLocate: boolean; canManageIncidents: boolean; canReadOrders: boolean;
}) {
 return reference ? <MissionDetailsPage key={reference} reference={reference} canAssign={canAssign} canPay={canPay} canLocate={canLocate} canReadOrders={canReadOrders} /> :
 <MissionsPage canAssign={canAssign && canLocate} canManageIncidents={canManageIncidents} />;
}
