import type { Catalogue, EventPlan, FunctionKind, Offering } from "./types";
import { addFunction, offeringsAt, placeOffering, setSpace, venueHireFor } from "./ops";
import { defaultLabel } from "./photography";

/** An undecided venue is a valid draft, not an inherited booking. */
export function blankPlan(city: string, kind: FunctionKind): EventPlan {
  return { context: { occasion: kind === "corporate" ? "corporate" : "wedding", city }, functions: [{ id: `f-${kind}`, kind, typeCode: kind, label: defaultLabel(kind), dateTentative: false, venueId: "unselected", guests: 150, portions: [], selections: [] }], shared: [], ext: {} };
}

export function citySpaces(cat: Catalogue, city: string, guests?: number) {
  return cat.venues.filter((v) => v.city === city).flatMap((venue) => venue.spaces.filter((s) => guests === undefined || s.capacity >= guests).map((space) => ({ venue, space })));
}

/** Per-function core: venue, décor, catering. Photography is chosen once for the event; sound is an add-on. */
export const CORE_STRIPS = ["venue", "decor", "catering"] as const;

/** Comparable cost of one offering for a function; quotation-only offerings sort last. */
export function offeringCost(o: Offering | undefined, guests: number) {
  if (!o || o.price.kind !== "catalogue") return Number.POSITIVE_INFINITY;
  return o.scope === "per-guest" ? o.price.amount * guests : o.price.amount;
}
export function byCost<T extends Offering>(list: T[], guests: number) {
  return [...list].sort((a, b) => offeringCost(a, guests) - offeringCost(b, guests));
}

/** Fill an undecided function with the lowest-cost venue space that fits, then the cheapest permitted décor and catering. Existing choices are kept. */
export function withDefaultQuote(plan: EventPlan, cat: Catalogue, functionId: string, city?: string): EventPlan {
  let next = plan;
  const fn = next.functions.find((f) => f.id === functionId);
  if (!fn) return next;
  if (!fn.venueId || fn.venueId === "unselected") {
    const pool = citySpaces(cat, city ?? plan.context.city, fn.guests);
    const options = (pool.length ? pool : citySpaces(cat, city ?? plan.context.city)).map((x) => ({ ...x, cost: offeringCost(venueHireFor(cat, x.venue.id, x.space.id), fn.guests) }));
    const best = options.sort((a, b) => a.cost - b.cost)[0];
    if (!best) return next;
    next = setSpace(next, cat, functionId, best.venue.id, best.space.id);
  }
  const hidden = hiddenServices(next, functionId);
  for (const category of ["decor", "catering"]) {
    const f = next.functions.find((x) => x.id === functionId)!;
    if (hidden.includes(category as "decor") || f.selections.some((s) => s.categoryId === category)) continue;
    const cheapest = byCost(offeringsAt(cat, f.venueId, f.spaceId, category), f.guests)[0];
    if (cheapest) next = placeOffering(next, functionId, cheapest).plan;
  }
  return next;
}
/** Progression follows explicit choices, including contracted shared coverage. */
export function nextCoreStrip(plan: EventPlan, functionId: string, after?: string) {
  const fn = plan.functions.find((f) => f.id === functionId);
  if (!fn) return null;
  const index = after === undefined ? -1 : CORE_STRIPS.findIndex((c) => c === after);
  if (after !== undefined && index < 0) return null;
  const removed = hiddenServices(plan, functionId);
  return CORE_STRIPS.slice(index + 1).find((category) =>
    !removed.includes(category) &&
    !fn.selections.some((s) => s.categoryId === category)
  ) ?? null;
}
const omissionKey = (category: string) => `hide${category[0].toUpperCase()}${category.slice(1)}`;
export function hiddenServices(plan: EventPlan, functionId: string) {
  const index = plan.functions.findIndex((f) => f.id === functionId);
  return CORE_STRIPS.filter((c) => c !== "venue" && index >= 0 && ((Number(plan.ext[omissionKey(c)]) || 0) & (1 << index)) !== 0);
}
export function setServiceHidden(plan: EventPlan, functionId: string, category: string, hidden: boolean) {
  const next = structuredClone(plan);
  const index = next.functions.findIndex((f) => f.id === functionId);
  if (index < 0 || category === "venue" || !CORE_STRIPS.some((c) => c === category)) return next;
  const key = omissionKey(category);
  const current = Number(next.ext[key]) || 0;
  const value = hidden ? current | (1 << index) : current & ~(1 << index);
  if (value) next.ext[key] = value; else delete next.ext[key];
  return next;
}
export const SERVICE_LABELS: Record<string, [string, string]> = {
  venue: ["Venue", "مقام"], decor: ["Décor", "سجاوٹ"], catering: ["Catering", "کھانا"], photography: ["Photography", "فوٹوگرافی"], sound: ["Sound", "ساؤنڈ"],
  dholki: ["Dhol & dholki", "ڈھول اور ڈھولکی"], children: ["Bounce house", "باؤنس ہاؤس"], music: ["Live music", "لائیو موسیقی"], lighting: ["Lighting", "لائٹنگ"], transport: ["Guest transport", "مہمانوں کی ٹرانسپورٹ"],
  valet: ["Valet parking", "ویلٹ پارکنگ"], guestcare: ["Ushers & guest care", "مہمانوں کی رہنمائی"], security: ["Security", "سیکیورٹی"], power: ["Backup power", "متبادل بجلی"], weather: ["Weather cover", "موسم کا انتظام"], desserts: ["Dessert stations", "میٹھے کے اسٹال"], kidsactivities: ["Kids’ activities", "بچوں کی سرگرمیاں"], effects: ["Special effects", "خصوصی اثرات"], coordination: ["Event coordination", "تقریب کی نگرانی"], bridal: ["Bridal room & care", "دلہن کا کمرہ"], stage: ["Screen & projection", "اسکرین اور پروجیکشن"],
};
export const EXTRA_STRIPS = ["sound", "dholki", "children", "music", "lighting", "transport", "valet", "guestcare", "security", "power", "weather", "desserts", "kidsactivities", "effects", "coordination", "bridal", "stage"];

