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
  const facts: [string, string][] = [];
  if (college.city || college.state) facts.push([[college.city, college.state].filter(Boolean).join(", "), "Location"]);
  if (college.control) facts.push([college.control === "PUBLIC" ? "Public" : "Private", "Type"]);
  if (undergrads != null) facts.push([undergrads.toLocaleString("en-US"), "Undergrads"]);

  return (
    <section
      aria-label="At a glance"
      className="relative rounded-[24px] bg-[#1c1c1e] p-4 @sm:p-6 text-white @3xl:grid @3xl:grid-cols-[auto_minmax(0,1fr)_minmax(170px,22%)] @3xl:items-center @3xl:gap-7 @3xl:p-8"
    >
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-4 @3xl:block">
          <div className="min-w-0">
            {fitLabel ? (
              <p className="mb-2 text-sm font-semibold tracking-wide text-[#dedee6]">{fitLabel}</p>
            ) : null}
            <h1 className="text-balance break-words font-heading text-[clamp(23px,calc(14cqw_-_16px),28px)] font-[610] leading-[1.12] tracking-[-0.04em] @3xl:text-[40px] @3xl:leading-[1.06]">
              {college.name}
            </h1>
          </div>
          <LogoTile className="rounded-[20px] p-2 @3xl:hidden">
            <Mark college={mark} size={56} />
          </LogoTile>
        </div>
        <div className="mt-5 flex flex-wrap gap-x-3 gap-y-2.5 [&_svg]:!size-[20px] [&_svg]:stroke-[2.7] @3xl:mt-6 @max-[328px]:[&>button]:flex-1 @max-[328px]:[&>a]:flex-1 [&>*]:!px-3 @3xl:[&>*]:!px-5">
          {isSignedIn ? (
            <>
              <AddRemoveButton
                added={onList}
                pending={listBusy || starting}
                addLabel="Add to list"
                onAdd={onToggle}
                onRemove={onToggle}
                className={cn("!h-11 px-4 @3xl:px-5", started ? clear : filled, onList && "min-w-[114px] @3xl:min-w-[130px]")}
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
          {website ? (
            <Button asChild className={cn("!h-11 px-4", clear)}>
              <a href={website} target="_blank" rel="noopener noreferrer">
                Website <ExternalLink aria-hidden="true" className="size-4" />
              </a>
            </Button>
          ) : null}
        </div>
      </div>

      <LogoTile className="order-first rounded-[30px] p-4 @max-3xl:hidden">
        <Mark college={mark} size={90} />
      </LogoTile>

      <dl className="mt-5 flex justify-between gap-2 border-t border-white/15 pt-4 @3xl:border-white/15 @3xl:mt-0 @3xl:flex-col @3xl:justify-start @3xl:gap-3 @3xl:border-l @3xl:border-t-0 @3xl:py-1 @3xl:pl-6">
        {facts.map(([value, label]) => (
          <div key={label} className={cn("flex min-w-0 flex-col-reverse", label !== "Location" && "shrink-0")}>
            <dt className="mt-0.5 text-[13px] text-[#c8c8ce] @3xl:text-sm">{label}</dt>
            <dd className="font-heading text-[clamp(15px,4.5cqw,19px)] text-balance break-words font-[620] leading-[1.2] tracking-[-0.02em] @3xl:text-[19px]">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
