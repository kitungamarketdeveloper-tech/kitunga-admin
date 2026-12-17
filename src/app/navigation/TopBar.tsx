import { Bell, Menu, X, Search, LogOut } from "lucide-react";
import { useState } from "react";
import { Brand } from "../../shared/brand/Brand";
import { Input } from "../../shared/ui/input";
import { Button } from "../../shared/ui/button";
import { tools, type Route } from "./routes";
import type { Admin } from "../../features/auth";
const normalize = (value: string) =>
  value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
export function TopBar({
  user,
  links,
  logout,
  leaving,
  open,
  toggle,
}: {
  user: Admin;
  links: Route[];
  logout: () => void;
  leaving: boolean;
  open: boolean;
  toggle: () => void;
}) {
  const [panel, set] = useState<"account" | "search" | null>(null);
  const [query, search] = useState("");
  const matches = links.filter(([, label]) =>
    normalize(label).includes(normalize(query)),
  );
  const initials = (user.firstName?.[0] || "") + (user.lastName?.[0] || "");
  return (
    <header
      className="admin-bar"
      onKeyDown={(e) => {
        if (e.key === "Escape") set(null);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(null);
      }}
    >
      <Button
        id="nav-toggle"
        aria-controls="admin-nav"
        aria-expanded={open}
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        onClick={() => {
          set(null);
          toggle();
        }}
      >
        {open ? <X /> : <Menu />}
      </Button>
      <a href="#/accueil" onClick={() => set(null)}>
        <Brand />
      </a>
      <div
        className="admin-search"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) set(null);
        }}
      >
        <Search aria-hidden />
        <Input
          type="search"
          aria-label="Rechercher une rubrique"
          placeholder="Rechercher une rubrique…"
          value={query}
          onFocus={() => set("search")}
          onClick={() => set("search")}
          onChange={(e) => {
            search(e.target.value);
            set("search");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && matches.length) {
              location.hash = "/" + matches[0][0];
              set(null);
              search("");
            }
          }}
        />
        {panel === "search" && (
          <div className="bar-popup">
            {matches.length ? (
              matches.map(([id, label, Icon]) => (
                <a
                  key={id}
                  href={"#/" + id}
                  onClick={() => {
                    set(null);
                    search("");
                  }}
                >
                  <Icon />
                  {label}
                </a>
              ))
            ) : (
              <small>Aucune rubrique trouvée</small>
            )}
          </div>
        )}
      </div>
      {links.some(([key]) => key === "alertes") && (
        <Button asChild className="bell">
          <a href="#/alertes" aria-label="Alertes" onClick={() => set(null)}>
            <Bell />
          </a>
        </Button>
      )}
      <Button
        className="account"
        aria-expanded={panel === "account"}
        aria-label="Compte administrateur"
        onClick={() => set(panel === "account" ? null : "account")}
      >
        <span>Administrateur</span>
        <b>{initials.toUpperCase() || "AD"}</b>
      </Button>
      {panel === "account" && (
        <div className="bar-popup account-panel">
          <strong>
            {user.firstName} {user.lastName}
          </strong>
          {links
            .filter(([id]) => tools.some(([key]) => key === id))
            .map(([id, label, Icon]) => (
              <a key={id} href={"#/" + id} onClick={() => set(null)}>
                <Icon />
                {label}
              </a>
            ))}
          <Button disabled={leaving} onClick={logout}>
            <LogOut />
            Déconnexion
          </Button>
        </div>
      )}
    </header>
  );
}
