import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { api, type Admin } from "./api";
import { Console } from "./Console";
import { Auth } from "./auth";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import "./auth.css";
function App() {
  const [user, set] = useState<Admin | null>(),
    [notice, tell] = useState(""),
    [offline, problem] = useState(false);
  async function load() {
    problem(false);
    try {
      set(await api<Admin>("auth/admin/me"));
    } catch (e) {
      if (e !== 401) problem(true);
      set(null);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  if (offline)
    return (
      <main className="center">
        <p>Connexion au serveur impossible.</p>
        <button onClick={load}>Réessayer</button>
      </main>
    );
  if (user === undefined)
    return <main className="center">Vérification de la session…</main>;
  return user ? (
    <Console
      user={user}
      exit={(msg) => {
        tell(msg);
        set(null);
      }}
    />
  ) : (
    <Auth load={load} notice={notice} />
  );
}
const preview = import.meta.env.DEV
  ? Number(new URLSearchParams(location.search).get("a14"))
  : 0;
createRoot(document.getElementById("root")!).render(
  Number.isInteger(preview) && preview >= 1 && preview <= 11 ? (
    <Auth preview={preview} load={async () => {}} notice="" />
  ) : (
    <App />
  ),
);
