import { useState, useEffect, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import {
  ShieldCheck,
  CircleCheck,
  LockKeyhole,
  Eye,
  EyeOff,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { api, message, type Admin } from "./api";
import { Console } from "./Console";
import "@fontsource-variable/dm-sans/index.css";
import "./style.css";

import { Brand } from "./Brand";
const titles = {
  login: "Bienvenue sur Kitunga",
  mfa: "Confirmez votre identité",
  activation: "Activer mon compte",
  recovery: "Mot de passe oublié ?",
  verify: "Vérifiez votre adresse",
  setup: "Configurez votre accès",
  reset: "Nouveau mot de passe",
};
type Step = keyof typeof titles;
function Auth({ load, notice }: { load: () => Promise<void>; notice: string }) {
  const [step, set] = useState<Step>("login"),
    [email, mail] = useState(""),
    [ticket, save] = useState(""),
    [setup, configure] = useState({ uri: "", secret: "" }),
    [visible, show] = useState(false),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [info, tell] = useState(notice),
    [activate, mode] = useState(false);
  const initial = ["login", "activation", "recovery"].includes(step),
    create = step === "setup" || step === "reset";
  const path = activate ? "activation/" : "password/recovery/";
  function go(next: Step, note = "") {
    set(next);
    fail("");
    tell(note);
    show(false);
    if (next === "login") {
      save("");
      configure({ uri: "", secret: "" });
    }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget),
      password = data.get("password"),
      code = data.get("code");
    if (create && password !== data.get("confirm"))
      return fail("Les mots de passe ne correspondent pas.");
    wait(true);
    fail("");
    tell("");
    try {
      const post = <T,>(url: string, body: object) =>
        api<T>("auth/admin/" + url, { email: email.trim(), ...body });
      switch (step) {
        case "login":
          save((await post<{ ticket: string }>("login", { password })).ticket);
          go("mfa");
          break;
        case "mfa":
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
          go(
            "login",
            activate
              ? "Compte activé. Connectez-vous."
              : "Mot de passe modifié. Connectez-vous.",
          );
          break;
      }
    } catch (e) {
      fail(message(e));
    } finally {
      wait(false);
    }
  }
  return (
    <main className="auth">
      <aside>
        <Brand />
        <section>
          <div className="dash" />
          <h1>
            Pilotez votre marché.
            <br />
            En toute confiance.
          </h1>
          <p>
            Supervisez les commandes, les comptes et les opérations de votre
            plateforme.
          </p>
        </section>
        <div className="benefits">
          <div>
            <ShieldCheck />
            Des accès maîtrisés
          </div>
          <div>
            <CircleCheck />
            Des décisions traçables
          </div>
          <div>
            <LockKeyhole />
            Des opérations protégées
          </div>
        </div>
      </aside>
      <article>
        <form onSubmit={submit} key={step}>
          <h2>{titles[step]}</h2>
          <p>
            {step === "login"
              ? "Connectez-vous avec vos identifiants administrateur."
              : step === "mfa"
                ? "Saisissez le code de votre application d’authentification."
                : step === "verify"
                  ? "Si votre compte est éligible, un code a été envoyé à " +
                    email +
                    "."
                  : step === "setup"
                    ? "Scannez ce QR code avec votre application d’authentification ou saisissez la clé ci-dessous."
                    : step === "reset"
                      ? "Choisissez un mot de passe de 12 à 128 caractères."
                      : "Saisissez l’adresse e-mail de votre compte administrateur."}
          </p>
          {info && <p role="status">{info}</p>}
          <fieldset disabled={busy}>
            {initial && (
              <label>
                Adresse e-mail
                <input
                  type="email"
                  autoComplete="username"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(e) => mail(e.target.value)}
                  placeholder="nom@entreprise.cd"
                />
              </label>
            )}
            {step === "setup" && (
              <div className="qr">
                <QRCodeSVG value={setup.uri} size={150} />
                <code>{setup.secret}</code>
              </div>
            )}
            {(step === "login" || create) && (
              <label>
                Mot de passe
                <div className="password">
                  <input
                    type={visible ? "text" : "password"}
                    name="password"
                    required
                    autoComplete={create ? "new-password" : "current-password"}
                    minLength={12}
                    maxLength={128}
                    placeholder={
                      create ? "12 caractères minimum" : "Votre mot de passe"
                    }
                  />
                  <button
                    type="button"
                    aria-label={
                      visible
                        ? "Masquer le mot de passe"
                        : "Afficher le mot de passe"
                    }
                    onClick={() => show(!visible)}
                  >
                    {visible ? <EyeOff /> : <Eye />}
                  </button>
                </div>
              </label>
            )}
            {create && (
              <label>
                Confirmer le mot de passe
                <input
                  name="confirm"
                  type="password"
                  autoComplete="new-password"
                  required
                />
              </label>
            )}
            {["verify", "mfa", "setup"].includes(step) && (
              <label>
                {step === "verify"
                  ? "Code reçu par e-mail"
                  : "Code d’authentification"}
                <input
                  name="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  placeholder="6 chiffres"
                  required
                />
              </label>
            )}
            {step === "login" && (
              <button
                type="button"
                className="forgot"
                onClick={() => go("recovery")}
              >
                Mot de passe oublié ?
              </button>
            )}
            {error && <p role="alert">{error}</p>}
            <button className="primary">
              {busy
                ? "Veuillez patienter…"
                : step === "login"
                  ? "Se connecter"
                  : step === "verify" || step === "mfa"
                    ? "Vérifier le code"
                    : create
                      ? "Enregistrer"
                      : "Recevoir le code"}
            </button>
            <button
              className="back"
              type="button"
              onClick={() => go(step === "login" ? "activation" : "login")}
            >
              {step === "login"
                ? "Première connexion ? Activer mon compte"
                : "Retour à la connexion"}
            </button>
          </fieldset>
        </form>
      </article>
    </main>
  );
}
function App() {
  const [user, set] = useState<Admin | null>(),
    [notice, tell] = useState(""),
    [offline, problem] = useState(false);
  async function load() {
    problem(false);
    try {
      set(await api<Admin>("auth/admin/me"));
    } catch (e) {
      if (e !== 401) problem(true);
      set(null);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  if (offline)
    return (
      <main className="center">
        <p>Connexion au serveur impossible.</p>
        <button onClick={load}>Réessayer</button>
      </main>
    );
  if (user === undefined)
    return <main className="center">Vérification de la session…</main>;
  return user ? (
    <Console
      user={user}
      exit={(msg) => {
        tell(msg);
        set(null);
      }}
    />
  ) : (
    <Auth load={load} notice={notice} />
  );
}
createRoot(document.getElementById("root")!).render(<App />);
