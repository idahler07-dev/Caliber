import Link from "next/link";
import { notFound } from "next/navigation";
import { ApplicationPageBody } from "@/components/applications/application-page-body";
import { ArrowLeft } from "@/components/ui/icons";
import { safeTimeZone } from "@/lib/deadlines";
import { applicationViews } from "@/server/application-view";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Application" };

export default async function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireCurrentUser(`/applications/${id}`);
  // only this student's applications are loaded, so anyone else's id is simply not found
  const app = (await applicationViews(user.id, safeTimeZone(user.timeZone, "UTC"), new Date())).find((a) => a.id === id);
  if (!app) notFound();

  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-2 pt-2 pb-8">
      {/* on phones the top bar has the way back */}
      <Link href="/applications" className="inline-flex min-h-11 items-center gap-1 self-start text-[14px] font-medium text-ink-2 no-underline hover:text-ink max-md:hidden">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Applications
      </Link>
      <ApplicationPageBody app={app} />
    </div>
  );
}
