import { useState, useRef } from "react";
import { mediaApi } from "../api/mediaApi";
import { labels, type Target, type Kind } from "./types";
import { statusOf, message } from "../../../shared/api/errors";
export function useLibrary({ can }: { can: (p: string) => boolean }) {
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
  const uploadLock = useRef(false);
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
    if(uploadLock.current)return false;
    reset();
    if (file.size > limit * 1024 * 1024){fail("La taille maximale est de " + limit + " Mio.");return false;}
    uploadLock.current=true;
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
      return true;
    } catch (e) {
      report(e);return false;
    } finally {uploadLock.current=false;}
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
  return {
    busy,
    reset,
    refetch: library.refetch,
    upload,
    kind,
    choose,
    filter,
    kinds,
    unused,
    limit,
    error,
    info,
    selected,
    options,
    dest,
    to,
    id,
    title,
    name,
    target,
    bind,
    rows,
    select,
  };
}
export type LibraryState = ReturnType<typeof useLibrary>;
