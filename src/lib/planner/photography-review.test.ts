import { describe, expect, it } from "vitest";
import vectors from "../../../docs/integration/photography-review-fixtures.json";
import { decodePlan } from "./codec";

// Review-data consistency only: these tests do not implement or certify v2.2.
const primary = vectors.cases[0];
const contrast = vectors.cases[1];

describe("proposed shared photography review vectors", () => {
  it("supplies the same original plan token in outbound transport and return", () => {
    for (const v of vectors.cases) {
      expect(v.outbound.p).toBe(v.originalP);
      expect(v.return.p).toBe(v.originalP);
      expect(new URL(v.outbound.returnTo).searchParams.get("p")).toBe(v.originalP);
      const decoded = decodePlan(v.originalP);
      expect(decoded.ok).toBe(true);
      if (!decoded.ok) throw new Error("Fixture plan token failed validation");
      expect(decoded.plan).toEqual(v.originalPlan);
    }
  });

  it("matches Mehndi, Baraat and Walima coverage across input and return", () => {
    const ids = primary.originalPlan.functions.map((f) => f.id);
    expect(ids).toEqual(["f-mehndi", "f-baraat", "f-walima"]);
    expect(primary.outbound.ctx.functions.map((f) => f.id)).toEqual(ids);
    expect(primary.return.selection.coveredFunctions).toEqual(ids);
    expect(primary.return.selection.lines.every((l) => l.coveredFunctions.every((id) => ids.includes(id)))).toBe(true);
  });

  it("declares illustrative Standard tier evidence for the PKR 50,000 Platinum line", () => {
    expect(vectors.catalogue.provider.studioTier).toBe("Standard");
    expect(vectors.catalogue.provider.tierEvidence.approved).toBe(false);
    const option = vectors.catalogue.options.find((o) => o.id === "platinum");
    const line = primary.return.selection.lines.find((l) => l.id === "platinum");
    expect(option?.priceByTier?.Standard).toBe(50_000);
    expect(line?.unitAmount).toBe(option?.priceByTier?.Standard);
    expect(line?.amount).toBe(50_000);
  });

  it("retains custom labels, unfamiliar type codes, portions and requirements in review data", () => {
    expect(primary.return.selection.portionContext).toEqual(primary.outbound.ctx.functions);
    expect(primary.return.selection.portionContext[2].typeCode).toBe("FN-FAMILY-BRUNCH");
    expect(primary.return.selection.portionContext[0].portions[0].requirements.womenOnly).toBe(true);
    expect(primary.return.selection.portionAdditions[0].requirements.femaleCrewRequired).toBe(true);
    expect(primary.return.selection.ext.portfolioConsent).toBe(false);
    expect(primary.return.selection.portionContext[1].label).toBe("Our Baraat");
  });

  it("excludes the reference-only package and leaves three commitments unpriced", () => {
    const lines = primary.return.selection.lines;
    expect(lines.filter((l) => l.amount === null)).toHaveLength(3);
    expect(lines.reduce((sum, l) => sum + (l.amount ?? 0), 0)).toBe(50_000);
    expect(lines[0].referenceAmount).toBe(130_000);
    expect(lines[0].amount).toBeNull();
    expect(primary.expected.photographyComplete).toBe(false);
    expect(primary.expected.overallComplete).toBe(false);
  });

  it("keeps a reference-only package incomplete even with only priced Platinum added", () => {
    const lines = contrast.return.selection.lines;
    expect(lines).toHaveLength(2);
    expect(lines.some((l) => l.status === "quotation-required")).toBe(false);
    expect(lines.filter((l) => l.amount === null)).toHaveLength(1);
    expect(lines.reduce((sum, l) => sum + (l.amount ?? 0), 0)).toBe(50_000);
    expect(contrast.expected.photographyComplete).toBe(false);
    expect(contrast.expected.overallComplete).toBe(false);
  });

  it("charges same-date functions separately only under per-function terms", () => {
    for (const v of vectors.billingCases) {
      const quantity = v.terms.unit === "per-day"
        ? new Set(v.functions.map((f) => f.date)).size
        : v.functions.length;
      expect(quantity).toBe(v.expected.quantity);
      expect(quantity * v.terms.unitAmount).toBe(v.expected.amount);
    }
    expect(vectors.billingCases.map((v) => v.expected.amount)).toEqual([90_000, 180_000]);
  });

  it("maps baraat explicitly to FN-BARAT rather than capitalising the internal kind", () => {
    expect(vectors.eventTypeMapping.baraat).toBe("FN-BARAT");
    expect(vectors.eventTypeMapping.baraat).not.toBe("FN-BARAAT");
  });
});