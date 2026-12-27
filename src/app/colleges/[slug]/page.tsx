import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatInTimeZone } from "date-fns-tz";
import { AppShell } from "@/components/app-shell";
import {
  CollegeDetailView,
  type CollegeDetailFitProp,
  type CollegeDetailProp,
} from "@/components/colleges/college-detail-view";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { profileStrength } from "@/server/profile-strength";
import { collegeFit } from "@/server/college-fit";
import { daysLeft, isPassed, resolveRoundDeadline, safeTimeZone, urgency } from "@/lib/deadlines";
import { prisma } from "@/lib/db";
import { resolveActiveTier } from "@/lib/tier";
import { getCollegeDetailBySlug } from "@/server/colleges";
import { getCurrentUser } from "@/server/session";
import { collegeFactsFromRow } from "@/server/college-facts";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getCollegeDetailBySlug(slug);
  if (!detail) {
    notFound();
  }
  const { college } = detail;
  const admitText =
    college.openAdmission === true
      ? "open admission"
      : college.admitRate !== null
        ? `${Math.round(college.admitRate * 100)}% admit rate`
        : "US university";
  const aidText = college.aid?.meetsFullNeedIntl
    ? "meets full international need"
    : college.aid?.isfaaAccepted
      ? "accepts ISFAA"
      : "international aid details";

  return {
    title: `${college.name} — Admissions, International Aid & SAT Fit`,
    description: `${college.name} (${college.city}, ${college.state}): ${admitText}, ${aidText}, SAT middle 50%, deadlines, and verified sources.`,
  };
}

