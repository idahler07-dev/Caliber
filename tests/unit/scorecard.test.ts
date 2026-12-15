import { describe, expect, it } from "vitest";
import {
  mapScorecardSchool,
  regionFromState,
  slugifyCollegeName,
} from "@/lib/admissions/scorecard";
import { deduplicateSlug } from "../../scripts/import-scorecard";

describe("College Scorecard mapper", () => {
  it("maps a private urban university accurately", () => {
    const mapped = mapScorecardSchool({
      id: 166683,
      "school.name": "Massachusetts Institute of Technology",
      "school.city": "Cambridge",
      "school.state": "MA",
      "school.school_url": "web.mit.edu",
      "school.ownership": 2,
      "school.locale": 12,
      "latest.student.size": 4576,
      "latest.admissions.admission_rate.overall": 0.045,
      "latest.admissions.sat_scores.25th_percentile.critical_reading": 730,
      "latest.admissions.sat_scores.75th_percentile.critical_reading": 780,
      "latest.admissions.sat_scores.25th_percentile.math": 790,
      "latest.admissions.sat_scores.75th_percentile.math": 800,
      "latest.cost.attendance.academic_year": 82730,
      "latest.cost.tuition.out_of_state": 60156,
      "latest.student.demographics.race_ethnicity.non_resident_alien": 0.11,
      "latest.student.retention_rate.four_year.full_time": 0.99,
      "latest.completion.completion_rate_4yr_150nt": 0.96,
    });

    expect(mapped).not.toBeNull();
    expect(mapped!.slug).toBe("massachusetts-institute-of-technology");
    expect(mapped!.region).toBe("Northeast");
    expect(mapped!.control).toBe("PRIVATE");
    expect(mapped!.setting).toBe("URBAN");
    expect(mapped!.size).toBe("MEDIUM");
    expect(mapped!.sat25).toBe(1520);
    expect(mapped!.sat75).toBe(1580);
    expect(mapped!.websiteUrl).toBe("https://web.mit.edu");
    expect(mapped!.testPolicy).toBe("TEST_OPTIONAL");
  });

  it("maps a large public rural university with missing SAT and https URL", () => {
    const mapped = mapScorecardSchool({
      "school.name": "State Flagship & Tech University",
      "school.city": "Pullman",
      "school.state": "WA",
      "school.school_url": "https://wsu.edu",
      "school.ownership": 1,
      "school.locale": 32,
      "latest.student.size": 24000,
      "latest.admissions.admission_rate.overall": 0.85,
    });

    expect(mapped).not.toBeNull();
    expect(mapped!.slug).toBe("state-flagship-and-tech-university");
    expect(mapped!.control).toBe("PUBLIC");
    expect(mapped!.setting).toBe("RURAL");
    expect(mapped!.size).toBe("LARGE");
    expect(mapped!.region).toBe("West");
    expect(mapped!.sat25).toBeNull();
    expect(mapped!.testPolicy).toBe("UNKNOWN");
    expect(mapped!.websiteUrl).toBe("https://wsu.edu");
  });

  it("returns null when required school fields are missing", () => {
    expect(mapScorecardSchool({ id: 1 })).toBeNull();
    expect(regionFromState("tx")).toBe("South");
    expect(slugifyCollegeName("University of California, Berkeley")).toBe(
      "university-of-california-berkeley",
    );
  });

  it("deduplicates colliding college slugs and avoids sample- prefix", () => {
    const used = new Set<string>();
    expect(deduplicateSlug("columbia-college", "MO", 1001, used)).toBe(
      "columbia-college",
    );
    expect(deduplicateSlug("columbia-college", "SC", 1002, used)).toBe(
      "columbia-college-sc",
    );
    expect(deduplicateSlug("columbia-college", "SC", 1003, used)).toBe(
      "columbia-college-1003",
    );
    expect(deduplicateSlug("sample-college", "CA", 1004, used)).toBe(
      "us-sample-college",
    );
  });
});
