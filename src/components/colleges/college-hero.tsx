"use client";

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
  REACH: { label: "Reach", tone: "bg-[#d63a30] text-white" },
  MATCH: { label: "Match", tone: "bg-[#ffc233] text-[#191816]" },
  SAFETY: { label: "Safety", tone: "bg-[#2fb866] text-[#10130f]" },
};

/** The logo on its own thick white tile. It is the only picture on the page. */
function LogoTile({ children, className }: { children: React.ReactNode; className: string }) {
  return <div className={cn("shrink-0 overflow-hidden bg-white", className)}>{children}</div>;
}

/** The college at a glance: its name, its logo and the three facts that describe the place. */
export function CollegeHero({
  college,
  tile,
  fit,
  isSignedIn,
  onList,
  listBusy,
  hasApplication,
  signInUrl,
  onToggle,
}: {
  college: CollegeDetailProp;
  tile: TileCollege["tile"];
  fit: CollegeDetailFitProp;
  isSignedIn: boolean;
  onList: boolean;
  listBusy: boolean;
  hasApplication: boolean;
  signInUrl: string;
  onToggle: () => void;
}) {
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
  const started = hasApplication || onList;
  const filled = "!border-0 !bg-white !text-[#191816] !shadow-none hover:!bg-white/90";
  const clear =
    "!border-0 !bg-transparent !text-white !shadow-[inset_0_0_0_1.5px_#6b6459] hover:!bg-white/10 [&_svg]:!text-current";
  const facts: [string, string][] = [];
  if (college.city) facts.push([college.city, college.state ?? "City"]);
  if (college.control) facts.push([college.control === "PUBLIC" ? "Public" : "Private", "University"]);
  if (undergrads != null) facts.push([undergrads.toLocaleString("en-US"), "Undergrads"]);

  return (
    <section
      aria-label="At a glance"
      className="relative rounded-[24px] bg-[#1b1916] px-5 py-6 text-white @3xl:grid @3xl:grid-cols-[minmax(0,1fr)_auto_minmax(200px,250px)] @3xl:items-center @3xl:gap-10 @3xl:px-10 @3xl:py-10"
    >
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-4 @3xl:block">
          <div className="min-w-0">
            {pill ? (
              <span
                className={cn(
                  "mb-4 inline-flex h-[34px] items-center rounded-full px-4 font-heading text-[16px] font-[650]",
                  pill.tone,
                )}
              >
                {pill.label}
              </span>
            ) : null}
            <h1 className="text-balance break-words font-heading text-[28px] font-[650] leading-[1.1] tracking-[-0.025em] @3xl:text-[40px] @3xl:leading-[1.06]">
              {college.name}
            </h1>
          </div>
          <LogoTile className="rounded-[24px] shadow-[0_5px_0_#b3aa9b] @3xl:hidden">
            <Mark college={mark} size={88} />
          </LogoTile>
        </div>
        <div className="mt-6 flex flex-wrap gap-2.5">
          {isSignedIn ? (
            <>
              <AddRemoveButton
                added={onList}
                pending={listBusy}
                addLabel="Add to list"
                onAdd={onToggle}
                onRemove={onToggle}
                className={cn("!h-11 px-4 @3xl:px-5", started ? clear : filled)}
              />
              <Button asChild className={cn("!h-11 px-4 @3xl:px-5", started ? filled : clear)}>
                <Link href="/applications">
                  {hasApplication ? "Open application" : "Start application"}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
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

      <LogoTile className="rounded-[46px] shadow-[0_8px_0_#b3aa9b] @max-3xl:hidden">
        <Mark college={mark} size={172} />
      </LogoTile>

      <dl className="mt-6 flex justify-between gap-4 border-t border-[#45403a] pt-5 @3xl:mt-0 @3xl:flex-col @3xl:justify-start @3xl:gap-5 @3xl:border-l @3xl:border-t-0 @3xl:py-1 @3xl:pl-10">
        {facts.map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-[14px] font-medium text-[#d8d1c6] @3xl:text-[16px]">{label}</dt>
            <dd className="font-heading text-[20px] font-[650] leading-[1.2] tracking-[-0.02em] @3xl:text-[28px]">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
