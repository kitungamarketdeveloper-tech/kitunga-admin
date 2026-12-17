import { Check, Minus } from "lucide-react";
import type { Matrix } from "../model/types";
function mark(ok: boolean) {
  return ok ? (
    <Check className="yes" aria-label="Oui" />
  ) : (
    <Minus aria-label="Non" />
  );
}
export function PermissionsTable({ data }: { data: Matrix }) {
  return (
    <>
      <p>
        Les colonnes par profil présentent les droits de référence. « Mes droits
        » indique vos autorisations administratives actuelles.
      </p>
      <section className="scroll">
        <table>
          <thead>
            <tr>
              <th>Permission</th>
              {data.roles.map((r) => (
                <th key={r.code}>{r.label}</th>
              ))}
              <th>Mes droits</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row) => (
              <tr key={row.code}>
                <th>{row.label}</th>
                {data.roles.map((r) => (
                  <td key={r.code}>{mark(row.roles.includes(r.code))}</td>
                ))}
                <td>{mark(row.grantedToCurrentAdmin)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
