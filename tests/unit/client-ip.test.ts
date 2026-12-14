import { describe, expect, it } from "vitest";
import { extractClientIp } from "@/lib/client-ip";

describe("extractClientIp", () => {
  it("picks the first address in x-forwarded-for", () => {
    const headers = new Headers({
      "x-forwarded-for": " 203.0.113.9 , 10.0.0.1 ",
      "x-real-ip": "198.51.100.2",
    });
    expect(extractClientIp(headers)).toBe("203.0.113.9");
  });

  it("falls back to x-real-ip when x-forwarded-for is absent", () => {
    const headers = new Headers({ "x-real-ip": " 198.51.100.42 " });
    expect(extractClientIp(headers)).toBe("198.51.100.42");
  });

  it("returns null when no IP headers are set", () => {
    expect(extractClientIp(new Headers())).toBeNull();
  });

  it("caps length at 64 characters and strips whitespace", () => {
    const headers = new Headers({
      "x-forwarded-for": `${"a".repeat(80)} `,
    });
    expect(extractClientIp(headers)).toHaveLength(64);
  });
});
