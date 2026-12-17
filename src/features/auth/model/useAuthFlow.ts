import { useState, type FormEvent } from "react";
import { useAuthentication } from "../api/authApi";
import { message, statusOf } from "../../../shared/api/errors";
import { previewSteps, previewNext, type Step } from "./steps";
export type AuthProps = {
  load: () => Promise<void>;
  notice: string;
  preview?: number;
  denied?: { back: () => void; logout: () => Promise<void> };
  expired?: boolean;
};
export type AuthFlow = ReturnType<typeof useAuthFlow>;
export function useAuthFlow({
  load,
  notice,
  preview,
  expired,
  denied,
}: AuthProps) {
  const authenticate = useAuthentication();
  const demo = import.meta.env.DEV && !!preview;
  const [attempt, retry] = useState(0);
  const [step, set] = useState<Step>(
    denied
      ? "denied"
      : demo
        ? previewSteps[preview! - 1]
        : expired
          ? "session"
          : "login",
  );
  const [email, mail] = useState(""),
    [ticket, save] = useState(""),
    [expires, deadline] = useState(0),
    [setup, configure] = useState({ uri: "", secret: "" }),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [info, tell] = useState(step === "login" ? notice : ""),
    [activate, mode] = useState(false);
  const create = step === "setup" || step === "reset";
  const path = activate ? "activation/" : "password/recovery/";
  function go(next: Step, note = "") {
    set(next);
    fail("");
    tell(note);
    if (next === "login") {
      save("");
      configure({ uri: "", secret: "" });
      mode(false);
    }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    if (denied) return denied.back();
    const data = new FormData(e.currentTarget),
      password = data.get("password"),
      code = data.get("code");
    if (create && password !== data.get("confirm"))
      return fail("Les mots de passe ne correspondent pas.");
    if (demo) {
      go(previewNext(step));
      return;
    }
    wait(true);
    fail("");
    tell("");
    try {
      const post = <T>(url: string, body: object) =>
        authenticate<T>(url, { email: email.trim(), ...body });
      switch (step) {
        case "login": {
          const challenge = await post<{ ticket: string; expiresIn: number }>(
            "login",
            { password },
          );
          save(challenge.ticket);
          deadline(Date.now() + challenge.expiresIn * 1000);
          go("mfa");
          break;
        }
        case "invalid":
        case "mfa":
          if (Date.now() >= expires) {
            go("expired");
            break;
          }
          await post("mfa/verify", { ticket, code });
          await load();
          break;
        case "activation":
        case "recovery":
          mode(step === "activation");
          await post(
            step === "activation"
              ? "activation/request"
              : "password/recovery/request",
            {},
          );
          go(step === "activation" ? "verify" : "sent");
          break;
        case "sent":
          go("verify");
          break;
        case "verify": {
          const result = await post<{ ticket: string }>(path + "verify", {
            code,
          });
          save(result.ticket);
          if (activate) {
            configure(
              await post("activation/mfa/setup", { ticket: result.ticket }),
            );
            go("setup");
          } else go("reset");
          break;
        }
        case "setup":
        case "reset":
          await post(path + (activate ? "complete" : "reset"), {
            password,
            ticket,
            ...(activate ? { code } : {}),
          });
          if (activate) go("login", "Compte activé. Connectez-vous.");
          else go("done");
          break;
        default:
          go("login");
      }
    } catch (e) {
      if (statusOf(e) === 401 && (step === "mfa" || step === "invalid")) {
        go(Date.now() >= expires ? "expired" : "invalid");
        retry((n) => n + 1);
      } else fail(message(e));
    } finally {
      wait(false);
    }
  }
  async function secondary() {
    if (denied) {
      wait(true);
      try {
        await denied.logout();
      } finally {
        wait(false);
      }
      return;
    }
    if (step !== "sent") return go("login");
    if (demo) return go("sent", "Instructions renvoyées.");
    wait(true);
    fail("");
    try {
      await authenticate("password/recovery/request", {
        email: email.trim(),
      });
      tell("Si votre compte est éligible, un nouveau code a été envoyé.");
    } catch (e) {
      fail(message(e));
    } finally {
      wait(false);
    }
  }
  return {
    step,
    go,
    attempt,
    submit,
    secondary,
    info,
    error,
    busy,
    setup,
    email,
    mail,
    demo,
  };
}
