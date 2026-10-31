import type { Catalogue, EventPlan, Offering, PlanFunction, Scope, Selection, SharedLine } from "./types";
import { PHOTOGRAPHY_CONFIG, REJECT_TEXT, verifySlot, type PhLine, type PhotographyConfig } from "./photography";

/** reference: shown, never summed. included: part of a package. reconfirm: excluded until reconfirmed. */
export type LineKind = "catalogue" | "customer-estimate" | "quotation-required" | "unresolved" | "reference" | "included" | "reconfirm";

export interface EstimateLine {
  id: string;
  /** Function ID, or "shared". */
  owner: string;
  categoryId: string;
  label: string;
  kind: LineKind;
  /** null whenever the price is unknown. Never 0 for an unknown. */
  amount: number | null;
  calculation: string;
  provenance: { providerId?: string; catalogueVersion: string; simulated: boolean; source: "catalogue" | "photography-contract" | "customer" };
  issues: string[];
}

export interface Estimate {
  lines: EstimateLine[];
  catalogueTotal: number;
  estimateTotal: number;
  awaitingQuotation: number;
  unresolved: number;
  /** Reference (benchmark) and reconfirm lines: shown, never summed, keep the estimate incomplete. */
  unpriced: number;
  /** catalogue + customer estimates. Never presented as a final total while incomplete. */
  indicativeTotal: number;
  complete: boolean;
  blocking: string[];
}

const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

interface Coverage { functions: PlanFunction[] }

/** E1/E2: quantity comes from the declared scope applied to what the line covers. */
function billedQuantity(scope: Scope, cov: Coverage, sel: Selection | undefined, minimumGuests?: number) {
  switch (scope) {
    case "per-event": return { qty: 1, unitText: "event" };
    case "per-function": return { qty: cov.functions.length, unitText: cov.functions.length === 1 ? "function" : "functions" };
    case "per-day": {
      if (cov.functions.length === 0 || cov.functions.some((f) => !f.date)) return null;
      const days = new Set(cov.functions.map((f) => f.date)).size;
      return { qty: days, unitText: days === 1 ? "day" : "days" };
    }
    case "per-guest": {
      const guests = cov.functions.reduce((s, f) => s + f.guests, 0);
      return { qty: Math.max(guests, minimumGuests ?? 0), unitText: "guests" };
    }
    case "per-hour":
    case "per-item":
      return sel?.quantity && sel.quantity > 0 ? { qty: sel.quantity, unitText: scope === "per-hour" ? "hours" : "items" } : null;
  }
}

function priceSelection(
  cat: Catalogue, id: string, owner: string, sel: Selection, cov: Coverage, issues: string[],
): EstimateLine {
  const offering: Offering | undefined = cat.offerings.find((o) => o.id === sel.offeringId);
  const base = { id, owner, categoryId: sel.categoryId, issues };
  if (!offering) {
    return { ...base, label: sel.offeringId, kind: "unresolved", amount: null, calculation: "Offering not found in the current catalogue", provenance: { catalogueVersion: cat.version, simulated: cat.simulated, source: "catalogue" } };
  }
  const provenance = { providerId: offering.providerId, catalogueVersion: cat.version, simulated: cat.simulated, source: "catalogue" as const };
  const line = { ...base, label: offering.label, provenance };
  const p = offering.price;
  if (p.kind === "quotation-required") return { ...line, kind: "quotation-required", amount: null, calculation: "Awaiting quotation" };

  const minimum = p.kind === "catalogue" ? p.minimumGuests : undefined;
  if (minimum && offering.scope === "per-guest") {
    const guests = cov.functions.reduce((s, f) => s + f.guests, 0);
    if (guests < minimum) issues.push(`Minimum ${minimum} guests applies (plan has ${guests})`);
  }
  const q = billedQuantity(offering.scope, cov, sel, minimum);
  if (!q) return { ...line, kind: "unresolved", amount: null, calculation: `Needs a quantity for ${offering.scope} pricing` };

  if (p.kind === "customer-estimate") {
    if (sel.customerAmount == null || sel.customerAmount < 0) return { ...line, kind: "unresolved", amount: null, calculation: "Enter your estimate" };
    return { ...line, kind: "customer-estimate", amount: sel.customerAmount * q.qty, calculation: `${q.qty} ${q.unitText} × ${rs(sel.customerAmount)} (your estimate)` };
  }
  return { ...line, kind: "catalogue", amount: p.amount * q.qty, calculation: `${q.qty} ${q.unitText} × ${rs(p.amount)}` };
}

const PH_LINE_TEXT: Record<string, string> = {
  reference: "Benchmark only — not a price, never added",
  "quotation-required": "Awaiting quotation from the studio",
  included: "Included in the package",
};

