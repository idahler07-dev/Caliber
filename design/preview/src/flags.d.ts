// TypeScript 7 picks the package's CommonJS entry here and misses its own types; these are the flags the preview uses.
declare module "country-flag-icons/react/3x2" {
  import type * as React from "react";
  type Flag = React.ComponentType<React.SVGProps<SVGSVGElement> & { title?: string }>;
  export const BR: Flag, IN: Flag, NG: Flag, UZ: Flag, VN: Flag;
}
