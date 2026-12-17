import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "../../../shared/ui/dialog";
import { Input } from "../../../shared/ui/input";
import { Button } from "../../../shared/ui/button";
import { Label } from "../../../shared/ui/label";
import { NativeSelect } from "../../../shared/ui/native-select";
import { DatePicker } from "../../../shared/ui/date-picker";
import {
  validRate,
  parseAmount,
  type Rate,
} from "../../../shared/rider-pay/policy";
export function RateDialog({
  rates,
  day,
  close,
  save,
}: {
  rates: Rate[];
  day: string;
  close: () => void;
  save: (r: Rate) => void;
}) {
  const [amount, set] = useState(""),
    [currency, select] = useState<Rate["currency"]>("USD"),
    [effective, date] = useState(day);
  const rate = { amount: parseAmount(amount), currency, effective };
  const duplicate = rates.some((r) => r.effective === effective);
  const valid = validRate(rate) && effective >= day && !duplicate;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent className="rp-modal">
        <DialogTitle>Configurer un forfait fixe</DialogTitle>
        <DialogDescription>
          Ce tarif simulé s’applique aux nouvelles affectations à compter de la
          date choisie. Les missions existantes restent inchangées.
        </DialogDescription>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) save(rate);
          }}
        >
          <Label htmlFor="rate-amount">Montant par livraison</Label>
          <Input
            id="rate-amount"
            value={amount}
            inputMode="decimal"
            placeholder="0,00"
            required
            onChange={(e) => set(e.target.value)}
          />
          <Label htmlFor="rate-currency">Devise</Label>
          <NativeSelect
            id="rate-currency"
            value={currency}
            onChange={(e) => select(e.target.value === "USD" ? "USD" : "CDF")}
          >
            <option>USD</option>
            <option>CDF</option>
          </NativeSelect>
          <Label htmlFor="rate-date">Entrée en vigueur</Label>
          <DatePicker
            id="rate-date"
            min={day}
            value={effective}
            onChange={date}
          />
          <div role="status">
            {duplicate
              ? "Un forfait est déjà prévu à cette date."
              : amount && !rate.amount
                ? "Montant positif requis avec deux décimales au maximum."
                : ""}
          </div>
          <div className="rp-actions">
            <Button type="button" onClick={close}>
              Annuler
            </Button>
            <Button type="submit" disabled={!valid}>
              Enregistrer
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
