import { ParentLinks } from "@/components/account/parent-links";
import { safeTimeZone } from "@/lib/deadlines";
import { listParentLinks, MAX_ACTIVE_PARENT_LINKS } from "@/server/parent";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Parent access" };

export default async function ParentAccessPage() {
  const user = await requireCurrentUser("/settings/parent");
  const links = await listParentLinks(user.id);
  const now = new Date();
  const date = new Intl.DateTimeFormat("en-US", {
    timeZone: safeTimeZone(user.timeZone, "UTC"), month: "short", day: "numeric", year: "numeric",
  });

  return (
    <ParentLinks
      limit={MAX_ACTIVE_PARENT_LINKS}
      links={links.map((link) => ({
        id: link.id,
        name: link.label || "Parent link",
        status: link.revokedAt ? "Revoked" : link.expiresAt <= now ? "Expired" : "Active",
        expires: date.format(link.expiresAt),
        viewed: link.lastViewedAt ? date.format(link.lastViewedAt) : null,
      }))}
    />
  );
}
