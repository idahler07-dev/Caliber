import Link from "next/link";
import { notFound } from "next/navigation";
import { ApplicationPageBody } from "@/components/applications/application-page-body";
import { ArrowLeft } from "@/components/ui/icons";
import { CollegeLogo } from "@/components/ui/data";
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
    <div className="mx-auto flex max-w-[640px] flex-col gap-4 pb-12">
      {/* on phones the top bar has the way back */}
      <Link href="/applications" className="inline-flex min-h-11 items-center gap-1 self-start text-[14px] font-medium text-ink-2 no-underline hover:text-ink max-md:hidden">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Applications
      </Link>
      <div className="flex items-center gap-3 pt-2">
        <CollegeLogo name={app.name} slug={app.slug} size={44} />
        <h1 className="min-w-0 text-[28px] leading-9 font-semibold tracking-[-.02em] text-balance text-ink">{app.name}</h1>
      </div>
      <div className="rounded-[20px] border border-line bg-surface p-4 md:p-6">
        <ApplicationPageBody app={app} />
      </div>
    </div>
  );
}
