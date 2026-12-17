import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { endSession, expireSession } from "../session/session";

export type DecisionKind = "suspend" | "request" | "approve" | "reject";
export const decisionLabels = {
  received: "Complément reçu",
  suspend: "Suspension",
  request: "Demande de pièce",
  approve: "Approbation",
  reject: "Rejet",
};

export type Decision = {
  account: string;
  documentId?: string;
  kind: DecisionKind | "received";
  submitted?: string[];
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
    receiveSupplement(
      state,
      {
        payload,
      }: PayloadAction<{
        account: string;
        requestedAt: string;
        at: string;
        actor: string;
        documents: string[];
      }>,
    ) {
      const { account, requestedAt, at, actor, documents } = payload;
      const last = state
        .filter((e) => e.account === account && !e.documentId)
        .at(-1);
      if (
        last?.kind !== "request" ||
        last.at !== requestedAt ||
        !(Date.parse(at) >= Date.parse(last.at)) ||
        !actor.trim() ||
        !documents.length ||
        documents.some((id) => !id.trim())
      )
        return;
      state.push({
        account,
        at,
        actor,
        submitted: [...new Set(documents)],
        kind: "received",
        reason: "Nouvelle soumission du demandeur",
      });
    },
    record(
      state,
      {
        payload,
      }: PayloadAction<
        Omit<Decision, "kind" | "submitted"> & { kind: DecisionKind }
      >,
    ) {
      if (!validReason(payload.reason)) return;
      const past = state.filter(
        (e) => e.account === payload.account && !e.documentId,
      );
      if (
        past.some((e) => e.kind === "suspend") ||
        (past.length &&
          past.at(-1)?.kind !== "received" &&
          payload.kind !== "suspend")
      )
        return;
      if (
        payload.documentId &&
        payload.kind !== "approve" &&
        payload.kind !== "reject"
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
