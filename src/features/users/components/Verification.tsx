import { checks, type Profile } from "../model/accounts";
export function Verification({ user }: { user: Profile }) {
  return (
    <span className={"user-badge verification " + user.check}>
      {checks[user.check]}
    </span>
  );
}
