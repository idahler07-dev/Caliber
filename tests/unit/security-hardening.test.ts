import { afterEach, describe, expect, it, vi } from "vitest";
import { summarizeAid } from "@/lib/aid-outcomes";
import { isValidCronAuth } from "@/lib/cron-auth";
import { renderDigest } from "@/lib/digest";
import { escapeHtml, textToSafeHtml } from "@/lib/html";
import { resolveActiveTier } from "@/lib/tier";
import { hashOtp } from "@/server/otp";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("resolveActiveTier", () => {
  const now = new Date("2026-12-15T00:00:00Z").getTime();

  it("treats null or FREE subscriptions as FREE", () => {
    expect(resolveActiveTier(null, now)).toBe("FREE");
    expect(resolveActiveTier(undefined, now)).toBe("FREE");
    expect(resolveActiveTier({ tier: "FREE", status: "ACTIVE", currentPeriodEnd: null }, now)).toBe("FREE");
  });

  it("grants PLUS and SEASON_PASS only when status is ACTIVE or PAST_DUE and not expired", () => {
    const future = new Date("2027-01-15T00:00:00Z");
    const past = new Date("2026-12-14T23:59:59Z");
    expect(resolveActiveTier({ tier: "PLUS", status: "ACTIVE", currentPeriodEnd: future }, now)).toBe("PLUS");
    expect(resolveActiveTier({ tier: "PLUS", status: "PAST_DUE", currentPeriodEnd: future }, now)).toBe("PLUS");
    expect(resolveActiveTier({ tier: "SEASON_PASS", status: "ACTIVE", currentPeriodEnd: future }, now)).toBe("SEASON_PASS");
    expect(resolveActiveTier({ tier: "SEASON_PASS", status: "PAST_DUE", currentPeriodEnd: null }, now)).toBe("SEASON_PASS");

    expect(resolveActiveTier({ tier: "PLUS", status: "CANCELED", currentPeriodEnd: future }, now)).toBe("FREE");
    expect(resolveActiveTier({ tier: "PLUS", status: "EXPIRED", currentPeriodEnd: future }, now)).toBe("FREE");
    expect(resolveActiveTier({ tier: "PLUS", status: "ACTIVE", currentPeriodEnd: past }, now)).toBe("FREE");
    expect(resolveActiveTier({ tier: "SEASON_PASS", status: "ACTIVE", currentPeriodEnd: past }, now)).toBe("FREE");
  });

  it("falls back to FREE on unknown tier names", () => {
    expect(resolveActiveTier({ tier: "ENTERPRISE", status: "ACTIVE", currentPeriodEnd: null }, now)).toBe("FREE");
  });
});

describe("HTML escaping for outbound emails", () => {
  it("escapes markup, quotes, and ampersands", () => {
    expect(escapeHtml(`<script>alert("xss" & '1')</script>`)).toBe(
      "&lt;script&gt;alert(&quot;xss&quot; &amp; &#39;1&#39;)&lt;/script&gt;",
    );
  });

  it("converts paragraphs and line breaks safely after escaping", () => {
    const html = textToSafeHtml(`Click <a href="http://evil.test">here</a>\r\nLine 2\r\n\r\nPara 2`);
    expect(html).toBe(
      `<p>Click &lt;a href=&quot;http://evil.test&quot;&gt;here&lt;/a&gt;<br/>Line 2</p><p>Para 2</p>`,
    );
  });
});

describe("isValidCronAuth", () => {
  it("accepts matching Bearer secret and rejects empty or mismatched tokens", () => {
    expect(isValidCronAuth("Bearer secret-123", "secret-123")).toBe(true);
    expect(isValidCronAuth("Bearer secret-123", " secret-123 \n")).toBe(true);
    expect(isValidCronAuth(null, "secret-123")).toBe(false);
    expect(isValidCronAuth("Bearer secret-123", undefined)).toBe(false);
    expect(isValidCronAuth("Bearer ", "")).toBe(false);
    expect(isValidCronAuth("Basic secret-123", "secret-123")).toBe(false);
    expect(isValidCronAuth("Bearer secret-12", "secret-123")).toBe(false);
    expect(isValidCronAuth("Bearer secret-124", "secret-123")).toBe(false);
  });
});

describe("renderDigest timezone guard", () => {
  it("falls back to UTC when a stored user timeZone is invalid", () => {
    const out = renderDigest({
      studentName: "Jordan",
      timeZone: "Mars/Olympus_Mons",
      colleges: [{ name: "MIT", category: "REACH" }],
      applications: [],
      deadlines: [{ title: "Regular Action", dueAt: new Date("2027-01-01T12:00:00Z"), college: "MIT" }],
    });
    expect(out.text).toContain("Jan 1: MIT Regular Action");
  });
});

describe("summarizeAid privacy trimming", () => {
  it("trims at least one extreme on each side for n=5 through n=9", () => {
    const five = summarizeAid([1000, 10000, 20000, 30000, 99000]);
    expect(five).toEqual({ count: 5, shown: true, median: 20000, min: 10000, max: 30000 });

    const seven = summarizeAid([500, 12000, 15000, 20000, 25000, 30000, 80000]);
    expect(seven).toEqual({ count: 7, shown: true, median: 20000, min: 12000, max: 30000 });

    const nine = summarizeAid([100, 10000, 15000, 20000, 25000, 30000, 35000, 40000, 95000]);
    expect(nine).toEqual({ count: 9, shown: true, median: 25000, min: 10000, max: 40000 });
  });
});

describe("OTP secret production guard", () => {
  it("throws in Vercel production when AUTH_SECRET is missing", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("AUTH_SECRET", "");
    expect(() => hashOtp("student@example.com", "123456")).toThrow("AUTH_SECRET");
  });

  it("hashes with fallback outside Vercel production", () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("AUTH_SECRET", "");
    expect(hashOtp("student@example.com", "123456")).toMatch(/^[0-9a-f]{64}$/);
  });
});
