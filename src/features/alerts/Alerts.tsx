import { useDispatch } from "react-redux";
import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import { ArrowLeft } from "lucide-react";
import { today } from "../../shared/orders/orders";
import { Button } from "../../shared/ui/button";
import { alertsApi } from "./api/alertsApi";
import {
  assign,
  close,
  type Assignment,
  type Resolution,
} from "./model/incidents";
import { AlertsPage } from "./pages/AlertsPage";
import { AlertDetailsPage } from "./pages/AlertDetailsPage";
import { NetworksPage } from "./pages/NetworksPage";
import { AlertLogPage } from "./pages/AlertLogPage";
import { CloseIncidentPage } from "./pages/CloseIncidentPage";
import "../../shared/ui/finance.css";
import "./alerts.css";
export function Alerts({
  hash,
  can,
  actor,
}: {
  hash: string;
  can: (permission: string) => boolean;
  actor: string;
}) {
  const day = today();
  const {
    currentData: rows,
    isError,
    refetch,
  } = alertsApi.useIncidentsQuery(day);
  const dispatch =
    useDispatch<
      ThunkDispatch<
        { adminApi: ReturnType<typeof alertsApi.reducer> },
        unknown,
        UnknownAction
      >
    >();
  const [, , path, sub] = hash.split("?")[0].split("/");
  const network = path === "reseaux",
    journal = path === "journal",
    closing = sub === "cloture";
  const manage = can("alerts.acknowledge") && import.meta.env.DEV;
  const back = closing
    ? "#/alertes/" + path
    : hash.endsWith("?from=reseaux")
      ? "#/alertes/reseaux"
      : hash.endsWith("?from=journal")
        ? "#/alertes/journal"
        : "#/alertes";
  const [title, subtitle] = network
    ? ["Surveillance Mobile Money", "Réseaux et retards opérationnels"]
    : journal
      ? ["Journal de traitement", "Qualifications, affectations et clôtures"]
      : closing
        ? [
            "Clôture des incidents",
            "Résolution documentée avant changement d’état",
          ]
        : path
          ? [
              "Détail d’une alerte",
              "Qualification, preuves, responsable et traitement contrôlé",
            ]
          : [
              "Centre d’alertes",
              "Suivi des incidents et surveillance des opérations · Kinshasa",
            ];
  function update(value: Assignment | Resolution) {
    if (!manage) return;
    const stamp = { actor, at: new Date().toISOString() };
    const result = dispatch(
      alertsApi.util.updateQueryData("incidents", day, (draft) => {
        const item = draft.find((i) => i.id === path);
        if (!item) return;
        if ("proof" in value) close(item, value, stamp);
        else assign(item, value, stamp);
      }),
    );
    if (result.patches.length && closing) location.hash = back;
  }
  if (isError)
    return (
      <article role="alert">
        Centre d’alertes indisponible.{" "}
        <Button onClick={() => refetch()}>Réessayer</Button>
      </article>
    );
  if (!rows) return <article role="status">Chargement des alertes…</article>;
  const item = rows.find((i) => i.id === path);
  return (
    <div className="ds al">
      <div className="ds-head">
        {path && (
          <Button asChild>
            <a href={back}>
              <ArrowLeft />
              Retour
            </a>
          </Button>
        )}
        <div>
          <h1>{title}</h1>
          <small>{subtitle}</small>
        </div>
      </div>
      <div className="ds-body">
        {!import.meta.env.DEV ? (
          <p>Connexion au service des alertes en attente.</p>
        ) : (
          <>
            <div hidden={!!path}>
              <AlertsPage rows={rows} day={day} />
            </div>
            {network ? (
              <NetworksPage orange={rows.find((i) => i.id === "AL-003")} />
            ) : journal ? (
              <AlertLogPage rows={rows} />
            ) : path ? (
              !item ? (
                <h2>Alerte introuvable</h2>
              ) : closing ? (
                <CloseIncidentPage
                  key={path}
                  item={item}
                  save={manage ? update : undefined}
                />
              ) : (
                <AlertDetailsPage
                  key={path}
                  item={item}
                  save={manage ? update : undefined}
                  linked={can(item.permission)}
                />
              )
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
