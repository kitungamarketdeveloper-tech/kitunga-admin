import type { AuthFlow } from "../model/useAuthFlow";
import { AuthCard } from "../components/AuthCard";
import { QRCodeSVG } from "qrcode.react";
import { Password } from "../components/Password";
import { CodeField } from "../components/CodeField";
export function SetupMfaPage({ flow }: { flow: AuthFlow }) {
  return (
    <AuthCard
      flow={flow}
      title={
        flow.replacing
          ? "Configurez votre nouvel appareil"
          : "Configurez votre accès"
      }
      description="Scannez le QR code avec votre application d’authentification ou saisissez la clé ci-dessous. Entrez ensuite le code à six chiffres généré par l’application."
      primary="Enregistrer"
      secondary="Retour à la connexion"
    >
      <div className="qr">
        <QRCodeSVG value={flow.setup.uri} size={150} />
        <code>{flow.setup.secret}</code>
      </div>
      <Password create={!flow.replacing} />
      {!flow.replacing && <Password create confirm />}
      <CodeField />
    </AuthCard>
  );
}
