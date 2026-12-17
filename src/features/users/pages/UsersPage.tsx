import { useState, useRef } from "react";
import { Card } from "../../../shared/ui/card";
import { Pagination } from "../../../shared/ui/pagination";
import { AccountFilters } from "../components/AccountFilters";
import { AccountsTable } from "../components/AccountsTable";
import { initial, register, roles, type Profile } from "../model/accounts";
export function UsersPage({ users }: { users: Profile[] }) {
  const [filters, set] = useState(initial);
  const panel = useRef<HTMLDivElement>(null);
  const communes = [...new Set(users.map((user) => user.commune))].sort();
  const { rows, count, current, total } = register(users, filters);
  return (
    <div className="users">
      <div className="users-heading">
        <div>
          <h1>Utilisateurs & vérifications</h1>
          <small>Comptes, conformité des profils et sécurité des accès</small>
        </div>
      </div>
      <div className="users-body">
        <AccountFilters communes={communes} value={filters} onChange={set} />
        <Card ref={panel} className="users-register">
          <h2>
            {filters.role
              ? roles[filters.role as keyof typeof roles] + "s"
              : "Tous les utilisateurs"}
          </h2>
          <AccountsTable rows={rows} />
          <div className="users-footer">
            <span aria-live="polite">
              {count
                ? count +
                  " résultat" +
                  (count === 1 ? "" : "s") +
                  " · Page " +
                  current +
                  " / " +
                  total
                : "Aucun résultat"}
            </span>
            <Pagination
              alwaysVisible
              page={current}
              total={total}
              onChange={(page) => {
                set({ ...filters, page });
                panel.current?.scrollIntoView({ block: "start" });
              }}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
