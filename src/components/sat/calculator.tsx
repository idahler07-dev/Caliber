"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/controls";
import { calc } from "@/lib/sat/engine";
import { calculatorKind, desmosKey, desmosScriptUrl } from "@/lib/sat/desmos";
import { SatReferenceArtwork } from "./reference-sheet";

/** Built-in fallback calculator (safe parser, no eval). Desmos can replace it when a key exists. */
export function Calculator() {
  const [expr, setExpr] = React.useState("");
  const result = expr.trim() ? calc(expr) : null;
  return (
    <div className="space-y-2" role="group" aria-label="Calculator">
      <Input
        aria-label="Calculator input"
        value={expr}
        onChange={(e) => setExpr(e.target.value.slice(0, 100))}
        placeholder="2 + 3 * (4 - 1)"
        inputMode="decimal"
      />
      <p aria-live="polite" className="min-h-6 text-sm">
        {expr.trim() ? (result === null ? "Check the expression" : `= ${result}`) : "Use + - * / ^ and ( )"}
      </p>
      <Button variant="ghost" onClick={() => setExpr("")}>Clear</Button>
    </div>
  );
}

export function ReferenceSheet() {
  return <SatReferenceArtwork compact />;
}

type DesmosGlobal = { GraphingCalculator: (el: HTMLElement, opts?: object) => { destroy: () => void } };

/** Desmos when a key is set and the script loads; otherwise the built-in calculator. */
export function CalculatorPanel() {
  const key = desmosKey();
  const [failed, setFailed] = React.useState(false);
  const host = React.useRef<HTMLDivElement>(null);
  const kind = calculatorKind(key, failed);

  React.useEffect(() => {
    if (kind !== "desmos" || !key) return;
    let calc: { destroy: () => void } | null = null;
    let cancelled = false;
    const mount = () => {
      const D = (window as unknown as { Desmos?: DesmosGlobal }).Desmos;
      if (cancelled || !D || !host.current) return setFailed(!D);
      calc = D.GraphingCalculator(host.current, { keypad: true, expressions: true });
    };
    if ((window as unknown as { Desmos?: unknown }).Desmos) mount();
    else {
      const s = document.createElement("script");
      s.src = desmosScriptUrl(key);
      s.async = true;
      s.onload = mount;
      s.onerror = () => setFailed(true);
      document.head.appendChild(s);
    }
    return () => {
      cancelled = true;
      calc?.destroy();
    };
  }, [kind, key]);

  if (kind === "desmos") return <div ref={host} className="h-80 w-full" data-testid="desmos" aria-label="Desmos calculator" />;
  return <Calculator />;
}
