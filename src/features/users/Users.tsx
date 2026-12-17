import { useDispatch, useSelector } from "react-redux";
import { usersApi } from "./api/usersApi";
import { profile, permitted } from "./model/accounts";
import {
  record,
  validReason,
  type Decision,
  type DecisionKind,
} from "../../shared/accounts/decisions";
import { Button } from "../../shared/ui/button";
import { UsersPage } from "./pages/UsersPage";
import { UserProfilePage } from "./pages/UserProfilePage";
import "./users.css";
export function Users({
  id,
  can,
  actor,
}: {
  id?: string;
  can: (key: string) => boolean;
  actor: string;
}) {
  const { currentData, isError, refetch } = usersApi.useAccountsQuery();
  const dispatch = useDispatch();
  const events = useSelector(
    (state: { decisions: Decision[] }) => state.decisions,
  );
  if (isError)
    return (
      <article>
        <p role="alert">Impossible de charger les utilisateurs.</p>
        <Button onClick={() => refetch()}>Réessayer</Button>
      </article>
    );
  if (!currentData)
    return <article role="status">Chargement des utilisateurs…</article>;
  const rows = currentData.map((account) => profile(account, events));
  const user = rows.find((row) => row.id === id);
  function confirm(kind: DecisionKind, reason: string) {
    if (
      !import.meta.env.DEV ||
      !user ||
      !permitted(user, kind, can) ||
      !validReason(reason)
    )
      return;
    dispatch(
      record({
        account: user.id,
        kind,
        actor,
        reason,
        at: new Date().toISOString(),
      }),
    );
  }
  return (
    <>
      <div hidden={!!id}>
        <UsersPage users={rows} />
      </div>
      {id &&
        (user ? (
          <UserProfilePage
            key={id}
            user={user}
            can={can}
            confirm={confirm}
            events={events.filter((e) => e.account === id)}
          />
        ) : (
          <article>
            <h2>Utilisateur introuvable</h2>
            <a href="#/utilisateurs">Retour aux utilisateurs</a>
          </article>
        ))}
    </>
  );
}
