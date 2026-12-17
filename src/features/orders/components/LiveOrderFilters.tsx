import { Card } from "../../../shared/ui/card";
import { Input } from "../../../shared/ui/input";
import { NativeSelect } from "../../../shared/ui/native-select";
import { Button } from "../../../shared/ui/button";
import { checkoutStates } from "../model/live";

export function LiveOrderFilters({ reference, status, onReference, onStatus }: {
  reference: string; status: string; onReference: (v: string) => void; onStatus: (v: string) => void;
}) {
  return <Card className="order-filters">
    <Input type="search" aria-label="Référence de commande" placeholder="Référence KTC ou KT…" maxLength={40}
      value={reference} onChange={e => onReference(e.target.value)} />
    <NativeSelect aria-label="Statut de commande" value={status} onChange={e => onStatus(e.target.value)}>
      <option value="">Tous les statuts</option>
      {Object.entries(checkoutStates).filter(([key]) => key !== "EXPIRY_PENDING").map(([key, label]) =>
        <option key={key} value={key}>{label}</option>)}
    </NativeSelect>
    <Button variant="ghost" onClick={() => { onReference(""); onStatus(""); }}>Réinitialiser</Button>
  </Card>;
}
