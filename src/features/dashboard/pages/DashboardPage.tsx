import { useState } from "react";
import { ordersApi } from "../../../shared/orders/api/ordersApi";
import { today, money } from "../../../shared/orders/orders";
import { summary } from "../model/orders";
import { Period } from "../components/Period";
import { Activity } from "../components/Activity";
import { RecentOrders } from "../components/RecentOrders";
import {
  ShoppingBag,
  ShieldCheck,
  Package,
  Files,
  Calendar,
} from "lucide-react";
import { Button } from "../../../shared/ui/button";

import { Card } from "../../../shared/ui/card";
import "../dashboard.css";
const metrics = [
  ["Commandes du jour", ShoppingBag],
  ["Fonds protégés", ShieldCheck],
  ["Livraisons", Package],
  ["Litiges ouverts", Files],
] as const;
const rules = [
  ["Affectations Rider", "Exclusivement par administrateur", Package],
  ["Incidents OTP", "4 tentatives puis blocage", ShieldCheck],
  ["Fonds en séquestre", "Aucune libération sans autorisation", Files],
] as const;
export function DashboardPage({ canRead }: { canRead: boolean }) {
  const [days, period] = useState(7);
  const day = today();
  const {
    currentData: data,
    isError,
    refetch,
  } = ordersApi.useOrdersQuery(day, { skip: !canRead });
  const orders = canRead ? data : [];
  if (isError)
    return (
      <article>
        <p role="alert">Impossible de charger les commandes.</p>
        <Button onClick={() => refetch()}>Réessayer</Button>
      </article>
    );
  if (!orders)
    return <article role="status">Chargement du tableau de bord…</article>;
  const stats = summary(orders, day, days);
  const values = [
    stats.count,
    money(stats.held),
    stats.deliveries,
    stats.disputes,
  ];
  return (
    <div className="overview">
      <div className="overview-head">
        <div>
          <h1>Tableau de bord</h1>
          <small>Vue d’ensemble des opérations KITUNGA Market</small>
        </div>
        <div className="period-control">
          <Calendar />
          <Period
            label="Période des indicateurs"
            value={days}
            onChange={period}
          />
        </div>
      </div>
      <div className="overview-body">
        <h2>
          Indicateurs clés
          {import.meta.env.DEV && orders.length > 0 && (
            <span>Données simulées</span>
          )}
        </h2>
        <div className="metrics">
          {metrics.map(([label, Icon], index) => (
            <Card key={label}>
              <Icon />
              {index === 0 && days !== 1 ? "Commandes" : label}
              <b>{orders.length ? values[index] : "—"}</b>
              {index === 2 && orders.length > 0 && <small>Terminées</small>}
            </Card>
          ))}
        </div>
        <div className="monitoring">
          <Activity series={stats.activity} total={stats.count} />
          <Card>
            <h3>Points de vigilance</h3>
            <small>Règles et contrôles essentiels</small>
            {rules.map(([label, hint, Icon]) => (
              <div key={label} className="rule">
                <Icon />
                <div>
                  {label}
                  <small>{hint}</small>
                </div>
              </div>
            ))}
          </Card>
        </div>
        <RecentOrders day={day} orders={orders} />
      </div>
    </div>
  );
}
