"use client";

import styles from "./college-controls.module.css";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import * as React from "react";

import { AddRemoveButton } from "@/components/ui/add-remove-button";
import { Button } from "@/components/ui/button";
import { ArrowRight, ExternalLink, Plus } from "./college-icons";
import { cn } from "@/lib/utils";

import type { CollegeDetailFitProp, CollegeDetailProp } from "./college-detail-view";
import { Mark, type TileCollege } from "./college-tiles";

const FIT_LABEL: Record<string, string> = { REACH: "Reach", MATCH: "Match", SAFETY: "Safety" };

/** The logo on its own thick white tile. Keep the school mark separate from the surrounding text. */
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
  const website = college.websiteUrl ?? college.facts?.websiteUrl;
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
  const fitLabel = fit?.category ? FIT_LABEL[fit.category] : null;
  // Once the college is on the list or started, the application becomes the filled button.
  const started = applicationId || onList;
  const filled = styles.key;
  const clear = cn(styles.key, styles.secondary);
  const location = [college.city, college.state].filter(Boolean).join(", ");
  const type = college.control ? (college.control === "PUBLIC" ? "Public" : "Private") : null;
  const enrollment = undergrads != null ? `${undergrads.toLocaleString("en-US")} undergrads` : null;
  const details = [type, enrollment].filter(Boolean).join(" · ");

  return (
    <section
      aria-label="At a glance"
      className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-5 rounded-[24px] bg-[#1c1c1e] p-5 text-white @max-[320px]:gap-x-3 @max-[320px]:p-4 @3xl:grid-cols-[auto_minmax(0,1fr)_auto] @3xl:gap-6 @3xl:p-8"
    >
      <LogoTile className="rounded-[17px] p-2 @3xl:hidden">
        <Mark college={mark} size={48} />
      </LogoTile>
      <LogoTile className="rounded-[25px] p-3 @max-3xl:hidden">
        <Mark college={mark} size={78} />
      </LogoTile>
      <div className="min-w-0">
        {fitLabel ? <p className="mb-1 text-sm font-semibold text-[#ffd0ab]">{fitLabel}</p> : null}
        <h1 className="text-balance font-heading text-[clamp(21px,6.7cqw,30px)] font-[650] leading-[1.1] tracking-[-0.035em] [overflow-wrap:anywhere] @3xl:text-[clamp(30px,3.6cqw,40px)]">
          {isSignedIn && website ? (
            <a href={website} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4">
              {college.name}{"\u202f"}<ExternalLink aria-hidden="true" className="inline-block size-[0.55em] align-middle text-[#d5d5db]" />
              <span className="sr-only"> website</span>
            </a>
          ) : college.name}
        </h1>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 text-sm leading-5 text-[#d5d5db] @max-[320px]:text-[13px] @3xl:text-base">
          {location && <span className="break-words">{location}</span>}
          {details && <span className="basis-full @lg:basis-auto">{location && <span aria-hidden="true" className="mr-2 hidden @lg:inline">·</span>}{details}</span>}
        </div>
      </div>
      <div className="col-span-full flex flex-wrap items-center gap-2 @lg:gap-3 @max-[355px]:[&>*]:!px-2.5 @max-[355px]:[&>*]:!text-sm [&_svg]:!size-[18px] @3xl:col-span-1 @3xl:justify-end">
        {isSignedIn ? (
          <>
            <AddRemoveButton
              added={onList}
              pending={listBusy || starting}
              addLabel="Add to list"
              onAdd={onToggle}
              onRemove={onToggle}
              className={cn("!h-11 px-4 @3xl:px-5", started ? clear : filled, onList && "min-w-[94px] @3xl:min-w-[114px]")}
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
        {!isSignedIn && website && (
          <a
            href={website}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="College website"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-medium text-white hover:bg-white/10"
          >
            Website <ExternalLink aria-hidden="true" />
          </a>
        )}
      </div>
    </section>
  );
}
