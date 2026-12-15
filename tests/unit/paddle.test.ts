import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { subscriptionFromEvent, verifyPaddleSignature } from "@/lib/paddle";

const secret = "pdl_ntfset_test";
const body = JSON.stringify({ event_type: "subscription.created", data: { id: "sub_1" } });
const now = 1_800_000_000;
const sign = (ts: number, b = body) => `ts=${ts};h1=${createHmac("sha256", secret).update(`${ts}:${b}`).digest("hex")}`;

describe("verifyPaddleSignature", () => {
  it("accepts a correct, fresh signature", () => {
    expect(verifyPaddleSignature(body, sign(now), secret, { now })).toBe(true);
  });
  it("accepts a key-rotation header with multiple h1 values when one matches and ignores malformed segments", () => {
    const sig = createHmac("sha256", secret).update(`${now}:${body}`).digest("hex");
    expect(verifyPaddleSignature(body, `ts=${now};junksegment;h1=${"0".repeat(64)};h1=${sig}`, secret, { now })).toBe(true);
    expect(verifyPaddleSignature(body, `ts=${now};junksegment;h1=${"0".repeat(64)}`, secret, { now })).toBe(false);
  });
  it("rejects a tampered body, wrong secret, stale or missing header, and junk", () => {
    expect(verifyPaddleSignature(body + " ", sign(now), secret, { now })).toBe(false);
    expect(verifyPaddleSignature(body, sign(now), "other", { now })).toBe(false);
    expect(verifyPaddleSignature(body, sign(now - 1000), secret, { now })).toBe(false);
    expect(verifyPaddleSignature(body, null, secret, { now })).toBe(false);
    expect(verifyPaddleSignature(body, "ts=abc;h1=zz", secret, { now })).toBe(false);
    expect(verifyPaddleSignature(body, sign(now), "", { now })).toBe(false);
  });
});

describe("subscriptionFromEvent", () => {
  const custom = { userId: "u1", tier: "PLUS", regionTier: "B" };
  it("maps an active Plus subscription with its period end", () => {
    const r = subscriptionFromEvent({ event_type: "subscription.updated", data: { id: "sub_1", status: "active", customer_id: "ctm_1", custom_data: custom, current_billing_period: { ends_at: "2027-01-01T00:00:00Z" } } });
    expect(r).toMatchObject({ userId: "u1", tier: "PLUS", status: "ACTIVE", paddleSubscriptionId: "sub_1", regionTier: "B" });
    expect(r?.currentPeriodEnd?.toISOString()).toBe("2027-01-01T00:00:00.000Z");
  });
  it("maps cancel and past due", () => {
    expect(subscriptionFromEvent({ event_type: "subscription.canceled", data: { id: "s", status: "canceled", custom_data: custom } })?.status).toBe("CANCELED");
    expect(subscriptionFromEvent({ event_type: "subscription.updated", data: { id: "s", status: "past_due", custom_data: custom } })?.status).toBe("PAST_DUE");
  });
  it("gives a Season Pass six months from payment", () => {
    const now = new Date("2026-12-14T00:00:00Z");
    const r = subscriptionFromEvent({ event_type: "transaction.completed", data: { custom_data: { userId: "u1", tier: "SEASON_PASS" } } }, now);
    expect(r?.tier).toBe("SEASON_PASS");
    expect(r?.currentPeriodEnd?.toISOString()).toBe("2027-06-14T00:00:00.000Z");
  });
  it("ignores events without our userId/tier, unknown tiers and unknown statuses", () => {
    expect(subscriptionFromEvent({ event_type: "subscription.created", data: { status: "active" } })).toBeNull();
    expect(subscriptionFromEvent({ event_type: "subscription.created", data: { status: "active", custom_data: { userId: "u", tier: "ADMIN" } } })).toBeNull();
    expect(subscriptionFromEvent({ event_type: "subscription.created", data: { status: "paused", custom_data: custom } })).toBeNull();
    expect(subscriptionFromEvent({ event_type: "transaction.completed", data: { custom_data: custom } })).toBeNull();
  });
});
