import { useEffect, useState, useRef } from "react";
import { Upload, Images, RefreshCw, Check } from "lucide-react";
import { api, message } from "./api";
import "./library.css";

const labels = {
  CATEGORY: "Catégorie",
  BANNER: "Bannière",
  OPERATOR_LOGO: "Logo Mobile Money",
  PROFILE: "Photo de profil",
};
type Kind = keyof typeof labels;
type Asset = {
  id: string;
  purpose: Kind;
  url: string;
  size: number;
  uses: number;
  createdAt: string;
  mime: string;
};
type Target = {
  id: string;
  name: string;
  body: object;
  path: string;
  current?: string;
};
type Banner = {
  targetId: string;
  mediaId: string;
  title: string | null;
  position: number;
  active: boolean;
  audience: string;
  startsAt: string | null;
  endsAt: string | null;
};
async function targets(kind: Kind, all: boolean): Promise<Target[]> {
  if (kind === "PROFILE")
    return [{ id: "me", name: "Mon profil", body: {}, path: "media/profile" }];
  if (kind === "CATEGORY") {
    const rows = await api<
      { id: string; name: string; imageMediaId?: string }[]
    >((all ? "admin/" : "") + "catalog/categories");
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      current: r.imageMediaId,
      body: {},
      path: "admin/catalog/categories/" + r.id + "/image",
    }));
  }
  if (kind === "OPERATOR_LOGO") {
    const rows = await api<{ code: string; name: string; logoId?: string }[]>(
      "admin/payment/operators",
    );
    return rows.map((r) => ({
      id: r.code,
      name: r.name,
      current: r.logoId,
      body: {},
      path: "admin/payment/operators/" + r.code,
    }));
  }
  const rows = await api<Banner[]>("admin/catalog/banners");
  return rows.map(
    ({
      targetId,
      mediaId,
      title,
      position,
      active,
      audience,
      startsAt,
      endsAt,
    }) => ({
      id: targetId,
      name: title || "Bannière " + targetId.slice(0, 8),
      current: mediaId,
      path: "admin/catalog/banners/" + targetId,
      body: { title, position, active, audience, startsAt, endsAt },
    }),
  );
}
export function Library({
  can,
  exit,
}: {
  can: (p: string) => boolean;
  exit: (s: string) => void;
}) {
  const kinds = (Object.keys(labels) as Kind[]).filter(
    (k) =>
      k === "PROFILE" ||
      can(
        k === "OPERATOR_LOGO" ? "payment.operators.manage" : "catalog.manage",
      ),
  );
  const [kind, choose] = useState<Kind>(kinds[0]),
    [items, set] = useState<Asset[]>(),
    [tick, refresh] = useState(0);
  const [id, select] = useState(""),
    [options, list] = useState<Target[]>(),
    [dest, to] = useState(""),
    [busy, wait] = useState(false),
    [title, name] = useState("");
  const [info, note] = useState(""),
    [error, fail] = useState(""),
    [unused, filter] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const selected = items?.find((x) => x.id === id && x.purpose === kind);
  const target = options?.find((x) => x.id === dest);
  const rows = items?.filter((x) => x.purpose === kind && (!unused || !x.uses));
  const limit = ["PROFILE", "OPERATOR_LOGO"].includes(kind) ? 2 : 5;
  function report(e: unknown) {
    if (e === 401) return exit("Session expirée. Reconnectez-vous.");
    fail(
      e === 409
        ? "Import déjà en cours ou quota atteint. Actualisez la liste avant de réessayer."
        : e === 413
          ? "Fichier trop volumineux."
          : e === 400
            ? "Image ou association invalide. Vérifiez votre sélection."
            : message(e),
    );
  }
  function reset() {
    note("");
    fail("");
    to("");
    name("");
    select("");
  }
  useEffect(() => {
    let live = true;
    api<Asset[]>("media/library")
      .then((r) => {
        if (live) set(r);
      })
      .catch((e) => {
        if (live) report(e);
      });
    return () => {
      live = false;
    };
  }, [tick]);
  useEffect(() => {
    let live = true;
    list(undefined);
    if (id)
      targets(kind, can("catalog.read"))
        .then((r) => {
          if (live) {
            list(r);
            if (kind === "PROFILE") to("me");
          }
        })
        .catch((e) => {
          if (live) report(e);
        });
    return () => {
      live = false;
    };
  }, [id, kind, tick]);
  async function upload(file: File) {
    reset();
    if (file.size > limit * 1024 * 1024)
      return fail("La taille maximale est de " + limit + " Mio.");
    const body = new FormData();
    body.append("purpose", kind);
    body.append("file", file);
    wait(true);
    try {
      const result = await api<{ id: string; reused: boolean }>("media", body);
      note(
        result.reused
          ? "Image déjà présente. La copie existante a été sélectionnée."
          : "Image ajoutée à la médiathèque.",
      );
      filter(false);
      select(result.id);
      refresh((n) => n + 1);
    } catch (e) {
      report(e);
    } finally {
      wait(false);
    }
  }
  async function bind() {
    if (!selected) return;
    const create = kind === "BANNER" && dest === "new";
    if (!target && !create) return;
    wait(true);
    note("");
    fail("");
    try {
      if (create)
        await api(
          "admin/catalog/banners/" + crypto.randomUUID(),
          {
            title: title.trim(),
            mediaId: id,
            position: 0,
            active: false,
            audience: "ALL",
          },
          "PUT",
        );
      else if (target)
        await api(
          target.path,
          kind === "OPERATOR_LOGO"
            ? { logoId: id }
            : { ...target.body, mediaId: id },
          kind === "OPERATOR_LOGO" ? "PATCH" : "PUT",
        );
      reset();
      note(
        create
          ? "Bannière créée, en attente de publication."
          : "Image associée à « " + target?.name + " ».",
      );
      refresh((n) => n + 1);
    } catch (e) {
      report(e);
    } finally {
      wait(false);
    }
  }
  return (
    <div className="library">
      <div className="row">
        <h2>Médiathèque</h2>
        <button
          disabled={busy}
          aria-label="Actualiser la médiathèque"
          onClick={() => {
            reset();
            refresh((n) => n + 1);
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
    </div>
  );
}
