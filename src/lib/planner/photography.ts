/**
 * Events side of the photography contract, candidate v2.3.0
 * (docs/integration/photography-events-contract.md). Both builders report the
 * candidate and its fixture file consistent; the browser round trip with
 * Photography is not yet tested, so the status stays "candidate".
 *
 * This module holds the wire schema for a returned selection (`ph`), the §8
 * validation pipeline, the photography-only merge, the stored slot and its
 * estimate. Photography never decodes our plan token; we never invent its prices.
 */
import { z } from "zod";
import type { EventPlan, FunctionKind, PlanFunction } from "./types";

export const PHOTOGRAPHY_CONTRACT_VERSION = "2.3.0" as const;
export const PHOTOGRAPHY_CONTRACT_STATUS = "candidate" as const;

/* ---------- identity (§2.1) ---------- */

export const FN_TYPE_MAP: Record<string, string> = {
  mehndi: "FN-MEHNDI", baraat: "FN-BARAT", walima: "FN-WALIMA", nikah: "FN-NIKAH", corporate: "FN-CORPORATE", other: "FN-OTHER",
};
const DEFAULT_LABELS: Record<FunctionKind, string> = {
  baraat: "Baraat", walima: "Walima", mehndi: "Mehndi", nikah: "Nikah", corporate: "Corporate", other: "Other",
};
export const defaultLabel = (kind: FunctionKind) => DEFAULT_LABELS[kind];
/** Our pricing kind for a type code. Unfamiliar codes keep their code and price as "other". */
export const kindOf = (typeCode: string): FunctionKind => (typeCode in DEFAULT_LABELS ? (typeCode as FunctionKind) : "other");

/* ---------- contact-data guard ---------- */

const CONTACT_KEY = /phone|email|mobile|whatsapp|contact|cnic|address|name/i;
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/;
/** True when text looks like it carries a phone number or email address. */
export function looksLikeContact(text: string) {
  if (EMAIL.test(text)) return true;
  for (const run of text.match(/[+\d][\d\s().-]{6,}\d/g) ?? []) if (run.replace(/\D/g, "").length >= 10) return true;
  return false;
}

const ID = z.string().regex(/^[A-Za-z0-9-]{1,64}$/);
const VERSION = z.string().regex(/^[A-Za-z0-9.-]{1,64}$/);
export const extSchema = z.record(z.union([z.string().max(64), z.boolean(), z.number().int()]))
  .superRefine((ext, ctx) => {
    const keys = Object.keys(ext);
    if (keys.length > 8) ctx.addIssue({ code: "custom", message: "ext-too-large" });
    for (const k of keys) {
      if (!/^[a-z][A-Za-z0-9]{0,31}$/.test(k) || CONTACT_KEY.test(k)) ctx.addIssue({ code: "custom", message: "contact-data" });
      const v = ext[k];
      if (typeof v === "string" && looksLikeContact(v)) ctx.addIssue({ code: "custom", message: "contact-data" });
    }
  });

/* ---------- wire: returned selection (§7) ---------- */
// Shape order is the canonical key order of the shared fixtures; tokens must match byte for byte.

const lineSchema = z.object({
  lineId: ID,
  kind: z.enum(["package", "option", "included"]),
  refId: ID,
  fnInstanceIds: z.array(ID).min(1).max(12).optional(),
  billingUnit: z.enum(["per-event", "per-day", "per-function"]).optional(),
  quantityBasis: z.enum(["attendanceDays"]).optional(),
  quantity: z.number().int().positive().max(366).optional(),
  perUnit: z.number().int().nonnegative().max(1e9).optional(),
  amount: z.number().int().nonnegative().max(1e10).optional(),
  status: z.enum(["priced", "reference", "included", "quotation-required"]),
  reason: ID.optional(),
  constraints: z.record(z.union([z.string().max(64), z.boolean()])).optional(),
}).strict();

const requirementSchema = z.object({
  requirementId: ID,
  kind: z.literal("women-only-crew"),
  lineId: ID,
  fnInstanceId: ID,
  portionId: ID,
}).strict();

const reconfirmSchema = z.object({
  reason: z.enum(["catalogue-superseded", "offering-withdrawn"]),
  catalogueVersion: VERSION,
  current: VERSION,
  lineIds: z.array(ID).max(12),
  withdrawn: z.array(z.object({ lineId: ID, refId: ID }).strict()).max(12).optional(),
}).strict();

const selectionCore = {
  catalogueVersion: VERSION,
  providerId: ID,
  assignmentStatus: z.literal("requested-not-confirmed"),
};
const selectionTail = {
  packageSpecId: ID,
  lines: z.array(lineSchema).min(1).max(12),
  requirements: z.array(requirementSchema).max(24),
  conditionIds: z.array(ID).max(16),
  ext: extSchema,
  simulatedSync: z.boolean(),
};

