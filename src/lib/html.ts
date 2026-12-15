const HTML_ESCAPE: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Escapes HTML special characters so user/stored strings stay safe inside HTML markup and attributes. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => HTML_ESCAPE[ch] ?? ch);
}

/** Converts plain text into paragraph-delimited HTML after escaping every HTML character. */
export function textToSafeHtml(text: string): string {
  const normalized = text.replace(/\r\n/g, "\n");
  const escaped = escapeHtml(normalized);
  return `<p>${escaped.replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br/>")}</p>`;
}
