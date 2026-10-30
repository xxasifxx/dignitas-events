import { z } from "zod";
import type { EventPlan } from "./types";

/**
 * Versioned, URL-canonical plan token: "p1." + base64url(JSON).
 * The schema is a whitelist with .strict(): contact details or any other
 * unlisted field can never be encoded, and a link carrying them is rejected.
 */
export const TOKEN_PREFIX = "p1.";

const id = z.string().min(1).max(64).regex(/^[a-z0-9-]+$/i);
const selection = z.object({
  categoryId: id,
  offeringId: id,
  quantity: z.number().int().positive().max(10_000).optional(),
  customerAmount: z.number().nonnegative().max(1e10).optional(),
}).strict();

const photography = z.object({
  provider: id,
  package: id,
  coveredFunctions: z.array(id).max(20),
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

const planSchema = z.object({
  context: z.object({ occasion: id, city: z.string().min(1).max(40) }).strict(),
  functions: z.array(z.object({
    id,
    kind: z.enum(["baraat", "walima", "mehndi", "nikah", "corporate", "other"]),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    venueId: id,
    spaceId: id.optional(),
    guests: z.number().int().positive().max(20_000),
    selections: z.array(selection).max(40),
  }).strict()).min(1).max(12),
  shared: z.array(z.object({
    id,
    categoryId: id,
    covers: z.array(id).max(12),
    selection: selection.optional(),
    photography: photography.optional(),
  }).strict()).max(20),
}).strict().superRefine((p, ctx) => {
  const ids = p.functions.map((f) => f.id);
  if (new Set(ids).size !== ids.length) ctx.addIssue({ code: "custom", message: "Duplicate function IDs" });
});

export type DecodeResult =
  | { ok: true; plan: EventPlan }
  | { ok: false; reason: "missing" | "unsupported-version" | "malformed" | "invalid"; detail?: string };

function toBase64Url(s: string) {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromBase64Url(s: string) {
  if (!/^[A-Za-z0-9_-]+$/.test(s)) throw new Error("bad alphabet");
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function encodePlan(plan: EventPlan): string {
  // Parse first: strict schema refuses anything outside the whitelist.
  const clean = planSchema.parse(plan);
  return TOKEN_PREFIX + toBase64Url(JSON.stringify(clean));
}

export function decodePlan(token: string | null | undefined): DecodeResult {
  if (!token) return { ok: false, reason: "missing" };
  const m = /^p(\d+)\./.exec(token);
  if (!m) return { ok: false, reason: "malformed", detail: "No version prefix" };
  if (m[0] !== TOKEN_PREFIX) return { ok: false, reason: "unsupported-version", detail: `Version ${m[1]}` };
  let raw: unknown;
  try {
    raw = JSON.parse(fromBase64Url(token.slice(TOKEN_PREFIX.length)));
  } catch {
    return { ok: false, reason: "malformed", detail: "Link is incomplete or damaged" };
  }
  const parsed = planSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, reason: "invalid", detail: parsed.error.issues[0]?.message };
  return { ok: true, plan: parsed.data as EventPlan };
}
