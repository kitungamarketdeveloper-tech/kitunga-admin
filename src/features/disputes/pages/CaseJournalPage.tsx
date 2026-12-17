import { Card } from "../../../shared/ui/card";
import { money } from "../../../shared/orders/orders";
import { labels, type Draft } from "../../../shared/disputes/drafts";
export function CaseJournalPage({ events }: { events: Draft[] }) {
  return (
    <>
      <h2>Préparations de la session</h2>
      {!events.length && <p>Aucun brouillon préparé.</p>}
      {events.map((d) => (
        <Card className="ds-entry" key={d.reference + d.day}>
          <h3>
            <a href={"#/litiges/" + d.reference + "?from=fonds"}>
              #{d.reference}
            </a>{" "}
            · {labels[d.kind]}
          </h3>
          <p>
            {d.actor} ·{" "}
            {new Date(d.at).toLocaleString("fr-FR", {
              timeZone: "Africa/Kinshasa",
            })}
          </p>
          <p>{d.reason}</p>
          <div className="ds-note">
            Brouillon en attente d’approbation · {money(d.amount)} retenus avant
            et après préparation.
          </div>
        </Card>
      ))}
    </>
  );
}
