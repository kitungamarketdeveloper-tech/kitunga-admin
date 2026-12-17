import {
  ShoppingBag,
  ShieldCheck,
  Package,
  Files,
  Calendar,
  Search,
  ChevronDown,
} from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { Input } from "../../../shared/ui/input";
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
export function DashboardPage() {
  return (
    <div className="overview">
      <div className="overview-head">
        <div>
          <h1>Tableau de bord</h1>
          <small>Vue d’ensemble des opérations KITUNGA Market</small>
        </div>
        <Button disabled>
          <Calendar />
          Période
        </Button>
      </div>
      <div className="overview-body">
        <h2>Indicateurs clés</h2>
        <div className="metrics">
          {metrics.map(([label, Icon]) => (
            <Card key={label}>
              <Icon />
              {label}
              <b>—</b>
            </Card>
          ))}
        </div>
        <div className="monitoring">
          <Card>
            <h3>Activité des commandes</h3>
            <small>Visualisation des commandes par période</small>
            <div className="chart-empty">
              <span>Aucune donnée à afficher pour cette période</span>
            </div>
            <small>
              Les métriques seront affichées après connexion aux services.
            </small>
          </Card>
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
        <Card className="overview-filters">
          <div>
            <Search />
            <Input
              disabled
              aria-label="Recherche dans les commandes"
              placeholder="Rechercher une référence, un nom…"
            />
          </div>
          {["Statut", "Période"].map((label) => (
            <Button key={label} disabled>
              {label}
              <ChevronDown />
            </Button>
          ))}
        </Card>
        <Card className="recent">
          <div>
            <h3>Commandes récentes</h3>
            <small>Aucune donnée connectée</small>
          </div>
          <div className="recent-columns">
            {[
              "Référence",
              "Acheteur",
              "Montant",
              "Statut",
              "Livraison",
              "Actions",
            ].map((k) => (
              <span key={k}>{k}</span>
            ))}
          </div>
          <h3>Aucune commande à afficher</h3>
          <small>
            Les données apparaîtront après connexion à l’API KITUNGA.
          </small>
        </Card>
      </div>
    </div>
  );
}
