/*
 * Official logos of the organisations Caliber points students to.
 * Files and where each was taken from: public/brand/orgs/SOURCES.md.
 * Caliber is not affiliated with any of them; show ORG_NOT_AFFILIATED nearby.
 */
export type OrgId = "college-board" | "bluebook" | "css-profile" | "toefl" | "ielts" | "duolingo-english-test";

export type OrgLogoMeta = {
  name: string;
  owner: string;
  src: string;
  width: number;
  height: number;
  /** Lockup drawn on its own dark tile. */
  boxed?: boolean;
  /** Optical size: wide lockups with small lettering show a little taller so all logos read the same size. */
  scale?: number;
};

export const ORG_LOGOS: Record<OrgId, OrgLogoMeta> = {
  "college-board": { name: "College Board", owner: "College Board", src: "/brand/orgs/college-board.png", width: 368, height: 64 },
  bluebook: { name: "Bluebook", owner: "College Board", src: "/brand/orgs/bluebook.png", width: 210, height: 64, boxed: true },
  "css-profile": { name: "CSS Profile", owner: "College Board", src: "/brand/orgs/css-profile.png", width: 295, height: 64, boxed: true },
  toefl: { name: "TOEFL", owner: "ETS", src: "/brand/orgs/toefl.png", width: 215, height: 64 },
  ielts: { name: "IELTS", owner: "the IELTS partners", src: "/brand/orgs/ielts.png", width: 222, height: 64, scale: 0.9 },
  "duolingo-english-test": {
    name: "Duolingo English Test",
    owner: "Duolingo",
    src: "/brand/orgs/duolingo-english-test.png",
    width: 426,
    height: 64,
    scale: 1.3,
  },
};

/** "Logos belong to ETS and Duolingo. Caliber is not affiliated with them." */
export function orgNotAffiliated(ids: OrgId[]): string {
  const owners = [...new Set(ids.map((id) => ORG_LOGOS[id].owner))];
  const list =
    owners.length <= 1 ? owners.join("") : `${owners.slice(0, -1).join(", ")} and ${owners[owners.length - 1]}`;
  const one = owners.length === 1;
  return `${one ? "Logo belongs" : "Logos belong"} to ${list}. Caliber is not affiliated with ${one ? "it" : "them"}.`;
}
