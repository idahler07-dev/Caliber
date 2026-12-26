"use client";

import * as React from "react";
import Link from "next/link";
import { Sheet } from "@/components/ui/overlays";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AddRemoveButton } from "@/components/ui/add-remove-button";
import { Check, Plus } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

/*
 * One-click "Add" on rows that list colleges (Explore, Home), issue #56 A1. The kit's add-then-remove
 * button: Add, then "Added" with a tick, then Remove on hover or a second tap on a phone. Calls the
 * list API, says what happened in a toast with Undo, and refreshes the page's server data.
 */
export function QuickListToggle({
  collegeId,
  collegeName,
  initiallyAdded,
  className,
  variant = "compact",
}: {
  collegeId: string;
  collegeName: string;
  initiallyAdded: boolean;
  className?: string;
  /** compact: a 32x32 + / tick toggle for college rows (Dec 19). wide: the labelled button. */
  variant?: "compact" | "wide";
}) {
  const router = useRouter();
  const [limit, setLimit] = React.useState<number | null>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const [added, setAdded] = React.useState(initiallyAdded);
  const [pending, setPending] = React.useState(false);

  React.useEffect(() => setAdded(initiallyAdded), [initiallyAdded]);

  const post = React.useCallback(
    () =>
      fetch("/api/colleges/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collegeId }),
      }),
    [collegeId],
  );
  const del = React.useCallback(
    () => fetch(`/api/colleges/list?collegeId=${encodeURIComponent(collegeId)}`, { method: "DELETE" }),
    [collegeId],
  );

  const remove = React.useCallback(async () => {
    setPending(true);
    try {
      const res = await del();
      if (!res.ok) {
        toast.error(`Couldn't remove ${collegeName}. Try again.`);
        return;
      }
      setAdded(false);
      toast(`Removed ${collegeName}`, {
        action: {
          label: "Undo",
          onClick: () =>
            void post().then((r) => {
              if (r.ok) {
                setAdded(true);
                router.refresh();
              }
            }),
        },
      });
      router.refresh();
    } catch {
      toast.error(`Couldn't remove ${collegeName}. Check your connection and try again.`);
    } finally {
      setPending(false);
    }
  }, [collegeName, del, post, router]);

  const add = React.useCallback(async () => {
    setPending(true);
    try {
      const res = await post();
      const data = (await res.json().catch(() => ({}))) as { error?: string; limit?: number };
      if (!res.ok) {
        if (data.error === "free_limit_reached") {
          if (variant === "compact") {
            setLimit(data.limit ?? 8);
          } else {
            toast.error(`Free plans save up to ${data.limit ?? 8} colleges.`, {
              description: "Remove a college, or see what Plus adds.",
              action: { label: "See plans", onClick: () => router.push("/settings/plan") },
            });
          }
        } else {
          toast.error(`Couldn't add ${collegeName}. Try again.`);
        }
        return;
      }
      setAdded(true);
      toast.success(`Added ${collegeName} to your list`, {
        action: {
          label: "Undo",
          onClick: () =>
            void del().then((r) => {
              if (r.ok) {
                setAdded(false);
                router.refresh();
              }
            }),
        },
      });
      router.refresh();
    } catch {
      toast.error(`Couldn't add ${collegeName}. Check your connection and try again.`);
    } finally {
      setPending(false);
    }
  }, [collegeName, del, post, router, variant]);

  if (variant === "compact") {
    return (
      <>
        <button
          ref={trigger}
          type="button"
          aria-pressed={added}
          aria-busy={pending || undefined}
          disabled={pending}
          aria-label={added ? `${collegeName} added to your list` : `Add ${collegeName} to your list`}
          title={added ? "On your list" : "Add to list"}
          onClick={() => void (added ? remove() : add())}
          className={cn(
            "press hitbox-44 grid size-8 shrink-0 cursor-pointer place-items-center rounded-[8px] transition-colors duration-150 disabled:cursor-progress",
            added
              ? "bg-ink text-white hover:bg-ink-hover"
              : "bg-white text-ink shadow-[inset_0_0_0_1px_var(--border-default)] hover:bg-subtle hover:shadow-[inset_0_0_0_1px_var(--border-strong)]",
            className,
          )}
        >
          {added ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
        </button>
        {limit != null && (
          <Sheet open title="Your list is full" description={`Your free plan includes up to ${limit} colleges.`}
            onOpenChange={(open) => {
              if (!open) {
                setLimit(null);
                requestAnimationFrame(() => trigger.current?.focus());
              }
            }}>
            <div className="flex flex-wrap gap-2">
              <Button asChild><Link href="/colleges/list">Edit my list</Link></Button>
              <Button variant="secondary" asChild><Link href="/settings/plan">See plans</Link></Button>
            </div>
          </Sheet>
        )}
      </>
    );
  }

  return (
    <AddRemoveButton
      size="sm"
      added={added}
      pending={pending}
      addLabel="Add"
      addedLabel="Added"
      onAdd={add}
      onRemove={remove}
      itemName={collegeName}
      className={className}
    />
  );
}