export const phSchema = z.object({
  v: z.literal(2),
  planRef: z.string().regex(/^[A-Za-z0-9-]{1,16}$/),
  ...selectionCore,
  channel: z.enum(["managed", "independent"]),
  ...selectionTail,
}).strict();

/** What the plan token stores: the accepted ph minus v and planRef, channel in our enum, plus any reconfirm record. */
export const slotSchema = z.object({
  channel: z.enum(["desk", "self-serve"]),
  ...selectionCore,
  ...selectionTail,
  reconfirm: reconfirmSchema.optional(),
}).strict();

export type PhLine = z.infer<typeof lineSchema>;
export type PhotographyReturn = z.infer<typeof phSchema>;
export type PhotographySlot = z.infer<typeof slotSchema>;
export type Reconfirm = z.infer<typeof reconfirmSchema>;

/* ---------- trusted catalogues (§4) ---------- */

export interface PhotoCatalogue {
  catalogueVersion: string;
  supersededBy: string | null;
  providers: { providerId: string; displayName: string; womenOnlyCrew: boolean; studioTier: null | { tier: string; evidence: { kind: string; ref: string; approved: boolean; note?: string } } }[];
  packageSpecs: { specId: string; inclusions: { refId: string; label: string }[]; benchmarks?: unknown }[];
  options: {
    optionId: string; label: string; billingUnit: string; quantityBasis?: string;
    priceByStudioTier?: Record<string, number>; status?: string; reason?: string;
    constraints?: Record<string, string | boolean>; allowedConstraints: string[]; requiresConditionIds?: string[];
  }[];
  channels: { managed: { label: string; conditionIds: string[] }; independent: { label: string; conditionIds: string[] } };
  conditions: { conditionId: string; text: string }[];
  withdrawn: { refId: string; withdrawnVersion: string; reconfirmNote: string }[];
}

export interface PhotographyConfig {
  trusted: { current: string | null; superseded: string[] };
  catalogues: Record<string, PhotoCatalogue>;
}

/**
 * Runtime configuration. Catalogues come only from here, by version; no URL in
 * any payload is followed. Empty until Photography publishes catalogue v1, so
 * every return is rejected as "catalogue not available". Fixture catalogues
 * are test data and never appear here.
 */
export const PHOTOGRAPHY_CONFIG: PhotographyConfig = { trusted: { current: null, superseded: [] }, catalogues: {} };

/* ---------- validation (§8 steps 3–7) ---------- */

export type RejectReason =
  | "malformed" | "invalid-shape" | "contact-data" | "untrusted-version" | "catalogue-unavailable"
  | "unknown-provider" | "unknown-package" | "duplicate-line" | "unknown-instance" | "unknown-portion"
  | "bad-requirement" | "bad-package-line" | "forged-inclusion" | "unknown-option" | "terms-mismatch"
  | "constraint-not-allowed" | "price-mismatch" | "priced-without-tier" | "missing-date" | "wrong-conditions";

export const REJECT_TEXT: Record<RejectReason, string> = {
  malformed: "the photography details were damaged in transit",
  "invalid-shape": "the photography details contained fields we do not accept",
  "contact-data": "the photography details contained contact information, which links must never carry",
  "untrusted-version": "it referred to a photography price list we do not recognise",
  "catalogue-unavailable": "the photography price list is not available yet",
  "unknown-provider": "it named a studio that is not in the price list",
  "unknown-package": "it named a package that is not in the price list",
  "duplicate-line": "two items had the same reference",
  "unknown-instance": "it referred to a function that is not in your plan",
  "unknown-portion": "it referred to a part of a function that is not in your plan",
  "bad-requirement": "a crew requirement did not match its item",
  "bad-package-line": "the package line carried a price; packages are benchmarks only",
  "forged-inclusion": "it listed an included item the package does not include",
  "unknown-option": "it listed an option that is not in the price list",
  "terms-mismatch": "an item's billing terms did not match the price list",
  "constraint-not-allowed": "an item carried a condition its option does not allow",
  "price-mismatch": "a price or quantity did not match the price list and your dates",
  "priced-without-tier": "it priced an option for a studio with no recorded tier",
  "missing-date": "a covered function has no date, so the days cannot be counted",
  "wrong-conditions": "its booking conditions did not match the chosen route",
};

export type Verdict = { ok: true; reconfirm?: Reconfirm } | { ok: false; reason: RejectReason };
type Sel = Omit<PhotographyReturn, "v" | "planRef">;
const bad = (reason: RejectReason): Verdict => ({ ok: false, reason });
const noAmounts = (l: PhLine) => l.amount === undefined && l.quantity === undefined && l.perUnit === undefined;

