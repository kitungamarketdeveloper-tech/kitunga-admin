import { AuthLayout } from "./components/AuthLayout";
import { useAuthFlow, type AuthProps } from "./model/useAuthFlow";
import type { Step } from "./model/steps";
import { LoginPage } from "./pages/LoginPage";
import { MfaPage } from "./pages/MfaPage";
import { InvalidCodePage } from "./pages/InvalidCodePage";
import { ExpiredCodePage } from "./pages/ExpiredCodePage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { InstructionsSentPage } from "./pages/InstructionsSentPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";
import { PasswordChangedPage } from "./pages/PasswordChangedPage";
import { SessionExpiredPage } from "./pages/SessionExpiredPage";
import { AccessDeniedPage } from "./pages/AccessDeniedPage";
import { ReauthenticatePage } from "./pages/ReauthenticatePage";
import { ActivateAccountPage } from "./pages/ActivateAccountPage";
import { VerifyEmailPage } from "./pages/VerifyEmailPage";
import { SetupMfaPage } from "./pages/SetupMfaPage";
import { MfaRecoveryPage } from "./pages/MfaRecoveryPage";
import { RetrySetupPage } from "./pages/RetrySetupPage";
import { RecoveryCodesPage } from "./pages/RecoveryCodesPage";
const pages = {
  login: LoginPage,
  mfa: MfaPage,
  invalid: InvalidCodePage,
  expired: ExpiredCodePage,
  recovery: ForgotPasswordPage,
  sent: InstructionsSentPage,
  reset: ResetPasswordPage,
  done: PasswordChangedPage,
  session: SessionExpiredPage,
  denied: AccessDeniedPage,
  reauth: ReauthenticatePage,
  activation: ActivateAccountPage,
  verify: VerifyEmailPage,
  setup: SetupMfaPage,
  mfaRecovery: MfaRecoveryPage,
  retrySetup: RetrySetupPage,
  recoveryCodes: RecoveryCodesPage,
} satisfies Record<Step, typeof LoginPage>;
export function Auth(props: AuthProps) {
  const flow = useAuthFlow(props);
  const Page = pages[flow.step];
  return (
    <AuthLayout>
      <Page flow={flow} />
    </AuthLayout>
  );
}