/** Large optional services shown as skippable cards with nothing preselected. Photography is shared across functions. */
export const HERO_ADDONS = ["photography", "sound"] as const;

/** Pill add-ons grouped the way families think about them. Every EXTRA_STRIPS entry is either a hero add-on or appears in exactly one group. */
export const EXTRA_GROUPS: { id: string; label: [string, string]; items: string[] }[] = [
  { id: "entertainment", label: ["Music & entertainment", "موسیقی اور تفریح"], items: ["dholki", "music", "effects"] },
  { id: "production", label: ["Production & staging", "اسٹیج اور تیاری"], items: ["lighting", "stage", "power", "weather"] },
  { id: "logistics", label: ["Guests & logistics", "مہمان اور انتظامات"], items: ["transport", "valet", "guestcare", "security", "coordination"] },
  { id: "hospitality", label: ["Family & hospitality", "خاندان اور مہمان نوازی"], items: ["desserts", "bridal", "children", "kidsactivities"] },
];

/** Quick name suggestions; any free-text name is also accepted. */
export const FUNCTION_SUGGESTIONS: [string, string][] = [["Mehndi", "مہندی"], ["Mayun", "مایوں"], ["Dholki", "ڈھولکی"], ["Nikah", "نکاح"], ["Baraat", "بارات"], ["Walima", "ولیمہ"], ["Sangeet", "سنگیت"], ["Qawwali night", "قوالی"], ["Reception", "استقبالیہ"], ["Dinner", "عشائیہ"]];

/** A free-text name maps to a known kind when it names one; otherwise "other". */
export function kindForName(name: string): FunctionKind {
  const n = name.toLowerCase();
  for (const k of ["mehndi", "nikah", "baraat", "walima"] as const) if (n.includes(k)) return k;
  if (/corporate|conference|office|launch/.test(n)) return "corporate";
  return "other";
}

export type NewFunction = { name: string; city: string; guests: number };

/** Add a named function in its own city with its own guest count, filled with the default quote. */
export function addNamedFunction(plan: EventPlan | null, cat: Catalogue, input: NewFunction): { plan: EventPlan; functionId: string } {
  const name = input.name.trim().slice(0, 80);
  const kind = kindForName(name);
  const out = plan ? addFunction(plan, cat, kind) : (() => { const p = blankPlan(input.city, kind); return { plan: p, functionId: p.functions[0].id }; })();
  const f = out.plan.functions.find((x) => x.id === out.functionId)!;
  f.label = name || f.label;
  f.guests = input.guests;
  return { plan: withDefaultQuote(out.plan, cat, out.functionId, input.city), functionId: out.functionId };
}