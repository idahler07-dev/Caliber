"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import * as React from "react";

import { AddRemoveButton } from "@/components/ui/add-remove-button";
import { Button } from "@/components/ui/button";
import { ArrowRight, Plus } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

import type { CollegeDetailFitProp, CollegeDetailProp } from "./college-detail-view";
import { Mark, type TileCollege } from "./college-tiles";

/** Red, amber and green only ever mean Reach, Match and Safety. */
const PILL: Record<string, { label: string; tone: string }> = {
  REACH: { label: "Reach", tone: "bg-[#48272a] text-[#ffb9ae] ring-1 ring-inset ring-[#ffb9ae]/20" },
  MATCH: { label: "Match", tone: "bg-[#453617] text-[#ffda77]" },
  SAFETY: { label: "Safety", tone: "bg-[#163c2b] text-[#8af1b6]" },
};

/** The logo on its own thick white tile. It is the only picture on the page. */
function LogoTile({ children, className }: { children: React.ReactNode; className: string }) {
  return <div className={cn("shrink-0 overflow-hidden bg-white shadow-[inset_0_-2px_4px_rgb(0_0_0/.06),0_2px_0_#ceced2,0_6px_12px_-4px_rgb(0_0_0/.4)]", className)}>{children}</div>;
}

/** The college at a glance: its name, its logo and the three facts that describe the place. */
export function CollegeHero({
  college,
  tile,
  fit,
  isSignedIn,
  onList,
  listBusy,
  applicationId,
  signInUrl,
  onToggle,
  onRequirements,
}: {
  college: CollegeDetailProp;
  tile: TileCollege["tile"];
  fit: CollegeDetailFitProp;
  isSignedIn: boolean;
  onList: boolean;
  listBusy: boolean;
  applicationId: string | null;
  signInUrl: string;
  onRequirements: () => void;
  onToggle: () => void;
}) {
  const router = useRouter();
  const [starting, setStarting] = React.useState(false);
  async function start() {
    if (listBusy || starting) return;
    setStarting(true);
    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collegeId: college.id }),
      });
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (!result.ok || !result.id) throw new Error();
      router.push(`/applications/${encodeURIComponent(result.id)}`);
    } catch {
      toast.error("Couldn’t start your application. Try again.");
      setStarting(false);
    }
  }
  const undergrads = college.undergradCount ?? college.facts?.undergradCount ?? null;
  const mark = {
    slug: college.slug,
    name: college.name,
    shortName: college.shortName,
    location: "",
    category: null,
    admitRate: null,
    tile,
  };
  const pill = fit?.category ? PILL[fit.category] : null;
  // Once the college is on the list or started, the application becomes the filled button.
  const started = applicationId || onList;
  const filled = "!border-0 !bg-white !text-[#191816] !shadow-[0_2px_3px_rgb(0_0_0/.18)] hover:!bg-white/90";
  const clear =
    "!border-0 !bg-white/5 !text-white !shadow-[inset_0_0_0_1px_rgb(255_255_255/.5)] hover:!bg-white/10 [&_svg]:!text-current";
  const facts: [string, string][] = [];
  if (college.city || college.state) facts.push([[college.city, college.state].filter(Boolean).join(", "), "Location"]);
  if (college.control) facts.push([college.control === "PUBLIC" ? "Public" : "Private", "Type"]);
  if (undergrads != null) facts.push([undergrads.toLocaleString("en-US"), "Undergrads"]);

  return (
    <section
      aria-label="At a glance"
      className="relative rounded-[24px] bg-linear-to-br from-[#28282a] to-[#141416] p-4 shadow-[inset_0_1px_0_rgb(255_255_255/.1),0_5px_14px_-9px_rgb(0_0_0/.45)] @sm:p-6 text-white @3xl:grid @3xl:grid-cols-[minmax(0,1fr)_auto_minmax(170px,22%)] @3xl:items-center @3xl:gap-7 @3xl:p-8"
    >
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-4 @3xl:block">
          <div className="min-w-0">
            {pill ? (
              <span
                className={cn(
                  "mb-2.5 inline-flex h-7 items-center rounded-full px-3 font-heading text-[14px] font-[650]",
                  pill.tone,
                )}
              >
                {pill.label}
              </span>
            ) : null}
            <h1 className="text-balance break-words font-heading text-[28px] font-bold leading-[1.1] tracking-[-0.025em] @3xl:text-[40px] @3xl:leading-[1.06]">
              {college.name}
            </h1>
          </div>
          <LogoTile className="rounded-[20px] p-2 @3xl:hidden">
            <Mark college={mark} size={56} />
          </LogoTile>
        </div>
        <div className="mt-4 flex flex-wrap gap-2 [&_svg]:!size-[18px] [&_svg]:stroke-[2.25] @3xl:mt-6 @max-[328px]:[&>button]:flex-1 @max-[328px]:[&>a]:flex-1 [&>*]:!px-3 @3xl:[&>*]:!px-5">
          {isSignedIn ? (
            <>
              <AddRemoveButton
                added={onList}
                pending={listBusy || starting}
                addLabel="Add to list"
                onAdd={onToggle}
                onRemove={onToggle}
                className={cn("!h-11 px-4 @3xl:px-5", started ? clear : filled)}
              />
              {applicationId ? (
                <Button asChild className={cn("!h-11 px-4", filled)}>
                  <Link href={`/applications/${encodeURIComponent(applicationId)}`}>
                    Open application <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              ) : onList ? (
                <Button className={cn("!h-11 px-4", filled)} disabled={listBusy || starting} loading={starting} onClick={start}>
                  Start application <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              ) : (
                <Button className={cn("!h-11 px-4", clear)} onClick={onRequirements}>
                  Requirements
                </Button>
              )}
            </>
          ) : (
            <Button asChild className={cn("!h-11 px-4 @3xl:px-5", filled)}>
              <Link href={signInUrl}>
                <Plus className="size-4" aria-hidden="true" />
                Add to list
              </Link>
            </Button>
          )}
        </div>
      </div>

      <LogoTile className="rounded-[36px] p-4 @max-3xl:hidden">
        <Mark college={mark} size={104} />
      </LogoTile>

      <dl className="mt-4 flex justify-between gap-2 border-t border-white/15 pt-3 @3xl:mt-0 @3xl:flex-col @3xl:justify-start @3xl:gap-4 @3xl:border-l @3xl:border-t-0 @3xl:py-1 @3xl:pl-6">
        {facts.map(([value, label]) => (
          <div key={label} className="flex min-w-0 flex-col-reverse justify-end">
            <dt className="mt-0.5 text-[13px] text-[#c8c8ce] @3xl:text-sm">{label}</dt>
            <dd className="font-heading text-[clamp(15px,4.5cqw,19px)] break-words font-[650] leading-[1.2] tracking-[-0.02em] @3xl:text-[22px]">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
