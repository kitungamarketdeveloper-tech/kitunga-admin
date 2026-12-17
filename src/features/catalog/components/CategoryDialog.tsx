import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "../../../shared/ui/dialog";
import { Button } from "../../../shared/ui/button";
import { Input } from "../../../shared/ui/input";
import { Label } from "../../../shared/ui/label";
import { Switch } from "../../../shared/ui/switch";
import {
  units,
  validate,
  type Picker,
  type Category,
  type CatalogData,
} from "../model/catalog";
export function CategoryDialog({
  initial,
  data,
  close,
  submit,
  ImagePicker,
}: {
  initial: Category;
  data: CatalogData;
  close: () => void;
  submit: (c: Category) => void;
  ImagePicker: Picker;
}) {
  const [c, set] = useState(initial);
  const [show, expand] = useState(!!initial.imageMediaId);
  const error = validate(c, data);
  const editing = data.categories.some((x) => x.id === c.id);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent className="cat-dialog">
        <DialogTitle>
          <ShoppingBag />
          {editing ? "Modifier la catégorie" : "Nouvelle catégorie"}
        </DialogTitle>
        <DialogDescription>
          {editing
            ? "Mettre à jour cette famille de produits."
            : "Créer une nouvelle famille de produits dans le catalogue."}
        </DialogDescription>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!error) submit(c);
          }}
        >
          <Label htmlFor="category-name">Nom de la catégorie *</Label>
          <Input
            id="category-name"
            required
            maxLength={80}
            placeholder="Ex. Produits laitiers"
            value={c.name}
            onChange={(e) => set({ ...c, name: e.target.value })}
          />
          <fieldset>
            <legend>Unités autorisées *</legend>
            <div className="cat-chips">
              {units.map((u) => (
                <Button
                  type="button"
                  key={u}
                  aria-pressed={c.units.includes(u)}
                  onClick={() =>
                    set({
                      ...c,
                      units: c.units.includes(u)
                        ? c.units.filter((x) => x !== u)
                        : [...c.units, u],
                    })
                  }
                >
                  {u}
                </Button>
              ))}
            </div>
          </fieldset>
          <small>Sélectionner les unités acceptées dans cette catégorie.</small>
          <div className="cat-row">
            <Label htmlFor="cat-active">Visibilité sur le Market</Label>
            <span>
              {c.active ? "Active" : "Inactive"}{" "}
              <Switch
                id="cat-active"
                checked={c.active}
                onCheckedChange={(active) => set({ ...c, active })}
              />
            </span>
          </div>
          <details open={show} onToggle={(e) => expand(e.currentTarget.open)}>
            <summary>
              Image de catégorie · Médiathèque{c.imageMediaId ? " (1)" : ""}
            </summary>
            {show && (
              <ImagePicker
                value={c.imageMediaId}
                onChange={(imageMediaId) => set({ ...c, imageMediaId })}
              />
            )}
          </details>
          <div role="status" className="cat-note">
            {error && c.name.trim()
              ? error
              : "Chaque catégorie doit avoir un nom unique et au moins une unité."}
          </div>
          <small>* Champs obligatoires</small>
          <div className="cat-actions">
            <Button type="button" onClick={close}>
              Annuler
            </Button>
            <Button type="submit" disabled={!!error}>
              {error
                ? "Renseigner les champs"
                : editing
                  ? "Enregistrer"
                  : "Créer la catégorie"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
