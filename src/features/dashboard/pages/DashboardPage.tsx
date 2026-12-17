import { useState } from "react";
import { dashboardApi } from "../api/dashboardApi";
import { activitySeries, countOrders, formatAmount } from "../model/snapshot";
import { Period } from "../components/Period";
import { Activity } from "../components/Activity";
import { LiveRecentOrders } from "../components/LiveRecentOrders";
import { ShoppingBag, ShieldCheck, Package, Files, Calendar } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import "../dashboard.css";

const rules = [
  ["Affectations Rider", "Exclusivement par administrateur", Package],
  ["Incidents OTP", "5 échecs puis blocage", ShieldCheck],
  ["Fonds en séquestre", "Aucune libération sans autorisation", Files],
] as const;

export function DashboardPage({ canRead, canOrders }: { canRead: boolean; canOrders: boolean }) {
  const [days, period] = useState(7);
  const { currentData: data, isError, isFetching, refetch } =
    dashboardApi.useDashboardQuery(days, { skip: !canRead, refetchOnMountOrArgChange: true });
  const total = data ? countOrders(data.activity) : null;
  return (
    <div className="overview">
      <div className="overview-head">
        <div><h1>Tableau de bord</h1><small>Vue d’ensemble des opérations KITUNGA Market</small></div>
        <div className="period-control">
          <Calendar />
          <Period label="Période des indicateurs" value={days} onChange={period} />
        </div>
      </div>
      <div className="overview-body">
        {!canRead ? <p>Votre profil ne dispose d’aucun droit de lecture des indicateurs.</p> :
          isError ? <article><p role="alert">Impossible de charger les indicateurs.</p><Button disabled={isFetching} onClick={() => refetch()}>Réessayer</Button></article> :
          !data ? <article role="status">Chargement du tableau de bord…</article> :
          <>
            <h2>Indicateurs clés {isFetching && <span role="status">Actualisation…</span>}</h2>
            <div className="metrics">
              {total !== null && <Card><ShoppingBag />{days === 1 ? "Commandes du jour" : "Commandes sur la période"}<b>{total}</b></Card>}
              {data.protectedFunds !== null && <Card><ShieldCheck />Fonds protégés
                {data.protectedFunds.map(fund => <b className="currency-value" key={fund.currency}>{formatAmount(fund.total, fund.currency)}</b>)}
                <small>Solde actuel, séquestre et litiges</small>
              </Card>}
              {data.deliveries !== null && <Card><Package />Livraisons<b>{data.deliveries}</b><small>Terminées sur la période</small></Card>}
              {data.openDisputes !== null && <Card><Files />Litiges ouverts<b>{data.openDisputes}</b><small>Situation actuelle</small></Card>}
            </div>
            <div className="monitoring">
              {total !== null && <Activity series={activitySeries(data.activity)} total={total} />}
              <Card>
                <h3>Points de vigilance</h3><small>Règles et contrôles essentiels</small>
                {rules.map(([label, hint, Icon]) => (
                  <div key={label} className="rule"><Icon /><div>{label}<small>{hint}</small></div></div>
                ))}
              </Card>
            </div>
            {data.recentOrders !== null && <LiveRecentOrders orders={data.recentOrders} canOrders={canOrders} />}
          </>
        }
      </div>
    </div>
  );
}
