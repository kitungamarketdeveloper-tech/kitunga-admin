import { states, type Order } from "../../../shared/orders/orders";
export function OrderStatus({ state }: { state: Order["state"] }) {
  return <span className={"order-status " + state}>{states[state]}</span>;
}
