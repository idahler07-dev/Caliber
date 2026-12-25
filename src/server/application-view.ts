import { aidFormsFor, roundFacts, type Tracked, type TrackedStep } from "@/lib/admissions/tracker";
import { listApplications } from "@/server/applications";

export type ApplicationProp = Omit<Tracked, "items"> & {
  slug: string;
  deadlineDisplay: string | null;
  items: (TrackedStep & { notes: string | null })[];
};

/** A student's applications as the list and the checklist read them. */
export async function applicationViews(userId: string, tz: string, now: Date): Promise<ApplicationProp[]> {
  const apps = await listApplications(userId);
  return apps.map((a) => {
    const facts = roundFacts(a, tz, now);
    return {
      id: a.id,
      slug: a.college.slug,
      name: a.college.name,
      status: a.status,
      round: facts.round,
      pickHref: facts.pickHref,
      roundsClosed: facts.roundsClosed,
      dueAt: facts.dueAt,
      deadlineDisplay: facts.deadlineDisplay,
      essays: a.essays,
      aidForms: aidFormsFor(a.items, a.college.aid),
      items: a.items.map((i) => ({ id: i.id, groupName: i.groupName, title: i.title, done: i.done, notes: i.notes })),
    };
  });
}
