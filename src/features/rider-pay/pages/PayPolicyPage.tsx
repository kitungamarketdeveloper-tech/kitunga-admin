import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { FinanceMetrics } from "../../../shared/ui/finance-metrics";
import {
  currentRate,
  formatRate,
  type Rate,
  type Change,
} from "../../../shared/rider-pay/policy";
import { RateDialog } from "../components/RateDialog";
const date = (v: string) =>
  new Date(v + "T12:00:00").toLocaleDateString("fr-FR", { dateStyle: "long" });
export function PayPolicyPage({
  rates,
  day,
  save,
}: {
  rates: Change[];
  day: string;
  save?: (r: Rate) => void;
}) {
  const [open, toggle] = useState(false);
  const rate = currentRate(rates, day);
  return (
    <div className="rp-policy">
      <h2>Tarification des livraisons</h2>
      <FinanceMetrics
        items={[
          [
            "Montant forfaitaire",
            rate ? formatRate(rate) : "Non configuré",
            rate ? "Par livraison éligible" : "Aucun montant actif",
          ],
          [
            "Devise",
            rate?.currency || "À choisir",
            "USD ou CDF selon convention",
          ],
          [
            "Entrée en vigueur",
            rate ? date(rate.effective) : "À définir",
            "Sans effet rétroactif",
          ],
        ]}
      />
      <Card>
        <h3>Principe de rémunération</h3>
        <dl>
          <dt>Montant fixe</dt>
          <dd>Le Rider perçoit un forfait défini par livraison éligible.</dd>
          <dt>Affectation</dt>
          <dd>Les missions sont attribuées par l’administrateur.</dd>
          <dt>Collecte</dt>
          <dd>
            Une simple confirmation de collecte suffit, sans décaissement.
          </dd>
          <dt>Livraison</dt>
          <dd>
            La preuve de remise et la résolution des incidents doivent être
            vérifiées.
          </dd>
        </dl>
      </Card>
      <div className="ds-note warning">
        <b>Un nouveau tarif ne doit pas modifier les droits déjà acquis</b>
        <small>
          Avant activation, vérifier le montant, la devise, l’autorisation
          administrative et la date d’effet. Le forfait retenu à l’affectation
          reste attaché à la mission.
        </small>
      </div>
      {save && (
        <Button className="rp-primary" onClick={() => toggle(true)}>
          Configurer un forfait fixe <ArrowRight />
        </Button>
      )}
      {!!rates.length && (
        <Card className="rp-history">
          <h3>Historique des forfaits de la session</h3>
          {rates.map((r) => (
            <p key={r.effective}>
              {date(r.effective)} · {formatRate(r)} · {r.actor} ·{" "}
              {r.effective > day
                ? "Planifié"
                : r === rate
                  ? "Actif"
                  : "Archivé"}
            </p>
          ))}
        </Card>
      )}
      {open && save && (
        <RateDialog
          day={day}
          rates={rates}
          close={() => toggle(false)}
          save={(r) => {
            save(r);
            toggle(false);
          }}
        />
      )}
    </div>
  );
}
