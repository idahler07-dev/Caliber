import { LandingFooter } from "@/components/landing3/sections";
import { PUBLIC_WRAP } from "@/lib/public-wrap";
import { en } from "@/messages/en";

/* Public pages use the landing's footer; their bottom line keeps the trademark note, since these pages name the SAT and show college logos. */
export function PublicFooter({ disclaimerInContent = false }: { disclaimerInContent?: boolean } = {}) {
  const notice = disclaimerInContent ? "" : en.brand.collegeBoardDisclaimer + " ";
  return (
    <LandingFooter
      inner={PUBLIC_WRAP}
      compactMobile
      note={`${notice}College and test names and logos belong to their owners, who are not affiliated with Caliber. © 2026 ${en.brand.name}.`}
    />
  );
}
