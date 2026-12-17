import { Label } from "../../../shared/ui/label";
import { InputOTP } from "../../../shared/ui/input-otp";
export function CodeField({ invalid = false }: { invalid?: boolean }) {
  return (
    <div className="field">
      <Label htmlFor="code">Code de sécurité</Label>
      <InputOTP
        nonce={
          document.querySelector<HTMLMetaElement>('meta[name="style-nonce"]')
            ?.content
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
                {invalid ? "Saisissez un autre code" : "Saisissez le code reçu"}
              </span>
            )}
          </span>
        )}
      />
    </div>
  );
}
