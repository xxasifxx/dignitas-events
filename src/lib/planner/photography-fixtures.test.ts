import { describe, expect, it } from "vitest";
import fx from "../../../docs/integration/photography-events-fixtures.json";
import { decodePlan, encodePlan } from "./codec";

// Fixture consistency only. These checks keep the shared set self-consistent;
// they do not implement contract v2.3 (p2 codec, ctx emission, ph merge).

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any; // fixture JSON is heterogeneous by design
const b64 = (s: string) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
};
const p2 = (t: string) => {
  expect(t.startsWith("p2.")).toBe(true);
  return b64(t.slice(3));
};
const cat = (v: string): Json => (fx.catalogues as Json)[v];
const PLATINUM = "platinum-leader-attendance";

function attendanceDays(plan: Json, ids: string[]) {
  return new Set(ids.map((id) => plan.functions.find((f: Json) => f.id === id).date)).size;
}

describe("shared photography fixtures", () => {
  it("maps baraat to FN-BARAT and keeps unfamiliar codes verbatim", () => {
    const m = Object.fromEntries(fx.eventTypeMapping.map((r) => [r.eventsKind, r.fnTypeId]));
    expect(m.baraat).toBe("FN-BARAT");
    const saghi = fx.cases[0].outboundCtx.functions.find((f) => f.instanceId === "f-saghi")!;
    expect(saghi.fnTypeId).toBe("SAGGHI");
    expect(saghi.mapped).toBe(false);
  });

  it("uses the same function IDs and dates in every case", () => {
    const ids = fx.sourcePlan.functions.map((f) => `${f.id}@${f.date}`);
    for (const c of fx.cases as Json[]) {
      const ctxIds = c.outboundCtx.functions.map((f: Json) => `${f.instanceId}@${f.date}`);
      expect(ctxIds).toEqual(ids);
      const known = new Set(fx.sourcePlan.functions.map((f) => f.id));
      for (const l of c.returnPayload.lines) for (const id of l.fnInstanceIds ?? []) expect(known.has(id)).toBe(true);
    }
  });

  it("carries plan token and active function once each, outbound and on return", () => {
    for (const c of fx.cases as Json[]) {
      const out = new URL(c.outboundUrl);
      expect([...out.searchParams.keys()]).toEqual(["ctx"]);
      const ctx = b64(out.searchParams.get("ctx")!);
      expect(ctx).toEqual(c.outboundCtx);
      expect(ctx.planToken).toBe(c.sourcePlanToken);
      const ret = new URL(c.returnUrl);
      expect([...ret.searchParams.keys()]).toEqual(["p", "f", "ph"]);
      expect(ret.searchParams.get("p")).toBe(ctx.planToken);
      expect(ret.searchParams.get("f")).toBe(ctx.activeFunction);
      expect(ret.host).toBe(ctx.returnHost);
      const ph = b64(ret.searchParams.get("ph")!);
      expect(ph).toEqual(c.returnPayload);
      for (const k of ["planToken", "p", "activeFunction", "catalogueUrl", "pricedSubtotal", "coverage", "options"]) expect(k in ph).toBe(false);
      const after = new URL(c.expected.canonicalUrlAfterReplaceState);
      expect([...after.searchParams.keys()]).toEqual(["p", "f"]);
      expect(p2(after.searchParams.get("p")!)).toEqual(c.expected.mergedPlan);
    }
  });

  it("prices Platinum per attendance day from the evidenced studio tier", () => {
    const expected: Record<string, number> = {
      "one-day-standard-platinum": 50_000,
      "multi-day-platinum": 150_000,
      "same-date-platinum": 50_000,
      "preservation-round-2": 100_000,
    };
    for (const c of fx.cases as Json[]) {
      const plan = c.sourcePlanToken.startsWith("p2.") ? p2(c.sourcePlanToken) : null;
      const line = c.returnPayload.lines.find((l: Json) => l.refId === PLATINUM);
      const provider = cat(c.returnPayload.catalogueVersion).providers.find((p: Json) => p.providerId === c.returnPayload.providerId);
      if (!provider.studioTier) {
        expect(line.status).toBe("quotation-required");
        expect(line.reason).toBe("studio-tier-not-recorded");
        continue;
      }
      expect(provider.studioTier.evidence.kind).toBe("fixture-only");
      const fee = cat(c.returnPayload.catalogueVersion).options.find((o: Json) => o.optionId === PLATINUM).priceByStudioTier[provider.studioTier.tier];
      expect(line.perUnit).toBe(fee);
      expect(line.quantity).toBe(attendanceDays(plan, line.fnInstanceIds));
      expect(line.amount).toBe(line.quantity * fee);
      if (c.id in expected) expect(line.amount).toBe(expected[c.id]);
    }
  });

  it("never sums reference lines and keeps a reference-only package incomplete", () => {
    for (const c of fx.cases as Json[]) {
      const e = c.expected.photographyEstimate;
      const rc = new Set(e.reconfirmLineIds);
      const sum = c.returnPayload.lines
        .filter((l: Json) => l.status === "priced" && !rc.has(l.lineId))
        .reduce((s: number, l: Json) => s + l.amount, 0);
      expect(e.pricedSubtotal).toBe(sum);
      expect(e.unpricedLineIds).toContain("ln-package");
      expect(e.complete).toBe(false);
      expect(c.returnPayload.lines.find((l: Json) => l.lineId === "ln-package").amount).toBeUndefined();
    }
  });

  it("uses only the selected channel's conditions", () => {
    for (const c of fx.cases as Json[]) {
      const ph = c.returnPayload;
      const own = cat(ph.catalogueVersion).channels[ph.channel].conditionIds as string[];
      const other = cat(ph.catalogueVersion).channels[ph.channel === "managed" ? "independent" : "managed"].conditionIds as string[];
      for (const id of own) expect(ph.conditionIds).toContain(id);
      for (const id of other.filter((x) => !own.includes(x))) expect(ph.conditionIds).not.toContain(id);
      const stored = c.expected.mergedPlan.shared.find((s: Json) => s.categoryId === "photography").photography;
      expect(stored.channel).toBe(ph.channel === "managed" ? "desk" : "self-serve");
    }
  });

  it("preserves labels, SAGGHI, portion requirements and ext through two rounds", () => {
    const r2 = (fx.cases as Json[]).find((c) => c.id === "preservation-round-2");
    const r1 = (fx.cases as Json[]).find((c) => c.id === "preservation-round-1");
    expect(r2.sourcePlanToken).toBe(r1.expected.mergedPlanToken);
    expect(r2.outboundCtx.selection).toEqual(r1.returnPayload);
    const final = r2.expected.mergedPlan;
    const baraat = final.functions.find((f: Json) => f.id === "f-baraat");
    expect(baraat.label).toBe("Baraat — Dadyal function");
    expect(baraat.portions[1]).toEqual({ id: "f-baraat-p2", label: "Family block", womenOnly: true });
    expect(final.functions.find((f: Json) => f.id === "f-saghi").typeCode).toBe("SAGGHI");
    expect(final.ext).toEqual({ decorTheme: "marigold" });
    const slot = final.shared[0].photography;
    expect(slot.requirements).toEqual([
      { requirementId: "rq-1", kind: "women-only-crew", lineId: "ln-platinum", fnInstanceId: "f-baraat", portionId: "f-baraat-p2" },
    ]);
    expect(slot.ext).toEqual({ albumCoverStyle: "linen" });
    // Only the photography slot differs between rounds.
    const { shared: s1, ...rest1 } = r1.expected.mergedPlan;
    const { shared: s2, ...rest2 } = final;
    expect(rest2).toEqual(rest1);
    expect(s2[0].photography.lines).not.toEqual(s1[0].photography.lines);
  });

  it("leaves the existing plan untouched for every invalid return", () => {
    const held = (fx.cases as Json[])[0].expected;
    for (const r of fx.invalidReturns as Json[]) {
      expect(r.expected.partialMerge).toBe(false);
      expect(r.expected.noticeShown).toBe(true);
      if (r.expected.result === "rejected") {
        expect(r.expected.planAfter).toEqual(held.mergedPlan);
        expect(r.expected.planTokenAfter).toBe(held.mergedPlanToken);
      } else {
        expect(r.id).toBe("invalid-plan-token");
      }
    }
    expect(fx.invalidReturns.map((r) => r.expected.result).includes("demoted" as never)).toBe(false);
  });

  it("keeps reading p1 links and defines their p2 upgrade", () => {
    const d = decodePlan(fx.legacy.p1Token);
    expect(d).toMatchObject({ ok: true, version: 1 });
    if (d.ok) expect(d.plan.functions[0]).toMatchObject({ id: "f-baraat", kind: "baraat", guests: 500, spaceId: "hall" });
    expect(fx.legacy.upgradedPlan.functions[0]).toMatchObject({ id: "f-baraat", typeCode: "baraat", label: "Baraat", portions: [] });
  });
});

