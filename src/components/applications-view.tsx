"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/controls";
import { CollegeLogo, StepsBar } from "@/components/ui/data";

export type AppItemProp = {
  id: string;
  groupName: string;
  title: string;
  done: boolean;
  notes: string | null;
};

export type ApplicationProp = {
  id: string;
  slug: string;
  name: string;
  status: string;
  deadlineDisplay: string | null;
  items: AppItemProp[];
};

export type StartableProp = { collegeId: string; name: string };

const STATUSES = [
  "PLANNING",
  "IN_PROGRESS",
  "SUBMITTED",
  "ACCEPTED",
  "WAITLISTED",
  "DEFERRED",
  "REJECTED",
] as const;

const label = (s: string) =>
  s.charAt(0) + s.slice(1).toLowerCase().replace("_", " ");

async function call(method: string, body: unknown) {
  const res = await fetch("/api/applications", {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.ok;
}

export function ApplicationsView({
  applications,
  startable,
}: {
  applications: ApplicationProp[];
  startable: StartableProp[];
}) {
  const router = useRouter();

  async function run(method: string, body: unknown, errorText: string) {
    if (!(await call(method, body))) {
      toast.error(errorText);
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {startable.length > 0 ? (
        <Card className="gap-3 p-5">
          <p className="text-sm font-semibold text-ink">Start an application</p>
          <div className="flex flex-wrap gap-2">
            {startable.map((s) => (
              <Button
                key={s.collegeId}
                variant="secondary"
                onClick={() =>
                  run("POST", { collegeId: s.collegeId }, "Could not start that application.")
                }
              >
                {s.name}
              </Button>
            ))}
          </div>
        </Card>
      ) : null}

      {applications.length === 0 && startable.length === 0 ? (
        <p className="text-sm text-ink-2">
          Add colleges on{" "}
          <Link href="/colleges/explore" className="font-semibold underline">
            Explore
          </Link>{" "}
          first, then start an application here.
        </p>
      ) : null}

      {applications.map((app) => {
        const done = app.items.filter((i) => i.done).length;
        const groups = Array.from(new Set(app.items.map((i) => i.groupName)));
        return (
          <Card key={app.id} className="gap-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <CollegeLogo name={app.name} size={40} className="mt-0.5" />
                <div>
                  <Link
                    href={`/colleges/${app.slug}`}
                    className="text-base font-semibold text-ink hover:underline"
                  >
                    {app.name}
                  </Link>
                  <p className="text-sm text-ink-2 tabular-nums">
                    {done} of {app.items.length} done
                    {app.deadlineDisplay ? ` · ${app.deadlineDisplay}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label={`Status for ${app.name}`}
                  className="h-11 rounded-[10px] bg-white px-3 text-sm text-ink shadow-[0_0_0_1px_var(--input)]"
                  value={app.status}
                  onChange={(e) =>
                    run(
                      "PATCH",
                      { applicationId: app.id, status: e.target.value },
                      "Could not update status.",
                    )
                  }
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {label(s)}
                    </option>
                  ))}
                </select>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete application for ${app.name}`}
                  onClick={() =>
                    run("DELETE", { applicationId: app.id }, "Could not delete.")
                  }
                >
                  <Trash className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
            {app.items.length > 0 ? (
              <StepsBar done={done} total={app.items.length} />
            ) : null}
            {groups.map((g) => (
              <div key={g} className="space-y-2 border-t pt-3">
                <p className="text-label font-medium text-muted-foreground">
                  {g}
                </p>
                <ul className="space-y-2">
                  {app.items
                    .filter((i) => i.groupName === g)
                    .map((item) => (
                      <li key={item.id}>
                        <label className="flex items-start gap-3 text-sm">
                          <input
                            type="checkbox"
                            className="mt-0.5 size-5"
                            checked={item.done}
                            onChange={(e) =>
                              run(
                                "PATCH",
                                { itemId: item.id, done: e.target.checked },
                                "Could not update.",
                              )
                            }
                          />
                          <span>
                            <span className={item.done ? "text-ink-2 line-through" : "text-ink"}>
                              {item.title}
                            </span>
                            {item.notes ? (
                              <span className="block text-xs text-ink-2">{item.notes}</span>
                            ) : null}
                          </span>
                        </label>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </Card>
        );
      })}
      <p className="text-xs text-ink-2">
        Checklists are a starting point built from our data. Always confirm requirements on
        the college&apos;s own site.
      </p>
    </div>
  );
}
