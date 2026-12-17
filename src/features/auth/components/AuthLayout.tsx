import { Brand } from "../../../shared/brand/Brand";
import { ShieldCheck, CircleCheck, LockKeyhole } from "lucide-react";
import type { ReactNode } from "react";
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth">
      <aside>
        <Brand />
        <section>
          <div className="dash" />
          <h1>
            Pilotez votre marché.
            <br />
            En toute confiance.
          </h1>
          <p>
            Une console sécurisée pour superviser les commandes, les comptes et
            les opérations de votre plateforme.
          </p>
        </section>
        <div className="benefits">
          <div>
            <ShieldCheck />
            Des accès maîtrisés
          </div>
          <div>
            <CircleCheck />
            Des décisions traçables
          </div>
          <div>
            <LockKeyhole />
            Des opérations protégées
          </div>
        </div>
        <small>ACCÈS RÉSERVÉ AUX PERSONNES AUTORISÉES</small>
      </aside>
      <article>
        {children}
        <small>Sécurité renforcée  ·  Actions importantes journalisées</small>
      </article>
    </main>
  );
}
