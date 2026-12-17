import { useDispatch, useSelector } from "react-redux";
import { kycApi } from "./api/kycApi";
import { project, currentDay, permitted, type Decide } from "./model/review";
import {
  record,
  validReason,
  type Decision,
} from "../../shared/accounts/decisions";
import { Button } from "../../shared/ui/button";
import { ApplicationsPage } from "./pages/ApplicationsPage";
import { DossierPage } from "./pages/DossierPage";
import "./kyc.css";
export function Kyc({
  id,
  can,
  actor,
}: {
  id?: string;
  can: (key: string) => boolean;
  actor: string;
}) {
  const day = currentDay();
  const { currentData, isError, refetch } = kycApi.useDossiersQuery(day);
  const dispatch = useDispatch();
  const events = useSelector((s: { decisions: Decision[] }) => s.decisions);
  if (isError)
    return (
      <article>
        <p role="alert">Impossible de charger les dossiers.</p>
        <Button onClick={() => refetch()}>Réessayer</Button>
      </article>
    );
  if (!currentData)
    return <article role="status">Chargement des dossiers…</article>;
  const files = currentData.map((f) => project(f, events));
  const file = files.find((f) => f.id === id);
  const decide: Decide = (kind, reason, documentId) => {
    if (
      !import.meta.env.DEV ||
      !file ||
      !validReason(reason) ||
      !permitted(file, can, kind, documentId)
    )
      return;
    dispatch(
      record({
        account: file.id,
        documentId,
        kind,
        reason,
        actor,
        at: new Date().toISOString(),
      }),
    );
  };
  return (
    <>
      <div hidden={!!id}>
        <ApplicationsPage files={files} day={day} />
      </div>
      {id &&
        (file ? (
          <DossierPage key={id} file={file} can={can} decide={decide} />
        ) : (
          <article>
            <h2>Dossier introuvable</h2>
            <a href="#/inscriptions">Retour aux dossiers</a>
          </article>
        ))}
    </>
  );
}
