"use client";

import { LandingNav } from "@/components/landing3/nav";
import { PUBLIC_WRAP } from "@/lib/public-wrap";

/*
 * Public pages (SAT prep, tools, Explore, college pages, legal) use the landing's
 * header, so the site has one nav, one Free tools menu and one button shape.
 * Search stays here because these pages are where people look things up.
 */
export function PublicHeader() {
  return <LandingNav search inner={PUBLIC_WRAP} />;
}
