import { describe, expect, it } from "vitest";
import { safeNextPath } from "@/lib/safe-redirect";

describe("safeNextPath", () => {
  it("allows clean relative app routes and preserves query params", () => {
    expect(safeNextPath("/home")).toBe("/home");
    expect(safeNextPath("/colleges/explore?aid=full")).toBe(
      "/colleges/explore?aid=full",
    );
    expect(safeNextPath("/onboarding")).toBe("/onboarding");
  });

  it("blocks external URLs, protocol-relative URLs, backslashes, and control characters", () => {
    expect(safeNextPath("https://evil.example/home")).toBe("/home");
    expect(safeNextPath("//evil.example")).toBe("/home");
    expect(safeNextPath("/\\evil.example")).toBe("/home");
    expect(safeNextPath("/%2f%2fevil.example")).toBe("/home");
    expect(safeNextPath("/home\nLocation: evil")).toBe("/home");
  });

  it("prevents auth redirect loops and respects custom fallback", () => {
    expect(safeNextPath("/sign-in")).toBe("/home");
    expect(safeNextPath("/login")).toBe("/home");
    expect(safeNextPath("/api/auth/session")).toBe("/home");
    expect(safeNextPath("", "/onboarding")).toBe("/onboarding");
    expect(safeNextPath(null, "/onboarding")).toBe("/onboarding");
  });
});
