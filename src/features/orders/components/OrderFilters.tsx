import { Search, RotateCcw } from "lucide-react";
import { Card } from "../../../shared/ui/card";
import { NativeSelect } from "../../../shared/ui/native-select";
import { Button } from "../../../shared/ui/button";
import { Input } from "../../../shared/ui/input";
import { states } from "../../../shared/orders/orders";
import { initial, type Filters } from "../model/register";
const tabs = [
  ["", "Toutes"],
  ["escrow", "Séquestre"],
  ["transit", "En livraison"],
  ["blocked", "Bloquées"],
  ["dispute", "En litige"],
];
export function OrderFilters({
  filters,
  communes,
  onChange,
}: {
  filters: Filters;
  communes: string[];
  onChange: (next: Filters) => void;
}) {
  function update(patch: Partial<Filters>) {
    onChange({ ...filters, ...patch, page: 1 });
  }
  return (
    <>
      <Card className="order-filters">
        <div className="order-searchbox">
          <Search />
          <Input
            type="search"
            aria-label="Rechercher une commande"
            placeholder="Rechercher une référence, un nom…"
            value={filters.query}
            onChange={(e) => update({ query: e.target.value })}
          />
        </div>
        <NativeSelect
          aria-label="Commune de livraison"
          value={filters.commune}
          onChange={(e) => update({ commune: e.target.value })}
        >
          <option value="">Toutes communes</option>
          {communes.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label="Statut"
          value={filters.state}
          onChange={(e) => update({ state: e.target.value })}
        >
          <option value="">Statut</option>
          {Object.entries(states).map(([id, label]) => (
            <option value={id} key={id}>
              {label}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label="Période"
          value={filters.days}
          onChange={(e) => update({ days: Number(e.target.value) })}
        >
          <option value="1">Aujourd’hui</option>
          <option value="7">7 derniers jours</option>
          <option value="30">30 derniers jours</option>
        </NativeSelect>
        {(filters.query ||
          filters.commune ||
          filters.state ||
          filters.days !== 1) && (
          <Button
            variant="ghost"
            aria-label="Réinitialiser les filtres"
            title="Réinitialiser les filtres"
            onClick={() => onChange(initial)}
          >
            <RotateCcw />
          </Button>
        )}
      </Card>
      <div role="group" aria-label="Filtrer par statut" className="order-tabs">
        {tabs.map(([key, label]) => (
          <Button
            key={key}
            variant="outline"
            aria-pressed={filters.state === key}
            onClick={() => update({ state: key })}
          >
            {label}
          </Button>
        ))}
      </div>
    </>
  );
}
