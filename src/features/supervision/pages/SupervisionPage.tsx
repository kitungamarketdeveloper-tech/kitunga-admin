import { useState } from "react";
import { Button } from "../../../shared/ui/button";
import { LiveFleetSupervision } from "../components/LiveFleetSupervision";
import { ArchivedMissionRegister } from "../components/ArchivedMissionRegister";

export function SupervisionPage() {
  const [view, setView] = useState<"live" | "archive">("live");
  return (
    <section className="grid min-w-0 gap-4">
      <h1>Supervision des livraisons</h1>
      <div className="flex flex-wrap gap-2" aria-label="Vue de supervision">
        <Button variant={view === "live" ? "default" : "outline"} aria-pressed={view === "live"} onClick={() => setView("live")}>Courses actives</Button>
        <Button variant={view === "archive" ? "default" : "outline"} aria-pressed={view === "archive"} onClick={() => setView("archive")}>Historique des missions</Button>
      </div>
      {view === "live" ? <LiveFleetSupervision /> : <ArchivedMissionRegister />}
    </section>
  );
}
