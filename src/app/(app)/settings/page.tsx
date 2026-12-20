import { SettingsForm } from "@/components/settings-form";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireCurrentUser("/settings");
  return (
    <SettingsForm
      email={user.email}
      initialName={user.name ?? user.profile?.preferredName ?? ""}
      initialTimeZone={user.timeZone || "UTC"}
    />
  );
}
