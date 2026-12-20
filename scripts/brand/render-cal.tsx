// Renders the live Cal (calm, soft finish) to scripts/brand/cal-calm.svg for build.mjs.
// Run: npx tsx --tsconfig tsconfig.json scripts/brand/render-cal.tsx
import * as React from "react";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { Cal } from "@/components/ui/cal";

const svg = renderToStaticMarkup(<Cal size={132} mood="calm" finish="soft" alive={false} shadow />);
fs.writeFileSync("scripts/brand/cal-calm.svg", svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"') + "\n");
