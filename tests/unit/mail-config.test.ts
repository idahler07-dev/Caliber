import { afterEach, describe, expect, it, vi } from "vitest";
import { getMailFrom, getMailTransport, isRealMailConfigured, RESEND_TEST_SENDER } from "@/lib/mail-config";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("mail config", () => {
  it("uses the outbox when MAIL_TRANSPORT is unset or unknown", () => {
    vi.stubEnv("MAIL_TRANSPORT", "");
    expect(getMailTransport()).toBe("outbox");
    vi.stubEnv("MAIL_TRANSPORT", "carrier-pigeon");
    expect(getMailTransport()).toBe("outbox");
    expect(isRealMailConfigured()).toBe(false);
  });

  it("counts Resend as set up only once the API key is there", () => {
    vi.stubEnv("MAIL_TRANSPORT", " Resend ");
    vi.stubEnv("RESEND_API_KEY", "");
    expect(getMailTransport()).toBe("resend");
    expect(isRealMailConfigured()).toBe(false);
    vi.stubEnv("RESEND_API_KEY", "re_test_key");
    expect(isRealMailConfigured()).toBe(true);
  });

  it("counts SMTP as set up only once the host is there", () => {
    vi.stubEnv("MAIL_TRANSPORT", "smtp");
    vi.stubEnv("SMTP_HOST", "");
    expect(isRealMailConfigured()).toBe(false);
    vi.stubEnv("SMTP_HOST", "smtp.example.com");
    expect(isRealMailConfigured()).toBe(true);
  });

  it("sends from MAIL_FROM, or from Resend's test sender until a domain is set", () => {
    vi.stubEnv("MAIL_TRANSPORT", "resend");
    vi.stubEnv("MAIL_FROM", "");
    expect(getMailFrom()).toBe(RESEND_TEST_SENDER);
    vi.stubEnv("MAIL_FROM", "Caliber <codes@mail.caliber.app>");
    expect(getMailFrom()).toBe("Caliber <codes@mail.caliber.app>");
  });
});
