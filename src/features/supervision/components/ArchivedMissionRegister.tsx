import { useEffect, useState } from "react";
import { fleetApi } from "../api/fleetApi";
import { ARCHIVE_STATUSES, type ArchiveStatus, type ArchivedMission } from "../model/archive";
import { Button } from "../../../shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../shared/ui/card";
import { ArchivedMissionHistory } from "./ArchivedMissionHistory";

const date = (value: string) => new Date(value).toLocaleString("fr-CD", { timeZone: "Africa/Kinshasa" });

export function ArchivedMissionRegister() {
  const [status, setStatus] = useState<ArchiveStatus>("DELIVERED");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ArchivedMission>();
  const query = fleetApi.useArchivedMissionsQuery({ status, page }, { refetchOnMountOrArgChange: true, pollingInterval: 60_000 });
  const data = query.isError ? undefined : query.currentData;
  const mission = data?.items.find(row => row.id === selected?.id);
  useEffect(() => {
    if (query.isError) setSelected(undefined);
  }, [query.isError]);

  return (
    <section className="grid gap-4">
      <Card>
        <CardHeader><CardTitle>Missions clôturées</CardTitle></CardHeader>
        <CardContent className="grid gap-3">
          <div className="flex flex-wrap gap-2 items-center">
            <label className="flex items-center gap-2 text-sm">Statut
              <select className="rounded-md border bg-background p-2" value={status} onChange={event => {
                setStatus(event.target.value as ArchiveStatus); setPage(1); setSelected(undefined);
              }}>
                {ARCHIVE_STATUSES.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
            <Button variant="outline" disabled={query.isFetching} onClick={() => void query.refetch()}>Actualiser</Button>
          </div>
          {query.isError ? <p role="alert">Registre indisponible.</p> : !data ? <p role="status">Chargement des missions…</p> :
            <div className="overflow-x-auto" role="region" aria-label="Registre des missions clôturées" tabIndex={0}>
              <table className="w-full text-sm">
                <thead><tr className="border-b text-left">
                  <th scope="col" className="p-3">Mission</th><th scope="col" className="p-3">Commande</th>
                  <th scope="col" className="p-3">Clôture</th><th scope="col" className="p-3">Actions</th>
                </tr></thead>
                <tbody>{data.items.map(row => <tr key={row.id} className="border-b">
                  <td className="p-3"><a href={"#/missions/" + row.id} className="underline">{row.reference}</a></td>
                  <td className="p-3">{row.orderReference}</td><td className="p-3">{date(row.closedAt)}</td>
                  <td className="p-3"><Button size="sm" variant="outline" aria-pressed={mission?.id === row.id}
                    onClick={() => setSelected(row)}>Consulter le parcours</Button></td>
                </tr>)}</tbody>
              </table>
              {!data.items.length && <p className="p-3" role="status">Aucune mission dans cette page.</p>}
            </div>}
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" disabled={page === 1 || query.isFetching} onClick={() => {setPage(value => value - 1);setSelected(undefined);}}>Précédente</Button>
            <span className="text-sm">Page {page}{data ? " · " + data.total + " missions" : ""}</span>
            <Button variant="outline" disabled={!data || page * 20 >= data.total || query.isFetching} onClick={() => {setPage(value => value + 1);setSelected(undefined);}}>Suivante</Button>
          </div>
        </CardContent>
      </Card>
      {mission && <ArchivedMissionHistory key={mission.id} mission={mission} onClose={() => setSelected(undefined)} />}
    </section>
  );
}
