import type { Metadata } from "next";
import { FreeCheck } from "@/components/sat/free-check";
import { ToolPage } from "@/components/tools/tool-page";
import { DIAGNOSTIC_MINUTES, DIAGNOSTIC_QUESTIONS } from "@/lib/sat/diagnostic";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Free SAT check: see your score range in ${DIAGNOSTIC_MINUTES} minutes`,
  description:
    "A free, no-sign-in digital SAT check: 24 questions across all eight domains, a score range for Reading and Writing and Math, and the domains to practice first.",
};

export default function FreeSatTestPage() {
  return (
    <ToolPage>
      {(signedIn) => <FreeCheck signedIn={signedIn} count={DIAGNOSTIC_QUESTIONS} minutes={DIAGNOSTIC_MINUTES} />}
    </ToolPage>
  );
}
