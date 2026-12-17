import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
  AlertDialogTrigger,
} from "../../../shared/ui/alert-dialog";
import { Button } from "../../../shared/ui/button";
import type { Incident } from "../model/incidents";
export function CloseDialog({
  item,
  ready,
  confirm,
}: {
  item: Incident;
  ready: boolean;
  confirm: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button className="al-wide al-primary" disabled={!ready}>
          {ready
            ? "Clôturer l’alerte"
            : "Clôture indisponible · Justificatifs requis"}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="al-modal">
        <AlertDialogTitle>Confirmer la clôture ?</AlertDialogTitle>
        <AlertDialogDescription>
          {item.reference} · {item.title}. La justification sera conservée dans
          le journal de la session. Aucun paiement ni déblocage ne sera exécuté.
        </AlertDialogDescription>
        <div className="al-buttons">
          <AlertDialogCancel asChild>
            <Button>Annuler</Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button onClick={confirm}>Confirmer la clôture</Button>
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
