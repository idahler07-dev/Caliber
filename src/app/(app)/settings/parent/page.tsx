import { ParentLinks } from "@/components/account/parent-links";
import { listParentLinks } from "@/server/parent";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Parent access" };

export default async function ParentAccessPage() {
  const user = await requireCurrentUser("/settings/parent");
  const links = await listParentLinks(user.id);
  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-2">A read-only progress link. Never shows essays or budget.</p>
      <ParentLinks links={links.map((l) => ({ id: l.id, label: l.label, expiresAt: l.expiresAt.toISOString(), revokedAt: l.revokedAt?.toISOString() ?? null, lastViewedAt: l.lastViewedAt?.toISOString() ?? null }))} />
    </div>
  );
}
