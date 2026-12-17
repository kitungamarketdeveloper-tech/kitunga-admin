import { useAppDispatch, useAppSelector } from "./store";
import { endSession, checkSession } from "../shared/session/session";
import { statusOf } from "../shared/api/errors";
import { Auth, authApi } from "../features/auth";
import { lazy, Suspense } from "react";
const AdminLayout = lazy(() =>
  import("./layouts/AdminLayout").then((m) => ({ default: m.AdminLayout })),
);
export function App() {
  const dispatch = useAppDispatch();
  const { signedOut, expired, notice } = useAppSelector((s) => s.session);
  const {
    currentData: user,
    error,
    refetch,
    isFetching,
  } = authApi.useMeQuery(undefined, { skip: signedOut });
  if (!signedOut && error && statusOf(error) !== 401)
    return (
      <main className="center">
        <p>Connexion au serveur impossible.</p>
        <button disabled={isFetching} onClick={() => refetch()}>
          Réessayer
        </button>
      </main>
    );
  if (!signedOut && !user && !error)
    return <main className="center">Vérification de la session…</main>;
  if (!signedOut && user)
    return (
      <Suspense
        fallback={
          <main className="center" role="status">
            Chargement du backoffice…
          </main>
        }
      >
        <AdminLayout user={user} exit={(msg) => dispatch(endSession(msg))} />
      </Suspense>
    );
  return (
    <Auth
      key={expired ? "expired" : notice}
      expired={expired}
      notice={notice}
      load={async () => {
        if (signedOut) dispatch(checkSession());
        else await refetch();
      }}
    />
  );
}
