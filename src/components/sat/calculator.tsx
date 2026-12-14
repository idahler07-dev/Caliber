"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/controls";
import { calc } from "@/lib/sat/engine";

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
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm" aria-label="Math reference sheet">
      <li>Circle: area = πr², circumference = 2πr</li>
      <li>Rectangle: area = length × width</li>
      <li>Triangle: area = ½ × base × height</li>
      <li>Right triangle: a² + b² = c²</li>
      <li>Rectangular solid: volume = length × width × height</li>
      <li>Cylinder: volume = πr²h</li>
      <li>The angles of a triangle add to 180°</li>
      <li>Special right triangles: 30-60-90 (x, x√3, 2x) and 45-45-90 (x, x, x√2)</li>
    </ul>
  );
}
