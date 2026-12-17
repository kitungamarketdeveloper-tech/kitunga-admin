import { useState, useRef } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
} from "../../../shared/ui/alert-dialog";
import { Textarea } from "../../../shared/ui/textarea";
import { Label } from "../../../shared/ui/label";
import { Button } from "../../../shared/ui/button";
import { validReason } from "../../../shared/accounts/decisions";
import { message } from "../../../shared/api/errors";
import { securityApi } from "../api/securityApi";
import { revokeMode, type Rights, type SessionRow } from "../model/types";
import { stamp } from "../model/audit";
export function RevokeDialog({
  row,
  rights,
  cancel,
  done,
}: {
  row: SessionRow;
  rights: Rights;
  cancel: () => void;
  done: () => void;
}) {
  const [reason, set] = useState("");
  const [revoke, { isLoading, error }] = securityApi.useRevokeMutation();
  const mode = revokeMode(row, rights);
  const personal = mode === "personal",
    ready = !!mode && (personal || validReason(reason));
  const lock = useRef(false);
  async function submit() {
    if (isLoading || !ready || lock.current) return;
    lock.current = true;
    try {
    const result = await revoke({
      id: row.id,
      userId: row.userId,
      current: row.current,
      personal,
      reason,
    });
    if (!("error" in result)) done();
    } finally { lock.current = false; }
  }
  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open && !isLoading) cancel();
      }}
    >
      <AlertDialogContent className="au-modal">
        <AlertDialogTitle>
          {row.current
            ? "Révoquer votre session actuelle ?"
            : "Révoquer cette session ?"}
        </AlertDialogTitle>
        <AlertDialogDescription>
          {row.current
            ? "Vous serez déconnecté et devrez vous authentifier à nouveau."
            : "La session sélectionnée perdra son accès."}
        </AlertDialogDescription>
        <div className="au-target">
          {row.currentAdminName || row.userId} · {stamp(row.createdAt, true)}
        </div>
        {!personal && (
          <div>
            <Label htmlFor="revocation">Motif obligatoire</Label>
            <Textarea
              id="revocation"
              value={reason}
              maxLength={500}
              onChange={(e) => set(e.target.value)}
              placeholder="Au moins 5 caractères, sans information sensible"
            />
          </div>
        )}
        {error && <p role="alert">{message(error)}</p>}
        <div className="au-actions">
          <AlertDialogCancel asChild>
            <Button disabled={isLoading}>Annuler</Button>
          </AlertDialogCancel>
          <Button disabled={isLoading || !ready} onClick={submit}>
            {isLoading ? "Révocation…" : "Confirmer la révocation"}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
