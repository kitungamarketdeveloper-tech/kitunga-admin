import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAuthentication } from "../api/authApi";
import { message, statusOf } from "../../../shared/api/errors";
import { previewSteps, previewNext, type Step } from "./steps";
type Challenge = { ticket: string; expiresIn: number };
type Setup = { uri: string; secret: string };
type Purpose = "activation" | "password" | "replacement";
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
    [purpose, setPurpose] = useState<Purpose>("password"),
    [codes, setCodes] = useState<string[]>([]);
  const replacing = purpose === "replacement";
  const create = (step === "setup" && !replacing) || step === "reset";
  const go = useCallback((next: Step, note = "") => {
    set(next);
    fail("");
    tell(note);
    if (
      next === "login" ||
      next === "mfaRecovery" ||
      next === "recoveryCodes"
    ) {
      save("");
      deadline(0);
      configure({ uri: "", secret: "" });
      if (next !== "recoveryCodes") {
        setCodes([]);
        setPurpose("password");
      }
    }
  }, []);
  const expiredSetup = useCallback(() => {
    if (replacing)
      go(
        "mfaRecovery",
        "Le délai est écoulé. Utilisez un autre code de secours.",
      );
    else go("login", "Le délai est écoulé. Recommencez l’activation.");
  }, [go, replacing]);
  useEffect(() => {
    if (busy || (step !== "setup" && step !== "retrySetup")) return;
    const timer = window.setTimeout(
      expiredSetup,
      Math.max(0, expires - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [step, busy, expires, expiredSetup]);
  useEffect(() => {
    // A restored browser history entry must not reveal enrollment secrets.
    if (!ticket && !codes.length) return;
    const clear = () => go("login");
    window.addEventListener("pagehide", clear);
    return () => window.removeEventListener("pagehide", clear);
  }, [ticket, codes, go]);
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
      async function loadSetup(current: string) {
        try {
          const next = await post<Setup>("activation/mfa/setup", {
            ticket: current,
          });
          if (!next?.uri || !next.secret) throw new Error("Invalid MFA setup");
          configure(next);
          go("setup");
        } catch (error) {
          // The one-time code has already been consumed. Retry with the ticket.
          go("retrySetup");
          fail(message(error));
        }
      }
      function remember(challenge: Challenge) {
        save(challenge.ticket);
        deadline(Date.now() + challenge.expiresIn * 1000);
      }
      switch (step) {
        case "login": {
          remember(await post<Challenge>("login", { password }));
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
          setPurpose(step === "activation" ? "activation" : "password");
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
          const activation = purpose === "activation";
          const result = await post<Challenge>(
            activation ? "activation/verify" : "password/recovery/verify",
            { code },
          );
          remember(result);
          if (activation) await loadSetup(result.ticket);
          else go("reset");
          break;
        }
        case "mfaRecovery": {
          const formatted = String(code)
            .trim()
            .toUpperCase()
            .replace(/^([A-F0-9]{4})-?([A-F0-9]{4})$/, "$1-$2");
          const result = await post<Challenge>("mfa/recovery", {
            password,
            code: formatted,
          });
          setPurpose("replacement");
          remember(result);
          await loadSetup(result.ticket);
          break;
        }
        case "retrySetup":
          if (Date.now() >= expires) return expiredSetup();
          await loadSetup(ticket);
          break;
        case "setup": {
          if (Date.now() >= expires) return expiredSetup();
          const result = await post<{ recoveryCodes: string[] } | null>(
            "activation/complete",
            { password, ticket, code },
          );
          // Older API versions finish activation with HTTP 204.
          if (!result?.recoveryCodes?.length) {
            go(
              "login",
              "Configuration terminée sans codes de secours. Contactez votre responsable.",
            );
            break;
          }
          setCodes(result.recoveryCodes);
          go("recoveryCodes");
          break;
        }
        case "recoveryCodes":
          if (data.get("saved") === "on")
            go(
              "login",
              "Accès configuré. Pour vous connecter, attendez le prochain code de votre application.",
            );
          break;
        case "reset":
          await post("password/recovery/reset", { password, ticket });
          go("done");
          break;
        default:
          go("login");
      }
    } catch (e) {
      if (statusOf(e) === 401 && (step === "mfa" || step === "invalid")) {
        go(Date.now() >= expires ? "expired" : "invalid");
        retry((n) => n + 1);
      } else if (statusOf(e) === 401 && step === "mfaRecovery") {
        fail("Adresse e-mail, mot de passe ou code de secours incorrect.");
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
    replacing,
    codes,
    email,
    mail,
    demo,
  };
}
