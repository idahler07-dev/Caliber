import type { Metadata } from "next";
import { EnglishConverter } from "@/components/tools/english-converter";
import { ToolPage } from "@/components/tools/tool-page";
import { listEnglishMinimums } from "@/server/tools";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "TOEFL, IELTS and Duolingo English score converter",
  description:
    "Compare TOEFL iBT (1 to 6 and 0 to 120), IELTS and Duolingo English Test scores, using each test maker's published tables, and check US college minimums.",
};

export default async function EnglishConverterPage() {
  const colleges = await listEnglishMinimums();
  return (
    <ToolPage>
      {(signedIn, profile) => (
        <EnglishConverter
          colleges={colleges}
          isSignedIn={signedIn}
          initialTest={profile ? {
            type: profile.englishTestType,
            score: profile.englishTestScore,
            date: profile.englishTestDate?.toISOString().slice(0, 10) ?? null,
          } : null}
        />
      )}
    </ToolPage>
  );
}
