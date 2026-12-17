import { Button } from "../../../shared/ui/button";
import { HISTORY_MAX_POINTS, type HistoryTrack } from "../model/history";
import type { useMissionHistory } from "../model/useMissionHistory";

const time = (value: string) => new Date(value).toLocaleString("fr-CD", { timeZone: "Africa/Kinshasa" });

function Coverage({ track }: { track: HistoryTrack }) {
  const first = track.items.at(-1);
  const last = track.items[0];
  return (
    <div className="grid gap-1 text-sm">
      <p className="font-medium">Parcours enregistré · {track.items.length} relevés GPS</p>
      {first && last ? <p>Du {time(first.observedAt)} au {time(last.observedAt)}</p> :
        <p>Aucun relevé disponible dans la période de consultation.</p>}
      {track.nextBefore && <p className="text-muted-foreground">
        {track.items.length >= HISTORY_MAX_POINTS ? "Limite de 2 000 relevés affichés atteinte." : "Des relevés plus anciens sont disponibles."} Couverture partielle.
      </p>}
      <p className="text-xs text-muted-foreground">Les interruptions de plus de 2 minutes ne sont pas reliées. Consultation limitée aux 30 derniers jours de réception.</p>
    </div>
  );
}

export function MissionHistoryControls({ state }: { state: ReturnType<typeof useMissionHistory> }) {
  return (
    <div className="grid gap-2 rounded-md border p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" disabled={!state.enabled || state.loading} onClick={() => state.load()}>
          {state.loading ? "Chargement…" : state.track ? "Actualiser le parcours" : "Afficher le parcours effectué"}
        </Button>
        {state.track?.nextBefore && state.track.items.length < HISTORY_MAX_POINTS &&
          <Button size="sm" variant="outline" disabled={state.loading} onClick={() => state.load(true)}>Relevés plus anciens</Button>}
        {(state.track || state.loading) && <Button size="sm" variant="outline" onClick={state.clear}>Masquer</Button>}
      </div>
      {state.error && <p role="alert">Historique indisponible. Les anciennes positions ont été masquées.</p>}
      {state.track && <Coverage track={state.track} />}
    </div>
  );
}
