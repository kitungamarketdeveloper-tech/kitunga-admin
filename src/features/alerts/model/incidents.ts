import { daysBefore } from "../../../shared/orders/orders";
export const teams = [
  "Équipe confiance",
  "Équipe finance",
  "Équipe technique",
  "Équipe conformité",
];
export const priorities = ["Critique", "Attention", "Information"];
export const categories = [
  "Sécurité livraison",
  "Paiements",
  "Réseaux",
  "Producteurs",
];
export type Assignment = {
  category: string;
  priority: string;
  team: string;
  note: string;
};
export type Resolution = {
  proof: string;
  impact: string;
  reason: string;
  verified: boolean;
};
export type Stamp = { actor: string; at: string };
export type Incident = {
  id: string;
  reference: string;
  title: string;
  day: string;
  time: string;
  category: string;
  priority: string;
  team: string;
  risk: string;
  instructions: string;
  rule: string;
  link: string;
  permission: string;
  assignments: (Assignment & Stamp)[];
  resolution?: Resolution & Stamp;
};
export const state = (i: Incident) =>
  i.resolution
    ? "Clôturée"
    : i.assignments.length
      ? "En traitement"
      : "À qualifier";
const valid = (v: string) => v.trim().length > 0 && v.length <= 1000;
export const validAssignment = (a: Assignment) =>
  teams.includes(a.team) &&
  priorities.includes(a.priority) &&
  categories.includes(a.category) &&
  valid(a.note);
export function assign(i: Incident, a: Assignment, stamp: Stamp) {
  if (i.resolution || !validAssignment(a) || !stamp.actor.trim()) return false;
  i.team = a.team;
  i.priority = a.priority;
  i.category = a.category;
  i.assignments.push({ ...a, note: a.note.trim(), ...stamp });
  return true;
}
export function conditions(i: Incident, r: Resolution) {
  return [
    {
      title: "Incident qualifié",
      detail: "Nature et priorité examinées",
      ok: i.assignments.length > 0,
    },
    {
      title: "Preuve de résolution",
      detail: "Résultat technique ou opérationnel documenté",
      ok: valid(r.proof),
    },
    {
      title: "Conséquences",
      detail: "Impact financier ou métier vérifié",
      ok: valid(r.impact),
    },
    {
      title: "Validation habilitée",
      detail: "Décision par le service compétent",
      ok: r.verified === true,
    },
    {
      title: "Journal d’audit",
      detail: "Motif et justificatifs renseignés",
      ok: valid(r.reason),
    },
  ];
}
export function close(i: Incident, r: Resolution, stamp: Stamp) {
  if (
    i.resolution ||
    !stamp.actor.trim() ||
    !conditions(i, r).every((c) => c.ok)
  )
    return false;
  i.resolution = {
    proof: r.proof.trim(),
    impact: r.impact.trim(),
    reason: r.reason.trim(),
    verified: true,
    ...stamp,
  };
  return true;
}
export const network = (i: Incident) =>
  ["Paiements", "Réseaux"].includes(i.category);
export function metrics(rows: Incident[]) {
  const active = rows.filter((i) => !i.resolution);
  return {
    open: active.length,
    critical: active.filter((i) => i.priority === "Critique").length,
    otp: active.filter((i) => i.id === "AL-001").length,
    networks: active.filter(network).length,
  };
}
export const received = (i: Incident) =>
  new Date(i.day + "T12:00:00").toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
  }) +
  " · " +
  i.time;
export const timestamp = (at: string) =>
  new Date(at).toLocaleString("fr-FR", { timeZone: "Africa/Kinshasa" });
const key = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/^#/, "");
export function filter(
  rows: Incident[],
  day: string,
  q: string,
  priority: string,
  period: string,
  tab: string,
) {
  const start = period ? daysBefore(day, Number(period) - 1) : "";
  return rows.filter(
    (i) =>
      (!tab ||
        (tab === "critical" && i.priority === "Critique") ||
        (tab === "networks" && network(i)) ||
        (tab === "producers" && i.category === "Producteurs") ||
        (tab === "closed" && i.resolution)) &&
      (!priority || priority === i.priority) &&
      (!period || (i.day >= start && i.day <= day)) &&
      [i.id, i.title, i.team, i.reference].some((s) => key(s).includes(key(q))),
  );
}
export function historyRows(rows: Incident[]) {
  return rows
    .flatMap((i) => [
      ...i.assignments.map((a) => ({
        id: i.id,
        title: i.title,
        at: a.at,
        actor: a.actor,
        action: "Qualification et affectation",
        detail: [a.category, a.priority, a.team, a.note].join(" · "),
      })),
      ...(i.resolution
        ? [
            {
              id: i.id,
              title: i.title,
              at: i.resolution.at,
              actor: i.resolution.actor,
              action: "Clôture",
              detail: i.resolution.reason,
            },
          ]
        : []),
    ])
    .sort((a, b) => b.at.localeCompare(a.at));
}
