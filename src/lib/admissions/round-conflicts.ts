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
    | "ED_WITH_REA"
    | "MULTIPLE_REA"
    | "ED_AND_ED2"
    | "BINDING_WITHDRAW"
    | "RESTRICTIVE_EARLY_LIMIT";
  message: string;
  collegeIds: string[];
};

const names = (rounds: ChosenRound[]) =>
  rounds.map((r) => r.collegeName).join(", ");

export function checkRoundConflicts(rounds: ChosenRound[]): RoundConflict[] {
  const out: RoundConflict[] = [];
  const ed = rounds.filter((r) => r.roundType === "ED");
  const ed2 = rounds.filter((r) => r.roundType === "ED2");
  const restrictive = rounds.filter(
    (r) => r.roundType === "REA" || r.roundType === "SCEA",
  );
  const binding = [...ed, ...ed2];

  if (ed.length > 1) {
    out.push({
      severity: "error",
      code: "MULTIPLE_ED",
      message: `Early Decision is binding, so it goes to one college only. You have ${names(ed)}.`,
      collegeIds: ed.map((r) => r.collegeId),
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

  if (restrictive.length > 1) {
    out.push({
      severity: "error",
      code: "MULTIPLE_REA",
      message: `Restrictive Early Action usually allows one college only. You have ${names(restrictive)}.`,
      collegeIds: restrictive.map((r) => r.collegeId),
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

  const flagged = rounds.filter((r) => r.isRestrictive && r.roundType === "EA");
  if (flagged.length > 1) {
    out.push({
      severity: "warning",
      code: "RESTRICTIVE_EARLY_LIMIT",
      message: `You marked ${names(flagged)} as limiting other early plans. Check its rules before adding more.`,
      collegeIds: flagged.map((r) => r.collegeId),
    });
  }

  return out;
}
