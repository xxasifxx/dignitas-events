import { z } from "zod";
import type { EventPlan, PlanFunction } from "./types";
import { defaultLabel, extSchema, kindOf, looksLikeContact, slotSchema } from "./photography";

/**
 * URL-canonical plan token. We write "p2." + base64url(JSON) and still read
 * "p1." links. Both schemas are strict whitelists: contact details or any
 * other unlisted field can never be encoded, and a link carrying them is
 * rejected. Schema shape order is the token's key order (matches the shared
 * photography fixtures byte for byte).
 */
export const TOKEN_PREFIX = "p2.";

const id = z.string().min(1).max(64).regex(/^[a-z0-9-]+$/i);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const text = (max: number) => z.string().min(1).max(max).refine((s) => !looksLikeContact(s), "contact-data");
const selection = z.object({
  categoryId: id,
  offeringId: id,
  quantity: z.number().int().positive().max(10_000).optional(),
  customerAmount: z.number().nonnegative().max(1e10).optional(),
}).strict();
const context = z.object({ occasion: id, city: z.string().min(1).max(40) }).strict();
const KINDS = ["baraat", "walima", "mehndi", "nikah", "corporate", "other"] as const;

const uniqueFunctions = (p: { functions?: { id?: string }[] }, ctx: z.RefinementCtx) => {
  const ids = p.functions.map((f) => f.id);
  if (new Set(ids).size !== ids.length) ctx.addIssue({ code: "custom", message: "Duplicate function IDs" });
};

/* p1: read only. Its photography field was the earlier provisional proposal. */
const p1Photography = z.object({
  provider: id, package: id, coveredFunctions: z.array(id).max(20),
  options: z.record(z.union([z.string().max(100), z.number(), z.boolean()])),
  channel: z.enum(["desk", "self-serve"]),
  pricingBasis: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("catalogue"), unit: z.string().min(1).max(32), amount: z.number().nonnegative() }).strict(),
    z.object({ kind: z.literal("customer-estimate"), amount: z.number().nonnegative() }).strict(),
    z.object({ kind: z.literal("quotation-required") }).strict(),
  ]),
  catalogueVersion: z.string().min(1).max(64),
  simulatedSync: z.boolean().optional(),
}).strict();
const p1Schema = z.object({
  context,
  functions: z.array(z.object({
    id, kind: z.enum(KINDS), date: date.optional(), venueId: id, spaceId: id.optional(),
    guests: z.number().int().positive().max(20_000), selections: z.array(selection).max(40),
  }).strict()).min(1).max(12),
  shared: z.array(z.object({
    id, categoryId: id, covers: z.array(id).max(12), selection: selection.optional(), photography: p1Photography.optional(),
  }).strict()).max(20),
}).strict().superRefine(uniqueFunctions);

const p2Schema = z.object({
  v: z.literal(2),
  context,
  functions: z.array(z.object({
    id,
    typeCode: z.string().regex(/^[A-Za-z0-9-]{1,32}$/),
    label: text(80),
    date: date.optional(),
    dateTentative: z.boolean(),
    venueId: id,
    spaceId: id.optional(),
    guests: z.number().int().positive().max(20_000),
    portions: z.array(z.object({ id, label: text(40), womenOnly: z.boolean() }).strict()).max(8),
    selections: z.array(selection).max(40),
  }).strict()).min(1).max(12),
  shared: z.array(z.object({
    id, categoryId: id, covers: z.array(id).max(12), selection: selection.optional(), photography: slotSchema.optional(),
  }).strict()).max(20),
  ext: extSchema,
}).strict().superRefine((p, ctx) => {
  uniqueFunctions(p, ctx);
  const portions = p.functions.flatMap((f) => f.portions.map((x) => x.id));
  if (new Set(portions).size !== portions.length) ctx.addIssue({ code: "custom", message: "Duplicate portion IDs" });
});

export type DecodeResult =
  | { ok: true; plan: EventPlan; version: 1 | 2; droppedLegacyPhotography?: boolean }
  | { ok: false; reason: "missing" | "unsupported-version" | "malformed" | "invalid"; detail?: string };

export function toBase64Url(s: string) {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function fromBase64Url(s: string) {
  if (!/^[A-Za-z0-9_-]+$/.test(s)) throw new Error("bad alphabet");
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** The p2 wire form: our derived `kind` is dropped; typeCode carries the customer's type verbatim. */
export function toWirePlan(plan: EventPlan) {
  // Spread the rest so any unlisted field (e.g. contact details) reaches the strict schema and throws.
  const { functions, ext, ...rest } = plan;
  return p2Schema.parse({ v: 2, ...rest, functions: functions.map(({ kind: _k, ...f }) => f), ext: ext ?? {} });
}

export function encodePlan(plan: EventPlan): string {
  return TOKEN_PREFIX + toBase64Url(JSON.stringify(toWirePlan(plan)));
}

const fromWireFn = (f: z.infer<typeof p2Schema>["functions"][number]): PlanFunction => ({ ...f, kind: kindOf(f.typeCode) }) as PlanFunction;

export function decodePlan(token: string | null | undefined): DecodeResult {
  if (!token) return { ok: false, reason: "missing" };
  if (token.length > 6000) return { ok: false, reason: "malformed", detail: "Link is too long" };
  const m = /^p(\d+)\./.exec(token);
  if (!m) return { ok: false, reason: "malformed", detail: "No version prefix" };
  if (m[1] !== "1" && m[1] !== "2") return { ok: false, reason: "unsupported-version", detail: `Version ${m[1]}` };
  let raw: unknown;
  try {
    raw = JSON.parse(fromBase64Url(token.slice(m[0].length)));
  } catch {
    return { ok: false, reason: "malformed", detail: "Link is incomplete or damaged" };
  }
  if (m[1] === "2") {
    const parsed = p2Schema.safeParse(raw);
    if (!parsed.success) return { ok: false, reason: "invalid", detail: parsed.error.issues[0]?.message };
    const { v: _v, ...p } = parsed.data;
    return { ok: true, version: 2, plan: { ...p, functions: p.functions.map(fromWireFn) } as EventPlan };
  }
  const parsed = p1Schema.safeParse(raw);
  if (!parsed.success) return { ok: false, reason: "invalid", detail: parsed.error.issues[0]?.message };
  return upgradeP1(parsed.data);
}

/** p1 defaults: registry label, typeCode = kind, dateTentative false, no portions, empty ext. The next save writes p2. */
function upgradeP1(p: z.infer<typeof p1Schema>): DecodeResult {
  const legacyPhoto = p.shared.some((s) => s.photography);
  const plan = {
    context: p.context,
    functions: p.functions.map((f) => ({
      id: f.id, kind: f.kind, typeCode: f.kind, label: defaultLabel(f.kind), date: f.date, dateTentative: false,
      venueId: f.venueId, spaceId: f.spaceId, guests: f.guests, portions: [], selections: f.selections,
    })),
    // The provisional photography shape cannot be priced under v2.3. It is dropped visibly, never silently.
    shared: p.shared.filter((s) => !s.photography).map(({ photography: _ph, ...s }) => s),
    ext: {},
  } as EventPlan;
  return { ok: true, version: 1, plan, ...(legacyPhoto ? { droppedLegacyPhotography: true } : {}) };
}

/** Wire JSON of a token, for tests and diagnostics. */
export const readWire = (token: string) => JSON.parse(fromBase64Url(token.slice(3)));
