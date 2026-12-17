import { useLibrary } from "../model/useLibrary";
import { labels, type Kind } from "../model/types";
import { MediaBinding } from "../components/MediaBinding";
import { Gallery } from "../components/Gallery";
import { Upload, RefreshCw } from "lucide-react";
import "../library.css";
export function LibraryPage({ can }: { can: (permission: string) => boolean }) {
  const state = useLibrary({ can });
  const {
    busy,
    reset,
    refetch,
    input,
    upload,
    kind,
    choose,
    filter,
    kinds,
    unused,
    limit,
    error,
    info,
  } = state;
  return (
    <div className="library">
      <div className="row">
        <h2>Médiathèque</h2>
        <button
          disabled={busy}
          aria-label="Actualiser la médiathèque"
          onClick={() => {
            reset();
            void refetch();
          }}
        >
          <RefreshCw />
        </button>
        <input
          ref={input}
          hidden
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void upload(file);
          }}
        />
        <button
          className="add"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          <Upload />
          {busy ? "Traitement…" : "Importer une image"}
        </button>
      </div>
      <div className="filters">
        <select
          aria-label="Usage de l’image"
          disabled={busy}
          value={kind}
          onChange={(e) => {
            reset();
            choose(e.target.value as Kind);
            filter(false);
          }}
        >
          {kinds.map((k) => (
            <option key={k} value={k}>
              {labels[k]}
            </option>
          ))}
        </select>
        <label>
          <input
            type="checkbox"
            checked={unused}
            disabled={busy}
            onChange={(e) => {
              reset();
              filter(e.target.checked);
            }}
          />
          Non utilisées uniquement
        </label>
      </div>
      <p>
        Mes images · {labels[kind]} · JPEG, PNG ou WebP · {limit} Mio maximum
      </p>
      {error && <p role="alert">{error}</p>}
      {info && <p role="status">{info}</p>}
      <MediaBinding state={state} />
      <Gallery state={state} />
    </div>
  );
}
