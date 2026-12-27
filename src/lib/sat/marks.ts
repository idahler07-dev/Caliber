export type Mark = [start: number, end: number];

/** Adds a range and merges any it touches, so marks never overlap. */
export function addMark(marks: Mark[], next: Mark): Mark[] {
  const isValid = ([a, b]: Mark): boolean => Number.isFinite(a) && Number.isFinite(b);
  const normalize = ([a, b]: Mark): Mark => (a <= b ? [a, b] : [b, a]);
  const all = [...marks, next].filter(isValid).map(normalize).sort((a, b) => a[0] - b[0]);
  const out: Mark[] = [];
  for (const m of all) {
    const last = out[out.length - 1];
    if (last && m[0] <= last[1]) last[1] = Math.max(last[1], m[1]);
    else out.push([m[0], m[1]]);
  }
  return out;
}
