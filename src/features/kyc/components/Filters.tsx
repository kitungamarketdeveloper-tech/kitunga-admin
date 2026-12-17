import { Search, RotateCcw } from "lucide-react";
import { Input } from "../../../shared/ui/input";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { NativeSelect } from "../../../shared/ui/native-select";
import { statuses, initial } from "../model/review";
export function Filters({
  filters,
  set,
}: {
  filters: typeof initial;
  set: (filters: typeof initial) => void;
}) {
  function change(patch: Partial<typeof initial>) {
    set({ ...filters, ...patch, page: 1 });
  }
  return (
    <>
      <Card className="kyc-filters">
        <div className="kyc-search">
          <Search aria-hidden />
          <Input
            type="search"
            aria-label="Rechercher un dossier"
            placeholder="Rechercher un demandeur, un profil…"
            value={filters.query}
            onChange={(e) => change({ query: e.target.value })}
          />
        </div>
        <NativeSelect
          aria-label="Statut"
          value={filters.status}
          onChange={(e) => change({ status: e.target.value })}
        >
          <option value="">Statut</option>
          {Object.entries(statuses).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label="Période"
          value={filters.period}
          onChange={(e) => change({ period: Number(e.target.value) })}
        >
          <option value={0}>Période</option>
          <option value={1}>Aujourd’hui</option>
          <option value={7}>7 derniers jours</option>
          <option value={30}>30 derniers jours</option>
        </NativeSelect>
        {(filters.query ||
          filters.status ||
          filters.role ||
          filters.period > 0) && (
          <Button
            aria-label="Réinitialiser les filtres"
            variant="ghost"
            onClick={() => set(initial)}
          >
            <RotateCcw />
          </Button>
        )}
      </Card>
      <div className="kyc-tabs" role="group" aria-label="Profils">
        {["", "Producteur", "Grossiste"].map((role) => (
          <Button
            variant="outline"
            key={role}
            aria-pressed={filters.role === role}
            onClick={() => change({ role })}
          >
            {role ? role + "s" : "Tous"}
          </Button>
        ))}
      </div>
      <div className="kyc-tabs" role="group" aria-label="Statuts">
        {Object.entries({ "": "Tous statuts", ...statuses }).map(
          ([status, label]) => (
            <Button
              variant="outline"
              key={status}
              aria-pressed={filters.status === status}
              onClick={() => change({ status })}
            >
              {label}
            </Button>
          ),
        )}
      </div>
    </>
  );
}
