import { daysBefore, type Order } from "./orders";
type Sample = [string, string, number, Order["state"], string, string];
const samples: Sample[] = [
  ["Sarah Mbuyi", "Papa Jean", 2000, "transit", "En route", "15:08"],
  ["Hôtel Fleuve", "Mama Lucie", 8600, "escrow", "À affecter", "14:22"],
  ["Paul", "Papa Jean", 3250, "complete", "Livrée", "14:10"],
  ["Grâce", "Mama Lucie", 1800, "blocked", "Suspendue", "13:48"],
  [
    "Restaurant Lemba",
    "Ferme Mukendi",
    12000,
    "dispute",
    "À vérifier",
    "13:35",
  ],
  ["Amina", "Mama Lucie", 2400, "complete", "Livrée", "13:20"],
  ["Josué", "Ferme Mukendi", 3700, "complete", "Livrée", "11:04"],
  ["Divine", "Papa Jean", 4500, "transit", "En route", "08:15"],
];
export function demoOrders(day: string): Order[] {
  const orders: Order[] = [];
  for (let age = 0; age < 30; age++) {
    const count = age === 0 ? 6 : (age * 7 + Math.floor(age / 2)) % 9;
    for (let i = 0; i < count; i++) {
      const [buyer, producer, amount, state, delivery, time] =
        samples[(age + i) % samples.length];
      orders.push({
        reference: "KT" + String(4821 - orders.length).padStart(5, "0"),
        commune: [
          "Gombe",
          "Barumbu",
          "Lemba",
          "Ngaliema",
          "Lemba",
          "Matete",
          "Gombe",
          "Bandalungwa",
        ][(age + i) % samples.length],
        origin:
          producer === "Papa Jean"
            ? "Limete"
            : producer === "Mama Lucie"
              ? "Masina"
              : "Nsele",
        buyer,
        producer,
        amount,
        state,
        delivery,
        time,
        day: daysBefore(day, age),
        held: state === "complete" ? 0 : amount,
      });
    }
  }
  const riders = [
    ["R1", "Patrick Mbala"],
    ["R2", "Junior Ilunga"],
    ["R4", "Carine Mbuyi"],
    ["R5", "Eric Lunda"],
  ];
  const sorted = orders.sort((a, b) =>
    (b.day + b.time).localeCompare(a.day + a.time),
  );

  for (const order of sorted) {
    if (order.state === "escrow" && order.day >= daysBefore(day, 6))
      order.ready = true;
    if (order.day === day && order.reference === "KT04819")
      order.mission = {
        riderId: "R3",
        rider: "David Banza",
        status: "complete",
        duration: 26,
        deliveredOn: day,
      };
    if (
      (order.state === "transit" || order.state === "blocked") &&
      riders.length
    ) {
      const [riderId, rider] = riders.shift()!;
      order.mission = { riderId, rider, status: order.state, duration: 18 };
    }
  }
  return sorted;
}