export function verifySelection(plan: EventPlan, sel: Sel, cfg: PhotographyConfig): Verdict {
  const { current, superseded } = cfg.trusted;
  const v = sel.catalogueVersion;
  if (!current || (v !== current && !superseded.includes(v))) return bad(current ? "untrusted-version" : "catalogue-unavailable");
  const cat = cfg.catalogues[v];
  const cur = cfg.catalogues[current];
  if (!cat || !cur) return bad("catalogue-unavailable");
  const provider = cat.providers.find((p) => p.providerId === sel.providerId);
  if (!provider) return bad("unknown-provider");
  const spec = cat.packageSpecs.find((s) => s.specId === sel.packageSpecId);
  if (!spec) return bad("unknown-package");

  const fns = new Map<string, PlanFunction>(plan.functions.map((f) => [f.id, f]));
  const lineIds = new Set<string>();
  const tomb = new Map(cur.withdrawn.map((w) => [w.refId, w]));
  const required = new Set(cat.channels[sel.channel].conditionIds);
  const withdrawn: { lineId: string; refId: string }[] = [];

  for (const l of sel.lines) {
    if (lineIds.has(l.lineId)) return bad("duplicate-line");
    lineIds.add(l.lineId);
    for (const id of l.fnInstanceIds ?? []) if (!fns.has(id)) return bad("unknown-instance");

    if (l.kind === "package") {
      if (l.refId !== spec.specId || l.status !== "reference" || !noAmounts(l) || !l.fnInstanceIds || l.constraints) return bad("bad-package-line");
      continue;
    }
    if (l.kind === "included") {
      if (l.status !== "included" || !spec.inclusions.some((i) => i.refId === l.refId) || !noAmounts(l)) return bad("forged-inclusion");
      continue;
    }
    if (!l.fnInstanceIds) return bad("terms-mismatch");
    const opt = cat.options.find((o) => o.optionId === l.refId);
    const tombstoned = tomb.has(l.refId) && !cur.options.some((o) => o.optionId === l.refId);
    if (tombstoned) withdrawn.push({ lineId: l.lineId, refId: l.refId });
    if (!opt) { if (tombstoned && l.status === "quotation-required" && noAmounts(l)) continue; return bad("unknown-option"); }
    if (l.billingUnit !== opt.billingUnit || l.quantityBasis !== opt.quantityBasis) return bad("terms-mismatch");

    const lc = l.constraints ?? {};
    for (const [k, val] of Object.entries(opt.constraints ?? {})) if (lc[k] !== val) return bad("constraint-not-allowed");
    for (const k of Object.keys(lc)) if (!(k in (opt.constraints ?? {})) && !opt.allowedConstraints.includes(k)) return bad("constraint-not-allowed");
    if (lc.womenOnlyCrew === true && !provider.womenOnlyCrew) return bad("constraint-not-allowed");

    if (opt.priceByStudioTier) {
      if (!provider.studioTier) {
        if (l.status !== "quotation-required" || l.reason !== "studio-tier-not-recorded" || !noAmounts(l)) return bad("priced-without-tier");
      } else {
        const fee = opt.priceByStudioTier[provider.studioTier.tier];
        if (fee === undefined || l.status !== "priced") return bad("price-mismatch");
        const dates = l.fnInstanceIds.map((id) => fns.get(id)!.date);
        if (dates.some((d) => !d)) return bad("missing-date");
        // Quantity comes from this option's own basis. attendanceDays: distinct dates of the functions specified for it.
        const qty = opt.quantityBasis === "attendanceDays" ? new Set(dates).size : NaN;
        if (l.quantity !== qty || l.perUnit !== fee || l.amount !== qty * fee) return bad("price-mismatch");
      }
    } else if (opt.status === "quotation-required") {
      if (l.status !== "quotation-required" || l.reason !== opt.reason || !noAmounts(l)) return bad("terms-mismatch");
    } else return bad("terms-mismatch");
    for (const c of opt.requiresConditionIds ?? []) required.add(c);
  }

  const reqIds = new Set<string>();
  for (const r of sel.requirements) {
    if (reqIds.has(r.requirementId)) return bad("bad-requirement");
    reqIds.add(r.requirementId);
    const line = sel.lines.find((l) => l.lineId === r.lineId);
    if (!line || !line.fnInstanceIds?.includes(r.fnInstanceId)) return bad("bad-requirement");
    if (!fns.get(r.fnInstanceId)!.portions.some((p) => p.id === r.portionId)) return bad("unknown-portion");
  }

  const known = new Set(cat.conditions.map((c) => c.conditionId));
  const given = new Set(sel.conditionIds);
  if (given.size !== sel.conditionIds.length || given.size !== required.size || [...required].some((c) => !given.has(c) || !known.has(c))) return bad("wrong-conditions");

  const stale = v !== current;
  const wd = new Set(withdrawn.map((w) => w.lineId));
  const rc = sel.lines.filter((l) => (stale && l.status === "priced") || wd.has(l.lineId)).map((l) => l.lineId);
  if (!stale && !withdrawn.length) return { ok: true };
  return {
    ok: true,
    reconfirm: { reason: stale ? "catalogue-superseded" : "offering-withdrawn", catalogueVersion: v, current, lineIds: rc, ...(withdrawn.length ? { withdrawn } : {}) },
  };
}

