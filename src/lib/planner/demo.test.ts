import { describe, expect, it } from "vitest";
import { DEMO_CATALOGUE as cat, DEMO_WEDDING, DEMO_PAGES, DEMO_OFFERS } from "./demo";
import { estimate } from "./engine";
import { decodePlan, encodePlan } from "./codec";
import { placeOffering, compatibility, startPlan } from "./ops";
import { journeyHref } from "./navigation";

describe("first populated design slice", () => {
  it("prices the two-function wedding at PKR 1,411,000 without a second hall sound charge", () => {
    expect(estimate(DEMO_WEDDING, cat).indicativeTotal).toBe(1411000);
    expect(DEMO_WEDDING.functions[0].selections.some((s) => s.categoryId === "sound")).toBe(false);
    expect(DEMO_OFFERS["darbar-hall-hire"].includes).toContain("House sound and operator");
  });
  it("represents lighting once and bills both declared attendance days", () => {
    const out = estimate(DEMO_WEDDING, cat);
    expect(out.lines.filter((l) => l.id === "s-lighting")).toHaveLength(1);
    expect(out.lines.find((l) => l.id === "s-lighting")?.amount).toBe(56000);
    const sameDay = structuredClone(DEMO_WEDDING);
    sameDay.functions[1].date = sameDay.functions[0].date;
    expect(estimate(sameDay, cat).lines.find((l) => l.id === "s-lighting")?.amount).toBe(28000);
  });
  it("replacing sculptural décor with table work gives no invented credit and changes only Baraat", () => {
    const offering = cat.offerings.find((o) => o.id === "aster-table-story");
    if (!offering) throw new Error("Missing table offering");
    const out = placeOffering(DEMO_WEDDING, "f-baraat", offering);
    expect(estimate(out.plan, cat).indicativeTotal).toBe(1311000);
    expect(out.plan.functions[1]).toEqual(DEMO_WEDDING.functions[1]);
    expect(out.plan.functions[0].selections.find((s) => s.categoryId === "venue")?.offeringId).toBe("darbar-hall-hire");
  });
  it("quotation-required décor stays unknown and makes the priced subtotal incomplete", () => {
    const offering = cat.offerings.find((o) => o.id === "aster-bespoke");
    if (!offering) throw new Error("Missing bespoke offering");
    const out = estimate(placeOffering(DEMO_WEDDING, "f-baraat", offering).plan, cat);
    expect(out.indicativeTotal).toBe(1246000);
    expect(out.awaitingQuotation).toBe(1);
    expect(out.complete).toBe(false);
    expect(out.lines.find((l) => l.label === "A Bespoke Setting")?.amount).toBeNull();
  });
  it("in-house catering excludes an outside caterer independently of delivery channel", () => {
    const menu = cat.offerings.find((o) => o.categoryId === "catering");
    if (!menu) throw new Error("Missing menu");
    expect(compatibility(cat, "darbar", { ...menu, providerId: "external" }).permitted).toBe(false);
  });
  it("starts with declared house services and charges minimum menu quantity", () => {
    const { plan } = startPlan(cat, "darbar", "darbar-hall", { occasion: "intimate", kind: "nikah", guests: 50 });
    expect(estimate(plan, cat).indicativeTotal).toBe(400000);
    expect(estimate(plan, cat).lines.find((l) => l.categoryId === "catering")?.amount).toBe(220000);
  });
  it("restores all functions and shared commitment through p2 without storage", () => {
    const result = decodePlan(encodePlan(DEMO_WEDDING));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.plan).toEqual(DEMO_WEDDING);
  });
  it("all demo selections have identities, billing, prices and developed scope", () => {
    for (const o of cat.offerings) {
      expect(cat.providers.some((p) => p.id === o.providerId)).toBe(true);
      expect(o.scope.length).toBeGreaterThan(0);
      expect(o.id in DEMO_OFFERS).toBe(true);
      expect(o.price.kind === "catalogue" ? o.price.amount > 0 : o.price.kind === "quotation-required").toBe(true);
    }
    expect(DEMO_PAGES.find((p) => p.kind === "venue")?.kind).toBe("venue");
  });
});
describe("contextual navigation", () => {
  it("preserves plan, function, Urdu and saved direction without contact data", () => {
    expect(journeyHref("/explore", "?p=p2.x&f=f-nikah&lang=ur&interest=aster-table-story&phone=123"))
      .toBe("/explore?p=p2.x&f=f-nikah&lang=ur&interest=aster-table-story");
  });
  it("routes from provider host back to apex plan and across to décor", () => {
    expect(journeyHref("/plan", "?p=p2.x&f=f-nikah", {}, "darbar.dignitas-events.com")).toBe("https://dignitas-events.com/plan?p=p2.x&f=f-nikah");
    expect(journeyHref("/decor/aster", "?p=p2.x&f=f-nikah", {}, "www.dignitas-events.com")).toBe("https://dignitas-events.com/decor/aster?p=p2.x&f=f-nikah");
  });
  it("does not propagate arbitrary text as a pending offering identifier", () => {
    expect(journeyHref("/explore", "?interest=hello%40example.com")).toBe("/explore");
    expect(journeyHref("/explore", "", { interest: "a".repeat(65) })).toBe("/explore");
  });
});