export const previewSteps = [
  "login",
  "mfa",
  "invalid",
  "expired",
  "recovery",
  "sent",
  "reset",
  "done",
  "session",
  "denied",
  "reauth",
] as const;
export type Step =
  | (typeof previewSteps)[number]
  | "activation"
  | "verify"
  | "setup"
  | "mfaRecovery"
  | "retrySetup"
  | "recoveryCodes";
export function previewNext(step: Step): Step {
  const next: Partial<Record<Step, Step>> = {
    login: "mfa",
    mfa: "invalid",
    invalid: "expired",
    expired: "mfa",
    recovery: "sent",
    reset: "done",
  };
  return next[step] || "login";
}
