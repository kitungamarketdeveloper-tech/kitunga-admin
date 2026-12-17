import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { endSession, expireSession } from "../session/session";
export type Rate = {
  amount: number;
  currency: "USD" | "CDF";
  effective: string;
};
export type Change = Rate & { actor: string; at: string };
export type Approval = {
  reference: string;
  riderId: string;
  day: string;
  actor: string;
  at: string;
  rate: Rate;
};
export type PayState = { rates: Change[]; approvals: Approval[] };
export const initial: PayState = { rates: [], approvals: [] };
export const selectPay = (s: { riderPay: PayState }) => s.riderPay;
export function currentRate(rates: Change[], day: string) {
  return rates.find((r) => r.effective <= day);
}
export function parseAmount(text: string) {
  const parts = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(text.trim());
  if (!parts) return 0;
  const amount =
    Number(parts[1]) * 100 + Number((parts[2] || "").padEnd(2, "0"));
  return Number.isSafeInteger(amount) ? amount : 0;
}
export function validRate(r: Rate) {
  return (
    Number.isSafeInteger(r.amount) &&
    r.amount > 0 &&
    ["USD", "CDF"].includes(r.currency) &&
    /^\d{4}-\d\d-\d\d$/.test(r.effective) &&
    Number.isFinite(Date.parse(r.effective)) &&
    new Date(r.effective).toISOString().slice(0, 10) === r.effective
  );
}
export const formatRate = (r: Rate) =>
  (r.amount / 100).toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) +
  " " +
  r.currency;
export const riderPay = createSlice({
  name: "riderPay",
  initialState: initial,
  reducers: {
    schedule(
      s,
      {
        payload: { change, day },
      }: PayloadAction<{ change: Change; day: string }>,
    ) {
      if (
        !validRate(change) ||
        change.effective < day ||
        s.rates.some((r) => r.effective === change.effective)
      )
        return;
      s.rates.push(change);
      s.rates.sort((a, b) => b.effective.localeCompare(a.effective));
    },
    approve(s, { payload: a }: PayloadAction<Approval>) {
      if (
        !validRate(a.rate) ||
        a.rate.effective > a.day ||
        s.approvals.some((x) => x.reference === a.reference && x.day === a.day)
      )
        return;
      s.approvals.unshift(a);
    },
  },
  extraReducers: (b) => {
    b.addCase(endSession, () => initial).addCase(expireSession, () => initial);
  },
});
