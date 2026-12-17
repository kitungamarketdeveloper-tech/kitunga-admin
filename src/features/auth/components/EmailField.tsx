import { Label } from "../../../shared/ui/label";
import { Input } from "../../../shared/ui/input";
export function EmailField({
  email,
  mail,
}: {
  email: string;
  mail: (value: string) => void;
}) {
  return (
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
  );
}
