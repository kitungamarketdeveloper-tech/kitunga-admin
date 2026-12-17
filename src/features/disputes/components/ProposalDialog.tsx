import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
} from "../../../shared/ui/alert-dialog";
import { Textarea } from "../../../shared/ui/textarea";
import { Button } from "../../../shared/ui/button";
import { Label } from "../../../shared/ui/label";
import { money, type Order } from "../../../shared/orders/orders";
import { validReason, type Kind } from "../../../shared/disputes/drafts";
export function ProposalDialog({
  kind,
  order,
  close,
  submit,
}: {
  kind: Kind;
  order: Order;
  close: () => void;
  submit: (reason: string) => void;
}) {
  const [reason, set] = useState("");
  const refund = kind === "refund",
    amount = money(order.held);
  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <AlertDialogContent className="ds-modal">
        <AlertDialogTitle>
          <TriangleAlert />
          {refund
            ? "Préparer le remboursement"
            : "Préparer la libération conditionnelle"}
        </AlertDialogTitle>
        <AlertDialogDescription>
          Décision à justifier avant toute exécution.
        </AlertDialogDescription>
        <div className="ds-context">
          <small>Dossier concerné</small>#{order.reference} ·{" "}
          {refund ? order.buyer : order.producer}
        </div>
        <div className="ds-note danger">
          <b>Effet envisagé</b>
          <small>
            {refund
              ? amount +
                " à rembourser à " +
                order.buyer +
                " après vérification du moyen de paiement. Aucun versement au producteur."
              : amount +
                " à libérer sous réserve de la preuve de livraison et de la validation des droits du producteur."}
          </small>
        </div>
        <div>
          <Label htmlFor="ds-reason">Motif obligatoire *</Label>
          <Textarea
            id="ds-reason"
            placeholder="Décrivez les preuves vérifiées et la justification…"
            required
            maxLength={1000}
            value={reason}
            onChange={(e) => set(e.target.value)}
          />
        </div>
        <div className="ds-note warning">
          <b>Validation du bénéficiaire et du montant</b>
          <small>
            {amount} · Brouillon uniquement. Aucun transfert de fonds.
          </small>
        </div>
        <div className="ds-buttons">
          <AlertDialogCancel asChild>
            <Button>Annuler</Button>
          </AlertDialogCancel>
          <Button
            disabled={!validReason(reason)}
            onClick={() => submit(reason)}
          >
            {validReason(reason) ? "Préparer le brouillon" : "Contrôles requis"}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
