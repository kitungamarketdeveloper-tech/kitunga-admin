import { useState } from "react";
import { TriangleAlert, ClipboardList, ShieldCheck } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogTrigger,
  AlertDialogCancel,
  AlertDialogAction,
} from "../ui/alert-dialog";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { validReason, type DecisionKind } from "./decisions";
import "./decision.css";
export function DecisionDialog({
  target,
  kind,
  confirm,
  trigger,
  role,
  initial = "",
  document = false,
  disabled = false,
}: {
  target: string;
  kind: DecisionKind;
  confirm: (reason: string) => void;
  trigger: string;
  role: string;
  initial?: string;
  document?: boolean;
  disabled?: boolean;
}) {
  const [reason, set] = useState(initial);
  const field = "reason-" + kind;
  const item = document ? "la pièce" : "le dossier";
  const [title, description, label, action, hint] = {
    suspend: [
      "Suspendre ce compte ?",
      "Les nouveaux accès seront suspendus après confirmation.",
      "Motif de la suspension",
      "Confirmer la suspension",
      "Les commandes, paiements et fonds existants restent suivis séparément.",
    ],
    request: [
      "Demander des informations",
      "Précisez les éléments manquants à réclamer au " +
        role.toLowerCase() +
        ".",
      "Éléments demandés",
      "Envoyer la demande",
      "La demande et son motif seront tracés dans le journal d’audit.",
    ],
    approve: [
      "Approuver " + item + " ?",
      "Confirmez votre examen et précisez le motif de votre décision.",
      "Motif de l’approbation",
      "Confirmer l’approbation",
      document
        ? "Cette décision concerne uniquement cette pièce."
        : "La validation du dossier ne valide pas les coordonnées de versement.",
    ],
    reject: [
      "Rejeter " + item + " ?",
      "Indiquez les éléments qui justifient ce rejet.",
      "Motif du rejet",
      "Confirmer le rejet",
      document
        ? "Cette décision concerne uniquement cette pièce."
        : "Le rejet clôture cette demande sans suspendre le compte.",
    ],
  }[kind];
  const Icon =
    kind === "request"
      ? ClipboardList
      : kind === "approve"
        ? ShieldCheck
        : TriangleAlert;
  return (
    <AlertDialog onOpenChange={() => set(initial)}>
      <AlertDialogTrigger asChild>
        <Button disabled={disabled} className={"user-action " + kind}>
          {trigger}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className={"decision-modal " + kind}>
        <AlertDialogTitle>
          <Icon />
          {title}
        </AlertDialogTitle>
        <AlertDialogDescription>{description}</AlertDialogDescription>
        <div className="decision-target">
          <small>
            {document
              ? "Pièce concernée"
              : kind === "suspend"
                ? "Compte concerné"
                : "Dossier concerné"}
          </small>
          {target}
        </div>
        <Label htmlFor={field}>{label} *</Label>
        <Textarea
          id={field}
          required
          minLength={5}
          maxLength={500}
          value={reason}
          onChange={(e) => set(e.target.value)}
          placeholder={
            kind === "request"
              ? "Préciser les justificatifs manquants…"
              : "Saisir une justification précise et vérifiable…"
          }
          aria-describedby={field + "-hint"}
        />
        <small id={field + "-hint"} className="decision-hint">
          {reason && !validReason(reason)
            ? "Saisissez entre 5 et 500 caractères."
            : hint}
        </small>
        <div className="decision-buttons">
          <AlertDialogCancel asChild>
            <Button variant="outline">Annuler</Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button
              disabled={!validReason(reason)}
              onClick={() => confirm(reason.trim())}
            >
              {action}
            </Button>
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
