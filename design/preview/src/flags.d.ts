// country-flag-icons ships types, but this TypeScript resolves its "require" entry; the flags used here, typed.
declare module "country-flag-icons/react/3x2" {
  import type { ComponentType, SVGProps } from "react";
  type Flag = ComponentType<SVGProps<SVGSVGElement> & { title?: string }>;
  export const IN: Flag, UZ: Flag, NG: Flag, VN: Flag, BR: Flag;
}
