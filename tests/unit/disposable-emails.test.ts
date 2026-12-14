import { describe, expect, it } from "vitest";
import {
  isDisposableEmail,
  normalizeEmail,
} from "@/lib/disposable-emails";

describe("disposable-emails", () => {
  it("normalizes casing and whitespace", () => {
    expect(normalizeEmail("  Priya.Sharma@Example.COM ")).toBe(
      "priya.sharma@example.com",
    );
  });

  it("blocks common disposable email domains and their subdomains", () => {
    expect(isDisposableEmail("test@mailinator.com")).toBe(true);
    expect(isDisposableEmail("Test@YOPMAIL.com")).toBe(true);
    expect(isDisposableEmail("user@sub.mailinator.com")).toBe(true);
    expect(isDisposableEmail("foo@10minutemail.com")).toBe(true);
  });

  it("allows standard personal and school email providers", () => {
    expect(isDisposableEmail("student@gmail.com")).toBe(false);
    expect(isDisposableEmail("applicant@school.edu")).toBe(false);
    expect(isDisposableEmail("daler@outlook.com")).toBe(false);
  });
});
