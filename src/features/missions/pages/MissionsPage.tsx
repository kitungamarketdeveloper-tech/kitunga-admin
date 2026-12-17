import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { NativeSelect } from "../../../shared/ui/native-select";
import { DataTable } from "../../../shared/ui/data-table";
import { Pagination } from "../../../shared/ui/pagination";
import { missionsApi } from "../api/missionsApi";
import { states, date, type Mission } from "../model/live";
import { LiveAssignment } from "../components/LiveAssignment";
import { LiveIncidents } from "../components/LiveIncidents";

const columns: ColumnDef<Mission>[] = [
 { header: "Mission", accessorKey: "reference" },
 { header: "Commande", accessorKey: "orderReference" },
 { header: "Statut", accessorKey: "status", cell: ({ row }) => states[row.original.status] ?? row.original.status },
 { header: "Affectée le", accessorKey: "assignedAt", cell: ({ row }) => date(row.original.assignedAt) },
 { header: "Actions", id: "actions", cell: ({ row }) => <Button variant="ghost" asChild><a href={"#/missions/" + row.original.id}>Voir mission</a></Button> },
];
export function MissionsPage({ canAssign, canManageIncidents }: { canAssign: boolean; canManageIncidents: boolean }) {
 const [page, setPage] = useState(1), [status, setStatus] = useState("");
 const query = missionsApi.useMissionRegisterQuery({ page, limit: 20, ...(status ? { status } : {}) });
 return <div className="missions">
  <div className="mission-heading"><div><h1>Missions & livraisons</h1><small>Affectations, suivi des livreurs et incidents</small></div></div>
  <div className="mission-body">
   <LiveAssignment canAssign={canAssign} />
   <Card className="mission-table live-mission-section">
    <h3>Registre des missions</h3>
    <NativeSelect aria-label="Statut de mission" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
     <option value="">Tous les statuts</option>
     {Object.entries(states).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </NativeSelect>
    {query.isError ? <p role="alert">Registre indisponible. <Button onClick={() => query.refetch()}>Réessayer</Button></p> :
     !query.currentData ? <p role="status">Chargement…</p> :
     <><DataTable data={query.currentData.items} columns={columns} caption="Missions" empty="Aucune mission." />
      <div className="mission-footer"><span>{query.currentData.total} mission(s)</span>
       <Pagination page={page} total={Math.ceil(query.currentData.total / query.currentData.limit)} onChange={setPage} /></div></>}
   </Card>
   <LiveIncidents canManage={canManageIncidents} />
  </div>
 </div>;
}
