import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { endSession, expireSession } from "../session/session";
export const labels = {
  refund: "Remboursement",
  release: "Libération conditionnelle",
};
export type Kind = keyof typeof labels;
export type Draft = {
  reference: string;
  day: string;
  amount: number;
  kind: Kind;
  reason: string;
  actor: string;
  at: string;
};
export const validReason = (s: string) =>
  s.trim().length > 0 && s.length <= 1000;
export const drafts = createSlice({
  name: "disputeDrafts",
  initialState: [] as Draft[],
  reducers: {
    prepare(state, { payload: d }: PayloadAction<Draft>) {
      if (
        !validReason(d.reason) ||
        !Number.isSafeInteger(d.amount) ||
        d.amount <= 0 ||
        state.some((x) => x.reference === d.reference && x.day === d.day)
      )
        return;
      state.unshift({ ...d, reason: d.reason.trim() });
    },
  },
  extraReducers: (b) => {
    b.addCase(endSession, () => []).addCase(expireSession, () => []);
  },
});
