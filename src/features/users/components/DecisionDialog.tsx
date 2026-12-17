import { useState } from "react";
import { TriangleAlert, ClipboardList } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogTrigger,
  AlertDialogCancel,
  AlertDialogAction,
} from "../../../shared/ui/alert-dialog";
import { Textarea } from "../../../shared/ui/textarea";
import { Button } from "../../../shared/ui/button";
import { Label } from "../../../shared/ui/label";
import {
  validReason,
  type DecisionKind,
} from "../../../shared/accounts/decisions";
import { roles, type Profile } from "../model/accounts";
export function DecisionDialog({
  user,
  kind,
  confirm,
}: {
  user: Profile;
  kind: DecisionKind;
  confirm: (kind: DecisionKind, reason: string) => void;
}) {
  const [reason, set] = useState("");
  const suspend = kind === "suspend";
  const Icon = suspend ? TriangleAlert : ClipboardList;
  const field = "reason-" + kind;
  return (
    <AlertDialog onOpenChange={() => set("")}>
      <AlertDialogTrigger asChild>
        <Button className={"user-action " + kind}>
          {suspend ? "Bloquer ce compte" : "Demander une pièce complémentaire"}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className={"decision-modal " + kind}>
        <AlertDialogTitle>
          <Icon />
          {suspend ? "Suspendre ce compte ?" : "Demander des informations"}
        </AlertDialogTitle>
        <AlertDialogDescription>
          {suspend
            ? "Les nouveaux accès seront suspendus après confirmation."
            : "Précisez les éléments manquants à réclamer au " +
              roles[user.role].toLowerCase() +
              "."}
        </AlertDialogDescription>
        <div className="decision-target">
          <small>{suspend ? "Compte concerné" : "Dossier concerné"}</small>
          {user.name} · {roles[user.role]}
          {suspend && " · " + user.commune}
        </div>
        <Label htmlFor={field}>
          {suspend ? "Motif de la suspension" : "Éléments demandés"} *
        </Label>
        <Textarea
          id={field}
          required
          minLength={5}
          maxLength={500}
          value={reason}
          onChange={(e) => set(e.target.value)}
          placeholder={
            suspend
              ? "Saisir une justification précise et vérifiable…"
              : "Préciser les justificatifs manquants…"
          }
          aria-describedby={field + "-hint"}
        />
        <small id={field + "-hint"} className="decision-hint">
          {reason && !validReason(reason)
            ? "Saisissez entre 5 et 500 caractères."
            : suspend
              ? "Les commandes, paiements et fonds existants restent suivis séparément."
              : "La demande et son motif seront tracés dans le journal d’audit."}
        </small>
        <div className="decision-buttons">
          <AlertDialogCancel asChild>
            <Button variant="outline">Annuler</Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button
              disabled={!validReason(reason)}
              onClick={() => confirm(kind, reason.trim())}
            >
              {suspend ? "Confirmer la suspension" : "Envoyer la demande"}
            </Button>
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
