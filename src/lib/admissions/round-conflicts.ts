/**
 * ED / ED2 / EA / REA / SCEA conflict checker for a student's chosen rounds.
 * Pure function. General rules only; each college's own policy text is the
 * source of truth, so messages tell students to confirm with the college.
 */

export type RoundType =
  | "ED"
  | "ED2"
  | "EA"
  | "REA"
  | "SCEA"
  | "RD"
  | "ROLLING"
  | "PRIORITY";

export type ChosenRound = {
  collegeId: string;
  collegeName: string;
  roundType: RoundType;
  isRestrictive?: boolean;
};

export type RoundConflict = {
  severity: "error" | "warning" | "info";
  code:
    | "MULTIPLE_ED"
    | "MULTIPLE_ED2"
    | "ED_WITH_REA"
    | "RESTRICTIVE_EA_WITH_ED"
    | "MULTIPLE_REA"
    | "REA_WITH_EA"
    | "ED_AND_ED2"
    | "BINDING_WITHDRAW"
    | "RESTRICTIVE_EARLY_LIMIT"
    | "DUPLICATE_COLLEGE";
  message: string;
  collegeIds: string[];
};

const names = (rounds: ChosenRound[]) =>
  rounds.map((r) => r.collegeName).join(", ");

export function checkRoundConflicts(rounds: ChosenRound[]): RoundConflict[] {
  const out: RoundConflict[] = [];
  const ed = rounds.filter((r) => r.roundType === "ED");
  const ed2 = rounds.filter((r) => r.roundType === "ED2");
  const ea = rounds.filter((r) => r.roundType === "EA" && !r.isRestrictive);
  const restrictive = rounds.filter(
    (r) => r.roundType === "REA" || r.roundType === "SCEA",
  );
  const flagged = rounds.filter((r) => r.isRestrictive && r.roundType === "EA");
  const binding = [...ed, ...ed2];

  if (ed.length > 1) {
    out.push({
      severity: "error",
      code: "MULTIPLE_ED",
      message: `Early Decision is binding, so it goes to one college only. You have ${names(ed)}.`,
      collegeIds: ed.map((r) => r.collegeId),
    });
  }

  if (ed2.length > 1) {
    out.push({
      severity: "error",
      code: "MULTIPLE_ED2",
      message: `Early Decision II is binding, so it goes to one college only. You have ${names(ed2)}.`,
      collegeIds: ed2.map((r) => r.collegeId),
    });
  }

  if (ed.length > 0 && restrictive.length > 0) {
    out.push({
      severity: "error",
      code: "ED_WITH_REA",
      message: `${names(restrictive)} uses Restrictive Early Action, which usually rules out Early Decision at ${names(ed)}. Check both colleges' rules.`,
      collegeIds: [...ed, ...restrictive].map((r) => r.collegeId),
    });
  }

  if (flagged.length >= 1 && ed.length > 0) {
    out.push({
      severity: "error",
      code: "RESTRICTIVE_EA_WITH_ED",
      message: `${names(flagged)} has a restrictive Early Action policy that usually rules out Early Decision at ${names(ed)}. Check both colleges' rules.`,
      collegeIds: [...flagged, ...ed].map((r) => r.collegeId),
    });
  }

  if (restrictive.length + flagged.length > 1 && restrictive.length > 0) {
    const combined = [...restrictive, ...flagged];
    out.push({
      severity: "error",
      code: "MULTIPLE_REA",
      message: `Restrictive Early Action usually allows one college only. You have ${names(combined)}.`,
      collegeIds: combined.map((r) => r.collegeId),
    });
  }

  if ((restrictive.length > 0 || flagged.length > 0) && ea.length > 0) {
    const rest = [...restrictive, ...flagged];
    out.push({
      severity: "warning",
      code: "REA_WITH_EA",
      message: `${names(rest)} restricts other early applications, though many colleges allow Early Action at public universities and non-US schools. Confirm rules for ${names(ea)}.`,
      collegeIds: [...rest, ...ea].map((r) => r.collegeId),
    });
  }

  if (ed.length > 0 && ed2.length > 0) {
    out.push({
      severity: "warning",
      code: "ED_AND_ED2",
      message: `If ${names(ed)} admits you in Early Decision, you withdraw from ${names(ed2)}. Early Decision II only matters if the first round says no.`,
      collegeIds: [...ed, ...ed2].map((r) => r.collegeId),
    });
  }

  if (binding.length > 0 && rounds.length > binding.length) {
    out.push({
      severity: "info",
      code: "BINDING_WITHDRAW",
      message: `If ${names(binding)} admits you, you'll withdraw every other application. Check that it meets full need for international students before you apply.`,
      collegeIds: binding.map((r) => r.collegeId),
    });
  }

  if (flagged.length > 1) {
    out.push({
      severity: "warning",
      code: "RESTRICTIVE_EARLY_LIMIT",
      message: `You marked ${names(flagged)} as limiting other early plans. Check its rules before adding more.`,
      collegeIds: flagged.map((r) => r.collegeId),
    });
  }

  const byId = new Map<string, ChosenRound[]>();
  for (const r of rounds) {
    const idKey = r.collegeId.trim();
    if (!idKey) continue;
    const list = byId.get(idKey) ?? [];
    list.push(r);
    byId.set(idKey, list);
  }
  const reportedIds = new Set<string>();
  for (const [idKey, dupes] of byId.entries()) {
    if (dupes.length > 1) {
      reportedIds.add(idKey);
      out.push({
        severity: "warning",
        code: "DUPLICATE_COLLEGE",
        message: `${dupes[0].collegeName} appears ${dupes.length} times in your plan. You usually apply to each college in one round per cycle.`,
        collegeIds: dupes.map((r) => r.collegeId),
      });
    }
  }

  const byName = new Map<string, ChosenRound[]>();
  for (const r of rounds) {
    if (reportedIds.has(r.collegeId.trim())) continue;
    const key = r.collegeName.trim().toLowerCase();
    if (!key) continue;
    const list = byName.get(key) ?? [];
    list.push(r);
    byName.set(key, list);
  }
  for (const dupes of byName.values()) {
    if (dupes.length > 1) {
      out.push({
        severity: "warning",
        code: "DUPLICATE_COLLEGE",
        message: `${dupes[0].collegeName} appears ${dupes.length} times in your plan. You usually apply to each college in one round per cycle.`,
        collegeIds: dupes.map((r) => r.collegeId),
      });
    }
  }

  return out;
}
