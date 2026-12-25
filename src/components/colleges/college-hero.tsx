"use client";

import Link from "next/link";
import * as React from "react";
import { AddRemoveButton } from "@/components/ui/add-remove-button";
import { Button } from "@/components/ui/button";
import { ArrowRight, Plus } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import type { CollegeDetailFitProp, CollegeDetailProp } from "./college-detail-view";
import { Fit, isDark, Mark, percent, RIM, type TileCollege } from "./college-tiles";

const share = (v: number | null) => (v == null ? null : v > 1 ? v / 100 : v);

/** Who the college is, how hard it is to get in, and the next step, in the college's own colour. */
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
  const { bg, fg } = tile;
  const open = college.facts?.openAdmission === true;
  const rate = open ? null : share(college.admitRate ?? college.facts?.admitRate ?? null);
  const undergrads = college.undergradCount ?? college.facts?.undergradCount ?? null;
  const mark = { slug: college.slug, name: college.name, shortName: college.shortName, location: "", category: null, admitRate: null, tile };

  // One filled button: add it first, then work on the application.
  const filled = "!border-0 !bg-white !text-[#191816] !shadow-none hover:!bg-white/90";
  const clear = isDark(fg)
    ? "!border-0 !bg-black/20 !text-white !shadow-[inset_0_0_0_1px_rgb(255_255_255/.32)] hover:!bg-black/30 [&_svg]:!text-current"
    : "!border-0 !bg-white/30 !text-[#191816] !shadow-[inset_0_0_0_1px_rgb(25_24_22/.22)] hover:!bg-white/50 [&_svg]:!text-current";
  const started = hasApplication || onList;

  return (
    <header
      className="relative isolate overflow-hidden rounded-[24px] p-5 @3xl:p-8"
      style={{ backgroundColor: bg, color: fg, boxShadow: RIM }}
    >
      {rate != null || open ? <Disc rate={rate} dark={!isDark(fg)} /> : null}
      <div className="relative @3xl:min-h-[264px] @3xl:pr-[360px]">
        <div className="flex flex-col items-start gap-5 @3xl:min-h-[264px] @3xl:gap-6">
          <div className="flex min-h-[112px] w-full flex-col items-start gap-4 @3xl:min-h-0 @3xl:flex-row @3xl:items-center">
            <Mark college={mark} size={64} />
            <Fit category={fit?.category ?? null} fg={fg} />
          </div>
          <div className="@3xl:mt-auto">
            <h1 className="text-[28px] leading-[1.1] font-semibold tracking-[-0.03em] text-balance @3xl:text-[40px]">{college.name}</h1>
            <p className="mt-2 text-[14px] leading-5 @3xl:text-[16px] @3xl:leading-6">
              {[
                `${college.city}, ${college.state}`,
                college.control === "PUBLIC" ? "Public" : "Private",
                undergrads ? `${undergrads.toLocaleString("en-US")} undergraduates` : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <div className="flex w-full flex-wrap gap-2 @max-3xl:order-last @max-3xl:[&>*]:flex-1">
            {isSignedIn ? (
              <AddRemoveButton
                added={onList}
                pending={listBusy}
                addLabel="Add to list"
                onAdd={onToggle}
                onRemove={onToggle}
                className={cn("!h-11 px-5", started ? clear : filled)}
              />
            ) : (
              <Button asChild className={cn("!h-11 px-5", filled)}>
                <Link href={signInUrl}>
                  <Plus className="size-4" aria-hidden="true" />
                  Add to list
                </Link>
              </Button>
            )}
            {isSignedIn ? (
              <Button asChild className={cn("!h-11 px-5", started ? filled : clear)}>
                <Link href="/applications">
                  {hasApplication ? "Open application" : "Start application"}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}

/** One flat circle, cropped by the corner, with the share of applicants admitted inside it. */
function Disc({ rate, dark }: { rate: number | null; dark: boolean }) {
  return (
    <div
      className={cn(
        "absolute -top-12 -right-12 -z-10 flex size-[204px] flex-col items-start justify-center rounded-full pt-8 pl-9 @3xl:-top-6 @3xl:-right-16 @3xl:size-[380px] @3xl:pt-0 @3xl:pl-[72px]",
        dark ? "bg-[#191816] text-white" : "bg-white text-[#191816]",
      )}
    >
      <span className="text-[44px] leading-none font-semibold tracking-[-0.05em] tabular-nums @3xl:text-[96px]">{rate == null ? "Open" : percent(rate)}</span>
      <span className="mt-1 text-[14px] leading-5 font-medium @3xl:mt-3 @3xl:text-[16px]">{rate == null ? "admission" : "get in"}</span>
    </div>
  );
}