/* ---------- decode, merge, slot <-> selection ---------- */

function fromBase64Url(s: string) {
  if (!/^[A-Za-z0-9_-]+$/.test(s)) throw new Error("bad alphabet");
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function decodeReturn(raw: string): { ok: true; ph: PhotographyReturn } | { ok: false; reason: RejectReason } {
  if (raw.length > 8000) return { ok: false, reason: "malformed" };
  let json: unknown;
  try { json = JSON.parse(fromBase64Url(raw)); } catch { return { ok: false, reason: "malformed" }; }
  const parsed = phSchema.safeParse(json);
  if (!parsed.success) {
    const contact = parsed.error.issues.some((i) => i.message === "contact-data" || (i.code === "unrecognized_keys" && i.keys.some((k) => CONTACT_KEY.test(k))));
    return { ok: false, reason: contact ? "contact-data" : "invalid-shape" };
  }
  return { ok: true, ph: parsed.data };
}

const toWire = (c: PhotographySlot["channel"]) => (c === "desk" ? "managed" : "independent");
const fromWire = (c: PhotographyReturn["channel"]) => (c === "managed" ? "desk" : "self-serve");

/** The selection as Photography sent it, rebuilt from the stored slot for the editing loop. */
export function selectionFromSlot(slot: PhotographySlot, planRef: string): PhotographyReturn {
  const { channel, reconfirm: _r, catalogueVersion, providerId, assignmentStatus, ...tail } = slot;
  return phSchema.parse({ v: 2, planRef, catalogueVersion, providerId, assignmentStatus, channel: toWire(channel), ...tail });
}

const asSel = (slot: PhotographySlot): Sel => {
  const { channel, reconfirm: _r, ...rest } = slot;
  return { ...rest, channel: toWire(channel) };
};
/** Re-checks a stored slot against the plan as it is now. Links can be edited by hand; amounts are never trusted. */
export const verifySlot = (plan: EventPlan, slot: PhotographySlot, cfg: PhotographyConfig) => verifySelection(plan, asSel(slot), cfg);

/** Replace only the shared photography slot. Venue, guests, dates, labels, portions and other selections are untouched. */
export function mergePhotography(plan: EventPlan, ph: PhotographyReturn, reconfirm?: Reconfirm): EventPlan {
  const { v: _v, planRef: _p, channel, ...rest } = ph;
  const slot = slotSchema.parse({ channel: fromWire(channel), ...rest, ...(reconfirm ? { reconfirm } : {}) });
  const ids = new Set(ph.lines.flatMap((l) => l.fnInstanceIds ?? []));
  const covers = plan.functions.map((f) => f.id).filter((id) => ids.has(id));
  const next = structuredClone(plan);
  next.shared = [...next.shared.filter((s) => s.categoryId !== "photography"), { id: "sh-photography", categoryId: "photography", covers, photography: slot }];
  return next;
}

/* ---------- estimate (§3.4) ---------- */

export interface PhotographyEstimate {
  pricedSubtotal: number;
  complete: boolean;
  unpricedLineIds: string[];
  reconfirmLineIds: string[];
  label: string;
}

/** Priced lines sum; reference, quotation-required and reconfirm lines never do and keep the estimate incomplete. */
export function photographyEstimate(slot: Pick<PhotographySlot, "lines" | "reconfirm">): PhotographyEstimate {
  const rc = new Set(slot.reconfirm?.lineIds ?? []);
  const pricedSubtotal = slot.lines.filter((l) => l.status === "priced" && !rc.has(l.lineId)).reduce((s, l) => s + (l.amount ?? 0), 0);
  const unpricedLineIds = slot.lines.filter((l) => l.status === "reference" || l.status === "quotation-required" || rc.has(l.lineId)).map((l) => l.lineId);
  return {
    pricedSubtotal, complete: unpricedLineIds.length === 0, unpricedLineIds, reconfirmLineIds: [...rc].sort(),
    label: unpricedLineIds.length ? "Approved indicative pricing — partial" : "Approved indicative pricing",
  };
}
