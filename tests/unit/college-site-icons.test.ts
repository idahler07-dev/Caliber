import { describe, expect, it } from "vitest";
import { iconCandidates } from "../../scripts/fetch-college-site-icons";

describe("college site icon candidates", () => {
  it("puts the apple-touch-icon first, then larger declared icons, then the default path", () => {
    const html = `<head>
      <link rel="icon" href="/favicon-32.png" sizes="32x32">
      <link rel="icon" href="/favicon-192.png" sizes="192x192">
      <link rel="apple-touch-icon" href="https://cdn.example.edu/touch.png">
    </head>`;
    expect(iconCandidates(html, "https://www.example.edu/")).toEqual([
      "https://cdn.example.edu/touch.png",
      "https://www.example.edu/favicon-192.png",
      "https://www.example.edu/favicon-32.png",
      "https://www.example.edu/apple-touch-icon.png",
    ]);
  });

  it("ignores inline data icons", () => {
    expect(iconCandidates(`<link rel="icon" href="data:image/png;base64,AAA">`, "https://a.edu/")).toEqual([
      "https://a.edu/apple-touch-icon.png",
    ]);
  });
});
