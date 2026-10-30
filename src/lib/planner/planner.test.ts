import { describe, expect, it } from "vitest";
import { estimate, functionSubtotal } from "./engine";
import { decodePlan, encodePlan } from "./codec";
import { FIXTURE_CATALOGUE as cat, WORKED_EXAMPLE } from "./fixtures";
import type { EventPlan } from "./types";

const clone = (): EventPlan => structuredClone(WORKED_EXAMPLE);

describe("worked example (illustrative fixture figures)", () => {
  const est = estimate(WORKED_EXAMPLE, cat);
  it("totals catalogue Rs 4,710,000 and estimates Rs 60,000", () => {
    expect(est.catalogueTotal).toBe(4_710_000);
    expect(est.estimateTotal).toBe(60_000);
    expect(est.indicativeTotal).toBe(4_770_000);
  });
  it("is incomplete with one item awaiting quotation", () => {
    expect(est.awaitingQuotation).toBe(1);
    expect(est.complete).toBe(false);
  });
  it("keeps functions separate (sound rig billed in its own function)", () => {
    expect(functionSubtotal(est, "f-baraat")).toBe(2_585_000 + 180_000);
    expect(functionSubtotal(est, "f-walima")).toBe(1_590_000 + 95_000);
  });
  it("bills shared photography by contract unit across covered dates", () => {
    expect(est.lines.find((l) => l.id === "s-photo")?.amount).toBe(260_000);
  });
  it("unknown price is null, not zero", () => {
    expect(est.lines.find((l) => l.id === "s-edit")?.amount).toBeNull();
  });
});

describe("alternative selections and guest counts", () => {
  it("Classic menu for walima reprices only walima", () => {
    const p = clone();
    p.functions[1].selections[1].offeringId = "classic-menu";
    const est = estimate(p, cat);
    expect(functionSubtotal(est, "f-walima")).toBe(220_000 + 350 * 2_600 + 145_000 + 95_000);
    expect(functionSubtotal(est, "f-baraat")).toBe(2_765_000);
  });
  it("600 baraat guests changes catering to Rs 2,100,000", () => {
    const p = clone();
    p.functions[0].guests = 600;
    expect(estimate(p, cat).lines.find((l) => l.id === "f-baraat:1")?.amount).toBe(2_100_000);
  });
  it("guest minimum is billed and surfaced", () => {
    const p = clone();
    p.functions[1].guests = 250;
    const line = estimate(p, cat).lines.find((l) => l.id === "f-walima:1")!;
    expect(line.amount).toBe(300 * 3_500);
    expect(line.issues[0]).toMatch(/Minimum 300/);
  });
  it("guests over space capacity block", () => {
    const p = clone();
    p.functions[1].guests = 450;
    expect(estimate(p, cat).blocking.join()).toMatch(/exceeds Shahdin Lawn capacity of 400/);
  });
  it("photography covering one date bills one day", () => {
    const p = clone();
    p.shared[0].covers = ["f-baraat"];
    expect(estimate(p, cat).lines.find((l) => l.id === "s-photo")?.amount).toBe(130_000);
  });
  it("same date is one charge only because this package's terms are per-day", () => {
    const p = clone();
    p.functions[1].date = "2027-02-13";
    expect(estimate(p, cat).lines.find((l) => l.id === "s-photo")?.amount).toBe(130_000);
  });
  it("a per-function package charges two functions on the same date separately", () => {
    const p = clone();
    p.functions[1].date = "2027-02-13";
    p.shared[0].photography = { ...p.shared[0].photography!, package: "fixture-coverage", pricingBasis: { kind: "catalogue", unit: "per-function", amount: 90_000 } };
    expect(estimate(p, cat).lines.find((l) => l.id === "s-photo")?.amount).toBe(180_000);
  });
  it("quotation-required décor adds to the waiting count, not the total", () => {
    const p = clone();
    p.functions[0].selections[2].offeringId = "rana-heritage";
    const est = estimate(p, cat);
    expect(est.catalogueTotal).toBe(4_710_000 - 385_000);
    expect(est.awaitingQuotation).toBe(2);
  });
  it("unsupported photography unit stays unresolved", () => {
    const p = clone();
    const c = structuredClone(cat);
    c.photography.push({ provider: "photo-studio-fixture", package: "fixture-reel", catalogueVersion: "photo-fixture-1", pricingBasis: { kind: "catalogue", unit: "per-reel", amount: 5 } });
    p.shared[0].photography = { ...p.shared[0].photography!, package: "fixture-reel", pricingBasis: { kind: "catalogue", unit: "per-reel", amount: 5 } };
    const line = estimate(p, c).lines.find((l) => l.id === "s-photo")!;
    expect(line.kind).toBe("unresolved");
    expect(line.amount).toBeNull();
  });
  it("unknown offering is kept as unresolved, not dropped", () => {
    const p = clone();
    p.functions[0].selections[2].offeringId = "retired-stage";
    const est = estimate(p, cat);
    expect(est.lines.find((l) => l.id === "f-baraat:2")?.kind).toBe("unresolved");
    expect(est.complete).toBe(false);
  });
});

describe("share links", () => {
  it("round-trips the complete plan", () => {
    const r = decodePlan(encodePlan(WORKED_EXAMPLE));
    expect(r).toEqual({ ok: true, plan: WORKED_EXAMPLE });
  });
  it("refuses to encode contact details", () => {
    const p = { ...clone(), contact: { phone: "+923001234567" } } as unknown as EventPlan;
    expect(() => encodePlan(p)).toThrow();
  });
  it("rejects a link carrying contact details", () => {
    const json = JSON.stringify({ ...WORKED_EXAMPLE, contact: { phone: "1" } });
    const token = "p1." + btoa(json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    expect(decodePlan(token)).toMatchObject({ ok: false, reason: "invalid" });
  });
  it("rejects a truncated link", () => {
    const t = encodePlan(WORKED_EXAMPLE);
    expect(decodePlan(t.slice(0, t.length - 7)).ok).toBe(false);
  });
  it("reports an unsupported version", () => {
    expect(decodePlan("p9.abc")).toMatchObject({ ok: false, reason: "unsupported-version" });
  });
  it("rejects negative guests", () => {
    const p = clone();
    p.functions[0].guests = -5;
    const json = JSON.stringify(p);
    expect(decodePlan("p1." + btoa(json).replace(/=+$/, "")).ok).toBe(false);
  });
});
