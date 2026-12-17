import type { LibraryState } from "../model/useLibrary";
export function MediaBinding({ state }: { state: LibraryState }) {
  const {
    selected,
    error,
    options,
    kind,
    busy,
    dest,
    to,
    id,
    title,
    name,
    target,
    bind,
    reset,
  } = state;
  return (
    <>
      {" "}
      {selected && (
        <section className="bind">
          <img src={selected.url} alt="Sélection" />
          <div>
            <b>Utiliser cette image</b>
            {!options ? (
              !error && <p>Chargement…</p>
            ) : (
              <>
                {kind !== "PROFILE" && (
                  <select
                    disabled={busy}
                    aria-label="Destination"
                    value={dest}
                    onChange={(e) => to(e.target.value)}
                  >
                    <option value="">Choisir la destination</option>
                    {kind === "BANNER" && (
                      <option value="new">Nouvelle bannière inactive</option>
                    )}
                    {options.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                        {t.current === id ? " · déjà associée" : ""}
                      </option>
                    ))}
                  </select>
                )}
                {kind === "PROFILE" && <p>Remplacer ma photo de profil</p>}
                {dest === "new" && (
                  <input
                    aria-label="Titre"
                    placeholder="Titre de la bannière"
                    maxLength={180}
                    value={title}
                    onChange={(e) => name(e.target.value)}
                  />
                )}
                {target?.current && target.current !== id && (
                  <small>
                    L’image actuelle sera remplacée pour cette destination.
                  </small>
                )}
                {!options.length && kind !== "BANNER" && (
                  <small>Aucune destination disponible.</small>
                )}
                <button
                  className="add"
                  disabled={
                    busy ||
                    !dest ||
                    target?.current === id ||
                    (dest === "new" && !title.trim())
                  }
                  onClick={bind}
                >
                  {dest === "new" ? "Créer la bannière" : "Associer"}
                </button>
              </>
            )}
            <button disabled={busy} onClick={reset}>
              Annuler
            </button>
          </div>
        </section>
      )}
    </>
  );
}
