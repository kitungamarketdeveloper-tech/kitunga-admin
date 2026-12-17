import { StatusBadge, type StatusTone } from "../../../shared/ui/status-badge";

import type { FleetConnectionStatus } from "../model/stream";

const modes = {
  live: { label: "Flux direct", tone: "success" },
  fallback: { label: "Mode de secours · REST", tone: "warning" },
  register: { label: "Registre paginé · REST", tone: "info" },
  error: { label: "Connexion indisponible", tone: "danger" },
} satisfies Record<FleetConnectionStatus, { label: string; tone: StatusTone }>;

export function FleetConnection({ status, asOf }: {
  status: FleetConnectionStatus;
  asOf?: string;
}) {
  const { label, tone } = modes[status];
  return (
    <div className="flex flex-wrap items-center gap-3" role="status">
      <StatusBadge label={label} tone={tone} />
      {asOf && <span className="text-sm text-muted-foreground">
        Dernière réponse : {new Date(asOf).toLocaleTimeString("fr-CD", { timeZone: "Africa/Kinshasa" })}
      </span>}
    </div>
  );
}
