import { Search } from "lucide-react";
import { Input } from "../../../shared/ui/input";
import { NativeSelect } from "../../../shared/ui/native-select";
import { Button } from "../../../shared/ui/button";
import { roles, statuses, type Role, type Status } from "../model/directory";
export function DirectoryFilters({ search, role, status, onSearch, onRole, onStatus }: {
 search: string; role: Role | ""; status: Status | ""; onSearch: (s: string) => void; onRole: (r: Role | "") => void; onStatus: (s: Status | "") => void;
}) {
 return <>
  <div className="user-filters">
   <div className="user-search"><Search aria-hidden /><Input type="search" aria-label="Recherche utilisateur" placeholder="Nom, téléphone, email, exploitation…" maxLength={100} value={search} onChange={e => onSearch(e.target.value)} /></div>
   <NativeSelect aria-label="Statut du compte" value={status} onChange={e => onStatus(e.target.value as Status | "")}>
    <option value="">Tous les statuts</option>{Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
   </NativeSelect>
   <Button variant="ghost" onClick={() => { onSearch(""); onRole(""); onStatus(""); }}>Réinitialiser</Button>
  </div>
  <div className="user-tabs" role="group" aria-label="Type de compte">
   <Button variant="outline" aria-pressed={!role} onClick={() => onRole("")}>Tous</Button>
   {Object.entries(roles).map(([key, label]) => <Button key={key} variant="outline" aria-pressed={role === key} onClick={() => onRole(key as Role)}>{label}</Button>)}
  </div>
 </>;
}
