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
      message: `You can only apply Early Decision to one college (${names(ed)}). ED is binding.`,
      collegeIds: ed.map((r) => r.collegeId),
    });
  }

  if (ed.length > 0 && restrictive.length > 0) {
    out.push({
      severity: "error",
      code: "ED_WITH_REA",
      message: `Restrictive early action (${names(restrictive)}) generally does not allow a binding early plan at another college (${names(ed)}). Confirm each college's policy.`,
      collegeIds: [...ed, ...restrictive].map((r) => r.collegeId),
    });
  }

  if (restrictive.length > 1) {
    out.push({
      severity: "error",
      code: "MULTIPLE_REA",
      message: `Restrictive early action usually limits you to one college (${names(restrictive)}).`,
      collegeIds: restrictive.map((r) => r.collegeId),
    });
  }

  if (ed.length > 0 && ed2.length > 0) {
    out.push({
      severity: "warning",
      code: "ED_AND_ED2",
      message: `ED2 only makes sense if you are not admitted in your ED round. If admitted to ${names(ed)}, you must withdraw ${names(ed2)}.`,
      collegeIds: [...ed, ...ed2].map((r) => r.collegeId),
    });
  }

  if (binding.length > 0 && rounds.length > binding.length) {
    out.push({
      severity: "info",
      code: "BINDING_WITHDRAW",
      message: `If you are admitted through a binding round (${names(binding)}), you must withdraw all other applications. Compare aid first: international students should check full-need policy before committing.`,
      collegeIds: binding.map((r) => r.collegeId),
    });
  }

  const flagged = rounds.filter((r) => r.isRestrictive && r.roundType === "EA");
  if (flagged.length > 1) {
    out.push({
      severity: "warning",
      code: "RESTRICTIVE_EARLY_LIMIT",
      message: `These Early Action rounds are marked restrictive (${names(flagged)}). Check whether you can apply to more than one.`,
      collegeIds: flagged.map((r) => r.collegeId),
    });
  }

  return out;
}
