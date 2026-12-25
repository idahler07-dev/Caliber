"use client";

import Link from "next/link";
import * as React from "react";
import { AddRemoveButton } from "@/components/ui/add-remove-button";
import { Button } from "@/components/ui/button";
import { ArrowRight, Plus } from "@/components/ui/icons";
import { useReducedMotion } from "@/components/ui/use-reduced-motion";
import { cn } from "@/lib/utils";
import type { CollegeDetailFitProp, CollegeDetailProp } from "./college-detail-view";
import { Dots, Fit, isDark, Mark, Panes, percent, RIM, surface, type TileCollege } from "./college-tiles";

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
  const reduced = useReducedMotion();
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

  const lean = (e: React.PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--px", String(((e.clientX - r.left) / r.width) * 2 - 1));
    e.currentTarget.style.setProperty("--py", String(((e.clientY - r.top) / r.height) * 2 - 1));
  };

  return (
    <header
      onPointerMove={lean}
      className="relative isolate overflow-hidden rounded-[24px] p-5 @3xl:p-8"
      style={{ ...surface(bg, fg), boxShadow: RIM }}
    >
      <Panes fg={fg} />
      <div className="relative grid grid-cols-[minmax(0,1fr)] gap-7 @3xl:min-h-[264px] @3xl:grid-cols-[minmax(0,1fr)_320px] @3xl:gap-14">
        <div className="flex flex-col items-start gap-5 @3xl:gap-6">
          <div className="flex w-full items-start justify-between gap-4">
            <Mark college={mark} size={64} />
            <span className="@3xl:hidden">
              <Fit category={fit?.category ?? null} fg={fg} />
            </span>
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

        {rate != null || open ? (
          <div className="flex flex-col gap-4 @max-3xl:order-first @max-3xl:hidden">
            <span className="self-end">
              <Fit category={fit?.category ?? null} fg={fg} />
            </span>
            <Rate rate={rate} className="mt-auto" />
            {rate != null ? <Dots rate={rate} total={100} rows={5} size={9} reduced={reduced} /> : null}
          </div>
        ) : null}

        {rate != null || open ? (
          <div className="-mt-1 flex items-center gap-5 @3xl:hidden">
            <Rate rate={rate} small />
            {rate != null ? <Dots rate={rate} total={100} rows={5} size={6} reduced={reduced} className="min-w-0 flex-1" /> : null}
          </div>
        ) : null}
      </div>
    </header>
  );
}

function Rate({ rate, small, className }: { rate: number | null; small?: boolean; className?: string }) {
  if (rate == null) return <p className={cn("text-[20px] leading-7 font-semibold", className)}>Open admission</p>;
  return (
    <p className={cn("flex items-baseline gap-2 whitespace-nowrap", className)}>
      <span className={cn("leading-none font-semibold tracking-[-0.045em] tabular-nums", small ? "text-[40px]" : "text-[68px]")}>{percent(rate)}</span>
      <span className={cn("font-medium", small ? "text-[14px]" : "text-[16px]")}>get in</span>
    </p>
  );
}
