import { AccountControls } from "@/components/account/account-controls";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your data" };

export default async function DataSettingsPage() {
  const user = await requireCurrentUser("/settings/data");
  return (
    <AccountControls
      email={user.email}
      purgeAt={user.deletionRequestedAt ? new Date(user.deletionRequestedAt.getTime() + 7 * 86_400_000).toISOString() : null}
    />
  );
}
