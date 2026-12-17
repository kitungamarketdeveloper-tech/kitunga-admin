import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { endSession, expireSession } from "../session/session";

export type DecisionKind = "suspend" | "request";
export type Decision = {
  account: string;
  kind: DecisionKind;
  reason: string;
  actor: string;
  at: string;
};
export function validReason(reason: string) {
  const length = Array.from(reason.trim()).length;
  return length >= 5 && length <= 500;
}
export const decisions = createSlice({
  name: "accountDecisions",
  initialState: [] as Decision[],
  reducers: {
    record(state, { payload }: PayloadAction<Decision>) {
      if (
        !validReason(payload.reason) ||
        state.some(
          (e) =>
            e.account === payload.account &&
            (e.kind === "suspend" || e.kind === payload.kind),
        )
      )
        return;
      state.push({ ...payload, reason: payload.reason.trim() });
    },
  },
  extraReducers: (builder) => {
    builder.addCase(endSession, () => []).addCase(expireSession, () => []);
  },
});
export const { record } = decisions.actions;
export function isSuspended(events: Decision[], id: string) {
  return events.some((e) => e.account === id && e.kind === "suspend");
}
