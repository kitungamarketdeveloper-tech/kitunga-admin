import { DecisionDialog as Dialog } from "../../../shared/accounts/DecisionDialog";
import type { DecisionKind } from "../../../shared/accounts/decisions";
import { roles, type Profile } from "../model/accounts";
export function DecisionDialog({
  user,
  kind,
  confirm,
}: {
  user: Profile;
  kind: "request" | "suspend";
  confirm: (kind: DecisionKind, reason: string) => void;
}) {
  const role = roles[user.role];
  return (
    <Dialog
      kind={kind}
      role={role}
      target={
        user.name +
        " · " +
        role +
        (kind === "suspend" ? " · " + user.commune : "")
      }
      trigger={
        kind === "suspend"
          ? "Bloquer ce compte"
          : "Demander une pièce complémentaire"
      }
      confirm={(reason) => confirm(kind, reason)}
    />
  );
}
