import { UsersPage } from "./pages/UsersPage";
import { UserProfilePage } from "./pages/UserProfilePage";
import "./users.css";
export function Users({ id, can, actorId, superAdmin }: { id?: string; can: (key: string) => boolean; actor: string; actorId: string; superAdmin: boolean }) {
 return id ? <UserProfilePage key={id} id={id} can={can} actorId={actorId} superAdmin={superAdmin} /> : <UsersPage />;
}
