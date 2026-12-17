import { useDispatch } from "react-redux";
import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import { ArrowLeft } from "lucide-react";
import { Button } from "../../shared/ui/button";
import { catalogApi } from "./api/catalogApi";
import { save, type Picker, type Category } from "./model/catalog";
import { CategoriesPage } from "./pages/CategoriesPage";
import { UnitsPage } from "./pages/UnitsPage";
import { ProductsPage } from "./pages/ProductsPage";
import { ProductDetailsPage } from "./pages/ProductDetailsPage";
import "./catalog.css";
export function Catalog({
  hash,
  manage,
  ImagePicker,
}: {
  hash: string;
  manage: boolean;
  ImagePicker: Picker;
}) {
  const { currentData: data, isError, refetch } = catalogApi.useCatalogQuery();
  const dispatch =
    useDispatch<
      ThunkDispatch<
        { adminApi: ReturnType<typeof catalogApi.reducer> },
        unknown,
        UnknownAction
      >
    >();
  const [, , tab = "", id] = hash.split("/");
  function update(c: Category) {
    if (manage && import.meta.env.DEV)
      dispatch(
        catalogApi.util.updateQueryData("catalog", undefined, (draft) => {
          save(draft, c);
        }),
      );
  }
  if (isError)
    return (
      <article>
        <p role="alert">Impossible de charger le catalogue.</p>
        <Button onClick={() => refetch()}>Réessayer</Button>
      </article>
    );
  if (!data) return <article role="status">Chargement du catalogue…</article>;
  return (
    <div className="catalog">
      <div className="cat-head">
        {id && (
          <Button asChild>
            <a href="#/catalogue/produits">
              <ArrowLeft />
              Retour
            </a>
          </Button>
        )}
        <div>
          <h1>Catalogue & catégories</h1>
          <p>Structure des familles de produits, unités et visibilité</p>
        </div>
      </div>
      <div className="cat-body">
        {!id && (
          <div className="cat-tabs">
            {[
              ["", "Catégories"],
              ["produits", "Produits"],
              ["unites", "Unités"],
            ].map(([k, label]) => (
              <Button asChild key={k}>
                <a
                  aria-current={tab === k ? "page" : undefined}
                  href={"#/catalogue" + (k ? "/" + k : "")}
                >
                  {label}
                </a>
              </Button>
            ))}
          </div>
        )}
        {!import.meta.env.DEV ? (
          <p>Connexion au catalogue en attente.</p>
        ) : tab === "produits" ? (
          <>
            <div hidden={!!id}>
              <ProductsPage data={data} />
            </div>
            {id && <ProductDetailsPage id={id} data={data} />}
          </>
        ) : tab === "unites" ? (
          <UnitsPage categories={data.categories} />
        ) : (
          <CategoriesPage
            ImagePicker={ImagePicker}
            data={data}
            update={manage ? update : undefined}
          />
        )}
      </div>
    </div>
  );
}
