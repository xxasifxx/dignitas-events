/**
 * Transport for the photography contract (§5 outbound, §7–8 return).
 * One parameter out (?ctx=); p, f and ph back. Every state lives in the URL,
 * so a return opened in a fresh browser merges the same way.
 */
import { decodePlan, encodePlan, toBase64Url } from "./codec";
import { APEX_DOMAIN, isProductionFamily } from "./hosts";
import {
  FN_TYPE_MAP, PHOTOGRAPHY_CONFIG, decodeReturn, looksLikeContact, mergePhotography, selectionFromSlot, verifySelection,
  type PhotographyConfig, type PhotographyReturn, type Reconfirm, type RejectReason,
} from "./photography";
import type { EventPlan } from "./types";

export const PHOTOGRAPHY_MATCH_URL = "https://photo-studio.online/match";

/** Display correlation only. Stable across editing rounds because it hashes function IDs, not the token. */
export function planRefFor(plan: EventPlan) {
  let h = 5381;
  for (const c of plan.functions.map((f) => f.id).join("|")) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return h.toString(36).slice(0, 5);
}

/** Photography only returns to hosts on its allowlist; review hosts return to themselves. */
export const returnHostFor = (hostname: string, host: string) => (isProductionFamily(hostname) ? APEX_DOMAIN : host);

export interface CtxOptions {
  token: string;
  activeFunction: string;
  returnHost: string;
  planRef: string;
  venueName: (venueId: string) => string;
}

export function buildCtx(plan: EventPlan, o: CtxOptions) {
  const slot = plan.shared.find((s) => s.categoryId === "photography")?.photography;
  return {
    v: 2 as const,
    planToken: o.token,
    activeFunction: o.activeFunction,
    returnHost: o.returnHost,
    planRef: o.planRef,
    context: plan.context,
    functions: plan.functions.map((f) => ({
      instanceId: f.id,
      fnTypeId: FN_TYPE_MAP[f.typeCode] ?? f.typeCode,
      mapped: f.typeCode in FN_TYPE_MAP,
      label: f.label,
      date: f.date,
      dateTentative: f.dateTentative,
      venue: o.venueName(f.venueId),
      city: plan.context.city,
      guests: f.guests,
      portions: f.portions.map((p) => ({ portionId: p.id, label: p.label, womenOnly: p.womenOnly })),
    })),
    selection: slot ? selectionFromSlot(slot, o.planRef) : null,
  };
}

export type OutboundResult = { ok: true; url: string } | { ok: false; reason: "contact-data" | "too-long" };

/** The /match link. Refuses rather than sending anything contact-shaped. */
export function outboundUrl(plan: EventPlan, o: CtxOptions): OutboundResult {
  if (o.token.length > 6000) return { ok: false, reason: "too-long" };
  const ctx = buildCtx(plan, o);
  const strings = [ctx.context.city, ...ctx.functions.flatMap((f) => [f.label, f.venue, ...f.portions.map((p) => p.label)])];
  if (strings.some(looksLikeContact)) return { ok: false, reason: "contact-data" };
  const url = `${PHOTOGRAPHY_MATCH_URL}?ctx=${toBase64Url(JSON.stringify(ctx))}`;
  return url.length > 8000 ? { ok: false, reason: "too-long" } : { ok: true, url };
}

export type ReturnOutcome =
  | { result: "plan-not-loaded" }
  | { result: "rejected"; reason: RejectReason; plan: EventPlan; token: string }
  | { result: "merged"; plan: EventPlan; token: string; reconfirm?: Reconfirm; ph: PhotographyReturn };

/**
 * §8 pipeline. A rejected return leaves the plan and its existing photography
 * selection exactly as they were: the returned token is the incoming p, unchanged.
 */
export function processReturn(p: string | null, ph: string, cfg: PhotographyConfig = PHOTOGRAPHY_CONFIG): ReturnOutcome {
  const decoded = decodePlan(p);
  if (!decoded.ok) return { result: "plan-not-loaded" };
  const plan = decoded.plan;
  const r = decodeReturn(ph);
  if (r.ok === false) return { result: "rejected", reason: r.reason, plan, token: p! };
  const { v: _v, planRef: _pr, ...sel } = r.ph;
  const verdict = verifySelection(plan, sel, cfg);
  if (verdict.ok === false) return { result: "rejected", reason: verdict.reason, plan, token: p! };
  const merged = mergePhotography(plan, r.ph, verdict.reconfirm);
  return { result: "merged", plan: merged, token: encodePlan(merged), reconfirm: verdict.reconfirm, ph: r.ph };
}
