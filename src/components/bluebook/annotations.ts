/* Pure helpers for the /mock passage highlighter (kept free of React so unit tests can load them). */
export type HlStyle = "yellow" | "pink" | "blue" | "underline";
export type Annotation = { id: string; start: number; end: number; style: HlStyle; note?: string };

/** A drag that stops mid-word takes the whole word, and edge spaces are dropped. */
export function snapToWords(text: string, start: number, end: number): { start: number; end: number } {
  const word = /[\p{L}\p{N}'’-]/u;
  while (start < end && /\s/.test(text[start] ?? "")) start++;
  while (end > start && /\s/.test(text[end - 1] ?? "")) end--;
  while (start > 0 && word.test(text[start - 1]) && word.test(text[start])) start--;
  while (end < text.length && word.test(text[end]) && word.test(text[end - 1])) end++;
  return { start, end };
}

/** New marks replace any part of older marks they overlap, so ranges never stack. */
export function placeAnnotation(list: Annotation[], next: Annotation): Annotation[] {
  const out: Annotation[] = [];
  for (const a of list) {
    if (a.end <= next.start || a.start >= next.end) {
      out.push(a);
      continue;
    }
    let hadLeft = false;
    if (a.start < next.start) {
      out.push({ ...a, id: `${a.id}l`, end: next.start });
      hadLeft = true;
    }
    if (a.end > next.end) {
      if (hadLeft) {
        const rest = { ...a };
        delete rest.note;
        out.push({ ...rest, id: `${a.id}r`, start: next.end });
      } else {
        out.push({ ...a, id: `${a.id}r`, start: next.end });
      }
    }
  }
  return [...out, next].sort((x, y) => x.start - y.start);
}
