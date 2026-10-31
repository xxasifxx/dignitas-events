import type { Catalogue, EventPlan, FunctionKind } from "./types";
import { defaultLabel } from "./photography";

/** An undecided venue is a valid draft, not an inherited booking. */
export function blankPlan(city: string, kind: FunctionKind): EventPlan {
  return { context: { occasion: kind === "corporate" ? "corporate" : "wedding", city }, functions: [{ id: `f-${kind}`, kind, typeCode: kind, label: defaultLabel(kind), dateTentative: false, venueId: "unselected", guests: 150, portions: [], selections: [] }], shared: [], ext: {} };
}

export function citySpaces(cat: Catalogue, city: string, guests?: number) {
  return cat.venues.filter((v) => v.city === city).flatMap((venue) => venue.spaces.filter((s) => guests === undefined || s.capacity >= guests).map((space) => ({ venue, space })));
}

export const CORE_STRIPS = ["venue", "decor", "catering", "photography", "sound"] as const;
/** Progression follows explicit choices, including contracted shared coverage. */
export function nextCoreStrip(plan: EventPlan, functionId: string, after?: string) {
  const fn = plan.functions.find((f) => f.id === functionId);
  if (!fn) return null;
  const index = after === undefined ? -1 : CORE_STRIPS.findIndex((c) => c === after);
  if (after !== undefined && index < 0) return null;
  const removed = hiddenServices(plan, functionId);
  return CORE_STRIPS.slice(index + 1).find((category) =>
    !removed.includes(category) &&
    !fn.selections.some((s) => s.categoryId === category) &&
    !(category === "photography" && plan.shared.some((s) => s.photography && s.covers.includes(functionId)))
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
export const EXTRA_STRIPS = ["dholki", "children", "music", "lighting", "transport", "valet", "guestcare", "security", "power", "weather", "desserts", "kidsactivities", "effects", "coordination", "bridal", "stage"];