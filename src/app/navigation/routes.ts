import {
  LayoutGrid,
  ShoppingBag,
  Truck,
  MapPin,
  Users,
  Files,
  Archive,
  ShieldCheck,
  BadgeDollarSign,
  CreditCard,
  Bell,
  BookOpen,
  Images,
  KeyRound,
  Monitor,
} from "lucide-react";
export const groups = [
  {
    label: "Principal",
    items: [
      ["accueil", "Tableau de bord", LayoutGrid],
      ["commandes", "Commandes", ShoppingBag],
      ["missions", "Missions & livraisons", Truck],
      ["supervision", "Supervision des livraisons", MapPin],
    ],
  },
  {
    label: "Gestion",
    items: [
      ["utilisateurs", "Utilisateurs", Users],
      ["inscriptions", "Inscriptions & KYC", Files],
      ["catalogue", "Catalogue", Archive],
    ],
  },
  {
    label: "Finances & contrôle",
    items: [
      ["litiges", "Litiges & séquestre", ShieldCheck],
      ["transactions", "Transactions", BadgeDollarSign],
      ["remunerations", "Rémunérations Rider", CreditCard],
      ["alertes", "Alertes & surveillance", Bell],
      ["audit", "Audit & sécurité", BookOpen],
    ],
  },
] as const;
export const tools = [
  ["mediatheque", "Médiathèque", Images],
  ["roles", "Rôles et accès", KeyRound],
  ["sessions", "Sécurité des sessions", Monitor],
  ["mes-sessions", "Mes sessions", Monitor],
  ["connexions", "Événements de connexion", ShieldCheck],
] as const;
export const routes = [
  ...groups.flatMap((group) => [...group.items]),
  ...tools,
];
export type Route = (typeof routes)[number];
export function allowed(id: string, can: (key: string) => boolean) {
  if (id === "audit") return can("audit.read");
  if (id === "alertes") return can("alerts.read") && ["missions.read","disputes.read","reconciliation.read"].some(can);
  if (id === "remunerations") return can("rider.pay.read");
  if (id === "transactions") return ["payments.read","disbursements.read","reconciliation.read","ledger.read"].some(can);
  if (id === "litiges") return can("disputes.read") || can("escrow.read");
  if (id === "catalogue") return can("catalog.read");
  if (id === "inscriptions") return can("kyc.read") || can("pricing.approve");
  if (id === "utilisateurs") return can("users.read");
  if (id === "supervision") return can("missions.read") && can("riders.location.read");
  if (id === "missions") return can("missions.read");
  if (id === "commandes") return can("orders.read");
  if (id === "roles") return can("users.read");
  if (id === "connexions") return can("security.read");
  if (id === "sessions") return can("security.read") && can("sessions.read");
  return ["accueil","mediatheque","mes-sessions"].includes(id);
}
export function resolveRoute(hash: string) {
  if (/^#\/audit\/[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(hash))
    return routes.find(([id]) => id === "audit");
  if (
    /^#\/alertes\/(historique|reseaux|journal)$/.test(
      hash,
    )
  )
    return routes.find(([id]) => id === "alertes");
  if (
    /^#\/remunerations\?mission=[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(hash) ||
    /^#\/remunerations\/(politique|droits|reglements|soldes)$/.test(
      hash,
    )
  )
    return routes.find(([id]) => id === "remunerations");
  if (
    /^#\/transactions\/(paiements|decaissements|comptabilite)(\/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})?$/i.test(hash) || /^#\/transactions\/regles$/.test(hash) ||
    /^#\/transactions\/(rapprochements)$/.test(
      hash,
    )
  )
    return routes.find(([id]) => id === "transactions");
  if (/^#\/litiges(?:\?order=[a-f0-9-]{36}|\/(fonds|journal|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})(\?from=fonds)?)$/i.test(hash))
    return routes.find(([id]) => id === "litiges");
  if (/^#\/catalogue\/(unites|produits(\/[a-zA-Z0-9-]+)?)$/.test(hash))
    return routes.find(([id]) => id === "catalogue");
  if (dossierId(hash)) return routes.find(([id]) => id === "inscriptions");
  if (profileId(hash)) return routes.find(([id]) => id === "utilisateurs");
  if (missionReference(hash)) return routes.find(([id]) => id === "missions");
  if (orderReference(hash)) return routes.find(([id]) => id === "commandes");
  const key = hash.replace(/^#\/?/, "") || "accueil";
  return routes.find(([id]) => id === key);
}
export function section(id: string) {
  if (id === "mediatheque") return "catalogue";
  if (id === "roles" || id === "sessions" || id === "mes-sessions" || id === "connexions") return "audit";
  return id;
}

export function orderReference(hash: string) {
  return /^#\/commandes\/(KTC?\d{5,})(?:\?from=accueil)?$/.exec(hash)?.[1];
}

export function missionReference(hash: string) {
  return /^#\/missions\/(KT\d{5,}|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/i.exec(hash)?.[1];
}

export function profileId(hash: string) {
  return /^#\/utilisateurs\/([A-Za-z0-9-]+)$/.exec(hash)?.[1];
}

export function dossierId(hash: string) {
  return /^#\/inscriptions\/([A-Za-z0-9-]+)$/.exec(hash)?.[1];
}
