import { describe, expect, it } from "vitest";
import { practice } from "./practice";
import { CORE_STRIPS, EXTRA_STRIPS, blankPlan } from "./visual";
import { chooseReviewPhotography, removePhotographyCoverage, REVIEW_PHOTOGRAPHY_CONFIG, REVIEW_STUDIOS, REVIEW_PACKAGES } from "./review-photography";
import { PHOTOGRAPHY_CONFIG, verifySlot } from "./photography";
import { estimate } from "./engine";
import { decodePlan, encodePlan } from "./codec";
import { addFunction, offeringsAt, placeOffering, setSpace } from "./ops";
import { catalogueSource } from "@/lib/release";

describe("full vendor demonstration", () => {
  it("gives at least four distinct vendors in each non-photography category", () => {
    for (const category of [...CORE_STRIPS.filter((c) => c !== "photography"), ...EXTRA_STRIPS]) {
      expect(new Set(practice.catalogue.offerings.filter((o) => o.categoryId === category).map((o) => o.providerId)).size).toBeGreaterThanOrEqual(4);
    }
    expect(REVIEW_STUDIOS).toHaveLength(6);
    expect(REVIEW_PACKAGES).toHaveLength(3);
  });
  it("offers four compatible catering vendors at an open review venue without changing Darbar's restriction", () => {
    expect(new Set(offeringsAt(practice.catalogue, "glasshouse", "glasshouse-space", "catering").map((o) => o.providerId)).size).toBeGreaterThanOrEqual(4);
    expect(new Set(offeringsAt(practice.catalogue, "darbar", "darbar-hall", "catering").map((o) => o.providerId))).toEqual(new Set(["darbar"]));
  });
  it("keeps review photography out of production config and restricts public listings when the demo is disabled", () => {
    expect(PHOTOGRAPHY_CONFIG.trusted.current).toBeNull();
    expect(PHOTOGRAPHY_CONFIG.catalogues["review-photo-2026-10"]).toBeUndefined();
    expect(catalogueSource({ dev: false, reviewBuild: false, hostname: "dignitas-events.com" }, false)).toBe("none");
  });
  it("stores undated studio coverage without inventing a date or subtotal", () => {
    const plan = chooseReviewPhotography(blankPlan("Sialkot", "nikah"), "demo-noor", "demo-story", ["f-nikah"]);
    expect(plan.functions[0].date).toBeUndefined();
    expect(estimate(plan, practice.catalogue).indicativeTotal).toBe(0);
    expect(estimate(plan, practice.catalogue).awaitingQuotation).toBe(1);
    expect(estimate(plan, practice.catalogue).complete).toBe(false);
  });
  it("prices one attendance day once and excludes the package reference", () => {
    const initial = blankPlan("Sialkot", "nikah");
    const plan = addFunction(initial, practice.catalogue, "walima").plan;
    plan.functions.forEach((f) => { f.date = "2027-02-14"; });
    const selected = chooseReviewPhotography(plan, "demo-noor", "demo-story", plan.functions.map((f) => f.id));
    const out = estimate(selected, practice.catalogue);
    expect(out.indicativeTotal).toBe(85000);
    expect(out.lines.find((l) => l.kind === "reference")?.amount).toBeNull();
    expect(out.complete).toBe(false);
    expect(selected.shared).toHaveLength(1);
    plan.functions[1].date = "2027-02-15";
    expect(estimate(chooseReviewPhotography(plan, "demo-noor", "demo-story", plan.functions.map((f) => f.id)), practice.catalogue).indicativeTotal).toBe(170000);
  });
  it("restores studio/package, functions and crew requirements through the normal share link", () => {
    const initial = setSpace(blankPlan("Sialkot", "nikah"), practice.catalogue, "f-nikah", "glasshouse", "glasshouse-space");
    const plan = chooseReviewPhotography(initial, "demo-form", "demo-cinema", ["f-nikah"], true);
    const restored = decodePlan(encodePlan(plan));
    if (!restored.ok) throw new Error("Failed to restore review selection");
    expect(restored.plan).toEqual(plan);
    const slot = restored.plan.shared[0].photography;
    if (!slot) throw new Error("Missing photography slot");
    expect(verifySlot(restored.plan, slot, REVIEW_PHOTOGRAPHY_CONFIG)).toEqual({ ok: true });
    expect(verifySlot(restored.plan, slot, PHOTOGRAPHY_CONFIG).ok).toBe(false);
    expect(chooseReviewPhotography(plan, "demo-family", "demo-portraits", ["f-nikah"]).shared).toHaveLength(1);
  });
  it("removes only one function's shared photography and reprices remaining dates", () => {
    const plan = addFunction(blankPlan("Sialkot", "nikah"), practice.catalogue, "walima").plan;
    plan.functions[0].date = "2027-02-14";
    plan.functions[1].date = "2027-02-15";
    const selected = chooseReviewPhotography(plan, "demo-noor", "demo-story", ["f-nikah", "f-walima"]);
    const removed = removePhotographyCoverage(selected, "f-nikah");
    expect(removed.shared[0].covers).toEqual(["f-walima"]);
    expect(estimate(removed, practice.catalogue).indicativeTotal).toBe(85000);
    expect(removePhotographyCoverage(removed, "f-walima").shared).toEqual([]);
  });
  it("rejects a women-only crew for a studio without that demo capability", () => {
    expect(() => chooseReviewPhotography(blankPlan("Sialkot", "nikah"), "demo-motion", "demo-story", ["f-nikah"], true)).toThrow();
  });
  it("never prices supplementary quotations as zero", () => {
    const offer = practice.catalogue.offerings.find((o) => o.id === "demo-children-1-offer");
    if (!offer) throw new Error("Missing bounce house");
    const out = estimate(placeOffering(blankPlan("Sialkot", "nikah"), "f-nikah", offer).plan, practice.catalogue);
    expect(out.lines[0].amount).toBeNull();
    expect(out.awaitingQuotation).toBe(1);
  });
});