/** Photography lines from the stored slot. The slot is re-verified first: amounts in a link are never trusted. */
function photographyLines(plan: EventPlan, sh: SharedLine, cfg: PhotographyConfig): EstimateLine[] {
  const slot = sh.photography!;
  const cat = cfg.catalogues[slot.catalogueVersion];
  const provenance = { providerId: slot.providerId, catalogueVersion: slot.catalogueVersion, simulated: slot.simulatedSync, source: "photography-contract" as const };
  const verdict = verifySlot(plan, slot, cfg);
  if (verdict.ok === false) {
    return [{ id: sh.id, owner: "shared", categoryId: "photography", label: "Photography", kind: "unresolved", amount: null,
      calculation: `Could not be verified: ${REJECT_TEXT[verdict.reason]}. Reopen photography to confirm it.`, provenance, issues: [] }];
  }
  const rc = new Set(verdict.reconfirm?.lineIds ?? []);
  const tomb = new Map((cfg.catalogues[cfg.trusted.current!]?.withdrawn ?? []).map((w) => [w.refId, w.reconfirmNote]));
  const name = (l: PhLine) =>
    cat?.options.find((o) => o.optionId === l.refId)?.label ??
    cat?.packageSpecs.flatMap((p) => p.inclusions).find((i) => i.refId === l.refId)?.label ??
    (l.kind === "package" ? `Package ${l.refId}` : l.refId);
  return slot.lines.map((l): EstimateLine => {
    const base = { id: `${sh.id}:${l.lineId}`, owner: "shared", categoryId: "photography", label: `Photography · ${name(l)}`, provenance, issues: [] as string[] };
    if (rc.has(l.lineId)) {
      const note = tomb.get(l.refId);
      return { ...base, kind: "reconfirm", amount: null, calculation: note ?? `Price list ${slot.catalogueVersion} has been replaced. Reopen photography to reconfirm${l.amount != null ? ` (was ${rs(l.amount)}, not counted)` : ""}.` };
    }
    if (l.status === "priced") return { ...base, kind: "catalogue", amount: l.amount!, calculation: `${l.quantity} ${l.quantity === 1 ? "day" : "days"} × ${rs(l.perUnit!)} (studio's terms: ${l.billingUnit})` };
    if (l.status === "reference") return { ...base, kind: "reference", amount: null, calculation: PH_LINE_TEXT.reference };
    if (l.status === "included") return { ...base, kind: "included", amount: null, calculation: PH_LINE_TEXT.included };
    return { ...base, kind: "quotation-required", amount: null, calculation: PH_LINE_TEXT["quotation-required"] };
  });
}

export function estimate(plan: EventPlan, cat: Catalogue, photo: PhotographyConfig = cat.photographyConfig ?? PHOTOGRAPHY_CONFIG): Estimate {
  const lines: EstimateLine[] = [];
  const blocking: string[] = [];

  for (const fn of plan.functions) {
    const venue = cat.venues.find((v) => v.id === fn.venueId);
    const space = venue?.spaces.find((s) => s.id === fn.spaceId);
    if (!venue) blocking.push(fn.venueId === "unselected" ? `${fn.label}: choose a venue` : `${fn.label}: venue "${fn.venueId}" not found`);
    if (space && fn.guests > space.capacity) blocking.push(`${fn.label}: ${fn.guests} guests exceeds ${space.name} capacity of ${space.capacity}`);

    fn.selections.forEach((sel, i) => {
      const issues: string[] = [];
      const offering = cat.offerings.find((o) => o.id === sel.offeringId);
      const rule = cat.rules.find((r) => r.venueId === fn.venueId && r.categoryId === sel.categoryId);
      if (offering && rule?.outsidePolicy === "prohibited" && !rule.roster.some((r) => r.providerId === offering.providerId)) {
        const msg = `${fn.label}: ${venue?.name ?? fn.venueId} does not permit outside ${sel.categoryId}`;
        issues.push(msg); blocking.push(msg);
      }
      if (offering?.spaceIds && fn.spaceId && !offering.spaceIds.includes(fn.spaceId)) {
        const msg = `${fn.label}: ${offering.label} is not offered in ${space?.name ?? fn.spaceId}`;
        issues.push(msg); blocking.push(msg);
      }
      lines.push(priceSelection(cat, `${fn.id}:${i}`, fn.id, sel, { functions: [fn] }, issues));
    });
  }

  for (const sh of plan.shared) {
    const covered = plan.functions.filter((f) => sh.covers.includes(f.id));
    const missing = sh.covers.filter((id) => !plan.functions.some((f) => f.id === id));
    if (missing.length) blocking.push(`${sh.categoryId}: covers unknown function ${missing.join(", ")}`);
    const cov = { functions: covered };
    if (sh.photography) lines.push(...photographyLines(plan, sh, photo));
    else if (sh.selection) lines.push(priceSelection(cat, sh.id, "shared", sh.selection, cov, []));
  }

  const sum = (k: LineKind) => lines.filter((l) => l.kind === k).reduce((s, l) => s + (l.amount ?? 0), 0);
  const catalogueTotal = sum("catalogue");
  const estimateTotal = sum("customer-estimate");
  const awaitingQuotation = lines.filter((l) => l.kind === "quotation-required").length;
  const unresolved = lines.filter((l) => l.kind === "unresolved").length;
  const unpriced = lines.filter((l) => l.kind === "reference" || l.kind === "reconfirm").length;
  return {
    lines, catalogueTotal, estimateTotal, awaitingQuotation, unresolved,
    indicativeTotal: catalogueTotal + estimateTotal,
    complete: awaitingQuotation === 0 && unresolved === 0 && unpriced === 0 && blocking.length === 0,
    unpriced,
    blocking,
  };
}

export function functionSubtotal(est: Estimate, functionId: string) {
  return est.lines.filter((l) => l.owner === functionId && l.amount != null).reduce((s, l) => s + l.amount!, 0);
}
