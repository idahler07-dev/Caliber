import type { Metadata } from "next";
import { RoundChecker } from "@/components/tools/round-checker";
import { ToolPage } from "@/components/tools/tool-page";
import { listCollegeRounds } from "@/server/tools";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Early Decision and Early Action conflict checker",
  description:
    "Check a plan of ED, ED2, EA, REA, SCEA and Regular Decision applications for conflicts before you apply. General rules, free, no sign-in.",
};

export default async function RoundCheckerPage() {
  const colleges = await listCollegeRounds();
  return <ToolPage>{(signedIn) => <RoundChecker isSignedIn={signedIn} colleges={colleges} />}</ToolPage>;
}
