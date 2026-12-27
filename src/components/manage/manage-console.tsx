"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fromZonedTime } from "date-fns-tz";
import {
  CheckCircle2,
  Database,
  FileSearch,
  Globe,
  Plus,
  Search,
  Trash2,
} from "@/components/ui/icons";
import { toast } from "sonner";
import type {
  ApplicationPlatform,
  ApplicationRoundType,
  CampusSetting,
  CollegeControl,
  CollegeSize,
  DeadlineTimeRule,
  IntlAidPolicy,
  TestPolicy,
} from "@/generated/prisma/client";
import { Badge, Card, Input, Label, Textarea, NativeSelect } from "@/components/ui/controls";
import { CollegeLogo } from "@/components/ui/data";
import { Button } from "@/components/ui/button";
import type { CdsH6Extract } from "@/lib/admissions/cds-h6";
import type { ScorecardMappedCollege } from "@/lib/admissions/scorecard";
import type { FreshnessStatus } from "@/lib/admissions/stale-facts";

export type AdminCollegeProp = {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  city: string;
  state: string;
  region: string;
  control: CollegeControl;
  setting: CampusSetting;
  size: CollegeSize;
  undergradCount: number | null;
  admitRate: number | null;
  sat25: number | null;
  sat75: number | null;
  gpaAvg: number | null;
  costOfAttendance: number | null;
  tuition: number | null;
  intlPercent: number | null;
  retentionRate: number | null;
  graduationRate: number | null;
  testPolicy: TestPolicy;
  popularMajors: string[];
  websiteUrl: string | null;
  isSample: boolean;
  listCount: number;
  appCount: number;
  freshness: {
    status: FreshnessStatus;
    staleCategories: string[];
    newestCheckedAt: string | null;
    daysSinceNewest: number | null;
  };
  aid: {
    intlAidPolicy: IntlAidPolicy;
    meetsFullNeedIntl: boolean;
    meritAidIntl: boolean;
    isfaaAccepted: boolean;
    cssProfileRequired: boolean;
    cssFeeWaiverAvailable: boolean;
    intlRecipientsCount: number | null;
    avgIntlAwardUsd: number | null;
    aidDeadlineNote: string | null;
    netPriceCalcUrl: string | null;
  } | null;
  requirements: {
    platform: ApplicationPlatform;
    supplementCount: number;
    recCount: number;
    interviewPolicy: string | null;
    englishMinIelts: number | null;
    englishMinToefl: number | null;
    englishMinDet: number | null;
    englishWaiverAvailable: boolean;
    appFeeUsd: number | null;
    feeWaiverAvailable: boolean;
    notes: string | null;
  } | null;
  rounds: Array<{
    id: string;
    name: string;
    roundType: ApplicationRoundType;
    deadlineIso: string;
    timeRule: DeadlineTimeRule;
    collegeTimeZone: string;
    isBinding: boolean;
    isRestrictive: boolean;
  }>;
  dataSources: Array<{
    id: string;
    category: string;
    sourceName: string;
    sourceUrl: string | null;
    checkedAtIso: string;
    notes: string | null;
  }>;
};

type AdminTab = "colleges" | "stale" | "cds-h6" | "scorecard";

function freshBadgeVariant(status: FreshnessStatus) {
  if (status === "FRESH") return "ok" as const;
  if (status === "STALE") return "streak" as const;
  return "bad" as const;
}

function intOrNull(raw: string): number | null {
  const s = raw.trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? Math.round(n) : null;
}

