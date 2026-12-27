import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { evaluateCollegeFit } from "@/lib/admissions/suggestions";
import { onboardingCompleteSchema } from "@/server/onboarding";
import { requireApiUserId } from "@/server/session";

// Evaluate the current answers without finishing onboarding or saving a list.
export async function POST(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const answers = onboardingCompleteSchema.safeParse(await request.json().catch(() => null));
  if (!answers.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const { satStatus, satTakenScore, budgetBand, intendedMajor, country } = answers.data;
  const major = /^(undecided|not sure yet)$/i.test(intendedMajor ?? "") ? undefined : intendedMajor;
  const sat = satStatus === "TAKEN" ? satTakenScore : null;
  const student = { country, satScore: sat, budgetBand, intendedMajor: major };
  const schools = await prisma.college.findMany({
    where: {
      currentlyOperating: true,
      isSample: false,
      predominantDegree: "BACHELOR",
      distanceOnly: false,
      forProfit: false,
      intlPercent: { gt: 0 },
      NOT: { slug: { startsWith: "united-states-", endsWith: "-academy" } },
    },
    orderBy: [{ undergradCount: { sort: "desc", nulls: "last" } }, { slug: "asc" }],
    select: {
      id: true,
      slug: true,
      name: true,
      city: true,
      state: true,
      region: true,
      control: true,
      setting: true,
      size: true,
      admitRate: true,
      openAdmission: true,
      sat25: true,
      sat75: true,
      testPolicy: true,
      popularMajors: true,
      costOfAttendance: true,
      tuitionInState: true,
      tuition: true,
      roomBoardOnCampus: true,
      booksSupplies: true,
      aid: {
        select: {
          intlAidPolicy: true,
          meetsFullNeedIntl: true,
          meritAidIntl: true,
          isfaaAccepted: true,
          avgIntlAwardUsd: true,
        },
      },
    },
  });
  const hasBudget = budgetBand && budgetBand !== "PREFER_NOT_TO_SAY";
  const ranked = schools
    .map((school) => {
      const fit = evaluateCollegeFit(student, { ...school, tuitionOutOfState: school.tuition });
      const { name, slug, city, state, sat25, sat75, testPolicy } = school;
      const subject = major && school.popularMajors.find((m) => m.toLowerCase() === major.toLowerCase());
      const inRange = sat && testPolicy !== "TEST_BLIND" && sat25 && sat75 && sat >= sat25 && sat <= sat75;
      const reason = subject
        ? "Popular major · " + subject
        : inRange
          ? "Middle 50% SAT · " + sat25 + "–" + sat75
          : hasBudget && school.aid?.meritAidIntl
            ? "International merit aid available"
            : city + ", " + state;
      return {
        row: { name, slug, reason },
        score: fit.fitScore ?? 0,
        category: fit.category,
        evidence: reason !== city + ", " + state,
        stretch: Boolean(hasBudget && fit.affordabilityRisk === "BUDGET_STRETCH"),
      };
    })
    .sort(
      (a, b) =>
        Number(a.stretch) - Number(b.stretch) || Number(b.evidence) - Number(a.evidence) || b.score - a.score,
    );

  // Include different admissions categories when enough data exists.
  // Avoid attaching a personal odds label to a student with skipped answers.
  const picks = new Set<(typeof ranked)[number]>();
  if (sat) {
    for (const category of ["MATCH", "SAFETY", "REACH"]) {
      const candidate = ranked.find((item) => item.category === category && item.evidence && !item.stretch);
      if (candidate) picks.add(candidate);
    }
  }
  for (const candidate of ranked) {
    if (picks.size === 3) break;
    picks.add(candidate);
  }
  return NextResponse.json({ colleges: Array.from(picks, (item) => item.row) });
}
