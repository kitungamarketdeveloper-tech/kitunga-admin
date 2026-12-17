import { statuses, type Status } from "../model/review";
export function StatusBadge({ status }: { status: Status }) {
  return <span className={"kyc-badge " + status}>{statuses[status]}</span>;
}