function floatOrNull(raw: string): number | null {
  const s = raw.trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

async function apiJson<T>(url: string, init?: RequestInit): Promise<{ ok: boolean; data: T }> {
  try {
    const res = await fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
    const data = (await res.json().catch(() => ({}))) as T;
    return { ok: res.ok, data };
  } catch {
    return { ok: false, data: {} as T };
  }
}

export function ManageConsole({
  initialColleges,
}: {
  initialColleges: AdminCollegeProp[];
}) {
  const router = useRouter();
  const [tab, setTab] = React.useState<AdminTab>("colleges");
  const [search, setSearch] = React.useState("");
  const [freshFilter, setFreshFilter] = React.useState<"ALL" | FreshnessStatus>("ALL");
  const [editing, setEditing] = React.useState<AdminCollegeProp | null>(
    initialColleges[0] ?? null,
  );
  const [creatingNew, setCreatingNew] = React.useState(false);

  // Editor state
  const [slug, setSlug] = React.useState("");
  const [name, setName] = React.useState("");
  const [shortName, setShortName] = React.useState("");
  const [city, setCity] = React.useState("");
  const [stateCode, setStateCode] = React.useState("");
  const [region, setRegion] = React.useState("Northeast");
  const [control, setControl] = React.useState<CollegeControl>("PRIVATE");
  const [setting, setSetting] = React.useState<CampusSetting>("URBAN");
  const [size, setSize] = React.useState<CollegeSize>("MEDIUM");
  const [undergradCount, setUndergradCount] = React.useState("");
  const [admitRatePct, setAdmitRatePct] = React.useState("");
  const [sat25, setSat25] = React.useState("");
  const [sat75, setSat75] = React.useState("");
  const [gpaAvg, setGpaAvg] = React.useState("");
  const [coa, setCoa] = React.useState("");
  const [tuition, setTuition] = React.useState("");
  const [testPolicy, setTestPolicy] = React.useState<TestPolicy>("TEST_OPTIONAL");
  const [websiteUrl, setWebsiteUrl] = React.useState("");
  const [isSample, setIsSample] = React.useState(false);

  // Aid fields
  const [intlAidPolicy, setIntlAidPolicy] = React.useState<IntlAidPolicy>("UNKNOWN");
  const [meetsFullNeedIntl, setMeetsFullNeedIntl] = React.useState(false);
  const [meritAidIntl, setMeritAidIntl] = React.useState(false);
  const [isfaaAccepted, setIsfaaAccepted] = React.useState(false);
  const [cssProfileRequired, setCssProfileRequired] = React.useState(false);
  const [cssFeeWaiverAvailable, setCssFeeWaiverAvailable] = React.useState(false);
  const [intlRecipientsCount, setIntlRecipientsCount] = React.useState("");
  const [avgIntlAwardUsd, setAvgIntlAwardUsd] = React.useState("");

  // Requirements fields
  const [platform, setPlatform] = React.useState<ApplicationPlatform>("COMMON_APP");
  const [supplementCount, setSupplementCount] = React.useState("0");
  const [recCount, setRecCount] = React.useState("2");
  const [englishMinIelts, setEnglishMinIelts] = React.useState("");
  const [englishMinToefl, setEnglishMinToefl] = React.useState("");
  const [englishMinDet, setEnglishMinDet] = React.useState("");
  const [englishWaiverAvailable, setEnglishWaiverAvailable] = React.useState(false);
  const [appFeeUsd, setAppFeeUsd] = React.useState("");
  const [feeWaiverAvailable, setFeeWaiverAvailable] = React.useState(true);

  // Source attach on edit
  const [editSourceName, setEditSourceName] = React.useState("");
  const [editSourceUrl, setEditSourceUrl] = React.useState("");
  const [savingCollege, setSavingCollege] = React.useState(false);

  // Round add form
  const [roundName, setRoundName] = React.useState("Regular Decision");
  const [roundType, setRoundType] = React.useState<ApplicationRoundType>("RD");
  const [roundDate, setRoundDate] = React.useState("2027-01-01");
  const [roundRule, setRoundRule] = React.useState<DeadlineTimeRule>("US_EASTERN");
  const [roundTz, setRoundTz] = React.useState("America/New_York");
  const [roundBinding, setRoundBinding] = React.useState(false);
  const [roundRestrictive, setRoundRestrictive] = React.useState(false);

  // CDS Section H6 state
  const [h6CollegeId, setH6CollegeId] = React.useState(
    initialColleges[0]?.id ?? "",
  );
  const [h6Text, setH6Text] = React.useState("");
  const [h6Extract, setH6Extract] = React.useState<CdsH6Extract | null>(null);
  const [h6Policy, setH6Policy] = React.useState<IntlAidPolicy>("UNKNOWN");
  const [h6FullNeed, setH6FullNeed] = React.useState(false);
  const [h6Merit, setH6Merit] = React.useState(false);
  const [h6Isfaa, setH6Isfaa] = React.useState(false);
  const [h6Css, setH6Css] = React.useState(false);
  const [h6CssWaiver, setH6CssWaiver] = React.useState(false);
  const [h6Recipients, setH6Recipients] = React.useState("");
  const [h6AvgAward, setH6AvgAward] = React.useState("");
  const [h6SourceUrl, setH6SourceUrl] = React.useState("");
  const [h6Busy, setH6Busy] = React.useState(false);

  // Scorecard state
  const [scQuery, setScQuery] = React.useState("");
  const [scResults, setScResults] = React.useState<ScorecardMappedCollege[]>([]);
  const [scRawJson, setScRawJson] = React.useState("");
  const [scBusy, setScBusy] = React.useState(false);

  const loadIntoEditor = React.useCallback((col: AdminCollegeProp) => {
    setCreatingNew(false);
    setEditing(col);
    setSlug(col.slug);
    setName(col.name);
    setShortName(col.shortName ?? "");
    setCity(col.city);
    setStateCode(col.state);
    setRegion(col.region);
    setControl(col.control);
    setSetting(col.setting);
    setSize(col.size);
    setUndergradCount(col.undergradCount != null ? String(col.undergradCount) : "");
    setAdmitRatePct(
      col.admitRate != null ? String(Math.round(col.admitRate * 1000) / 10) : "",
    );
    setSat25(col.sat25 != null ? String(col.sat25) : "");
    setSat75(col.sat75 != null ? String(col.sat75) : "");
    setGpaAvg(col.gpaAvg != null ? String(col.gpaAvg) : "");
    setCoa(col.costOfAttendance != null ? String(col.costOfAttendance) : "");
    setTuition(col.tuition != null ? String(col.tuition) : "");
    setTestPolicy(col.testPolicy);
    setWebsiteUrl(col.websiteUrl ?? "");
    setIsSample(col.isSample);

    setIntlAidPolicy(col.aid?.intlAidPolicy ?? "UNKNOWN");
    setMeetsFullNeedIntl(col.aid?.meetsFullNeedIntl ?? false);
    setMeritAidIntl(col.aid?.meritAidIntl ?? false);
    setIsfaaAccepted(col.aid?.isfaaAccepted ?? false);
    setCssProfileRequired(col.aid?.cssProfileRequired ?? false);
    setCssFeeWaiverAvailable(col.aid?.cssFeeWaiverAvailable ?? false);
    setIntlRecipientsCount(
      col.aid?.intlRecipientsCount != null ? String(col.aid.intlRecipientsCount) : "",
    );
    setAvgIntlAwardUsd(
      col.aid?.avgIntlAwardUsd != null ? String(col.aid.avgIntlAwardUsd) : "",
    );

    setPlatform(col.requirements?.platform ?? "COMMON_APP");
    setSupplementCount(String(col.requirements?.supplementCount ?? 0));
    setRecCount(String(col.requirements?.recCount ?? 2));
    setEnglishMinIelts(
      col.requirements?.englishMinIelts != null
        ? String(col.requirements.englishMinIelts)
        : "",
    );
    setEnglishMinToefl(
      col.requirements?.englishMinToefl != null
        ? String(col.requirements.englishMinToefl)
        : "",
    );
    setEnglishMinDet(
      col.requirements?.englishMinDet != null
        ? String(col.requirements.englishMinDet)
        : "",
    );
    setEnglishWaiverAvailable(col.requirements?.englishWaiverAvailable ?? false);
    setAppFeeUsd(
      col.requirements?.appFeeUsd != null ? String(col.requirements.appFeeUsd) : "",
    );
    setFeeWaiverAvailable(col.requirements?.feeWaiverAvailable ?? true);
  }, []);

  React.useEffect(() => {
    if (editing && !creatingNew) {
      const latest = initialColleges.find((c) => c.id === editing.id);
      if (latest) {
        loadIntoEditor(latest);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialColleges]);

  function startBlankCollege() {
    setCreatingNew(true);
    setEditing(null);
    setSlug("");
    setName("");
    setShortName("");
    setCity("");
    setStateCode("");
    setRegion("Northeast");
    setControl("PRIVATE");
    setSetting("URBAN");
    setSize("MEDIUM");
    setUndergradCount("");
    setAdmitRatePct("");
    setSat25("");
    setSat75("");
    setGpaAvg("");
    setCoa("");
    setTuition("");
    setTestPolicy("TEST_OPTIONAL");
    setWebsiteUrl("");
    setIsSample(false);
    setIntlAidPolicy("UNKNOWN");
    setMeetsFullNeedIntl(false);
    setMeritAidIntl(false);
    setIsfaaAccepted(false);
    setCssProfileRequired(false);
    setCssFeeWaiverAvailable(false);
    setIntlRecipientsCount("");
    setAvgIntlAwardUsd("");
    setPlatform("COMMON_APP");
    setSupplementCount("0");
    setRecCount("2");
    setEnglishMinIelts("");
    setEnglishMinToefl("");
    setEnglishMinDet("");
    setEnglishWaiverAvailable(false);
    setAppFeeUsd("");
    setFeeWaiverAvailable(true);
    setEditSourceName("");
    setEditSourceUrl("");
  }

  const filtered = initialColleges.filter((c) => {
    if (freshFilter !== "ALL" && c.freshness.status !== freshFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.slug.toLowerCase().includes(q) ||
      c.state.toLowerCase().includes(q)
    );
  });

  const staleOrMissing = initialColleges.filter(
    (c) => c.freshness.status !== "FRESH",
  );
  const counts = {
    total: initialColleges.length,
    fresh: initialColleges.filter((c) => c.freshness.status === "FRESH").length,
    stale: initialColleges.filter((c) => c.freshness.status === "STALE").length,
    missing: initialColleges.filter((c) => c.freshness.status === "MISSING").length,
  };

  async function saveCollege(e: React.FormEvent) {
    e.preventDefault();
    setSavingCollege(true);
    try {
      const admitFloat = floatOrNull(admitRatePct);
      const admitRate = admitFloat !== null ? Math.min(1, Math.max(0, admitFloat / 100)) : null;

      const payload = {
        ...(editing && !creatingNew ? { id: editing.id } : {}),
        slug: slug.trim().toLowerCase(),
        name: name.trim(),
        shortName: shortName.trim() || null,
        city: city.trim(),
        state: stateCode.trim().toUpperCase(),
        region: region.trim(),
        control,
        setting,
        size,
        undergradCount: intOrNull(undergradCount),
        admitRate,
        sat25: intOrNull(sat25),
        sat75: intOrNull(sat75),
        gpaAvg: floatOrNull(gpaAvg),
        costOfAttendance: intOrNull(coa),
        tuition: intOrNull(tuition),
        testPolicy,
        popularMajors: editing?.popularMajors ?? [],
        websiteUrl: websiteUrl.trim() || null,
        isSample,
        aid: {
          intlAidPolicy,
          meetsFullNeedIntl,
          meritAidIntl,
          isfaaAccepted,
          cssProfileRequired,
          cssFeeWaiverAvailable,
          intlRecipientsCount: intOrNull(intlRecipientsCount),
          avgIntlAwardUsd: intOrNull(avgIntlAwardUsd),
        },
        requirements: {
          platform,
          supplementCount: intOrNull(supplementCount) ?? 0,
          recCount: intOrNull(recCount) ?? 2,
          englishMinIelts: floatOrNull(englishMinIelts),
          englishMinToefl: intOrNull(englishMinToefl),
          englishMinDet: intOrNull(englishMinDet),
          englishWaiverAvailable,
          appFeeUsd: intOrNull(appFeeUsd),
          feeWaiverAvailable,
        },
        ...(editSourceName.trim()
          ? {
              source: {
                category: "admissions",
                sourceName: editSourceName.trim(),
                sourceUrl: editSourceUrl.trim() || null,
              },
            }
          : {}),
      };

      const res = await apiJson<{ error?: string }>("/api/manage/colleges", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        toast.error("Check college fields (slug, URL, and ranges) and retry.");
        return;
      }
      setEditSourceName("");
      setEditSourceUrl("");
      toast.success("College facts saved.");
      router.refresh();
    } finally {
      setSavingCollege(false);
    }
  }

  async function addRound(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    let deadlineIso: string;
    try {
      const tz = roundTz.trim() || "America/New_York";
      deadlineIso =
        roundRule === "US_EASTERN"
          ? fromZonedTime(`${roundDate}T23:59:00`, "America/New_York").toISOString()
          : roundRule === "COLLEGE_LOCAL"
            ? fromZonedTime(`${roundDate}T23:59:00`, tz).toISOString()
            : `${roundDate}T23:59:00.000Z`;
      if (Number.isNaN(Date.parse(deadlineIso))) throw new Error("invalid_date");
    } catch {
      toast.error("Could not add round (check time zone and date).");
      return;
    }
    const res = await apiJson<{ error?: string }>("/api/manage/rounds", {
      method: "POST",
      body: JSON.stringify({
        collegeId: editing.id,
        name: roundName.trim(),
        roundType,
        deadlineIso,
        timeRule: roundRule,
        collegeTimeZone: roundTz.trim() || "America/New_York",
        isBinding: roundBinding,
        isRestrictive: roundRestrictive,
      }),
    });
    if (!res.ok) {
      toast.error("Could not add round (check time zone and date).");
      return;
    }
    toast.success("Application round added.");
    router.refresh();
  }

  async function deleteRound(roundId: string) {
    const res = await apiJson("/api/manage/rounds", {
      method: "DELETE",
      body: JSON.stringify({ roundId }),
    });
    if (!res.ok) {
      toast.error("Could not delete round.");
      return;
    }
    toast("Round removed.");
    router.refresh();
  }

  async function deleteSource(id: string) {
    const res = await apiJson("/api/manage/sources", {
      method: "DELETE",
      body: JSON.stringify({ id }),
    });
    if (!res.ok) {
      toast.error("Could not delete source.");
      return;
    }
    toast("Source removed.");
    router.refresh();
  }

  async function markVerifiedToday(collegeId: string, categories: string[]) {
    const list = categories.length > 0 ? categories : ["admissions"];
    const results = await Promise.all(
      list.map((category) =>
        apiJson("/api/manage/sources", {
          method: "POST",
          body: JSON.stringify({
            collegeId,
            category,
            sourceName: "Admin manual verification",
            notes: "Reviewed in /manage stale-facts queue",
          }),
        }),
      ),
    );
    if (results.some((r) => !r.ok)) {
      toast.error("Could not record verification for all stale categories.");
      return;
    }
    toast.success(
      list.length > 1
        ? `Marked ${list.length} categories verified today.`
        : "Marked verified today.",
    );
    router.refresh();
  }

  async function previewH6() {
    if (!h6Text.trim()) return;
    setH6Busy(true);
    try {
      const res = await apiJson<{ extract?: CdsH6Extract }>("/api/manage/cds-h6", {
        method: "POST",
        body: JSON.stringify({ mode: "preview", text: h6Text }),
      });
      if (!res.ok || !res.data.extract) {
        toast.error("Could not parse CDS H6 text.");
        return;
      }
      const ex = res.data.extract;
      setH6Extract(ex);
      setH6Policy(ex.suggestedPolicy);
      setH6FullNeed(ex.meetsFullNeedHint);
      setH6Merit(ex.meritAvailable === true);
      setH6Isfaa(ex.isfaaHint);
      setH6Css(ex.cssProfileHint);
      setH6Recipients(
        ex.intlRecipientsCount != null ? String(ex.intlRecipientsCount) : "",
      );
      setH6AvgAward(
        ex.avgIntlAwardUsd != null ? String(ex.avgIntlAwardUsd) : "",
      );
      toast.success("Extracted H6 fields. Review values before saving.");
    } finally {
      setH6Busy(false);
    }
  }

  async function applyH6() {
    if (!h6CollegeId) return;
    setH6Busy(true);
    try {
      const res = await apiJson("/api/manage/cds-h6", {
        method: "POST",
        body: JSON.stringify({
          mode: "apply",
          collegeId: h6CollegeId,
          intlAidPolicy: h6Policy,
          meetsFullNeedIntl: h6FullNeed,
          meritAidIntl: h6Merit,
          isfaaAccepted: h6Isfaa,
          cssProfileRequired: h6Css,
          cssFeeWaiverAvailable: h6CssWaiver,
          intlRecipientsCount: intOrNull(h6Recipients),
          avgIntlAwardUsd: intOrNull(h6AvgAward),
          sourceName: "Common Data Set Section H6",
          sourceUrl: h6SourceUrl.trim() || null,
        }),
      });
      if (!res.ok) {
        toast.error("Check H6 numbers and source URL before saving.");
        return;
      }
      toast.success("Saved Section H6 aid data and logged verified source.");
      router.refresh();
    } finally {
      setH6Busy(false);
    }
  }

  async function searchScorecard(e: React.FormEvent) {
    e.preventDefault();
    if (scQuery.trim().length < 2) return;
    setScBusy(true);
    try {
      const res = await apiJson<{ results?: ScorecardMappedCollege[]; message?: string }>(
        `/api/manage/scorecard?q=${encodeURIComponent(scQuery.trim())}`,
      );
      if (!res.ok || !res.data.results) {
        toast.error(
          res.data.message ??
            "Scorecard API unreachable; you can still paste JSON below.",
        );
        return;
      }
      setScResults(res.data.results);
      if (res.data.results.length === 0) {
        toast("No Scorecard schools matched that name.");
      }
    } finally {
      setScBusy(false);
    }
  }

  async function importMapped(college: ScorecardMappedCollege) {
    setScBusy(true);
    try {
      const res = await apiJson<{ created?: boolean }>("/api/manage/scorecard", {
        method: "POST",
        body: JSON.stringify({ mode: "mapped", college }),
      });
      if (!res.ok) {
        toast.error("Could not import Scorecard record.");
        return;
      }
      toast.success(
        `${res.data.created ? "Imported" : "Updated"} ${college.name} from US College Scorecard.`,
      );
      router.refresh();
    } finally {
      setScBusy(false);
    }
  }

  async function importRawJson() {
    let parsed: unknown;
    try {
      parsed = JSON.parse(scRawJson);
    } catch {
      toast.error("Paste valid JSON object for a Scorecard record.");
      return;
    }
    setScBusy(true);
    try {
      const res = await apiJson("/api/manage/scorecard", {
        method: "POST",
        body: JSON.stringify({ mode: "raw", raw: parsed }),
      });
      if (!res.ok) {
        toast.error("JSON must include school.name, school.city, and school.state.");
        return;
      }
      toast.success("Imported Scorecard JSON record and logged source.");
      setScRawJson("");
      router.refresh();
    } finally {
      setScBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Overview strip + mode switch */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4">
          <div className="text-label font-medium text-muted-foreground">
            Colleges
          </div>
          <div className="mt-1 text-2xl font-semibold text-ink tabular-nums">{counts.total}</div>
        </Card>
        <Card className="p-4">
          <div className="text-label font-medium text-muted-foreground">
            Fresh (&le;365d)
          </div>
          <div className="mt-1 text-2xl font-semibold text-ok-dark tabular-nums">{counts.fresh}</div>
        </Card>
        <Card className="p-4">
          <div className="text-label font-medium text-muted-foreground">
            Stale (&gt;1 yr)
          </div>
          <div className="mt-1 text-2xl font-semibold text-warn-ink tabular-nums">{counts.stale}</div>
        </Card>
        <Card className="p-4">
          <div className="text-label font-medium text-muted-foreground">
            Missing sources
          </div>
          <div className="mt-1 text-2xl font-semibold text-bad-dark tabular-nums">{counts.missing}</div>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2 border-b pb-3" role="tablist">
        {(
          [
            { id: "colleges", label: "Colleges & editor" },
            { id: "stale", label: `Stale & missing (${staleOrMissing.length})` },
            { id: "cds-h6", label: "CDS Section H6 extractor" },
            { id: "scorecard", label: "College Scorecard import" },
          ] as const
        ).map((item) => (
          <Button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            variant={tab === item.id ? "default" : "secondary"}
            className="min-h-11 px-4"
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {/* TAB 1: COLLEGES & EDITOR */}
      {tab === "colleges" ? (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
          <Card className="space-y-4 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-3.5 left-3 size-4 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search colleges..."
                  className="pl-9"
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                className="min-h-11 shrink-0 px-3"
                onClick={startBlankCollege}
              >
                <Plus className="size-4" aria-hidden="true" />
                New
              </Button>
            </div>

            <NativeSelect
       aria-label="Filter by source freshness"
       
       value={freshFilter}
       onChange={(e) =>
                setFreshFilter(e.target.value as "ALL" | FreshnessStatus)
              }
            >
              <option value="ALL">All freshness states</option>
              <option value="FRESH">Fresh only</option>
              <option value="STALE">Stale only (&gt;365d)</option>
              <option value="MISSING">Missing sources only</option>
            </NativeSelect>

            <ul className="max-h-[540px] divide-y overflow-y-auto">
              {filtered.map((c) => (
                <li key={c.id} className="py-2.5 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => loadIntoEditor(c)}
                    className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-subtle"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <CollegeLogo name={c.name} slug={c.slug} size={36} />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-ink">
                          {c.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {c.city}, {c.state}
                        </div>
                      </div>
                    </div>
                    <Badge variant={freshBadgeVariant(c.freshness.status)}>
                      {c.freshness.status}
                    </Badge>
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          <div className="space-y-6">
            <Card className="p-6">
              <form onSubmit={saveCollege} className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-body font-semibold tracking-[-.01em] text-ink">
                    {creatingNew
                      ? "Create college"
                      : editing
                        ? `Editing: ${editing.name}`
                        : "Select a college"}
                  </h2>
                  {editing ? (
                    <Link
                      href={`/colleges/${editing.slug}`}
                      className="text-xs font-semibold text-ink-2 underline underline-offset-4"
                    >
                      View public page
                    </Link>
                  ) : null}
                </div>

                <div className="grid gap-3 sm:grid-cols-[repeat(2,minmax(0,1fr))] lg:grid-cols-[repeat(3,minmax(0,1fr))]">
                  <div className="space-y-1">
                    <Label htmlFor="m-name">College name</Label>
                    <Input
                      id="m-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m-slug">Slug</Label>
                    <Input
                      id="m-slug"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder="e.g. amherst-college"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m-short">Short name</Label>
                    <Input
                      id="m-short"
                      value={shortName}
                      onChange={(e) => setShortName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m-city">City</Label>
                    <Input
                      id="m-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m-state">State (2-letter)</Label>
                    <Input
                      id="m-state"
                      value={stateCode}
                      onChange={(e) => setStateCode(e.target.value)}
                      maxLength={8}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m-region">Region</Label>
                    <NativeSelect
           id="m-region"
           
           value={region}
           onChange={(e) => setRegion(e.target.value)}
                    >
                      <option value="Northeast">Northeast</option>
                      <option value="Midwest">Midwest</option>
                      <option value="South">South</option>
                      <option value="West">West</option>
                    </NativeSelect>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m-control">Control</Label>
                    <NativeSelect
           id="m-control"
           
           value={control}
           onChange={(e) => setControl(e.target.value as CollegeControl)}
                    >
                      <option value="PRIVATE">Private</option>
                      <option value="PUBLIC">Public</option>
                    </NativeSelect>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m-setting">Setting</Label>
                    <NativeSelect
           id="m-setting"
           
           value={setting}
           onChange={(e) => setSetting(e.target.value as CampusSetting)}
                    >
                      <option value="URBAN">Urban</option>
                      <option value="SUBURBAN">Suburban</option>
                      <option value="RURAL">Rural</option>
                    </NativeSelect>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m-size">Size</Label>
                    <NativeSelect
           id="m-size"
           
           value={size}
           onChange={(e) => setSize(e.target.value as CollegeSize)}
                    >
                      <option value="SMALL">Small (&lt;3k)</option>
                      <option value="MEDIUM">Medium (3k–12k)</option>
                      <option value="LARGE">Large (12k+)</option>
                    </NativeSelect>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m-undergrad">Undergraduates</Label>
                    <Input
                      id="m-undergrad"
                      type="number"
                      min={0}
                      value={undergradCount}
                      onChange={(e) => setUndergradCount(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m-gpa">Average GPA</Label>
                    <Input
                      id="m-gpa"
                      type="number"
                      step="0.01"
                      min={0}
                      max={4}
                      value={gpaAvg}
                      onChange={(e) => setGpaAvg(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m-admit">Admit rate (%)</Label>
                    <Input
                      id="m-admit"
                      type="number"
                      step="0.1"
                      min={0}
                      max={100}
                      value={admitRatePct}
                      onChange={(e) => setAdmitRatePct(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m-sat25">SAT 25th</Label>
                    <Input
                      id="m-sat25"
                      type="number"
                      min={400}
                      max={1600}
                      value={sat25}
                      onChange={(e) => setSat25(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m-sat75">SAT 75th</Label>
                    <Input
                      id="m-sat75"
                      type="number"
                      min={400}
                      max={1600}
                      value={sat75}
                      onChange={(e) => setSat75(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m-coa">COA ($/yr)</Label>
                    <Input
                      id="m-coa"
                      type="number"
                      min={0}
                      value={coa}
                      onChange={(e) => setCoa(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m-tuition">Tuition ($/yr)</Label>
                    <Input
                      id="m-tuition"
                      type="number"
                      min={0}
                      value={tuition}
                      onChange={(e) => setTuition(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m-policy">Test policy</Label>
                    <NativeSelect
           id="m-policy"
           
           value={testPolicy}
           onChange={(e) => setTestPolicy(e.target.value as TestPolicy)}
                    >
                      <option value="TEST_OPTIONAL">Test-optional</option>
                      <option value="REQUIRED">Required</option>
                      <option value="TEST_BLIND">Test-blind</option>
                      <option value="UNKNOWN">Unknown</option>
                    </NativeSelect>
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <Label htmlFor="m-url">Website URL</Label>
                    <Input
                      id="m-url"
                      type="url"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                  <label className="flex min-h-11 items-center gap-2 text-sm text-ink">
                    <input
                      type="checkbox"
                      className="size-5"
                      checked={isSample}
                      onChange={(e) => setIsSample(e.target.checked)}
                    />
                    Sample record
                  </label>
                </div>

                {/* International aid */}
                <div className="space-y-3 border-t pt-4">
                  <h3 className="text-sm font-semibold text-ink">International aid</h3>
                  <div className="grid gap-3 sm:grid-cols-[repeat(3,minmax(0,1fr))]">
                    <div className="space-y-1">
                      <Label htmlFor="m-aid-policy">Intl aid policy</Label>
                      <NativeSelect
            id="m-aid-policy"
            
            value={intlAidPolicy}
            onChange={(e) =>
                          setIntlAidPolicy(e.target.value as IntlAidPolicy)
                        }
                      >
                        <option value="NEED_BLIND">Need-blind</option>
                        <option value="NEED_AWARE">Need-aware</option>
                        <option value="LIMITED">Limited</option>
                        <option value="NONE">None</option>
                        <option value="UNKNOWN">Unknown</option>
                      </NativeSelect>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="m-aid-recip">Intl recipients</Label>
                      <Input
                        id="m-aid-recip"
                        type="number"
                        min={0}
                        value={intlRecipientsCount}
                        onChange={(e) => setIntlRecipientsCount(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="m-aid-avg">Avg intl award ($)</Label>
                      <Input
                        id="m-aid-avg"
                        type="number"
                        min={0}
                        value={avgIntlAwardUsd}
                        onChange={(e) => setAvgIntlAwardUsd(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-4">
                    <label className="flex min-h-11 items-center gap-2 text-sm text-ink">
                      <input
                        type="checkbox"
                        className="size-5"
                        checked={meetsFullNeedIntl}
                        onChange={(e) => setMeetsFullNeedIntl(e.target.checked)}
                      />
                      Meets full intl need
                    </label>
                    <label className="flex min-h-11 items-center gap-2 text-sm text-ink">
                      <input
                        type="checkbox"
                        className="size-5"
                        checked={meritAidIntl}
                        onChange={(e) => setMeritAidIntl(e.target.checked)}
                      />
                      Merit aid
                    </label>
                    <label className="flex min-h-11 items-center gap-2 text-sm text-ink">
                      <input
                        type="checkbox"
                        className="size-5"
                        checked={isfaaAccepted}
                        onChange={(e) => setIsfaaAccepted(e.target.checked)}
                      />
                      ISFAA accepted
                    </label>
                    <label className="flex min-h-11 items-center gap-2 text-sm text-ink">
                      <input
                        type="checkbox"
                        className="size-5"
                        checked={cssProfileRequired}
                        onChange={(e) => setCssProfileRequired(e.target.checked)}
                      />
                      CSS Profile required
                    </label>
                    <label className="flex min-h-11 items-center gap-2 text-sm text-ink">
                      <input
                        type="checkbox"
                        className="size-5"
                        checked={cssFeeWaiverAvailable}
                        onChange={(e) => setCssFeeWaiverAvailable(e.target.checked)}
                      />
                      CSS waiver
                    </label>
                  </div>
                </div>

                {/* Requirements */}
                <div className="space-y-3 border-t pt-4">
                  <h3 className="text-sm font-semibold text-ink">Requirements</h3>
                  <div className="grid gap-3 sm:grid-cols-[repeat(3,minmax(0,1fr))]">
                    <div className="space-y-1">
                      <Label htmlFor="m-platform">Platform</Label>
                      <NativeSelect
            id="m-platform"
            
            value={platform}
            onChange={(e) =>
                          setPlatform(e.target.value as ApplicationPlatform)
                        }
                      >
                        <option value="COMMON_APP">Common App</option>
                        <option value="UC">UC Application</option>
                        <option value="COALITION">Coalition App</option>
                        <option value="DIRECT">Direct portal</option>
                        <option value="OTHER">Other</option>
                      </NativeSelect>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="m-supp">Supplements</Label>
                      <Input
                        id="m-supp"
                        type="number"
                        min={0}
                        value={supplementCount}
                        onChange={(e) => setSupplementCount(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="m-recs">Recommendations</Label>
                      <Input
                        id="m-recs"
                        type="number"
                        min={0}
                        value={recCount}
                        onChange={(e) => setRecCount(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="m-fee">App fee ($)</Label>
                      <Input
                        id="m-fee"
                        type="number"
                        min={0}
                        value={appFeeUsd}
                        onChange={(e) => setAppFeeUsd(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="m-ielts">Min IELTS</Label>
                      <Input
                        id="m-ielts"
                        type="number"
                        step="0.5"
                        value={englishMinIelts}
                        onChange={(e) => setEnglishMinIelts(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="m-toefl">Min TOEFL</Label>
                      <Input
                        id="m-toefl"
                        type="number"
                        value={englishMinToefl}
                        onChange={(e) => setEnglishMinToefl(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="m-det">Min Duolingo</Label>
                      <Input
                        id="m-det"
                        type="number"
                        value={englishMinDet}
                        onChange={(e) => setEnglishMinDet(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-4">
                    <label className="flex min-h-11 items-center gap-2 text-sm text-ink">
                      <input
                        type="checkbox"
                        className="size-5"
                        checked={englishWaiverAvailable}
                        onChange={(e) =>
                          setEnglishWaiverAvailable(e.target.checked)
                        }
                      />
                      English waiver available
                    </label>
                    <label className="flex min-h-11 items-center gap-2 text-sm text-ink">
                      <input
                        type="checkbox"
                        className="size-5"
                        checked={feeWaiverAvailable}
                        onChange={(e) => setFeeWaiverAvailable(e.target.checked)}
                      />
                      App fee waiver available
                    </label>
                  </div>
                </div>

                {/* Source attribution on save */}
                <div className="grid gap-3 border-t pt-4 sm:grid-cols-[repeat(2,minmax(0,1fr))]">
                  <div className="space-y-1">
                    <Label htmlFor="m-src-name">
                      Verified source name (optional log on save)
                    </Label>
                    <Input
                      id="m-src-name"
                      value={editSourceName}
                      onChange={(e) => setEditSourceName(e.target.value)}
                      placeholder="e.g. Admissions website / CDS 2025-26"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m-src-url">Source URL</Label>
                    <Input
                      id="m-src-url"
                      type="url"
                      value={editSourceUrl}
                      onChange={(e) => setEditSourceUrl(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={savingCollege}
                    aria-busy={savingCollege}
                    className="min-h-11 px-5"
                  >
                    {savingCollege ? "Saving..." : "Save college"}
                  </Button>
                </div>
              </form>
            </Card>

            {/* Rounds manager when editing an existing college */}
            {editing && !creatingNew ? (
              <Card className="space-y-4 p-6">
                <h3 className="text-base font-semibold text-ink">
                  Application rounds ({editing.rounds.length})
                </h3>
                {editing.rounds.length > 0 ? (
                  <ul className="divide-y">
                    {editing.rounds.map((r) => (
                      <li
                        key={r.id}
                        className="flex items-center justify-between gap-3 py-2 text-sm"
                      >
                        <div>
                          <span className="font-semibold text-ink">{r.name}</span>{" "}
                          <span className="text-ink-2">
                            ({r.roundType} · {r.deadlineIso.slice(0, 10)} · {r.timeRule} ·{" "}
                            {r.collegeTimeZone})
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="min-h-11 min-w-11"
                          aria-label={`Delete round ${r.name}`}
                          onClick={() => void deleteRound(r.id)}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                ) : null}

                <form
                  onSubmit={addRound}
                  className="grid gap-3 border-t pt-4 sm:grid-cols-[repeat(3,minmax(0,1fr))]"
                >
                  <div className="space-y-1">
                    <Label htmlFor="r-name">Round name</Label>
                    <Input
                      id="r-name"
                      value={roundName}
                      onChange={(e) => setRoundName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="r-type">Type</Label>
                    <NativeSelect
           id="r-type"
           
           value={roundType}
           onChange={(e) =>
                        setRoundType(e.target.value as ApplicationRoundType)
                      }
                    >
                      <option value="ED">ED</option>
                      <option value="ED2">ED2</option>
                      <option value="EA">EA</option>
                      <option value="REA">REA</option>
                      <option value="SCEA">SCEA</option>
                      <option value="RD">RD</option>
                      <option value="ROLLING">Rolling</option>
                      <option value="PRIORITY">Priority</option>
                    </NativeSelect>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="r-date">Deadline date</Label>
                    <Input
                      id="r-date"
                      type="date"
                      value={roundDate}
                      onChange={(e) => setRoundDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="r-rule">Timezone rule</Label>
                    <NativeSelect
           id="r-rule"
           
           value={roundRule}
           onChange={(e) =>
                        setRoundRule(e.target.value as DeadlineTimeRule)
                      }
                    >
                      <option value="US_EASTERN">US_EASTERN</option>
                      <option value="COLLEGE_LOCAL">COLLEGE_LOCAL</option>
                      <option value="APPLICANT_LOCAL">APPLICANT_LOCAL</option>
                    </NativeSelect>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="r-tz">College time zone</Label>
                    <Input
                      id="r-tz"
                      value={roundTz}
                      onChange={(e) => setRoundTz(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-wrap items-end gap-3">
                    <label className="flex min-h-11 items-center gap-1.5 text-xs text-ink">
                      <input
                        type="checkbox"
                        className="size-4"
                        checked={roundBinding}
                        onChange={(e) => setRoundBinding(e.target.checked)}
                      />
                      Binding
                    </label>
                    <label className="flex min-h-11 items-center gap-1.5 text-xs text-ink">
                      <input
                        type="checkbox"
                        className="size-4"
                        checked={roundRestrictive}
                        onChange={(e) => setRoundRestrictive(e.target.checked)}
                      />
                      Restrictive
                    </label>
                    <Button type="submit" variant="secondary" className="min-h-11 px-4">
                      Add round
                    </Button>
                  </div>
                </form>
              </Card>
            ) : null}

            {editing && !creatingNew ? (
              <Card className="space-y-3 p-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-ink">
                    Verified sources ({editing.dataSources.length})
                  </h3>
                  <Badge variant={freshBadgeVariant(editing.freshness.status)}>
                    {editing.freshness.status}
                  </Badge>
                </div>
                {editing.dataSources.length === 0 ? (
                  <p className="text-sm text-ink-2">
                    No DataSource entries yet. Log one when saving above or from the Stale tab.
                  </p>
                ) : (
                  <ul className="divide-y">
                    {editing.dataSources.map((s) => (
                      <li
                        key={s.id}
                        className="flex items-center justify-between gap-3 py-2 text-sm"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-ink">
                            {s.sourceName}{" "}
                            <span className="text-xs font-normal text-muted-foreground">
                              ({s.category} · {s.checkedAtIso.slice(0, 10)})
                            </span>
                          </div>
                          {s.notes ? (
                            <div className="text-xs text-muted-foreground">{s.notes}</div>
                          ) : null}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="min-h-11 min-w-11 shrink-0"
                          aria-label={`Delete source ${s.sourceName}`}
                          onClick={() => void deleteSource(s.id)}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* TAB 2: STALE & MISSING SOURCES */}
      {tab === "stale" ? (
        <Card className="space-y-4 p-6">
          <div>
            <h2 className="text-body font-semibold tracking-[-.01em] text-ink">
              Stale or missing fact verification (&gt;365 days)
            </h2>
            <p className="text-sm text-ink-2">
              Every fact checked over one year ago is flagged here so international aid and
              deadline rows stay current.
            </p>
          </div>
          {staleOrMissing.length === 0 ? (
            <p className="text-sm font-medium text-ok">
              All {initialColleges.length} colleges have verified sources within the past 365 days.
            </p>
          ) : (
            <ul className="divide-y">
              {staleOrMissing.map((c) => (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-ink">{c.name}</span>
                      <Badge variant={freshBadgeVariant(c.freshness.status)}>
                        {c.freshness.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {c.freshness.status === "MISSING"
                        ? "No DataSource records logged yet."
                        : `Stale categories: ${c.freshness.staleCategories.join(", ")}`}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      className="min-h-11 px-3"
                      onClick={() => {
                        loadIntoEditor(c);
                        setTab("colleges");
                      }}
                    >
                      Open in editor
                    </Button>
                    <Button
                      type="button"
                      className="min-h-11 px-3"
                      onClick={() =>
                        void markVerifiedToday(
                          c.id,
                          c.freshness.status === "MISSING"
                            ? ["admissions"]
                            : c.freshness.staleCategories,
                        )
                      }
                    >
                      <CheckCircle2 className="size-4" aria-hidden="true" />
                      Mark verified today
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      ) : null}

      {/* TAB 3: CDS SECTION H6 EXTRACTOR */}
      {tab === "cds-h6" ? (
        <Card className="space-y-5 p-6">
          <div className="space-y-1">
            <h2 className="text-body font-semibold tracking-[-.01em] text-ink">
              Common Data Set Section H6 extractor
            </h2>
            <p className="text-sm text-ink-2">
              Paste Section H6 (Aid to Undergraduate Degree-Seeking Nonresidents) from a
              college&apos;s CDS PDF or page to extract recipients, average award, and aid policy.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="h6-col">Target college</Label>
            <NativeSelect
       id="h6-col"
       
       value={h6CollegeId}
       onChange={(e) => setH6CollegeId(e.target.value)}
            >
              {initialColleges.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.state})
                </option>
              ))}
            </NativeSelect>
          </div>

          <div className="space-y-2">
            <Label htmlFor="h6-text">Paste Section H6 text</Label>
            <Textarea
              id="h6-text"
              rows={7}
              value={h6Text}
              onChange={(e) => setH6Text(e.target.value)}
              placeholder="H6. Indicate your institution's policy regarding institutional scholarship and grant aid for undergraduate degree-seeking nonresidents..."
            />
          </div>

          <Button
            type="button"
            disabled={h6Busy || !h6Text.trim()}
            onClick={() => void previewH6()}
            className="min-h-11 px-4"
          >
            <FileSearch className="size-4" aria-hidden="true" />
            Extract Section H6
          </Button>

          {h6Extract ? (
            <div className="space-y-4 rounded-xl border bg-subtle/50 p-4">
              {h6Extract.warnings.length > 0 ? (
                <ul className="list-disc pl-5 text-xs text-warn-ink">
                  {h6Extract.warnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              ) : null}

              <div className="grid gap-3 sm:grid-cols-[repeat(3,minmax(0,1fr))]">
                <div className="space-y-1">
                  <Label htmlFor="h6-policy">Intl aid policy</Label>
                  <NativeSelect
          id="h6-policy"
          
          value={h6Policy}
          onChange={(e) =>
                      setH6Policy(e.target.value as IntlAidPolicy)
                    }
                  >
                    <option value="NEED_BLIND">NEED_BLIND</option>
                    <option value="NEED_AWARE">NEED_AWARE</option>
                    <option value="LIMITED">LIMITED</option>
                    <option value="NONE">NONE</option>
                    <option value="UNKNOWN">UNKNOWN</option>
                  </NativeSelect>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="h6-recip">Intl recipients count</Label>
                  <Input
                    id="h6-recip"
                    type="number"
                    min={0}
                    value={h6Recipients}
                    onChange={(e) => setH6Recipients(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="h6-avg">Avg intl award (USD)</Label>
                  <Input
                    id="h6-avg"
                    type="number"
                    min={0}
                    value={h6AvgAward}
                    onChange={(e) => setH6AvgAward(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="size-5"
                    checked={h6FullNeed}
                    onChange={(e) => setH6FullNeed(e.target.checked)}
                  />
                  Meets full need
                </label>
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="size-5"
                    checked={h6Merit}
                    onChange={(e) => setH6Merit(e.target.checked)}
                  />
                  Merit aid available
                </label>
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="size-5"
                    checked={h6Isfaa}
                    onChange={(e) => setH6Isfaa(e.target.checked)}
                  />
                  ISFAA accepted
                </label>
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="size-5"
                    checked={h6Css}
                    onChange={(e) => setH6Css(e.target.checked)}
                  />
                  CSS Profile required
                </label>
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="size-5"
                    checked={h6CssWaiver}
                    onChange={(e) => setH6CssWaiver(e.target.checked)}
                  />
                  CSS fee waiver
                </label>
              </div>

              <div className="space-y-1">
                <Label htmlFor="h6-url">CDS document URL (optional)</Label>
                <Input
                  id="h6-url"
                  type="url"
                  value={h6SourceUrl}
                  onChange={(e) => setH6SourceUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>

              <Button
                type="button"
                disabled={h6Busy}
                onClick={() => void applyH6()}
                className="min-h-11 px-5"
              >
                Save to CollegeAid &amp; log source
              </Button>
            </div>
          ) : null}
        </Card>
      ) : null}

      {/* TAB 4: COLLEGE SCORECARD IMPORT */}
      {tab === "scorecard" ? (
        <div className="space-y-6">
          <Card className="space-y-4 p-6">
            <div className="space-y-1">
              <h2 className="text-body font-semibold tracking-[-.01em] text-ink">
                Search US College Scorecard
              </h2>
              <p className="text-sm text-ink-2">
                Imports official US government admission rates, SAT quartiles, COA, size,
                retention, and nonresident share without overwriting manually verified aid or
                rounds.
              </p>
            </div>
            <form onSubmit={searchScorecard} className="flex flex-wrap gap-3">
              <Input
                value={scQuery}
                onChange={(e) => setScQuery(e.target.value)}
                placeholder="Search college name (e.g. Amherst)"
                className="flex-1"
                required
              />
              <Button type="submit" disabled={scBusy} className="min-h-11 px-4">
                <Globe className="size-4" aria-hidden="true" />
                Search Scorecard
              </Button>
            </form>

            {scResults.length > 0 ? (
              <ul className="divide-y">
                {scResults.map((r) => (
                  <li
                    key={r.slug}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div>
                      <div className="text-sm font-semibold text-ink">{r.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {r.city}, {r.state} · {r.control} ·{" "}
                        {r.admitRate != null
                          ? `${Math.round(r.admitRate * 100)}% admit`
                          : "Admit n/a"}{" "}
                        ·{" "}
                        {r.sat25 != null && r.sat75 != null
                          ? `SAT ${r.sat25}–${r.sat75}`
                          : "SAT n/a"}
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={scBusy}
                      className="min-h-11 px-4"
                      onClick={() => void importMapped(r)}
                    >
                      <Database className="size-4" aria-hidden="true" />
                      Import / update
                    </Button>
                  </li>
                ))}
              </ul>
            ) : null}
          </Card>

          <Card className="space-y-3 p-6">
            <h3 className="text-base font-semibold text-ink">
              Offline fallback: paste raw Scorecard JSON record
            </h3>
            <Textarea
              rows={5}
              value={scRawJson}
              onChange={(e) => setScRawJson(e.target.value)}
              placeholder='{"school.name": "Example College", "school.city": "Boston", "school.state": "MA", ...}'
            />
            <Button
              type="button"
              variant="secondary"
              disabled={scBusy || !scRawJson.trim()}
              onClick={() => void importRawJson()}
              className="min-h-11 px-4"
            >
              Import JSON record
            </Button>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
