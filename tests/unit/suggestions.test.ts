import { describe, expect, it } from "vitest";
import {
  evaluateCollegeFit,
  suggestColleges,
  type CollegeFitInput,
  type StudentFitInput,
} from "@/lib/admissions/suggestions";

function makeCollege(overrides: Partial<CollegeFitInput> = {}): CollegeFitInput {
  return {
    id: overrides.id ?? "c1",
    slug: overrides.slug ?? "sample-college",
    name: overrides.name ?? "Sample University",
    shortName: overrides.shortName ?? "Sample",
    city: overrides.city ?? "Boston",
    state: overrides.state ?? "MA",
    region: overrides.region ?? "Northeast",
    control: overrides.control ?? "PRIVATE",
    setting: overrides.setting ?? "URBAN",
    size: overrides.size ?? "MEDIUM",
    admitRate: overrides.admitRate === undefined ? 0.35 : overrides.admitRate,
    openAdmission: overrides.openAdmission,
    sat25: overrides.sat25 === undefined ? 1250 : overrides.sat25,
    sat75: overrides.sat75 === undefined ? 1420 : overrides.sat75,
    gpaAvg: overrides.gpaAvg ?? 3.7,
    costOfAttendance: overrides.costOfAttendance ?? 75000,
    tuitionInState: overrides.tuitionInState,
    tuitionOutOfState: overrides.tuitionOutOfState,
    roomBoardOnCampus: overrides.roomBoardOnCampus,
    booksSupplies: overrides.booksSupplies,
    testPolicy: overrides.testPolicy ?? "TEST_OPTIONAL",
    popularMajors: overrides.popularMajors ?? ["Computer Science", "Economics"],
    aid: overrides.aid ?? {
      intlAidPolicy: "NEED_BLIND",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: true,
      avgIntlAwardUsd: 60000,
    },
  };
}

