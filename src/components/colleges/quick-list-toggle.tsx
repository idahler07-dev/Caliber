"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AddRemoveButton } from "@/components/ui/add-remove-button";
import { Button } from "@/components/ui/button";
import { Check, Plus } from "@/components/ui/icons";
import { Dialog } from "@/components/ui/overlays";
import Link from "next/link";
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
  /** compact: a round + / tick toggle for college rows. wide: the labelled button. */
  variant?: "compact" | "wide";
}) {
  const router = useRouter();
  const [added, setAdded] = React.useState(initiallyAdded);
  const [pending, setPending] = React.useState(false);
  const [full, setFull] = React.useState<number | null>(null);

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
          setFull(data.limit ?? 8);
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
  }, [collegeName, del, post, router]);

  const limit = (
    <Dialog
      open={full != null}
      onOpenChange={(o) => !o && setFull(null)}
      title="Your list is full"
      description={`The free plan holds ${full ?? 8} colleges.`}
      footer={
        <>
          <Button asChild variant="secondary"><Link href="/colleges/list">Edit my list</Link></Button>
          <Button asChild><Link href="/settings/plan">See plans</Link></Button>
        </>
      }
    />
  );

  if (variant === "compact") {
    return (
      <>
      <button
        type="button"
        aria-pressed={added}
        aria-busy={pending || undefined}
        disabled={pending}
        aria-label={added ? `${collegeName} added to your list` : `Add ${collegeName} to your list`}
        title={added ? "On your list" : "Add to list"}
        onClick={() => void (added ? remove() : add())}
        className={cn(
          "press relative grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border transition-colors duration-(--dur-fast) disabled:cursor-progress md:size-10",
          added
            ? "border-action bg-action text-on-action hover:bg-action-hover"
            : "border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-2",
          className,
        )}
      >
        {added ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
      </button>
      {limit}
      </>
    );
  }

  return (
    <>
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
    {limit}
    </>
  );
}