export default async function CollegeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [detail, user] = await Promise.all([
    getCollegeDetailBySlug(slug),
    getCurrentUser(),
  ]);

  if (!detail) {
    notFound();
  }

  const { college, anonymizedOutcomes } = detail;
  const studentTimeZone = safeTimeZone(user?.timeZone, "UTC");
  const now = new Date();
  const isSignedInOnboarded = Boolean(
    user && user.ageConfirmedAt && user.onboardedAt,
  );

  let initiallyOnList = false;
  let applicationId: string | null = null;
  let roundId: string | null = null;
  let fitProp: CollegeDetailFitProp = null;

  if (user) {
    const [listEntry, application] = await Promise.all([
      prisma.listEntry.findUnique({
        where: {
          userId_collegeId: { userId: user.id, collegeId: college.id },
        },
        select: { id: true, roundId: true },
      }),
      prisma.application.findUnique({
        where: {
          userId_collegeId: { userId: user.id, collegeId: college.id },
        },
        select: { id: true },
      }),
    ]);

    initiallyOnList = Boolean(listEntry);
    applicationId = application?.id ?? null;
    roundId = listEntry?.roundId ?? null;

    if (isSignedInOnboarded) {
      const detailed = collegeFit(user, college);

      fitProp = {
        category: detailed.category,
        fitScore: detailed.fitScore,
        affordabilityRisk: detailed.affordabilityRisk,
        signalsCompared: detailed.signalsCompared,
        reason: detailed.reason,
        basis: detailed.basis,
        prompt: detailed.prompt,
        parts: detailed.parts,
        whatWouldChange: detailed.whatWouldChange,
      };
    }
  }

  const serialized: CollegeDetailProp = {
    id: college.id,
    slug: college.slug,
    name: college.name,
    shortName: college.shortName,
    city: college.city,
    state: college.state,
    region: college.region,
    control: college.control,
    setting: college.setting,
    size: college.size,
    undergradCount: college.undergradCount,
    admitRate: college.admitRate,
    sat25: college.sat25,
    sat75: college.sat75,
    gpaAvg: college.gpaAvg,
    costOfAttendance: college.costOfAttendance,
    tuition: college.tuition,
    roomBoardOnCampus: college.roomBoardOnCampus,
    booksSupplies: college.booksSupplies,
    intlPercent: college.intlPercent,
    retentionRate: college.retentionRate,
    graduationRate: college.graduationRate,
    testPolicy: college.testPolicy,
    popularMajors: college.popularMajors,
    websiteUrl: college.websiteUrl,
    facts: collegeFactsFromRow(college),
    aid: college.aid
      ? {
          intlAidPolicy: college.aid.intlAidPolicy,
          meetsFullNeedIntl: college.aid.meetsFullNeedIntl,
          meritAidIntl: college.aid.meritAidIntl,
          isfaaAccepted: college.aid.isfaaAccepted,
          cssProfileRequired: college.aid.cssProfileRequired,
          cssFeeWaiverAvailable: college.aid.cssFeeWaiverAvailable,
          intlRecipientsCount: college.aid.intlRecipientsCount,
          avgIntlAwardUsd: college.aid.avgIntlAwardUsd,
          aidDeadlineNote: college.aid.aidDeadlineNote,
          netPriceCalcUrl: college.aid.netPriceCalcUrl,
        }
      : null,
    requirements: college.requirements
      ? {
          platform: college.requirements.platform,
          commonAppRequired: college.requirements.commonAppRequired,
          supplementCount: college.requirements.supplementCount,
          recCount: college.requirements.recCount,
          interviewPolicy: college.requirements.interviewPolicy,
          englishMinIelts: college.requirements.englishMinIelts,
          englishMinToefl: college.requirements.englishMinToefl,
          englishMinDet: college.requirements.englishMinDet,
          englishWaiverAvailable: college.requirements.englishWaiverAvailable,
          appFeeUsd: college.requirements.appFeeUsd,
          feeWaiverAvailable: college.requirements.feeWaiverAvailable,
          notes: college.requirements.notes,
        }
      : null,
    rounds: college.rounds.map((r) => {
      const resolved = resolveRoundDeadline(
        r.deadlineAt,
        r.timeRule,
        r.collegeTimeZone,
        studentTimeZone,
      );
      const dLeft = daysLeft(resolved.at, now, studentTimeZone);
      return {
        id: r.id,
        name: r.name,
        roundType: r.roundType,
        isBinding: r.isBinding,
        isRestrictive: r.isRestrictive,
        deadlineDisplay: resolved.display,
        dateLabel: formatInTimeZone(resolved.at, user ? studentTimeZone : resolved.effectiveTimeZone, "MMM d"),
        passed: isPassed(r.deadlineAt, r.timeRule, r.collegeTimeZone, studentTimeZone, now),
        daysLeft: dLeft,
        urgency: urgency(dLeft),
      };
    }),
    sources: college.dataSources.map((s) => ({
      id: s.id,
      category: s.category,
      sourceName: s.sourceName,
      sourceUrl: s.sourceUrl,
      checkedDateLabel: formatInTimeZone(s.checkedAt, "UTC", "yyyy-MM-dd"),
      notes: s.notes,
    })),
    anonymizedOutcomes,
  };

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    name: college.name,
    url: college.websiteUrl ?? undefined,
    address: {
      "@type": "PostalAddress",
      addressLocality: college.city,
      addressRegion: college.state,
      addressCountry: "US",
    },
  }).replace(/</g, "\\u003c");

  const content = (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <CollegeDetailView
        college={serialized}
        fit={fitProp}
        isSignedIn={Boolean(user)}
        initiallyOnList={initiallyOnList}
        applicationId={applicationId}
        initialRound={roundId}
        inShell={isSignedInOnboarded}
        studentMajor={user?.profile?.intendedMajor ?? null}
        studentSat={user?.profile?.satTakenScore ?? null}

      />
    </>
  );

  if (isSignedInOnboarded && user) {

    return (
      <AppShell
        user={{
          name: user.profile?.preferredName ?? user.name ?? "Student",
          email: user.email,
          tier: resolveActiveTier(user.subscription),
          profilePercent: await profileStrength(user),
        }}
      >
        {content}
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20 text-ink md:pb-0">
      <PublicHeader />
      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">{content}</main>
      <PublicFooter />
    </div>
  );
}
