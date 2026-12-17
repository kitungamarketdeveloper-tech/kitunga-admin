import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "../../../shared/ui/dialog";
import { Label } from "../../../shared/ui/label";
import { NativeSelect } from "../../../shared/ui/native-select";
import { Textarea } from "../../../shared/ui/textarea";
import { Button } from "../../../shared/ui/button";
import {
  categories,
  priorities,
  teams,
  validAssignment,
  type Assignment,
  type Incident,
} from "../model/incidents";
export function AssignmentDialog({
  item,
  onCancel,
  save,
}: {
  item: Incident;
  onCancel: () => void;
  save: (a: Assignment) => void;
}) {
  const [a, set] = useState({
    category: item.category,
    priority: item.priority,
    team: item.team,
    note: "",
  });
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <DialogContent className="al-modal">
        <DialogTitle>Qualifier et affecter l’incident</DialogTitle>
        <DialogDescription>
          {item.reference} · {item.title}
        </DialogDescription>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (validAssignment(a)) save(a);
          }}
        >
          {(
            [
              ["category", "Nature de l’incident", categories],
              ["priority", "Priorité", priorities],
              ["team", "Équipe responsable", teams],
            ] as const
          ).map(([key, label, options]) => (
            <div key={key}>
              <Label htmlFor={"al-" + key}>{label}</Label>
              <NativeSelect
                id={"al-" + key}
                value={a[key]}
                onChange={(e) => set({ ...a, [key]: e.target.value })}
              >
                {options.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </NativeSelect>
            </div>
          ))}
          <div>
            <Label htmlFor="al-note">Consigne de suivi *</Label>
            <Textarea
              id="al-note"
              required
              maxLength={1000}
              value={a.note}
              onChange={(e) => set({ ...a, note: e.target.value })}
              placeholder="Préciser les vérifications à effectuer…"
            />
          </div>
          <div className="al-buttons">
            <Button type="button" onClick={onCancel}>
              Annuler
            </Button>
            <Button disabled={!validAssignment(a)} type="submit">
              Enregistrer
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
