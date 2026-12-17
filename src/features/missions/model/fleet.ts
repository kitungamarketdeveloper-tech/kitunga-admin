import type { Rider } from "./dispatch";
// Simulated GPS freshness and distances to the pickup zone, never live positions.
export const fleet: Rider[] = import.meta.env.DEV
  ? [
      ["Patrick Mbala", "Limete", "Moto"],
      ["Junior Ilunga", "Masina", "Moto"],
      ["David Banza", "Masina", "Vélo"],
      ["Carine Mbuyi", "Masina", "Moto"],
      ["Eric Lunda", "Limete", "Moto"],
      ["Ariane Kanku", "Masina", "Moto"],
      ["Ben Ilunga", "Masina", "Moto"],
      ["Michel Kabeya", "Masina", "Moto"],
      ["Jean Mutombo", "Limete", "Moto"],
      ["Inès Kiala", "Gombe", "Moto"],
      ["Gloria Luka", "Nsele", "Vélo"],
      ["Marc Moke", "Lemba", "Moto"],
    ].map(([name, zone, vehicle], index) => ({
      id: "R" + (index + 1),
      name,
      zone,
      vehicle,
      verified: true,
      gpsMinutes: 2,
      distanceKm: 1 + index * 0.6,
    }))
  : [];
