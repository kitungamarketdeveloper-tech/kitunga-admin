import { Button } from "../../../shared/ui/button";
import { REPLAY_SPEEDS, type ReplaySpeed } from "../model/replay";
import type { useHistoryReplay } from "../model/useHistoryReplay";

const time = (value: number | string) => new Date(value).toLocaleString("fr-CD", { timeZone: "Africa/Kinshasa" });

export function HistoryReplayControls({ replay }: { replay: ReturnType<typeof useHistoryReplay> }) {
  if (!replay.available) return null;
  return (
    <section className="grid gap-3 rounded-md border p-3" aria-label="Relecture des déplacements GPS">
      <h3 className="text-sm font-medium">Relecture temporelle</h3>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" disabled={!replay.duration} onClick={replay.toggle}>{replay.playing ? "Pause" : "Lire"}</Button>
        <Button size="sm" variant="outline" disabled={!replay.active} onClick={replay.stop}>Arrêter</Button>
        <label className="flex items-center gap-2 text-sm">Vitesse
          <select className="rounded-md border bg-background p-1" value={replay.speed}
            onChange={event => replay.setSpeed(Number(event.target.value) as ReplaySpeed)}>
            {REPLAY_SPEEDS.map(speed => <option key={speed} value={speed}>×{speed}</option>)}
          </select>
        </label>
      </div>
      <label className="grid gap-1 text-sm">Position temporelle
        <input type="range" className="w-full" min={0} max={Math.max(1, replay.duration)}
          step={1} value={Math.round(replay.elapsed)} onChange={event => replay.seek(Number(event.target.value))}
          disabled={!replay.duration} aria-valuetext={time(replay.time)} />
      </label>
      <p className="text-sm">{time(replay.time)}</p>
      {replay.active && <p className="text-xs text-muted-foreground">
        {replay.sample ? "Dernier relevé enregistré : " + time(replay.sample.observedAt) : "Aucun relevé dans cette interruption GPS."}
      </p>}
      <p className="text-xs text-muted-foreground">Le marqueur suit uniquement les relevés enregistrés. Aucune position intermédiaire n'est inventée.</p>
    </section>
  );
}