describe("Plan v2 fit engine (evaluateCollegeFit & suggestColleges)", () => {
  it("always classifies <15% admit rate colleges as REACH even with 1600 SAT", () => {
    const student: StudentFitInput = {
      satScore: 1600,
      gpaNormalized4: 4.0,
      country: "India",
      budgetBand: "FULL_PAY",
      intendedMajor: "Computer Science",
    };
    const mit = makeCollege({
      id: "mit",
      admitRate: 0.045,
      sat25: 1520,
      sat75: 1570,
    });
    const fit = evaluateCollegeFit(student, mit);
    expect(fit.category).toBe("REACH");
  });

  it("closes the 15-50% admit-rate gap: above mid-50% with 15-50% admit rate is MATCH, never auto-SAFETY", () => {
    const student: StudentFitInput = {
      satScore: 1550,
      gpaNormalized4: 3.95,
      country: "Brazil",
      budgetBand: "FULL_PAY",
      intendedMajor: "Computer Science",
    };
    const selective = makeCollege({
      id: "rochester",
      admitRate: 0.36,
      sat25: 1370,
      sat75: 1510,
      aid: {
        intlAidPolicy: "NEED_BLIND",
        meetsFullNeedIntl: true,
        meritAidIntl: true,
        isfaaAccepted: true,
        avgIntlAwardUsd: 45000,
      },
    });
    const fit = evaluateCollegeFit(student, selective);
    expect(fit.category).toBe("MATCH");
  });

  it("assigns SAFETY when above mid-50%, >50% admit rate, and no need-aware aid penalty", () => {
    const student: StudentFitInput = {
      satScore: 1500,
      gpaNormalized4: 3.9,
      country: "Germany",
      budgetBand: "FULL_PAY",
      intendedMajor: "Economics",
    };
    const accessible = makeCollege({
      id: "depauw",
      admitRate: 0.56,
      sat25: 1170,
      sat75: 1360,
      costOfAttendance: 75000,
      aid: {
        intlAidPolicy: "NEED_AWARE",
        meetsFullNeedIntl: false,
        meritAidIntl: true,
        isfaaAccepted: true,
        avgIntlAwardUsd: 43000,
      },
    });
    const fit = evaluateCollegeFit(student, accessible);
    expect(fit.category).toBe("SAFETY");
    expect(fit.needAwareBumped).toBe(false);
    expect(fit.affordabilityRisk).toBe("LIKELY_AFFORDABLE");
  });

  it("applies the need-aware international tier bump when budget < 50% of COA", () => {
    const needyStudent: StudentFitInput = {
      satScore: 1500,
      gpaNormalized4: 3.9,
      country: "Nigeria",
      budgetBand: "UNDER_10K",
      intendedMajor: "Computer Science",
    };

    // Would be SAFETY on SAT + 56% admit rate, bumps to MATCH because NEED_AWARE + budget < 50% COA
    const needAwareSafety = makeCollege({
      id: "need-aware-56",
      admitRate: 0.56,
      sat25: 1170,
      sat75: 1360,
      costOfAttendance: 75200,
      aid: {
        intlAidPolicy: "NEED_AWARE",
        meetsFullNeedIntl: false,
        meritAidIntl: true,
        isfaaAccepted: true,
        avgIntlAwardUsd: 43100,
      },
    });
    const bumpedToMatch = evaluateCollegeFit(needyStudent, needAwareSafety);
    expect(bumpedToMatch.needAwareBumped).toBe(true);
    expect(bumpedToMatch.category).toBe("MATCH");

    // Would be MATCH on 36% admit rate + inside/above mid-50%, bumps to REACH because NEED_AWARE
    const needAwareMatch = makeCollege({
      id: "need-aware-36",
      admitRate: 0.36,
      sat25: 1370,
      sat75: 1510,
      costOfAttendance: 89800,
      aid: {
        intlAidPolicy: "NEED_AWARE",
        meetsFullNeedIntl: true,
        meritAidIntl: true,
        isfaaAccepted: true,
        avgIntlAwardUsd: 42800,
      },
    });
    const bumpedToReach = evaluateCollegeFit(needyStudent, needAwareMatch);
    expect(bumpedToReach.needAwareBumped).toBe(true);
    expect(bumpedToReach.category).toBe("REACH");
    expect(bumpedToReach.affordabilityRisk).toBe("DEPENDS_ON_FULL_AID");
  });

  it("assigns correct pre-apply AffordabilityRisk badges across aid models", () => {
    const lowBudget: StudentFitInput = {
      satScore: 1450,
      country: "Pakistan",
      budgetBand: "BAND_10K_20K",
    };

    const needBlindFull = makeCollege({
      id: "nb",
      costOfAttendance: 88000,
      aid: {
        intlAidPolicy: "NEED_BLIND",
        meetsFullNeedIntl: true,
        meritAidIntl: false,
        isfaaAccepted: true,
        avgIntlAwardUsd: 74000,
      },
    });
    expect(evaluateCollegeFit(lowBudget, needBlindFull).affordabilityRisk).toBe(
      "LIKELY_AFFORDABLE",
    );

    const needAwareFull = makeCollege({
      id: "na",
      costOfAttendance: 86000,
      aid: {
        intlAidPolicy: "NEED_AWARE",
        meetsFullNeedIntl: true,
        meritAidIntl: false,
        isfaaAccepted: true,
        avgIntlAwardUsd: 60000,
      },
    });
    expect(evaluateCollegeFit(lowBudget, needAwareFull).affordabilityRisk).toBe(
      "DEPENDS_ON_FULL_AID",
    );

    const noAidPublic = makeCollege({
      id: "none",
      costOfAttendance: 59000,
      aid: {
        intlAidPolicy: "NONE",
        meetsFullNeedIntl: false,
        meritAidIntl: false,
        isfaaAccepted: false,
        avgIntlAwardUsd: null,
      },
    });
    expect(evaluateCollegeFit(lowBudget, noAidPublic).affordabilityRisk).toBe(
      "BUDGET_STRETCH",
    );
  });

  it("suggests 9 balanced colleges across Reach, Match, and Safety", () => {
    const colleges: CollegeFitInput[] = [
      // 4 Reaches
      makeCollege({ id: "r1", admitRate: 0.05, sat25: 1500, sat75: 1570 }),
      makeCollege({ id: "r2", admitRate: 0.08, sat25: 1480, sat75: 1550 }),
      makeCollege({ id: "r3", admitRate: 0.11, sat25: 1440, sat75: 1530 }),
      makeCollege({ id: "r4", admitRate: 0.12, sat25: 1430, sat75: 1520 }),
      // 4 Matches
      makeCollege({ id: "m1", admitRate: 0.28, sat25: 1320, sat75: 1460 }),
      makeCollege({ id: "m2", admitRate: 0.35, sat25: 1300, sat75: 1450 }),
      makeCollege({ id: "m3", admitRate: 0.42, sat25: 1290, sat75: 1440 }),
      makeCollege({ id: "m4", admitRate: 0.45, sat25: 1280, sat75: 1430 }),
      // 4 Safeties
      makeCollege({ id: "s1", admitRate: 0.65, sat25: 1120, sat75: 1310 }),
      makeCollege({ id: "s2", admitRate: 0.72, sat25: 1100, sat75: 1300 }),
      makeCollege({ id: "s3", admitRate: 0.8, sat25: 1090, sat75: 1290 }),
      makeCollege({ id: "s4", admitRate: 0.85, sat25: 1080, sat75: 1280 }),
    ];

    const student: StudentFitInput = {
      satScore: 1380,
      gpaNormalized4: 3.85,
      country: "Vietnam",
      budgetBand: "FULL_PAY",
      intendedMajor: "Computer Science",
    };

    const suggested = suggestColleges(student, colleges, 9);
    expect(suggested).toHaveLength(9);
    expect(suggested.filter((x) => x.fit.category === "REACH")).toHaveLength(3);
    expect(suggested.filter((x) => x.fit.category === "MATCH")).toHaveLength(3);
    expect(suggested.filter((x) => x.fit.category === "SAFETY")).toHaveLength(3);
  });

  it("uses exact budgetUsd instead of budgetBand ceiling and adjusts public out-of-state COA", () => {
    const pub = makeCollege({
      id: "pub-oos",
      control: "PUBLIC",
      admitRate: 0.65,
      sat25: 1150,
      sat75: 1320,
      costOfAttendance: 35000, // in-state
      tuitionInState: 15000,
      tuitionOutOfState: 45000, // OOS COA = 65000
      aid: {
        intlAidPolicy: "NONE",
        meetsFullNeedIntl: false,
        meritAidIntl: false,
        isfaaAccepted: false,
        avgIntlAwardUsd: null,
      },
    });
    // Exact budgetUsd of 36000 covers in-state 35000, NOT out-of-state 65000.
    const fit = evaluateCollegeFit(
      { satScore: 1450, country: "India", budgetBand: "BAND_35K_55K", budgetUsd: 36000 },
      pub,
    );
    expect(fit.affordabilityRisk).toBe("BUDGET_STRETCH");

    // Exact budgetUsd of 70000 inside FULL_PAY covers OOS 65000.
    const affordable = evaluateCollegeFit(
      { satScore: 1450, country: "India", budgetBand: "FULL_PAY", budgetUsd: 70000 },
      pub,
    );
    expect(affordable.affordabilityRisk).toBe("LIKELY_AFFORDABLE");
  });

  it("uses exact budgetUsd to decide needsSubstantialAid rather than band ceiling", () => {
    const priv = makeCollege({
      id: "priv-na",
      admitRate: 0.6,
      sat25: 1100,
      sat75: 1300,
      costOfAttendance: 60000,
      aid: {
        intlAidPolicy: "NEED_AWARE",
        meetsFullNeedIntl: false,
        meritAidIntl: true,
        isfaaAccepted: true,
        avgIntlAwardUsd: 30000,
      },
    });
    // BAND_20K_35K ceiling is 35000 (>= 50% of 60000), but exact budgetUsd is 25000 (< 30000).
    const bumped = evaluateCollegeFit(
      { satScore: 1450, country: "Kenya", budgetBand: "BAND_20K_35K", budgetUsd: 25000 },
      priv,
    );
    expect(bumped.needAwareBumped).toBe(true);
    expect(bumped.category).toBe("MATCH");
  });

  it("classifies openAdmission colleges as SAFETY", () => {
    const open = makeCollege({
      id: "open-u",
      openAdmission: true,
      admitRate: null,
      sat25: null,
      sat75: null,
      aid: {
        intlAidPolicy: "NONE",
        meetsFullNeedIntl: false,
        meritAidIntl: false,
        isfaaAccepted: false,
        avgIntlAwardUsd: null,
      },
    });
    const fit = evaluateCollegeFit({ satScore: 900, country: "Brazil", budgetBand: "UNDER_10K" }, open);
    expect(fit.category).toBe("SAFETY");
  });
});
