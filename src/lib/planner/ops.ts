import type { Catalogue, EventPlan, FunctionKind, Offering, PlanFunction } from "./types";
import { defaultLabel } from "./photography";

/** Venue hire offering that belongs to one space. */
export function venueHireFor(cat: Catalogue, venueId: string, spaceId: string): Offering | undefined {
  const venue = cat.venues.find((v) => v.id === venueId);
  if (!venue) return undefined;
  return cat.offerings.find((o) => o.categoryId === "venue" && o.providerId === venue.providerId && o.spaceIds?.includes(spaceId));
}

export type VerdictStatus = "exclusive" | "accepted" | "conditions" | "open" | "not-permitted";
export interface Verdict { status: VerdictStatus; label: string; permitted: boolean }

/** Venue permission for one offering, read from the venue's category rule. */
export function compatibility(cat: Catalogue, venueId: string, offering: Offering): Verdict {
  const venue = cat.venues.find((v) => v.id === venueId);
  const name = venue?.name ?? venueId;
  const rule = cat.rules.find((r) => r.venueId === venueId && r.categoryId === offering.categoryId);
  if (!rule) return { status: "open", label: `No restriction recorded at ${name}`, permitted: true };
  const entry = rule.roster.find((r) => r.providerId === offering.providerId);
  if (entry?.standing === "exclusive") return { status: "exclusive", label: `${name}'s own provider`, permitted: true };
  if (entry) return { status: "accepted", label: `Accepted at ${name}`, permitted: true };
  if (rule.outsidePolicy === "prohibited") return { status: "not-permitted", label: `Not permitted at ${name}`, permitted: false };
  if (rule.outsidePolicy === "conditions") return { status: "conditions", label: `Outside provider at ${name}, conditions apply`, permitted: true };
  return { status: "open", label: `Outside providers welcome at ${name}`, permitted: true };
}

/** Offerings in a category that fit this space and are permitted at this venue. */
export function offeringsAt(cat: Catalogue, venueId: string, spaceId: string | undefined, categoryId: string): Offering[] {
  return cat.offerings.filter((o) =>
    o.categoryId === categoryId &&
    (!o.spaceIds || !spaceId || o.spaceIds.includes(spaceId)) &&
    compatibility(cat, venueId, o).permitted);
}

export interface StartContext { occasion: string; kind: FunctionKind; guests: number; date?: string }

function uniqueId(plan: EventPlan | null, kind: FunctionKind) {
  const taken = new Set(plan?.functions.map((f) => f.id) ?? []);
  let id = `f-${kind}`;
  for (let n = 2; taken.has(id); n++) id = `f-${kind}-${n}`;
  return id;
}

function newFunction(cat: Catalogue, plan: EventPlan | null, venueId: string, spaceId: string, ctx: StartContext): PlanFunction {
  const selections: PlanFunction["selections"] = [];
  const hire = venueHireFor(cat, venueId, spaceId);
  if (hire) selections.push({ categoryId: "venue", offeringId: hire.id });
  const menu = offeringsAt(cat, venueId, spaceId, "catering")[0];
  if (menu) selections.push({ categoryId: "catering", offeringId: menu.id });
  return { id: uniqueId(plan, ctx.kind), kind: ctx.kind, typeCode: ctx.kind, label: defaultLabel(ctx.kind), date: ctx.date, dateTentative: false, venueId, spaceId, guests: ctx.guests, portions: [], selections };
}

/** Starting plan for a space: one function with the space's hire and the venue's first menu. */
export function startPlan(cat: Catalogue, venueId: string, spaceId: string, ctx: StartContext): { plan: EventPlan; functionId: string } {
  const venue = cat.venues.find((v) => v.id === venueId);
  const fn = newFunction(cat, null, venueId, spaceId, ctx);
  return { plan: { context: { occasion: ctx.occasion, city: venue?.city ?? "Lahore" }, functions: [fn], shared: [], ext: {} }, functionId: fn.id };
}

/** Move one function to a space. Space-tied choices switch to the same provider's offering for the new space. */
export function setSpace(plan: EventPlan, cat: Catalogue, functionId: string, venueId: string, spaceId: string): EventPlan {
  const next = structuredClone(plan);
  const fn = next.functions.find((f) => f.id === functionId);
  if (!fn) return next;
  fn.venueId = venueId;
  fn.spaceId = spaceId;
  fn.selections = fn.selections.filter((sel) => sel.categoryId !== "venue").map((sel) => {
    const current = cat.offerings.find((o) => o.id === sel.offeringId);
    if (!current?.spaceIds || current.spaceIds.includes(spaceId)) return sel;
    const swap = cat.offerings.find((o) => o.providerId === current.providerId && o.categoryId === current.categoryId && o.spaceIds?.includes(spaceId));
    return swap ? { ...sel, offeringId: swap.id } : sel;
  });
  if (!fn.selections.some((s) => s.categoryId === "venue")) {
    const hire = venueHireFor(cat, venueId, spaceId);
    if (hire) fn.selections.unshift({ categoryId: "venue", offeringId: hire.id });
  }
  return next;
}

/** "Plan your event here": continue the active function at this space, or start a plan. */
export function planAtSpace(plan: EventPlan | null, activeId: string | null, cat: Catalogue, venueId: string, spaceId: string, ctx: StartContext) {
  if (!plan) return startPlan(cat, venueId, spaceId, ctx);
  const active = plan.functions.find((f) => f.id === activeId) ?? plan.functions[0];
  return { plan: setSpace(plan, cat, active.id, venueId, spaceId), functionId: active.id };
}

export function addFunction(plan: EventPlan, cat: Catalogue, kind: FunctionKind): { plan: EventPlan; functionId: string } {
  const last = plan.functions[plan.functions.length - 1];
  const fn: PlanFunction = { id: uniqueId(plan, kind), kind, typeCode: kind, label: defaultLabel(kind), dateTentative: false, venueId: "unselected", guests: last?.guests ?? 150, portions: [], selections: [] };
  return { plan: { ...structuredClone(plan), functions: [...structuredClone(plan.functions), fn] }, functionId: fn.id };
}

/** Add an offering to one function, replacing that function's choice in the same category. Other functions are untouched. */
export function placeOffering(plan: EventPlan, functionId: string, offering: Offering): { plan: EventPlan; replaced?: string } {
  const next = structuredClone(plan);
  const fn = next.functions.find((f) => f.id === functionId);
  if (!fn) return { plan: next };
  const i = fn.selections.findIndex((s) => s.categoryId === offering.categoryId);
  if (i === -1) {
    fn.selections.push({ categoryId: offering.categoryId, offeringId: offering.id });
    return { plan: next };
  }
  const replaced = fn.selections[i].offeringId;
  fn.selections[i] = { categoryId: offering.categoryId, offeringId: offering.id };
  return { plan: next, replaced: replaced === offering.id ? undefined : replaced };
}
