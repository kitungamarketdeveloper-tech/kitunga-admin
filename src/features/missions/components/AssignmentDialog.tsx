import { ShieldCheck } from "lucide-react";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogTitle,
  AlertDialogDescription,
} from "../../../shared/ui/alert-dialog";
import { Button } from "../../../shared/ui/button";
import type { Order } from "../../../shared/orders/orders";
import type { Assignment, Rider } from "../model/dispatch";
export function AssignmentDialog({
  order,
  rider,
  confirm,
}: {
  order: Order;
  rider: Rider;
  confirm: (request: Assignment) => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button className="prepare">Préparer l’affectation</Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="assignment-modal">
        <AlertDialogTitle>
          <ShieldCheck />
          Confirmer cette affectation ?
        </AlertDialogTitle>
        <AlertDialogDescription>
          Vérifiez les informations avant de confirmer.
        </AlertDialogDescription>
        <dl>
          <dt>Commande</dt>
          <dd>#{order.reference} · PAID_ESCROW</dd>
          <dt>Livreur</dt>
          <dd>
            {rider.name} · {rider.zone}
          </dd>
          <dt>Collecte</dt>
          <dd>
            {order.producer} · {order.origin}
          </dd>
          <dt>Livraison</dt>
          <dd>
            {order.buyer} · {order.commune}
          </dd>
        </dl>
        <div>
          <AlertDialogCancel asChild>
            <Button variant="outline">Annuler</Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button
              onClick={() =>
                confirm({ reference: order.reference, riderId: rider.id })
              }
            >
              Confirmer l’affectation
            </Button>
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
