import { useState, type FormEvent } from "react";
import {
  ShieldCheck,
  CircleCheck,
  LockKeyhole,
  Eye,
  EyeOff,
  Mail,
  Clock3,
  Lock,
  CircleAlert,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useAppDispatch } from "./store";
import { Brand } from "./Brand";
import { adminApi, statusOf, message } from "./api";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { InputOTP } from "./components/ui/input-otp";
import { Label } from "./components/ui/label";
import { Card } from "./components/ui/card";
import { Alert, AlertDescription } from "./components/ui/alert";

const screens = {
  login: [
    "Bienvenue sur Kitunga",
    "Connectez-vous avec vos identifiants administrateur.",
    "Se connecter",
  ],
  mfa: [
    "Confirmez votre identité",
    "Saisissez le code transmis par votre canal de sécurité enregistré.",
    "Vérifier le code",
  ],
  invalid: [
    "Code non reconnu",
    "Le code saisi n’a pas pu être vérifié. Vérifiez-le et réessayez.",
    "Réessayer",
  ],
  expired: [
    "Ce code n’est plus valide",
    "Pour continuer, demandez un nouveau code de sécurité.",
    "Recevoir un nouveau code",
  ],
  recovery: [
    "Mot de passe oublié ?",
    "Indiquez l’adresse e-mail associée à votre compte administrateur.",
    "Envoyer les instructions",
  ],
  sent: [
    "Vérifiez votre boîte e-mail",
    "Si un compte correspond à cette adresse, des instructions de récupération seront envoyées.",
    "Retour à la connexion",
  ],
  reset: [
    "Définissez un nouveau mot de passe",
    "Choisissez un mot de passe sécurisé pour retrouver votre accès.",
    "Mettre à jour le mot de passe",
  ],
  done: [
    "Mot de passe modifié",
    "Votre mot de passe a été mis à jour. Connectez-vous avec vos nouveaux identifiants.",
    "Aller à la connexion",
  ],
  session: [
    "Votre session a expiré",
    "Pour protéger vos informations, reconnectez-vous avant de poursuivre.",
    "Se reconnecter",
  ],
  denied: [
    "Vous n’avez pas accès à cette page",
    "Les permissions de votre compte ne permettent pas d’effectuer cette action.",
    "Retour au tableau de bord",
  ],
  reauth: [
    "Vérification requise",
    "Avant une opération sensible, confirmez à nouveau votre identité.",
    "Confirmer et poursuivre",
  ],
  activation: [
    "Activer mon compte",
    "Saisissez votre adresse e-mail administrateur.",
    "Recevoir le code",
  ],
  verify: [
    "Vérifiez votre adresse",
    "Si votre compte est éligible, un code a été envoyé par e-mail.",
    "Vérifier le code",
  ],
  setup: [
    "Configurez votre accès",
    "Scannez le QR code avec votre application d’authentification ou saisissez la clé ci-dessous.",
    "Enregistrer",
  ],
};
type Step = keyof typeof screens;
const icons = {
  sent: Mail,
  done: CircleCheck,
  session: Clock3,
  denied: Lock,
  reauth: ShieldCheck,
};
const notes: Partial<Record<Step, string>> = {
  login: "Vous n’avez pas encore accès ? Contactez votre responsable.",
  mfa: "Vous n’avez pas reçu de code ? Demandez un nouveau code.",
  recovery:
    "Pour votre sécurité, nous ne confirmons pas l’existence du compte.",
  sent: "Vérifiez également vos courriers indésirables.",
  reset: "Respectez les règles de sécurité indiquées par le système.",
  session: "Vos permissions seront revérifiées à la reconnexion.",
  denied: "L’autorisation est contrôlée côté serveur.",
  reauth: "Cette confirmation ne remplace pas les permissions côté serveur.",
};
function Password({ confirm = false, create = false }) {
  const [visible, toggle] = useState(false);
  const name = confirm ? "confirm" : "password";
  const title = confirm
    ? "Confirmer le mot de passe"
    : create
      ? "Nouveau mot de passe"
      : "Mot de passe";
  return (
    <div className="field">
      <Label htmlFor={name}>{title}</Label>
      <div className="password">
        <Input
          id={name}
          name={name}
          required
          minLength={12}
          maxLength={128}
          autoComplete={create ? "new-password" : "current-password"}
          type={visible ? "text" : "password"}
          placeholder={
            confirm
              ? "Répétez le mot de passe"
              : create
                ? "Créez votre mot de passe"
                : "Votre mot de passe"
          }
        />
        <Button
          variant="ghost"
          size="icon"
          type="button"
          aria-label={
            (visible ? "Masquer" : "Afficher") +
            (confirm ? " la confirmation" : " le mot de passe")
          }
          onClick={() => toggle(!visible)}
        >
          {visible ? <EyeOff /> : <Eye />}
        </Button>
      </div>
    </div>
  );
}
export function Auth({
  load,
  notice,
  preview,
}: {
  load: () => Promise<void>;
  notice: string;
  preview?: number;
}) {
  const dispatch = useAppDispatch();
  // Do not cache passwords, OTP tickets or the MFA setup secret.
  async function authenticate<T>(path: string, body: object): Promise<T> {
    return (await dispatch(
      adminApi.endpoints.authenticate.initiate(
        { path, body },
        { track: false },
      ),
    ).unwrap()) as T;
  }
  const demo = import.meta.env.DEV && !!preview;
  const [attempt, retry] = useState(0);
  const [step, set] = useState<Step>(
    demo
      ? (Object.keys(screens) as Step[])[preview! - 1]
      : notice.startsWith("Session expirée")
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
    const data = new FormData(e.currentTarget),
      password = data.get("password"),
      code = data.get("code");
    if (create && password !== data.get("confirm"))
      return fail("Les mots de passe ne correspondent pas.");
    if (demo) {
      const next: Partial<Record<Step, Step>> = {
        login: "mfa",
        mfa: "invalid",
        invalid: "expired",
        expired: "mfa",
        recovery: "sent",
        reset: "done",
      };
      go(next[step] || "login");
      return;
    }
    wait(true);
    fail("");
    tell("");
    try {
      const post = <T,>(url: string, body: object) =>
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
  const [title, description, primary] = screens[step];
  const Icon = icons[step as keyof typeof icons];
  const warning = step === "expired",
    invalid = step === "invalid";
  const subtitle =
    !demo && step === "mfa"
      ? "Saisissez le code de votre application d’authentification."
      : !demo && warning
        ? "Le délai de vérification est écoulé. Reconnectez-vous."
        : description;
  const secondaryText =
    step === "sent"
      ? "Renvoyer les instructions"
      : step === "reset"
        ? "Annuler"
        : step === "denied"
          ? "Se déconnecter"
          : step === "reauth"
            ? "Annuler l’opération"
            : "Retour à la connexion";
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
            Une console sécurisée pour superviser les commandes, les comptes et
            les opérations de votre plateforme.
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
        <small>ACCÈS RÉSERVÉ AUX PERSONNES AUTORISÉES</small>
      </aside>
      <article>
        <Card className={"auth-card " + step}>
          <form key={step + attempt} onSubmit={submit}>
            {Icon && (
              <div className="state">
                <Icon />
              </div>
            )}
            <h2>{title}</h2>
            <p>{subtitle}</p>
            {info && <p role="status">{info}</p>}
            {(invalid || warning || error) && (
              <Alert variant={warning ? "default" : "destructive"}>
                {warning ? <Clock3 /> : <CircleAlert />}
                <AlertDescription>
                  {error ||
                    (warning
                      ? "Le code précédent ne peut plus être utilisé."
                      : demo
                        ? "Code invalide. Veuillez ressaisir le code reçu."
                        : "Vérifiez le code dans votre application ou reconnectez-vous.")}
                </AlertDescription>
              </Alert>
            )}
            <fieldset disabled={busy}>
              {["login", "activation", "recovery"].includes(step) && (
                <div className="field">
                  <Label htmlFor="email">Adresse e-mail</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="username"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(e) => mail(e.target.value)}
                    placeholder="nom@entreprise.cd"
                  />
                </div>
              )}
              {step === "setup" && (
                <div className="qr">
                  <QRCodeSVG value={setup.uri} size={150} />
                  <code>{setup.secret}</code>
                </div>
              )}
              {(create || step === "login" || step === "reauth") && (
                <Password create={create} />
              )}
              {create && <Password create confirm />}
              {["verify", "mfa", "setup", "invalid"].includes(step) && (
                <div className="field">
                  <Label htmlFor="code">Code de sécurité</Label>
                  <InputOTP
                    nonce={
                      document.querySelector<HTMLMetaElement>(
                        'meta[name="style-nonce"]',
                      )?.content
                    }
                    id="code"
                    name="code"
                    required
                    minLength={6}
                    maxLength={6}
                    pattern="^[0-9]+$"
                    aria-invalid={invalid}
                    autoComplete="one-time-code"
                    pushPasswordManagerStrategy="none"
                    containerClassName="otp"
                    render={({ slots }) => (
                      <span>
                        {slots.map((s) => s.char).join("") || (
                          <span className="hint">
                            {invalid
                              ? "Saisissez un autre code"
                              : "Saisissez le code reçu"}
                          </span>
                        )}
                      </span>
                    )}
                  />
                </div>
              )}
              {step === "login" && (
                <Button
                  variant="link"
                  type="button"
                  className="forgot"
                  onClick={() => go("recovery")}
                >
                  Mot de passe oublié ?
                </Button>
              )}
              <Button type="submit" className="primary">
                {busy
                  ? "Veuillez patienter…"
                  : !demo && step === "sent"
                    ? "Saisir le code reçu"
                    : !demo && warning
                      ? "Se reconnecter"
                      : primary}
              </Button>
              {!["login", "done", "session"].includes(step) &&
                !(warning && !demo) && (
                  <Button
                    variant="outline"
                    type="button"
                    className="back"
                    onClick={secondary}
                  >
                    {secondaryText}
                  </Button>
                )}
            </fieldset>
            {notes[step] && !(step === "mfa" && !demo) && (
              <small>{notes[step]}</small>
            )}
            {step === "login" && !demo && (
              <Button
                type="button"
                variant="link"
                className="activate"
                onClick={() => go("activation")}
              >
                Activer mon compte
              </Button>
            )}
          </form>
        </Card>
        <small>Sécurité renforcée  ·  Actions importantes journalisées</small>
      </article>
    </main>
  );
}
