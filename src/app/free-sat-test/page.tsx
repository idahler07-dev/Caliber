import type { Metadata } from "next";
import { FreeCheck } from "@/components/sat/free-check";
import { ToolPage } from "@/components/tools/tool-page";
import { DIAGNOSTIC_MINUTES, DIAGNOSTIC_PER_SKILL } from "@/server/sat-diagnostic";
import { SKILLS } from "@/lib/sat/skills";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Free SAT check: see your score range in 25 minutes",
  description:
    "A free, no-sign-in digital SAT check: 24 questions across all eight domains, a score range for Reading and Writing and Math, and the domains to practice first.",
};

export default function FreeSatTestPage() {
  return (
    <ToolPage>
      {(signedIn) => <FreeCheck signedIn={signedIn} count={SKILLS.length * DIAGNOSTIC_PER_SKILL} minutes={DIAGNOSTIC_MINUTES} />}
    </ToolPage>
  );
}
