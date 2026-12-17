import { Input } from "../../../shared/ui/input";
import { Button } from "../../../shared/ui/button";
import { Label } from "../../../shared/ui/label";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
export function Password({ confirm = false, create = false }) {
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
