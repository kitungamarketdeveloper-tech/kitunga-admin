import { useEffect, useState } from "react";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { Pagination } from "../../../shared/ui/pagination";
import { usersApi } from "../api/usersApi";
import { DirectoryFilters } from "../components/DirectoryFilters";
import { DirectoryTable } from "../components/DirectoryTable";
import type { Role, Status } from "../model/directory";

export function UsersPage() {
 const [search, setSearch] = useState(""), [term, setTerm] = useState("");
 const [role, setRole] = useState<Role | "">(""), [status, setStatus] = useState<Status | "">("");
 const [page, setPage] = useState(1);
 useEffect(() => { const timer = setTimeout(() => { setTerm(search.trim()); setPage(1); }, 300); return () => clearTimeout(timer); }, [search]);
 const query = usersApi.useDirectoryQuery({ page, limit: 20, ...(role ? { role } : {}), ...(status ? { status } : {}), ...(term ? { search: term } : {}) });
 const data = query.currentData;
 const pages = data ? Math.ceil(data.total / data.limit) : 0;
 useEffect(() => { if (data && page > Math.max(1, pages)) setPage(Math.max(1, pages)); }, [data, page, pages]);
 return <div className="users">
  <div className="users-heading"><div><h1>Utilisateurs & vérifications</h1><small>Comptes et sécurité des accès</small></div></div>
  <div className="users-body">
   <DirectoryFilters search={search} role={role} status={status} onSearch={setSearch}
    onRole={r => { setRole(r); setPage(1); }} onStatus={s => { setStatus(s); setPage(1); }} />
   <Card className="users-register">
    <h2>Registre des utilisateurs</h2>
    {query.isError ? <p role="alert">Registre indisponible. <Button onClick={() => query.refetch()}>Réessayer</Button></p> :
     !data ? <p role="status">Chargement…</p> : <>
      <DirectoryTable rows={data.items} />
      <div className="users-footer"><span aria-live="polite">{data.total} résultat(s)</span>
       <Pagination alwaysVisible page={page} total={pages} onChange={setPage} /></div>
     </>}
   </Card>
  </div>
 </div>;
}
