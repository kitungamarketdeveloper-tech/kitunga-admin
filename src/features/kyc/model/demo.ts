import type { Dossier } from "./review";
export function samples(today: string): Dossier[] {
  const day = (age: number) =>
    new Date(Date.parse(today) - age * 86400000).toISOString().slice(0, 10);
  function farmer(missing: boolean) {
    return [
      {
        id: "identity",
        label: "Pièce d’identité",
        received: true,
        description: "Document d’identité du responsable déclaré.",
      },
      {
        id: "attestation",
        label: "Attestation d’exploitation",
        received: !missing,
        description: "Attestation relative à l’exploitation déclarée.",
      },
      {
        id: "photo",
        label: "Photo de l’exploitation",
        received: true,
        description: "Vue de la parcelle déclarée par le producteur.",
      },
    ];
  }
  return [
    {
      id: "P3",
      profileId: "P3",
      name: "Ferme Mukendi",
      role: "Producteur",
      day: day(0),
      status: "pending",
      documents: farmer(true),
      facts: [
        ["Responsable", "Jean Mukendi"],
        ["Téléphone", "+243 81 000 0006"],
        ["E-mail", "ferme@example.com"],
        ["Exploitation", "Ferme Mukendi · 2 ha"],
        ["Production", "Légumes, œufs"],
        ["Zones", "Limete, Maluku → Gombe, Ngaliema"],
      ],
    },
    {
      id: "W2",
      name: "Chez Mama Lucie SARL",
      role: "Grossiste",
      day: day(0),
      status: "pending",
      documents: [
        {
          id: "declaration",
          label: "Déclaration professionnelle",
          received: true,
          description: "Déclaration d’activité de commerce de gros.",
        },
      ],
      facts: [
        ["Entreprise", "Chez Mama Lucie SARL"],
        ["Activité", "Commerce de gros"],
        ["Commune", "Gombe"],
      ],
    },
    {
      id: "P4",
      name: "Pêcherie Kasa",
      role: "Producteur",
      day: day(1),
      status: "requested",
      documents: farmer(true),
      history: "Attestation d’exploitation demandée.",
    },
    {
      id: "W1",
      profileId: "W1",
      name: "Hôtel Memling",
      role: "Grossiste",
      day: day(3),
      status: "approved",
      documents: [],
      history: "Approbation du dossier par Marie T. à 14 h 12.",
    },
    {
      id: "P2",
      profileId: "P2",
      name: "Mama Lucie",
      role: "Producteur",
      day: day(4),
      status: "pending",
      documents: farmer(false),
      facts: [
        ["Responsable", "Lucie Banza"],
        ["Téléphone", "+243 89 345 6789"],
        ["Commune", "Ngaliema"],
        ["Activité", "Production agricole"],
      ],
    },
    {
      id: "P1",
      profileId: "P1",
      name: "Papa Jean",
      role: "Producteur",
      day: day(8),
      status: "approved",
      documents: [],
      history: "Dossier validé lors du contrôle initial.",
    },
    {
      id: "W3",
      name: "Marché Central SARL",
      role: "Grossiste",
      day: day(12),
      status: "rejected",
      documents: [],
      history: "Déclaration incomplète.",
    },
    {
      id: "P5",
      name: "Ferme Boma",
      role: "Producteur",
      day: day(32),
      status: "suspended",
      documents: [],
      history: "Contrôle administratif en cours.",
    },
  ];
}
