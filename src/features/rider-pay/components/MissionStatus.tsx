import { labels, type Mission } from "../../../shared/orders/mission";
export function MissionStatus({ order }: { order: Mission }) {
  return (
    <span className={"rp-status " + order.mission.status}>
      {labels[order.mission.status]}
    </span>
  );
}
