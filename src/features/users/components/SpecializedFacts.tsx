import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { usersApi } from "../api/usersApi";
import type { DirectoryUser } from "../model/directory";
const kycLabels: Record<string, string> = { NOT_SUBMITTED: "Non soumis", PENDING: "En cours", APPROVED: "Validé", REJECTED: "Rejeté", CHANGES_REQUESTED: "Compléments demandés", SUPERSEDED: "Remplacé" };
export function SpecializedFacts({ user, can }: { user: DirectoryUser; can: (key: string) => boolean }) {
 const role = user.role === "ADMIN" ? "CUSTOMER" : user.role;
 const permission = role === "CUSTOMER" ? "customers.read" : role === "FARMER" ? "farmers.read" : "riders.read";
 const allowed = user.role !== "ADMIN" && can(permission);
 const query = usersApi.useSpecializedUserQuery({ id: user.id, role }, { skip: !allowed });
 if (!allowed) return null;
 const p = query.currentData;
 return <Card className="identity-facts">
  <h2>Informations du profil</h2>
  {query.isError ? <p role="alert">Profil spécialisé non disponible. <Button onClick={() => query.refetch()}>Réessayer</Button></p> :
   !p ? <p role="status">Chargement…</p> :
   <>
    <dl>
     {p.businessName && <><dt>Établissement</dt><dd>{p.businessName}</dd></>}
     {p.segments && <><dt>Segments</dt><dd>{p.segments.join(", ") || "—"}</dd></>}
     {p.farmName && <><dt>Exploitation</dt><dd>{p.farmName}</dd></>}
     {p.pickupCity && <><dt>Ville de collecte</dt><dd>{p.pickupCity}</dd></>}
     {p.commune && <><dt>Commune</dt><dd>{p.commune}</dd></>}
     {p.vehicleType && <><dt>Véhicule</dt><dd>{p.vehicleType} {p.vehiclePlate ?? ""}</dd></>}
     {p.employeeCode && <><dt>Matricule</dt><dd>{p.employeeCode}</dd></>}
     {p.professionalProfileCompleted !== undefined && <><dt>Profil professionnel</dt><dd>{p.professionalProfileCompleted ? "Complet" : "Incomplet"}</dd></>}
     {p.kyc && can("kyc.read") && <><dt>Conformité KYC</dt><dd>{kycLabels[p.kyc.status] ?? p.kyc.status}</dd></>}
    </dl>
    {p.addresses && <><h3>Adresses de livraison</h3>{p.addresses.map(a => <p key={a.id}>{a.label} · {a.city} · {a.commune}{a.isDefault ? " (par défaut)" : ""}</p>)}</>}
    {user.role !== "CUSTOMER" && can("kyc.read") && <a href="#/inscriptions">Consulter le registre KYC</a>}
   </>}
 </Card>;
}
