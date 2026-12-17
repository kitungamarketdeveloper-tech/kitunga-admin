import { Search, RotateCcw } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { Input } from "../../../shared/ui/input";
import { NativeSelect } from "../../../shared/ui/native-select";
import { initial, roles, statuses, type Filters } from "../model/accounts";
export function AccountFilters({
  value,
  communes,
  onChange,
}: {
  value: Filters;
  communes: string[];
  onChange: (next: Filters) => void;
}) {
  function change(patch: Partial<Filters>) {
    onChange({ ...value, ...patch, page: 1 });
  }
  return (
    <>
      <div className="user-filters">
        <div className="user-search">
          <Search aria-hidden />
          <Input
            type="search"
            aria-label="Rechercher un utilisateur"
            placeholder="Nom, téléphone ou identifiant…"
            value={value.query}
            onChange={(e) => change({ query: e.target.value })}
          />
        </div>
        <NativeSelect
          aria-label="Statut du compte"
          value={value.status}
          onChange={(e) => change({ status: e.target.value })}
        >
          <option value="">Tous les statuts</option>
          {Object.entries(statuses).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label="Commune"
          value={value.commune}
          onChange={(e) => change({ commune: e.target.value })}
        >
          <option value="">Toutes communes</option>
          {communes.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label="Profil"
          value={value.role}
          onChange={(e) => change({ role: e.target.value })}
        >
          <option value="">Tous profils</option>
          {Object.entries(roles).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </NativeSelect>
        {(value.role || value.status || value.commune || value.query) && (
          <Button
            variant="ghost"
            aria-label="Réinitialiser les filtres"
            title="Réinitialiser les filtres"
            onClick={() => onChange(initial)}
          >
            <RotateCcw />
          </Button>
        )}
      </div>
      <div className="user-tabs" role="group" aria-label="Filtrer par profil">
        {[
          ["", "Tous"],
          ...Object.entries(roles).map(([id, name]) => [id, name + "s"]),
        ].map(([id, name]) => (
          <Button
            key={id}
            variant="outline"
            aria-pressed={value.role === id}
            onClick={() => change({ role: id })}
          >
            {name}
          </Button>
        ))}
      </div>
    </>
  );
}
