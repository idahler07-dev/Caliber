import { PageHeader } from "@/components/ui/layout";
import { ParentLinks } from "@/components/account/parent-links";
import { listParentLinks } from "@/server/parent";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Parent access" };

export default async function ParentAccessPage() {
  const user = await requireCurrentUser("/settings/parent");
  const links = await listParentLinks(user.id);
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Account"
        title="Parent access"
        lede="Share a read-only progress link. It expires, you can revoke it any time, and it never shows your essays or budget."
      />
      <ParentLinks links={links.map((l) => ({ id: l.id, label: l.label, expiresAt: l.expiresAt.toISOString(), revokedAt: l.revokedAt?.toISOString() ?? null, lastViewedAt: l.lastViewedAt?.toISOString() ?? null }))} />
    </div>
  );
}
