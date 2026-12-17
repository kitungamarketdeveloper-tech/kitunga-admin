export type Currency = "USD" | "CDF";
export type OrderLine = {
  id: string; productSnapshot: { name?: string }; saleUnit: string;
  quantity: number; unitAmount: string; totalAmount: string;
};
export type FarmerOrder = {
  id: string; reference: string; farmName: string | null; subtotal: string;
  lines: OrderLine[]; preparation: { status: string };
  mission: { id: string; reference: string; status: string } | null;
};
export type Checkout = {
  id: string; reference: string; status: string; currency: Currency;
  subtotal: string; deliveryFee: string | null; totalAmount: string | null;
  createdAt: string; updatedAt: string;
  orders: FarmerOrder[];
};
export type CheckoutPage = { items: Checkout[]; page: number; limit: number; total: number };
export type OrderQuery = { page: number; limit: number; status?: string; reference?: string };
export type Escrow = {
  currency: Currency; state: string; gross: string; deliveryFee: string;
  allocatedAt: string; settledAt: string | null;
};
export type AuditEvent = { id: string; action: string; createdAt: string; actorRole: string | null };
export const checkoutStates: Record<string, string> = {
  AWAITING_DELIVERY_QUOTE: "En attente du devis", DELIVERY_QUOTED: "Devis établi",
  PAYMENT_CAPTURED: "Paiement capturé", PAID_ESCROW: "Payée en séquestre",
  COMPLETED: "Terminée", CANCELLED: "Annulée", EXPIRED: "Expirée",
  EXPIRY_PENDING: "Expiration en cours",
};
export const preparationStates: Record<string, string> = {
  WAITING_PAYMENT: "En attente du paiement", PENDING: "À préparer",
  PREPARING: "En préparation", READY: "Prête", BLOCKED: "Bloquée",
};
export const escrowStates: Record<string, string> = {
  HELD: "Protégé", RELEASED: "Libéré", DISPUTED: "Bloqué en litige",
};
export const formatAmount = (amount: string | null, currency: Currency) => {
  if (amount === null) return "Non établi";
  const n = BigInt(amount), abs = n < 0n ? -n : n;
  return (n < 0n ? "−" : "") + (abs / 100n).toLocaleString("fr-FR") + "," +
    (abs % 100n).toString().padStart(2, "0") + " " + currency;
};
export const formatDate = (date: string) => new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "short", timeStyle: "short", timeZone: "Africa/Kinshasa",
}).format(new Date(date));
export function findCheckout(items: Checkout[], reference: string) {
  return items.find(item => item.reference === reference ||
    item.orders.some(order => order.reference === reference));
}
export function queryParams(page: number, status: string, reference: string): OrderQuery {
  const term = reference.trim().replace(/^#/, "").slice(0, 40);
  return { page, limit: 20, ...(status ? { status } : {}), ...(term ? { reference: term } : {}) };
}
export const otpEvents: Record<string, string> = {
  DELIVERY_OTP_REQUESTED: "Code demandé", DELIVERY_OTP_SMS_ACCEPTED: "SMS accepté",
  DELIVERY_OTP_SMS_FAILED: "Échec SMS", DELIVERY_OTP_WRONG: "Code incorrect",
  DELIVERY_OTP_LOCKED: "Remise bloquée", DELIVERY_CONFIRMED: "Remise confirmée",
};
