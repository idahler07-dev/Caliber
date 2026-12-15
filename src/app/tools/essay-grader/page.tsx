import type { Metadata } from "next";
import { EssayGrader } from "@/components/tools/essay-grader";
import { ToolPage } from "@/components/tools/tool-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "College essay rubric grader",
  description:
    "Score a college essay draft from 0 to 100 on prompt fit, detail, reflection, structure, voice and polish. Feedback only: it never writes or rewrites your essay.",
};

export default function EssayGraderPage() {
  return <ToolPage>{(signedIn) => <EssayGrader isSignedIn={signedIn} />}</ToolPage>;
}
