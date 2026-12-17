import { mediaApi } from "../api/mediaApi";
import { Button } from "../../../shared/ui/button";
export function CategoryImagePicker({
  value,
  onChange,
}: {
  value?: string;
  onChange: (id?: string) => void;
}) {
  const { currentData, isError, isFetching, refetch } =
    mediaApi.useLibraryQuery();
  const images = currentData?.filter((x) => x.purpose === "CATEGORY");
  return (
    <div>
      <div className="cat-row">
        <a href="#/mediatheque" target="_blank" rel="noopener">
          Importer dans la médiathèque ↗
        </a>
        <Button type="button" disabled={isFetching} onClick={() => refetch()}>
          Actualiser
        </Button>
      </div>
      {isError ? (
        <p role="alert">Médiathèque indisponible.</p>
      ) : isFetching ? (
        <p role="status">Chargement…</p>
      ) : !images?.length ? (
        <p>Aucune image de catégorie.</p>
      ) : (
        <div className="cat-images">
          {images.map((x, i) => (
            <Button
              type="button"
              key={x.id}
              aria-label={"Image " + (i + 1)}
              aria-pressed={value === x.id}
              onClick={() => onChange(x.id)}
            >
              <img alt="" src={x.url} />
            </Button>
          ))}
        </div>
      )}
      {value && (
        <Button type="button" onClick={() => onChange()}>
          Retirer l’image
        </Button>
      )}
    </div>
  );
}
