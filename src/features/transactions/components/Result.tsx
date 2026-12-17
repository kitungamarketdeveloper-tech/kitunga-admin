import { statuses, type Status } from "../model/movements";
export function Result({ status }: { status: Status }) {
  return <span className={"tx-result " + status}>{statuses[status]}</span>;
}
