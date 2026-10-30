import type { Catalogue, EventPlan, Offering, PlanFunction, Scope, Selection, SharedLine } from "./types";
import { SCOPES } from "./types";

export type LineKind = "catalogue" | "customer-estimate" | "quotation-required" | "unresolved";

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

function pricePhotography(cat: Catalogue, line: SharedLine, cov: Coverage): EstimateLine {
  const ph = line.photography!;
  const provenance = { providerId: ph.provider, catalogueVersion: ph.catalogueVersion, simulated: !!ph.simulatedSync, source: "photography-contract" as const };
  const base = { id: line.id, owner: "shared", categoryId: line.categoryId, label: `Photography · ${ph.package}`, provenance, issues: [] as string[] };
  const b = ph.pricingBasis;
  if (b.kind === "quotation-required") return { ...base, kind: "quotation-required", amount: null, calculation: "Awaiting quotation" };
  // A customer's own figure is a separate price basis. It is kept as entered and never treated as a catalogue price.
  if (b.kind === "customer-estimate") return { ...base, kind: "customer-estimate", amount: b.amount, calculation: `${rs(b.amount)} (your estimate)` };

  // A link can carry any well-formed number. A catalogue amount only counts if the referenced catalogue publishes it.
  const entry = cat.photography.find((e) => e.provider === ph.provider && e.package === ph.package && e.catalogueVersion === ph.catalogueVersion);
  if (!entry) return { ...base, kind: "unresolved", amount: null, calculation: "Package not found in the referenced photography catalogue", issues: ["Price could not be verified"] };
  if (entry.pricingBasis.kind !== "catalogue" || entry.pricingBasis.unit !== b.unit || entry.pricingBasis.amount !== b.amount) {
    return { ...base, kind: "unresolved", amount: null, calculation: "Quoted amount does not match the referenced catalogue", issues: ["Price could not be verified"] };
  }
  // The package declares its own unit. Only units we can bill from plan data are priced; anything else stays unresolved.
  if (!(SCOPES as string[]).includes(b.unit)) return { ...base, kind: "unresolved", amount: null, calculation: `Unsupported pricing unit "${b.unit}"` };
  const q = billedQuantity(b.unit as Scope, cov, undefined);
  if (!q) return { ...base, kind: "unresolved", amount: null, calculation: `Cannot bill ${b.unit} from plan data` };
  return { ...base, kind: "catalogue", amount: b.amount * q.qty, calculation: `${q.qty} ${q.unitText} × ${rs(b.amount)} (package terms: ${b.unit})` };
}

export function estimate(plan: EventPlan, cat: Catalogue): Estimate {
  const lines: EstimateLine[] = [];
  const blocking: string[] = [];

  for (const fn of plan.functions) {
    const venue = cat.venues.find((v) => v.id === fn.venueId);
    const space = venue?.spaces.find((s) => s.id === fn.spaceId);
    if (!venue) blocking.push(`${fn.kind}: venue "${fn.venueId}" not found`);
    if (space && fn.guests > space.capacity) blocking.push(`${fn.kind}: ${fn.guests} guests exceeds ${space.name} capacity of ${space.capacity}`);

    fn.selections.forEach((sel, i) => {
      const issues: string[] = [];
      const offering = cat.offerings.find((o) => o.id === sel.offeringId);
      const rule = cat.rules.find((r) => r.venueId === fn.venueId && r.categoryId === sel.categoryId);
      if (offering && rule?.outsidePolicy === "prohibited" && !rule.roster.some((r) => r.providerId === offering.providerId)) {
        const msg = `${fn.kind}: ${venue?.name ?? fn.venueId} does not permit outside ${sel.categoryId}`;
        issues.push(msg); blocking.push(msg);
      }
      if (offering?.spaceIds && fn.spaceId && !offering.spaceIds.includes(fn.spaceId)) {
        const msg = `${fn.kind}: ${offering.label} is not offered in ${space?.name ?? fn.spaceId}`;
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
    if (sh.photography) lines.push(pricePhotography(cat, sh, cov));
    else if (sh.selection) lines.push(priceSelection(cat, sh.id, "shared", sh.selection, cov, []));
  }

  const sum = (k: LineKind) => lines.filter((l) => l.kind === k).reduce((s, l) => s + (l.amount ?? 0), 0);
  const catalogueTotal = sum("catalogue");
  const estimateTotal = sum("customer-estimate");
  const awaitingQuotation = lines.filter((l) => l.kind === "quotation-required").length;
  const unresolved = lines.filter((l) => l.kind === "unresolved").length;
  return {
    lines, catalogueTotal, estimateTotal, awaitingQuotation, unresolved,
    indicativeTotal: catalogueTotal + estimateTotal,
    complete: awaitingQuotation === 0 && unresolved === 0 && blocking.length === 0,
    blocking,
  };
}

export function functionSubtotal(est: Estimate, functionId: string) {
  return est.lines.filter((l) => l.owner === functionId && l.amount != null).reduce((s, l) => s + l.amount!, 0);
}
