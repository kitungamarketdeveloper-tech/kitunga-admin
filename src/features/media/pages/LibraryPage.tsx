import { useLibrary } from "../model/useLibrary";
import { labels, type Kind } from "../model/types";
import { MediaBinding } from "../components/MediaBinding";
import { Gallery } from "../components/Gallery";
import { useState } from "react";
import { Drawer } from "../../../shared/ui/drawer";
import { Button } from "../../../shared/ui/button";
import { Upload, RefreshCw } from "lucide-react";
import "../library.css";
export function LibraryPage({ can }: { can: (permission: string) => boolean }) {
  const state = useLibrary({ can });
  const [opened,setOpened]=useState(false),[file,setFile]=useState<File|null>(null);
  const {
    busy,
    reset,
    refetch,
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
        <button
          className="add"
          disabled={busy}
          onClick={() => {setFile(null);setOpened(true);}}
        >
          <Upload />
          {busy ? "Traitement…" : "Importer une image"}
        </button>
      </div>
      {opened&&<Drawer title="Importer une image" description={"Usage : "+labels[kind]+" · JPEG, PNG ou WebP · "+limit+" Mio maximum."} busy={busy} close={()=>{setOpened(false);setFile(null);}}>
        <label>Fichier image<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={e=>setFile(e.target.files?.[0]??null)}/></label>
        {file&&<p>{file.name} · {Math.ceil(file.size/1024)} Kio</p>}
        {error&&<p role="alert">{error}</p>}
        <Button disabled={!file||busy} onClick={async()=>{if(file&&await upload(file)){setOpened(false);setFile(null);}}}>{busy?"Traitement…":"Importer"}</Button>
        <Button variant="outline" disabled={busy} onClick={()=>{setOpened(false);setFile(null);}}>Annuler</Button>
      </Drawer>}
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
