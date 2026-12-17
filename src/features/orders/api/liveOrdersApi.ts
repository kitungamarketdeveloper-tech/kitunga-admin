import { baseApi } from "../../../shared/api/baseApi";
import type { Checkout, CheckoutPage, OrderQuery, Escrow, AuditEvent } from "../model/live";

export const liveOrdersApi = baseApi.injectEndpoints({
  endpoints: build => ({
    checkoutRegister: build.query<CheckoutPage, OrderQuery>({
      query: params => ({ url: "admin/orders", params }),
    }),
    checkoutDetails: build.query<Checkout, string>({
      query: id => "admin/orders/" + encodeURIComponent(id),
    }),
    orderEscrow: build.query<{ escrow: Escrow | null }, string>({
      query: id => "admin/escrow/orders/" + encodeURIComponent(id),
    }),
    deliveryAudit: build.query<{ items: AuditEvent[]; summary: { total: number } }, string>({
      query: targetId => ({ url: "admin/audit", params: { targetId, term: "DELIVERY_", limit: 100 } }),
    }),
  }),
});
