import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { Alert, AlertDescription } from "../../../shared/ui/alert";
import { Clock3, CircleAlert, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { AuthFlow } from "../model/useAuthFlow";
type Props = {
  flow: AuthFlow;
  title: string;
  description: string;
  primary: string;
  secondary?: string;
  icon?: LucideIcon;
  note?: string;
  warning?: boolean;
  alert?: string;
  children?: ReactNode;
  footer?: ReactNode;
};
export function AuthCard({
  flow,
  title,
  description,
  primary,
  secondary,
  icon: Icon,
  note,
  warning,
  alert,
  children,
  footer,
}: Props) {
  const { step, attempt, submit, info, error, busy } = flow;
  return (
    <Card className={"auth-card " + step}>
      <form key={step + attempt} onSubmit={submit}>
        {Icon && (
          <div className="state">
            <Icon />
          </div>
        )}
        <h2>{title}</h2>
        <p>{description}</p>
        {info && <p role="status">{info}</p>}
        {(alert || error) && (
          <Alert variant={warning ? "default" : "destructive"}>
            {warning ? <Clock3 /> : <CircleAlert />}
            <AlertDescription>{error || alert}</AlertDescription>
          </Alert>
        )}
        <fieldset disabled={busy}>
          {children}
          <Button type="submit" className="primary">
            {busy ? "Veuillez patienter…" : primary}
          </Button>
          {secondary && (
            <Button
              variant="outline"
              type="button"
              className="back"
              onClick={flow.secondary}
            >
              {secondary}
            </Button>
          )}
        </fieldset>
        {note && <small>{note}</small>}
        {footer}
      </form>
    </Card>
  );
}
