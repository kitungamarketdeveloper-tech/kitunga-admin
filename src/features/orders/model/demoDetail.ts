import { states, type Order } from "../../../shared/orders/orders";
export function demoDetail(order: Order) {
  const { state, time, amount } = order;
  const complete = state === "complete",
    blocked = state === "blocked",
    pending = state === "escrow";
  const [hours, minutes] = time.split(":").map(Number);
  function before(offset: number) {
    const n = hours * 60 + minutes - offset;
    return (
      String(Math.floor(n / 60)).padStart(2, "0") +
      ":" +
      String(n % 60).padStart(2, "0")
    );
  }
  const fee = 250;
  const products = [
    { name: "Tomates fraîches", quantity: 2, unit: "kg", price: 250 },
    {
      name: amount > 5000 ? "Panier de légumes" : "Poulet fermier",
      quantity: 1,
      unit: "pièce",
      price: amount - fee - 500,
    },
  ];
  const timeline = [
    [before(38), "Commande créée", "INITIALIZED"],
    [pending ? time : before(36), "Paiement confirmé", "PAID_ESCROW"],
  ];
  if (!pending)
    timeline.push(
      [before(6), "Collecte confirmée", "Produits récupérés"],
      [
        time,
        states[state],
        {
          complete: "DELIVERED",
          blocked: "BLOCKED",
          transit: "IN_DELIVERY",
          dispute: "DISPUTED",
        }[state],
      ],
    );
  const failures = blocked ? 4 : state === "transit" ? 1 : 0;
  const attempts = Array.from({ length: failures }, (_, index) => ({
    at: before(failures - index - 1),
    actor: order.mission?.rider ?? "Livreur",
    event: "Vérification de remise",
    result: "Échec",
    remaining: String(3 - index),
  }));
  const verified = complete && !!order.mission?.handoverProof?.trim();
  if (verified)
    attempts.push({
      at: time,
      actor: order.mission?.rider ?? "Livreur",
      event: "Vérification de remise",
      result: "Validée",
      remaining: "—",
    });
  return {
    verified,
    products,
    fee,
    timeline,
    failures,
    attempts,
    rider: order.mission
      ? order.mission.rider + " · affectation administrative"
      : pending
        ? "À affecter"
        : "Non renseigné",
    handoff: complete
      ? verified
        ? "Remise confirmée"
        : "Livraison déclarée · preuve absente"
      : blocked
        ? "Remise bloquée"
        : pending
          ? "En attente de collecte"
          : state === "dispute"
            ? "Remise contestée"
            : "Remise non confirmée",
  };
}
