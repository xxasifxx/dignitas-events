import { describe, it, expect } from "vitest";
import { blankPlan, citySpaces, hiddenServices, setServiceHidden, nextCoreStrip } from "./visual";
import { addFunction, setSpace, placeOffering } from "./ops";
import { DEMO_CATALOGUE, DEMO_WEDDING } from "./demo";
import { FIXTURE_CATALOGUE } from "./fixtures";
import { decodePlan, encodePlan } from "./codec";
import { estimate } from "./engine";
const cat = { ...DEMO_CATALOGUE, venues: [...DEMO_CATALOGUE.venues, ...FIXTURE_CATALOGUE.venues], providers: [...DEMO_CATALOGUE.providers, ...FIXTURE_CATALOGUE.providers], offerings: [...DEMO_CATALOGUE.offerings, ...FIXTURE_CATALOGUE.offerings], rules: [...DEMO_CATALOGUE.rules, ...FIXTURE_CATALOGUE.rules] };
describe("visual function planning", () => {
  it("advances venue, décor, catering, photography and sound in order", () => {
    const plan = blankPlan("Sialkot", "nikah");
    expect(nextCoreStrip(plan, "f-nikah")).toBe("venue");
    expect(nextCoreStrip(plan, "f-nikah", "venue")).toBe("decor");
    expect(nextCoreStrip(plan, "f-nikah", "decor")).toBe("catering");
    expect(nextCoreStrip(plan, "f-nikah", "catering")).toBe("photography");
    expect(nextCoreStrip(plan, "f-nikah", "photography")).toBe("sound");
    expect(nextCoreStrip(plan, "f-nikah", "sound")).toBeNull();
  });
  it("adding a supplementary service does not reopen the essential sequence", () => {
    expect(nextCoreStrip(DEMO_WEDDING, "f-nikah", "children")).toBeNull();
  });
  it("skips a removed sound step during progression", () => {
    const plan = setServiceHidden(blankPlan("Sialkot", "nikah"), "f-nikah", "sound", true);
    expect(nextCoreStrip(plan, "f-nikah", "photography")).toBeNull();
  });
  it("removed essential strips stay removed in share links for only their function", () => {
    const next = setServiceHidden(DEMO_WEDDING, "f-baraat", "sound", true);
    const restored = decodePlan(encodePlan(next));
    expect(restored.ok).toBe(true);
    if (!restored.ok) throw new Error("Expected valid plan");
    expect(hiddenServices(restored.plan, "f-baraat")).toEqual(["sound"]);
    expect(hiddenServices(restored.plan, "f-nikah")).toEqual([]);
    expect(hiddenServices(setServiceHidden(next, "f-baraat", "sound", false), "f-baraat")).toEqual([]);
  });
  it("starts city-first without a date, venue or automatic services", () => {
    const plan = blankPlan("Sialkot", "mehndi");
    expect(plan.context.city).toBe("Sialkot");
    expect(plan.functions[0].venueId).toBe("unselected");
    expect(plan.functions[0].date).toBeUndefined();
    expect(plan.functions[0].selections).toEqual([]);
    expect(estimate(plan, cat).complete).toBe(false);
  });
  it("new functions do not inherit the first function's venue, date or providers", () => {
    const out = addFunction(DEMO_WEDDING, cat, "walima");
    const fn = out.plan.functions.find((f) => f.id === out.functionId);
    expect(fn?.venueId).toBe("unselected");
    expect(fn?.date).toBeUndefined();
    expect(fn?.selections).toEqual([]);
    expect(out.plan.functions[0]).toEqual(DEMO_WEDDING.functions[0]);
  });
  it("each function can select a different city and venue and restore from its link", () => {
    const added = addFunction(DEMO_WEDDING, cat, "walima");
    const next = setSpace(added.plan, cat, added.functionId, "shahdin", "lawn");
    expect(next.functions[0].venueId).toBe("darbar");
    expect(next.functions[2].venueId).toBe("shahdin");
    expect(next.functions[2].selections).toEqual([{ categoryId: "venue", offeringId: "shahdin-lawn" }]);
    const restored = decodePlan(encodePlan(next));
    expect(restored.ok).toBe(true);
    if (restored.ok) expect(restored.plan).toEqual(next);
  });
  it("venue replacement switches hire identity but preserves other choices for review", () => {
    const next = setSpace(DEMO_WEDDING, cat, "f-baraat", "shahdin", "lawn");
    expect(next.functions[0].selections.find((s) => s.categoryId === "venue")?.offeringId).toBe("shahdin-lawn");
    expect(next.functions[0].selections.find((s) => s.categoryId === "catering")?.offeringId).toBe("darbar-family-menu");
    expect(next.functions[1]).toEqual(DEMO_WEDDING.functions[1]);
    expect(estimate(next, cat).blocking.some((b) => b.includes("catering"))).toBe(true);
  });
  it("city and guest preference narrow venue spaces", () => {
    expect(citySpaces(cat, "Sialkot").map((s) => s.space.id)).toEqual(["darbar-hall", "darbar-courtyard"]);
    expect(citySpaces(cat, "Sialkot", 300).map((s) => s.space.id)).toEqual(["darbar-hall"]);
    expect(citySpaces(cat, "Lahore").every((s) => s.venue.city === "Lahore")).toBe(true);
  });
  it("supplementary quotation-required choices never become zero-priced complete totals", () => {
    const offer = { id: "review-children", providerId: "review-specialists", categoryId: "children", label: "Bounce house", scope: "per-function" as const, price: { kind: "quotation-required" as const } };
    const out = estimate(placeOffering(DEMO_WEDDING, "f-baraat", offer).plan, { ...cat, offerings: [...cat.offerings, offer] });
    expect(out.lines.find((l) => l.categoryId === "children")?.amount).toBeNull();
    expect(out.complete).toBe(false);
    expect(out.indicativeTotal).toBe(1411000);
  });
});