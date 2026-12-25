"use client";
/*
 * Dialog, Sheet and Tooltip: Radix primitives (shadcn/ui) animated with Motion.
 * Rules (PLAN 11.5, 11.7): destructive actions confirm in a Dialog; filters and
 * "add" forms open in a Sheet (from the right on desktop, from the bottom on
 * phone); tooltips explain jargon and label icon buttons, and also open on
 * keyboard focus and on tap, so nothing depends on hover.
 * Motion: enter 200-300ms ease-out, leave 150ms ease-in; reduced motion fades only.
 */
import * as React from "react";
import { Dialog as D, Tooltip as T } from "radix-ui";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Close } from "./icons";
import { Button } from "./button";
import { cn } from "@/lib/utils";

const EO = [0.16, 1, 0.3, 1] as const;
const EI = [0.7, 0, 0.84, 0] as const;

function Overlay() {
  return (
    <D.Overlay forceMount asChild>
      <motion.div
        className="fixed inset-0 z-[70] bg-[rgba(17,17,17,0.32)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.2, ease: EO } }}
        exit={{ opacity: 0, transition: { duration: 0.15, ease: EI } }}
      />
    </D.Overlay>
  );
}

function CloseX() {
  return (
    <D.Close asChild>
      <Button variant="ghost" size="icon-sm" shape="round" aria-label="Close" className="absolute top-3.5 right-3.5">
        <Close />
      </Button>
    </D.Close>
  );
}

type OverlayProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
};

/* Centered dialog, 440px wide. Footer: secondary on the left, the one action on the right. */
export function Dialog({ open, onOpenChange, title, description, children, footer }: OverlayProps) {
  const still = useReducedMotion();
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <D.Portal forceMount>
            <Overlay />
            <D.Content forceMount asChild>
              <motion.div
                className="fixed top-1/2 left-1/2 z-[70] w-[min(440px,calc(100vw-32px))] rounded-[16px] border border-line bg-white p-6 shadow-[var(--sh-lg)] outline-none"
                style={{ x: "-50%", y: "-50%" }}
                initial={{ opacity: 0, scale: still ? 1 : 0.96 }}
                animate={{ opacity: 1, scale: 1, transition: { duration: 0.2, ease: EO } }}
                exit={{ opacity: 0, scale: still ? 1 : 0.98, transition: { duration: 0.15, ease: EI } }}
              >
                <D.Title className="pr-8 text-lg font-semibold leading-[26px] tracking-[-.01em] text-ink">{title}</D.Title>
                {description ? (
                  <D.Description className="mt-1.5 text-body leading-6 text-ink-2">{description}</D.Description>
                ) : (
                  <D.Description className="sr-only">{title}</D.Description>
                )}
                {children && <div className="mt-5">{children}</div>}
                {footer && <div className="mt-6 flex justify-end gap-2 max-sm:flex-col-reverse max-sm:[&>*]:w-full">{footer}</div>}
                <CloseX />
              </motion.div>
            </D.Content>
          </D.Portal>
        )}
      </AnimatePresence>
    </D.Root>
  );
}

/*
 * Side sheet on desktop (420px from the right), bottom sheet on phone.
 * `bare`: the content brings its own header and padding; the title is then only for
 * screen readers, and a 44px close button floats at the top right.
 */
export function Sheet({ open, onOpenChange, title, description, children, footer, bare = false }: OverlayProps & { bare?: boolean }) {
  const still = useReducedMotion();
  const phone = useIsPhone();
  const from = phone ? { y: "100%" } : { x: "100%" };
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <D.Portal forceMount>
            <Overlay />
            <D.Content forceMount asChild>
              <motion.div
                className={cn(
                  "fixed z-[70] flex flex-col bg-white shadow-[var(--sh-lg)] outline-none",
                  phone ? "inset-x-0 bottom-0 max-h-[75dvh] rounded-t-[20px] pb-[env(safe-area-inset-bottom)]" : "inset-y-0 right-0 w-[420px] rounded-l-[20px]",
                )}
                initial={still ? { opacity: 0 } : from}
                animate={{ x: 0, y: 0, opacity: 1, transition: { duration: 0.3, ease: EO } }}
                exit={still ? { opacity: 0 } : { ...from, transition: { duration: 0.2, ease: EI } }}
              >
                {phone && <div className="mx-auto mt-2.5 h-1 w-9 rounded-full bg-soft-press" aria-hidden="true" />}
                {bare ? (
                  <>
                    <D.Title className="sr-only">{title}</D.Title>
                    <D.Description className="sr-only">{description ?? title}</D.Description>
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
                    <D.Close asChild>
                      <Button variant="ghost" size="icon" shape="round" aria-label="Close" className="absolute top-3 right-3 z-20 md:size-11">
                        <Close />
                      </Button>
                    </D.Close>
                  </>
                ) : (
                  <>
                    <div className="relative border-b px-6 pt-5 pb-4">
                      <D.Title className="pr-8 text-lg font-semibold leading-[26px] tracking-[-.01em] text-ink">{title}</D.Title>
                      {description ? (
                        <D.Description className="mt-1 text-sm leading-[22px] text-muted-foreground">{description}</D.Description>
                      ) : (
                        <D.Description className="sr-only">{title}</D.Description>
                      )}
                      <CloseX />
                    </div>
                    <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
                  </>
                )}
                {footer && <div className="flex justify-end gap-2 border-t px-6 py-4 max-sm:[&>*]:flex-1">{footer}</div>}
              </motion.div>
            </D.Content>
          </D.Portal>
        )}
      </AnimatePresence>
    </D.Root>
  );
}

function useIsPhone() {
  const [phone, setPhone] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return phone;
}

/* Tooltip: ink, 13px, opens after 300ms on hover, at once on focus, and on tap (touch only, so a mouse click doesn't reopen it). */
export function Tooltip({
  content,
  children,
  side = "top",
}: {
  content: React.ReactNode;
  children: React.ReactElement;
  side?: "top" | "right" | "bottom" | "left";
}) {
  const [open, setOpen] = React.useState(false);
  const touch = React.useRef(false);
  return (
    <T.Provider delayDuration={300} skipDelayDuration={200}>
      <T.Root open={open} onOpenChange={setOpen}>
        <T.Trigger
          asChild
          onPointerDown={(e) => {
            touch.current = e.pointerType === "touch";
          }}
          onClick={() => {
            // Radix closes on click; on touch, open again right after so a tap shows the tip.
            if (touch.current) requestAnimationFrame(() => setOpen(true));
          }}
        >
          {children}
        </T.Trigger>
        <T.Portal>
          <T.Content
            side={side}
            sideOffset={6}
            collisionPadding={8}
            className="z-[80] max-w-[260px] origin-(--radix-tooltip-content-transform-origin) rounded-lg bg-ink px-2.5 py-1.5 text-label font-medium leading-[18px] text-white shadow-[var(--sh-md)] data-[state=closed]:animate-[tip-out_.1s_var(--ein)_both] data-[state=delayed-open]:animate-[tip-in_.15s_var(--eo)_both] data-[state=instant-open]:animate-[tip-in_.15s_var(--eo)_both]"
          >
            {content}
            <T.Arrow className="fill-ink" width={10} height={5} />
          </T.Content>
        </T.Portal>
      </T.Root>
    </T.Provider>
  );
}
