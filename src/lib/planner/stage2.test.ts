import { describe, expect, it } from "vitest";
import { estimate, functionSubtotal } from "./engine";
import { decodePlan, encodePlan } from "./codec";
import { FIXTURE_CATALOGUE as cat, WORKED_EXAMPLE } from "./fixtures";
import { compatibility, placeOffering, planAtSpace, setSpace, startPlan } from "./ops";
import { resolveHost, surfaceHref } from "./hosts";
import { catalogueSource, isReviewHost } from "../release";
import { visitEnquiryMessage } from "../visit";
import type { EventPlan } from "./types";

const clone = (): EventPlan => structuredClone(WORKED_EXAMPLE);
const off = (id: string) => cat.offerings.find((o) => o.id === id)!;

describe("tampered amounts", () => {
  it("a well-formed but altered photography amount is not accepted", () => {
    const p = clone();
    p.shared[0].photography!.pricingBasis = { kind: "catalogue", unit: "per-day", amount: 1 };
    const decoded = decodePlan(encodePlan(p));
    expect(decoded.ok).toBe(true);
    const line = estimate(decoded.ok ? decoded.plan : p, cat).lines.find((l) => l.id === "s-photo")!;
    expect(line.kind).toBe("unresolved");
    expect(line.amount).toBeNull();
  });
  it("a package missing from the referenced catalogue version is not accepted", () => {
    const p = clone();
    p.shared[0].photography!.catalogueVersion = "photo-fixture-9";
    expect(estimate(p, cat).lines.find((l) => l.id === "s-photo")!.kind).toBe("unresolved");
  });
  it("a customer amount on a catalogue offering does not change its price", () => {
    const p = clone();
    p.functions[0].selections[0].customerAmount = 1;
    expect(functionSubtotal(estimate(p, cat), "f-baraat")).toBe(2_765_000);
  });
  it("a customer-entered photography figure stays a customer estimate", () => {
    const p = clone();
    p.shared[0].photography!.pricingBasis = { kind: "customer-estimate", amount: 200_000 };
    const line = estimate(p, cat).lines.find((l) => l.id === "s-photo")!;
    expect(line.kind).toBe("customer-estimate");
    expect(line.amount).toBe(200_000);
  });
});

describe("venue → décor → planner operations", () => {
  it("starting at Shahdin Lawn gives lawn hire and a menu for 400 guests", () => {
    const { plan } = startPlan(cat, "shahdin", "lawn", { occasion: "wedding", kind: "baraat", guests: 400 });
    expect(plan.functions[0].selections.map((s) => s.offeringId)).toEqual(["shahdin-lawn", "shahi-menu"]);
    expect(functionSubtotal(estimate(plan, cat), plan.functions[0].id)).toBe(220_000 + 400 * 3_500);
  });
  it("moving the walima to the hall switches hire and sound to hall offerings only", () => {
    const p = setSpace(clone(), cat, "f-walima", "shahdin", "hall");
    const w = p.functions[1].selections.map((s) => s.offeringId);
    expect(w).toContain("shahdin-hall");
    expect(w).toContain("sonic-hall");
    expect(p.functions[0]).toEqual(WORKED_EXAMPLE.functions[0]);
  });
  it("planning at a space continues the active function rather than adding one", () => {
    const r = planAtSpace(clone(), "f-walima", cat, "shahdin", "hall", { occasion: "wedding", kind: "baraat", guests: 400 });
    expect(r.functionId).toBe("f-walima");
    expect(r.plan.functions).toHaveLength(2);
  });
  it("replacing décor changes only the chosen function", () => {
    const r = placeOffering(clone(), "f-baraat", off("aster-entrance"));
    expect(r.replaced).toBe("aster-stage");
    expect(functionSubtotal(estimate(r.plan, cat), "f-baraat")).toBe(2_765_000 - 385_000 + 520_000);
    expect(r.plan.functions[1]).toEqual(WORKED_EXAMPLE.functions[1]);
  });
  it("adding décor to a function without décor appends it", () => {
    const { plan } = startPlan(cat, "shahdin", "hall", { occasion: "wedding", kind: "baraat", guests: 400 });
    const r = placeOffering(plan, plan.functions[0].id, off("aster-stage"));
    expect(r.replaced).toBeUndefined();
    expect(r.plan.functions[0].selections).toHaveLength(3);
  });
  it("décor with a verified agreement is accepted; another venue's caterer is not", () => {
    expect(compatibility(cat, "shahdin", off("aster-stage")).status).toBe("accepted");
    const outsider = { ...off("classic-menu"), providerId: "outside-caterer" };
    expect(compatibility(cat, "shahdin", outsider).permitted).toBe(false);
  });
});

describe("hosts", () => {
  it("routes provider subdomains and keeps apex and www as the hub", () => {
    expect(resolveHost("shahdin.dignitas-events.com")).toEqual({ kind: "provider", slug: "shahdin" });
    expect(resolveHost("aster.dignitas-events.com")).toEqual({ kind: "provider", slug: "aster" });
    expect(resolveHost("www.dignitas-events.com")).toEqual({ kind: "apex" });
    expect(resolveHost("dignitas-events.com")).toEqual({ kind: "apex" });
  });
  it("cross-host links carry the plan and active function", () => {
    expect(surfaceHref({ page: "decor", slug: "aster" }, { p: "p1.x", f: "f-walima" }, "shahdin.dignitas-events.com"))
      .toBe("https://aster.dignitas-events.com/?p=p1.x&f=f-walima");
    expect(surfaceHref({ page: "plan" }, { p: "p1.x" }, "aster.dignitas-events.com")).toBe("https://dignitas-events.com/plan?p=p1.x");
  });
});

describe("release readiness", () => {
  it("public hosts get no practice listings, even after launch", () => {
    for (const hostname of ["dignitas-events.com", "www.dignitas-events.com", "shahdin.dignitas-events.com", "dignitas-events.lovable.app"]) {
      expect(catalogueSource({ dev: false, reviewBuild: false, hostname })).toBe("none");
    }
  });
  it("review preview and review builds get practice listings", () => {
    expect(isReviewHost("id-preview--51ce532f.lovable.app")).toBe(true);
    expect(catalogueSource({ dev: false, reviewBuild: true, hostname: "dignitas-events.com" })).toBe("practice");
  });
});

describe("visit enquiry", () => {
  it("is labelled as a visit, not a booking, and carries no plan", () => {
    const msg = visitEnquiryMessage({ venueName: "Shahdin Marquee", partySize: 3, occasion: "Wedding Celebration" });
    expect(msg.startsWith("Visit enquiry: Shahdin Marquee")).toBe(true);
    expect(msg).toContain("not an event booking");
    expect(msg).not.toMatch(/p1\.|Rs /);
  });
});
