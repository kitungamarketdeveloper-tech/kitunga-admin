import { Card } from "../../../shared/ui/card";
import { StockBadge } from "../components/Controls";
import { price, stock, type CatalogData } from "../model/catalog";
export function ProductDetailsPage({
  id,
  data,
}: {
  id: string;
  data: CatalogData;
}) {
  const p = data.products.find((x) => x.id === id);
  if (!p) return <h2>Produit introuvable</h2>;
  return (
    <>
      <div className="cat-row">
        <h2 className="cat-name">{p.name}</h2>
        <StockBadge qty={p.stock} />
      </div>
      <div className="cat-detail">
        <Card>
          <h3>Description commerciale</h3>
          <dl>
            {[
              ["Produit", p.name],
              [
                "Catégorie",
                data.categories.find((c) => c.id === p.category)?.name || "—",
              ],
              ["Stock déclaré", stock(p)],
              ["Prix de vente", price(p)],
              ["Source", "Fiche produit"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card>
          <h3>Disponibilité & responsabilité</h3>
          <div className="cat-note">
            Stock déclaré dans Farmer
            <small>
              Le stock réel devra être vérifié auprès du service catalogue.
            </small>
          </div>
          <p>
            Le producteur gère le stock et le prix. L’administrateur examine le
            référencement et les signalements.
          </p>
          <div className="cat-read">Contrôle proposé · connexion requise</div>
        </Card>
      </div>
      <div className="cat-note">
        Fiche produit · caractéristiques, unités et tarifs. Les modifications du
        catalogue exigent une validation.
      </div>
    </>
  );
}
