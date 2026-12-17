import { Check, Images } from "lucide-react";
import { labels } from "../model/types";
import type { LibraryState } from "../model/useLibrary";
export function Gallery({ state }: { state: LibraryState }) {
  const { rows, error, id, busy, reset, select, kind } = state;
  return (
    <>
      {" "}
      {!rows ? (
        !error && <p>Chargement…</p>
      ) : !rows.length ? (
        <section className="empty">
          <Images />
          <b>Aucune image pour cette sélection</b>
        </section>
      ) : (
        <div className="gallery">
          {rows.map((x) => (
            <button
              key={x.id}
              disabled={busy}
              aria-pressed={x.id === id}
              onClick={() => {
                reset();
                select(x.id);
                requestAnimationFrame(() =>
                  document
                    .querySelector(".library .bind")
                    ?.scrollIntoView({ block: "nearest" }),
                );
              }}
            >
              <img src={x.url} alt={labels[kind] + " " + x.id.slice(0, 8)} />
              <span>
                {x.id === id && <Check />}
                {x.uses
                  ? x.uses + " utilisation" + (x.uses > 1 ? "s" : "")
                  : "Non utilisée"}
              </span>
              <small>
                {new Date(x.createdAt).toLocaleDateString("fr-FR")} ·{" "}
                {Math.ceil(x.size / 1024)} Kio
              </small>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
