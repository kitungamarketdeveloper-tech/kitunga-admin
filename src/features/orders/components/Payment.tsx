import { Card } from "../../../shared/ui/card";
import { money, type Order } from "../../../shared/orders/orders";
import type { demoDetail } from "../model/demoDetail";
export function Payment({
  order,
  detail,
}: {
  order: Order;
  detail: ReturnType<typeof demoDetail>;
}) {
  const subtotal = detail.products.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  return (
    <Card className="payment">
      <h2>Produits & paiement</h2>
      <div className="parties">
        <span>Client · {order.buyer}</span>
        <span>
          Producteur · {order.producer} · {order.origin}
        </span>
      </div>
      {detail.products.map((item) => (
        <div key={item.name} className="product">
          <b>{item.name}</b>
          <span>
            {item.quantity} {item.unit} × {money(item.price)}
          </span>
          <b>{money(item.quantity * item.price)}</b>
        </div>
      ))}
      <div className="amounts">
        <span>Sous-total</span>
        <span>{money(subtotal)}</span>
        <span>Frais de livraison</span>
        <span>{money(detail.fee)}</span>
        <b>Total</b>
        <strong>{money(order.amount)}</strong>
      </div>
      <div className="funds">
        {order.held
          ? money(order.held) + " protégés · Aucun fonds libéré"
          : "Aucun fonds en séquestre"}
      </div>
    </Card>
  );
}
