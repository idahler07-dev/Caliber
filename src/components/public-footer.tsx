import { LandingFooter } from "@/components/landing3/sections";
import { PUBLIC_WRAP } from "@/lib/public-wrap";
import { en } from "@/messages/en";

/* Public pages use the landing's footer; their bottom line keeps the trademark note, since these pages name the SAT and show college logos. */
export function PublicFooter() {
  return (
    <LandingFooter
      inner={PUBLIC_WRAP}
      note={`${en.brand.collegeBoardDisclaimer} College and test names and logos belong to their owners, who are not affiliated with Caliber. © 2026 ${en.brand.name}.`}
    />
  );
}
