"use client";

import * as React from "react";
import { Check, Close, Plus } from "./icons";
import { Button } from "./button";
import { cn } from "@/lib/utils";

/**
 * Quiet "Add, then remove" interaction (`design/APP-BUILD.md`):
 * - `!added`: shows `<Plus />` + `addLabel` ("Add to list").
 * - On add: settles into `<Check />` + `addedLabel` ("Added") for 1.2s.
 * - Hover / keyboard focus on settled `Added` swaps cleanly to `<Close />` + `removeLabel` ("Remove")
 *   so undo is obvious without cluttering the resting row.
 * - On coarse pointers (phone), a tap on settled `Added` arms `"Remove"` and the second tap confirms.
 */
export function AddRemoveButton({
  added,
  pending = false,
  addLabel = "Add to list",
  addedLabel = "Added",
  removeLabel = "Remove",
  onAdd,
  onRemove,
  size = "default",
  variant = "secondary",
  itemName,
  className,
}: {
  added: boolean;
  pending?: boolean;
  addLabel?: string;
  addedLabel?: string;
  removeLabel?: string;
  onAdd: () => Promise<void> | void;
  onRemove: () => Promise<void> | void;
  size?: "sm" | "default" | "lg";
  variant?: "default" | "secondary";
  /** Names the thing in the accessible label when many buttons share a page ("Add Reed College to your list"). */
  itemName?: string;
  className?: string;
}) {
  const [justAdded, setJustAdded] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [armedMobile, setArmedMobile] = React.useState(false);
  const prevAdded = React.useRef(added);

  React.useEffect(() => {
    if (!prevAdded.current && added) {
      setJustAdded(true);
      setArmedMobile(false);
      const t = window.setTimeout(() => setJustAdded(false), 1200);
      prevAdded.current = true;
      return () => window.clearTimeout(t);
    }
    if (!added) {
      setJustAdded(false);
      setArmedMobile(false);
    }
    prevAdded.current = added;
  }, [added]);

  React.useEffect(() => {
    if (!armedMobile) return;
    const t = window.setTimeout(() => setArmedMobile(false), 3500);
    return () => window.clearTimeout(t);
  }, [armedMobile]);

  const showRemove = added && !justAdded && (hovered || focused || armedMobile);

  const handleClick = () => {
    if (pending) return;
    if (!added) {
      void onAdd();
      return;
    }
    if (justAdded) return;
    const isCoarse =
      typeof window !== "undefined" &&
      window.matchMedia?.("(pointer: coarse)").matches;
    if (isCoarse && !armedMobile) {
      setArmedMobile(true);
      return;
    }
    setArmedMobile(false);
    void onRemove();
  };

  return (
    <Button
      type="button"
      size={size}
      variant={added ? "secondary" : variant}
      disabled={pending}
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setArmedMobile(false);
      }}
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        setArmedMobile(false);
      }}
      aria-label={
        itemName
          ? added
            ? `${itemName} added to your list — click to ${removeLabel.toLowerCase()}`
            : `${addLabel} ${itemName} to your list`
          : added
            ? `${addedLabel} — click to ${removeLabel.toLowerCase()}`
            : addLabel
      }
      className={cn(
        "min-h-11 transition-colors active:scale-[0.98]",
        showRemove && "text-bad-dark hover:bg-bad-bg/60",
        className,
      )}
    >
      {!added ? (
        <>
          <Plus className="size-4" aria-hidden="true" />
          {addLabel}
        </>
      ) : showRemove ? (
        <>
          <Close className="size-4" aria-hidden="true" />
          {removeLabel}
        </>
      ) : (
        <>
          <Check className="size-4 text-ok-dark" bold aria-hidden="true" />
          {addedLabel}
        </>
      )}
    </Button>
  );
}