/* ---------- Events implementation against the same fixture file ---------- */
import { readWire } from "./codec";
import { buildCtx, outboundUrl, processReturn } from "./photo-transport";
import { photographyEstimate, type PhotographyConfig } from "./photography";
import { estimate } from "./engine";
import { FIXTURE_CATALOGUE } from "./fixtures";

const cfg = { trusted: fx.trustedCatalogueVersions, catalogues: fx.catalogues } as unknown as PhotographyConfig;
const VENUE: Record<string, string> = { shahdin: "Shahdin Hall", residence: "Residence" };
const opts = (token: string) => ({ token, activeFunction: fx.activeFunction, returnHost: "dignitas-events.com", planRef: "8f3k2", venueName: (v: string) => VENUE[v] });
const params = (url: string) => new URL(url).searchParams;
const planOf = (token: string) => { const d = decodePlan(token); if (d.ok === false) throw new Error(d.reason); return d.plan; };

describe("Events p2 codec, transport and return handler (contract v2.3.0 candidate)", () => {
  it("reads and re-emits the source p2 token byte for byte", () => {
    expect(encodePlan(planOf(fx.sourcePlanToken))).toBe(fx.sourcePlanToken);
    expect(readWire(fx.sourcePlanToken)).toEqual(fx.sourcePlan);
  });

  it("upgrades a p1 link to the defined p2 plan on the next save", () => {
    expect(readWire(encodePlan(planOf(fx.legacy.p1Token)))).toEqual(fx.legacy.upgradedPlan);
  });

  it("builds every outbound ctx and /match URL exactly", () => {
    for (const c of fx.cases as Json[]) {
      const plan = planOf(c.sourcePlanToken);
      expect(buildCtx(plan, opts(c.sourcePlanToken))).toEqual(c.outboundCtx);
      expect(outboundUrl(plan, opts(c.sourcePlanToken))).toEqual({ ok: true, url: c.outboundUrl });
    }
  });

  it("merges every valid return into the expected p2 token, photography slot only", () => {
    for (const c of fx.cases as Json[]) {
      const q = params(c.returnUrl);
      const out = processReturn(q.get("p"), q.get("ph")!, cfg);
      expect(out.result, c.id).toBe("merged");
      if (out.result !== "merged") continue;
      expect(out.token, c.id).toBe(c.expected.mergedPlanToken);
      expect(readWire(out.token)).toEqual(c.expected.mergedPlan);
      const slot = out.plan.shared.find((s) => s.categoryId === "photography")!.photography!;
      expect(photographyEstimate(slot)).toEqual(c.expected.photographyEstimate);
    }
  });

  it("renders reconfirm and reference lines as excluded and the estimate as incomplete", () => {
    for (const c of fx.cases as Json[]) {
      const est = estimate(planOf(c.expected.mergedPlanToken), FIXTURE_CATALOGUE, cfg);
      const ph = est.lines.filter((l) => l.categoryId === "photography");
      const sum = ph.filter((l) => l.kind === "catalogue").reduce((s, l) => s + l.amount!, 0);
      expect(sum, c.id).toBe(c.expected.photographyEstimate.pricedSubtotal);
      expect(ph.find((l) => l.id.endsWith(":ln-package"))!.kind).toBe("reference");
      for (const id of c.expected.photographyEstimate.reconfirmLineIds) {
        const l = ph.find((x) => x.id.endsWith(`:${id}`))!;
        expect(l.kind).toBe("reconfirm");
        expect(l.amount).toBeNull();
      }
      expect(est.complete).toBe(c.expected.overallComplete);
    }
  });

  it("rejects every invalid return and leaves the plan token unchanged", () => {
    for (const r of fx.invalidReturns as Json[]) {
      const q = params(r.returnUrl);
      const out = processReturn(q.get("p"), q.get("ph")!, cfg);
      expect(out.result, r.id).toBe(r.expected.result);
      if (out.result === "rejected") {
        expect(out.token, r.id).toBe(r.expected.planTokenAfter);
        expect(readWire(out.token)).toEqual(r.expected.planAfter);
      }
    }
  });

  it("does not trust a stored slot once the plan's dates no longer match its prices", () => {
    const c = (fx.cases as Json[]).find((x) => x.id === "one-day-standard-platinum");
    const plan = planOf(c.expected.mergedPlanToken);
    plan.functions.find((f) => f.id === "f-baraat")!.date = undefined;
    const line = estimate(plan, FIXTURE_CATALOGUE, cfg).lines.find((l) => l.categoryId === "photography")!;
    expect(line.kind).toBe("unresolved");
    expect(line.amount).toBeNull();
  });

  it("rejects every return while no trusted catalogue is configured", () => {
    const q = params((fx.cases as Json[])[0].returnUrl);
    expect(processReturn(q.get("p"), q.get("ph")!)).toMatchObject({ result: "rejected", reason: "catalogue-unavailable" });
  });

  it("refuses to send contact-shaped labels to Photography", () => {
    const plan = planOf(fx.sourcePlanToken);
    plan.functions[0].label = "Call 0300 1234567";
    expect(outboundUrl(plan, opts(fx.sourcePlanToken))).toEqual({ ok: false, reason: "contact-data" });
  });
});
