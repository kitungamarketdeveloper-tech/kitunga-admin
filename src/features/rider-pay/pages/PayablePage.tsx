import { PayTable } from "../components/PayTable";
import type { Row } from "../model/eligibility";
export function PayablePage({ rows }: { rows: Row[] }) {
  return <PayTable rows={rows.filter((r) => r.approval)} rights />;
}
