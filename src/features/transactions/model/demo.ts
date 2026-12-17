import type { Register, Receipt } from "./movements";
import { daysBefore } from "../../../shared/orders/orders";
// The KPI snapshot covers the platform. The register only contains the four illustrated movements.
export function sample(day: string): Register {
  return {
    summary: {
      protected: 124600,
      orders: 42,
      paid: 84000,
      payouts: 24,
      pending: 25000,
      requests: 5,
    },
    rows: [
      {
        reference: "RT-1026-084",
        beneficiary: "Papa Jean",
        network: "M-Pesa",
        kind: "payout",
        amount: 5000,
        currency: "USD",
        balance: 7000,
        status: "paid",
        day,
        time: "14:30",
      },
      {
        reference: "RT-1026-083",
        beneficiary: "Mama Lucie",
        network: "Orange Money",
        kind: "payout",
        amount: 7500,
        currency: "USD",
        status: "pending",
        day,
        time: "14:22",
      },
      {
        reference: "RT-1026-082",
        beneficiary: "Paul Ilunga",
        network: "Airtel Money",
        kind: "payout",
        amount: 2500,
        currency: "USD",
        status: "failed",
        day,
        time: "14:10",
      },
      {
        reference: "RF-04810",
        beneficiary: "Josué",
        network: "M-Pesa",
        kind: "refund",
        amount: 3700,
        currency: "USD",
        status: "refunded",
        day: daysBefore(day, 1),
        time: "16:18",
      },
    ],
  };
}
// Independent statement fixtures let the reviewer compare without mutating the register.
export const statement: Receipt[] = [
  {
    reference: "RT-1026-084",
    external: "SIM-MP-084",
    verified: true,
    beneficiary: "Papa Jean",
    network: "M-Pesa",
    amount: 5000,
    currency: "USD",
    status: "paid",
  },
  {
    reference: "RT-1026-083",
    external: "SIM-OM-083",
    verified: true,
    beneficiary: "Mama Lucie",
    network: "Orange Money",
    amount: 7500,
    currency: "USD",
    status: "paid",
  },
];
