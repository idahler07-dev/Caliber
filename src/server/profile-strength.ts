import "server-only";
import { evaluateProfile } from "@/lib/admissions/evaluation";
import { loadAdmissionsSignals, toEvaluationInput } from "@/server/admissions";

/*
 * Profile strength is the one profile metric (Dec 19 overhaul): the 0-100 total of the four-part
 * evaluation. The sidebar meter and the Profile page both read it, so they always agree.
 */
export async function profileStrength(
  user: Parameters<typeof toEvaluationInput>[0] & { id: string },
): Promise<number> {
  const signals = await loadAdmissionsSignals(user.id);
  return evaluateProfile(toEvaluationInput(user, signals)).total;
}
