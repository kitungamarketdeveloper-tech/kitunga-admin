import { Provider } from "react-redux";
import { store, useAppDispatch, useAppSelector } from "./store";
import { endSession, checkSession } from "./session";
import { createRoot } from "react-dom/client";
import { adminApi, statusOf } from "./api";
import { Console } from "./Console";
import { Auth } from "./auth";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import "./auth.css";
function App() {
  const dispatch = useAppDispatch();
  const { signedOut, notice } = useAppSelector((s) => s.session);
  const {
    currentData: user,
    error,
    refetch,
    isFetching,
  } = adminApi.useMeQuery(undefined, { skip: signedOut });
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
    return <Console user={user} exit={(msg) => dispatch(endSession(msg))} />;
  return (
    <Auth
      key={notice}
      notice={notice}
      load={async () => {
        if (signedOut) dispatch(checkSession());
        else await refetch();
      }}
    />
  );
}
const preview = import.meta.env.DEV
  ? Number(new URLSearchParams(location.search).get("a14"))
  : 0;
createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    {Number.isInteger(preview) && preview >= 1 && preview <= 11 ? (
      <Auth preview={preview} load={async () => {}} notice="" />
    ) : (
      <App />
    )}
  </Provider>,
);
