import { useState, useRef } from "react";
import { Upload, Images, RefreshCw, Check } from "lucide-react";
import { adminApi, message, statusOf } from "./api";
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
type Category = { id: string; name: string; imageMediaId?: string };
type Operator = { code: string; name: string; logoId?: string };
function bannerTargets(rows: Banner[]): Target[] {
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

const mediaApi = adminApi.injectEndpoints({
  endpoints: (build) => ({
    library: build.query<Asset[], void>({
      query: () => "media/library",
      providesTags: ["Library"],
    }),
    categories: build.query<Target[], boolean>({
      query: (all) => (all ? "admin/" : "") + "catalog/categories",
      transformResponse: (rows: Category[]) =>
        rows.map((r) => ({
          id: r.id,
          name: r.name,
          current: r.imageMediaId,
          body: {},
          path: "admin/catalog/categories/" + r.id + "/image",
        })),
      providesTags: ["Destinations"],
    }),
    operators: build.query<Target[], void>({
      query: () => "admin/payment/operators",
      transformResponse: (rows: Operator[]) =>
        rows.map((r) => ({
          id: r.code,
          name: r.name,
          current: r.logoId,
          body: {},
          path: "admin/payment/operators/" + r.code,
        })),
      providesTags: ["Destinations"],
    }),
    banners: build.query<Target[], void>({
      query: () => "admin/catalog/banners",
      transformResponse: bannerTargets,
      providesTags: ["Destinations"],
    }),
    upload: build.mutation<{ id: string; reused: boolean }, FormData>({
      query: (body) => ({ url: "media", method: "POST", body }),
      invalidatesTags: (_, error) => (error ? [] : ["Library"]),
    }),
    bind: build.mutation<
      unknown,
      { url: string; body: object; method: "PUT" | "PATCH" }
    >({
      query: (args) => args,
      invalidatesTags: (_, error) => (error ? [] : ["Library", "Destinations"]),
    }),
  }),
});
export function Library({ can }: { can: (p: string) => boolean }) {
  const kinds = (Object.keys(labels) as Kind[]).filter(
    (k) =>
      k === "PROFILE" ||
      can(
        k === "OPERATOR_LOGO" ? "payment.operators.manage" : "catalog.manage",
      ),
  );
  const [kind, choose] = useState<Kind>(kinds[0]);
  const [id, select] = useState(""),
    [destination, to] = useState(""),
    [title, name] = useState("");
  const dest = kind === "PROFILE" ? "me" : destination;
  const library = mediaApi.useLibraryQuery();
  const items = library.currentData;
  const categories = mediaApi.useCategoriesQuery(can("catalog.read"), {
    skip: !id || kind !== "CATEGORY",
  });
  const operators = mediaApi.useOperatorsQuery(undefined, {
    skip: !id || kind !== "OPERATOR_LOGO",
  });
  const banners = mediaApi.useBannersQuery(undefined, {
    skip: !id || kind !== "BANNER",
  });
  const destinations =
    kind === "CATEGORY" ? categories : kind === "BANNER" ? banners : operators;
  const options: Target[] | undefined =
    kind === "PROFILE"
      ? [{ id: "me", name: "Mon profil", body: {}, path: "media/profile" }]
      : destinations.currentData;
  const [sendFile, uploadState] = mediaApi.useUploadMutation();
  const [bindMedia, bindState] = mediaApi.useBindMutation();
  const busy = uploadState.isLoading || bindState.isLoading;
  const [info, note] = useState(""),
    [operationError, fail] = useState(""),
    [unused, filter] = useState(false);
  const queryError =
    library.error || (id && kind !== "PROFILE" && destinations.error);
  const error = operationError || (queryError ? message(queryError) : "");
  const input = useRef<HTMLInputElement>(null);
  const selected = items?.find((x) => x.id === id && x.purpose === kind);
  const target = options?.find((x) => x.id === dest);
  const rows = items?.filter((x) => x.purpose === kind && (!unused || !x.uses));
  const limit = ["PROFILE", "OPERATOR_LOGO"].includes(kind) ? 2 : 5;
  function report(e: unknown) {
    const status = statusOf(e);
    fail(
      status === 409
        ? "Import déjà en cours ou quota atteint. Actualisez la liste avant de réessayer."
        : status === 413
          ? "Fichier trop volumineux."
          : status === 400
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
  async function upload(file: File) {
    reset();
    if (file.size > limit * 1024 * 1024)
      return fail("La taille maximale est de " + limit + " Mio.");
    const body = new FormData();
    body.append("purpose", kind);
    body.append("file", file);

    try {
      const result = await sendFile(body).unwrap();
      note(
        result.reused
          ? "Image déjà présente. La copie existante a été sélectionnée."
          : "Image ajoutée à la médiathèque.",
      );
      filter(false);
      select(result.id);
    } catch (e) {
      report(e);
    }
  }
  async function bind() {
    if (!selected) return;
    const create = kind === "BANNER" && dest === "new";
    if (!target && !create) return;

    note("");
    fail("");
    try {
      if (create)
        await bindMedia({
          url: "admin/catalog/banners/" + crypto.randomUUID(),
          body: {
            title: title.trim(),
            mediaId: id,
            position: 0,
            active: false,
            audience: "ALL",
          },
          method: "PUT",
        }).unwrap();
      else if (target)
        await bindMedia({
          url: target.path,
          body:
            kind === "OPERATOR_LOGO"
              ? { logoId: id }
              : { ...target.body, mediaId: id },
          method: kind === "OPERATOR_LOGO" ? "PATCH" : "PUT",
        }).unwrap();
      reset();
      note(
        create
          ? "Bannière créée, en attente de publication."
          : "Image associée à « " + target?.name + " ».",
      );
    } catch (e) {
      report(e);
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
            void library.refetch();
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
