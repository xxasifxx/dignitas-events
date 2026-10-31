import { useState } from "react";
import { SiteShell, SimulatedBadge } from "@/components/SiteShell";
import { ReleasePending } from "@/components/planner/ReleasePending";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { encodePlan } from "@/lib/planner/codec";
import { estimate, functionSubtotal, type EstimateLine, type LineKind } from "@/lib/planner/engine";
import { surfaceHref } from "@/lib/planner/hosts";
import { addFunction, offeringsAt, setSpace } from "@/lib/planner/ops";
import type { PracticeBundle } from "@/lib/planner/practice";
import type { EventPlan, FunctionKind } from "@/lib/planner/types";
import { useCatalogue } from "@/lib/planner/useCatalogue";
import { usePlanParams } from "@/lib/planner/usePlanParams";
import { PHOTOGRAPHY_CONFIG, PHOTOGRAPHY_CONTRACT_STATUS, PHOTOGRAPHY_CONTRACT_VERSION } from "@/lib/planner/photography";
import { outboundUrl, planRefFor, returnHostFor } from "@/lib/planner/photo-transport";
import { cn } from "@/lib/utils";

const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

const KIND_LABEL: Record<LineKind, string> = {
  catalogue: "Catalogue price",
  "customer-estimate": "Your estimate",
  "quotation-required": "Awaiting quotation",
  unresolved: "Needs attention",
  reference: "Benchmark only",
  included: "Included",
  reconfirm: "Reconfirm required",
};
const KIND_STYLE: Record<LineKind, string> = {
  catalogue: "border-price-catalogue/40 text-price-catalogue",
  "customer-estimate": "border-price-estimate/40 text-price-estimate",
  "quotation-required": "border-price-quotation/40 text-price-quotation",
  unresolved: "border-destructive/40 text-destructive",
  reference: "border-border text-muted-foreground",
  included: "border-price-catalogue/40 text-price-catalogue",
  reconfirm: "border-price-quotation/40 text-price-quotation",
};
const ERROR_TEXT = {
  "unsupported-version": "This plan link was made by a newer or older version of the planner.",
  malformed: "This plan link is incomplete or damaged. It may have been cut off when copied.",
  invalid: "This plan link contains information the planner cannot accept.",
} as const;
const ADDABLE: FunctionKind[] = ["mehndi", "nikah", "baraat", "walima"];

function Line({ line }: { line: EstimateLine }) {
  return (
    <li className="flex flex-wrap items-start justify-between gap-2 border-b border-border py-3 last:border-0" data-line={line.id}>
      <div className="min-w-0">
        <p className="font-medium">{line.label}</p>
        <p className="text-sm text-muted-foreground">{line.calculation}</p>
        <p className="text-xs text-muted-foreground">
          Source: {line.provenance.source === "photography-contract" ? `photography partner (contract ${PHOTOGRAPHY_CONTRACT_VERSION}, ${PHOTOGRAPHY_CONTRACT_STATUS})` : "catalogue"} · version {line.provenance.catalogueVersion}
          {line.provenance.simulated && " · simulated"}
        </p>
        {line.issues.map((i) => <p key={i} className="text-sm text-destructive">{i}</p>)}
      </div>
      <div className="text-right">
        <span className={cn("inline-block rounded-full border px-2 py-0.5 text-xs font-medium", KIND_STYLE[line.kind])}>{KIND_LABEL[line.kind]}</span>
        <p className="mt-1 font-serif text-lg tabular-nums">{line.amount == null ? "—" : rs(line.amount)}</p>
      </div>
    </li>
  );
}

export default function Plan() {
  const state = useCatalogue();
  if (state.status !== "ready") return <ReleasePending state={state} />;
  return <Planner data={state.data} />;
}

function Planner({ data }: { data: PracticeBundle }) {
  const cat = data.catalogue;
  const { decoded, plan, activeId, token, write, setActive, clear, notice } = usePlanParams();
  const [copied, setCopied] = useState(false);
  const host = window.location.hostname;

  if (!plan) {
    if (decoded.ok === false && decoded.reason !== "missing") {
      return (
        <SiteShell>
          <main className="mx-auto max-w-xl px-5 py-16 text-center" role="alert">
            <h1 className="font-serif text-4xl">We couldn’t open this plan</h1>
            <p className="mt-4 text-muted-foreground">{ERROR_TEXT[decoded.reason]} Nothing has been changed or discarded. Ask the sender for a fresh link.</p>
            <Button className="mt-8" variant="outline" onClick={clear}>Start a new plan</Button>
          </main>
        </SiteShell>
      );
    }
    const venues = data.pages.filter((p) => p.kind === "venue");
    return (
      <SiteShell breadcrumb={["Plan an event"]}>
        <main className="mx-auto max-w-3xl px-5 py-12">
          <div className="flex flex-wrap items-center gap-3"><h1 className="font-serif text-4xl">Start from a venue</h1>{cat.simulated && <SimulatedBadge />}</div>
          <p className="mt-3 text-muted-foreground">Every plan begins at a place. Pick a venue, choose a space, and we’ll set up a starting plan you can adjust.</p>
          <div className="mt-8 grid gap-4">
            {venues.map((v) => (
              <a key={v.slug} href={surfaceHref({ page: "venue", slug: v.slug }, {}, host, "spaces")} className="flex items-center gap-4 overflow-hidden rounded-lg border border-border bg-card hover:border-primary">
                <img src={v.hero} alt="" className="h-24 w-32 object-cover" />
                <span><span className="block font-serif text-2xl">{v.displayName}</span><span className="text-sm text-muted-foreground">{v.location}</span></span>
              </a>
            ))}
          </div>
          <Button variant="outline" className="mt-8" onClick={() => write(data.sample, data.sample.functions[0].id)}>Open the worked example (review)</Button>
        </main>
      </SiteShell>
    );
  }

  const est = estimate(plan, cat);
  const fn = plan.functions.find((f) => f.id === activeId)!;
  const venue = cat.venues.find((v) => v.id === fn.venueId);
  const space = venue?.spaces.find((s) => s.id === fn.spaceId);
  const shareUrl = surfaceHref({ page: "plan" }, { p: encodePlan(plan), f: fn.id }, host);
  const absoluteShare = shareUrl.startsWith("http") ? shareUrl : `${window.location.origin}${shareUrl}`;
  const edit = (change: (f: EventPlan["functions"][number]) => void) => {
    const next = structuredClone(plan);
    change(next.functions.find((f) => f.id === fn.id)!);
    write(next, fn.id);
  };
  const venuePage = data.pages.find((p) => p.kind === "venue" && p.venueId === fn.venueId);
  const decorRule = cat.rules.find((r) => r.venueId === fn.venueId && r.categoryId === "decor");
  const decorPartners = (decorRule?.roster ?? []).map((r) => data.pages.find((p) => p.kind === "decor" && p.providerId === r.providerId)).filter(Boolean);

  return (
    <SiteShell breadcrumb={["Plan an event", venue?.city ?? ""]}>
      <main className="mx-auto max-w-3xl px-5 pb-48 pt-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-serif text-4xl">Your event plan</h1>
          {cat.simulated && <SimulatedBadge />}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">Prices shown are illustrative test figures, not approved provider prices.</p>

        {notice && (
          <p role="status" data-testid="plan-notice" className={cn("mt-4 rounded-md border p-3 text-sm",
            notice.tone === "ok" ? "border-price-catalogue/40" : notice.tone === "warn" ? "border-price-quotation/40 text-price-quotation" : "border-destructive/40 text-destructive")}>
            {notice.text}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-2" role="tablist" aria-label="Functions">
          {plan.functions.map((f) => (
            <button key={f.id} role="tab" aria-selected={f.id === fn.id} onClick={() => setActive(f.id)}
              className={cn("rounded-full border px-4 py-1.5 text-sm", f.id === fn.id ? "border-foreground bg-foreground text-background" : "border-border")}>
              {f.label} · {rs(functionSubtotal(est, f.id))}
            </button>
          ))}
          <select aria-label="Add a function" className="rounded-full border border-dashed border-border bg-background px-3 py-1.5 text-sm" value=""
            onChange={(e) => { if (!e.target.value) return; const r = addFunction(plan, cat, e.target.value as FunctionKind); write(r.plan, r.functionId); }}>
            <option value="">+ Add a function</option>
            {ADDABLE.map((k) => <option key={k} value={k} className="capitalize">{k}</option>)}
          </select>
        </div>

        <section className="mt-6 rounded-lg border border-border bg-card p-5" data-function={fn.id}>
          <h2 className="font-serif text-3xl">{fn.label}</h2>
          <p className="text-sm text-muted-foreground">
            {venuePage ? <a className="underline underline-offset-4" href={surfaceHref({ page: "venue", slug: venuePage.slug }, { p: token, f: fn.id }, host, "spaces")}>{venuePage.displayName}</a> : venue?.name}
            {space && ` · ${space.name} (up to ${space.capacity})`}
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <label className="text-sm">Date
              <Input type="date" aria-label={`${fn.kind} date`} className="mt-1" value={fn.date ?? ""} onChange={(e) => edit((f) => { f.date = e.target.value || undefined; })} />
            </label>
            <label className="text-sm">Guests
              <Input type="number" min={1} aria-label={`${fn.kind} guests`} className="mt-1" value={fn.guests}
                onChange={(e) => { const g = parseInt(e.target.value, 10); if (g > 0) edit((f) => { f.guests = g; }); }} />
            </label>
            {venue && (
              <label className="text-sm">Space
                <select aria-label={`${fn.kind} space`} className="mt-1 block h-10 w-full rounded-md border border-input bg-background px-3" value={fn.spaceId ?? ""}
                  onChange={(e) => write(setSpace(plan, cat, fn.id, venue.id, e.target.value), fn.id)}>
                  {venue.spaces.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>
            )}
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {fn.selections.map((sel, i) => {
              const options = offeringsAt(cat, fn.venueId, fn.spaceId, sel.categoryId);
              if (options.length < 2) return null;
              return (
                <label key={i} className="text-sm capitalize">{sel.categoryId}
                  <select aria-label={`${fn.kind} ${sel.categoryId}`} className="mt-1 block h-10 w-full rounded-md border border-input bg-background px-3 normal-case"
                    value={sel.offeringId} onChange={(e) => edit((f) => { f.selections[i] = { categoryId: sel.categoryId, offeringId: e.target.value }; })}>
                    {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                  </select>
                </label>
              );
            })}
          </div>
          <ul className="mt-4">{est.lines.filter((l) => l.owner === fn.id).map((l) => <Line key={l.id} line={l} />)}</ul>
          <p className="mt-2 text-right text-sm">Priced items for this function: <span className="font-medium tabular-nums">{rs(functionSubtotal(est, fn.id))}</span></p>
          {decorPartners.length > 0 && (
            <div className="mt-4 border-t border-border pt-4">
              <p className="text-sm font-medium">Décor accepted at {venue?.name}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {decorPartners.map((p) => (
                  <a key={p!.slug} href={surfaceHref({ page: "decor", slug: p!.slug }, { p: token, f: fn.id }, host, "offerings")} className="rounded-full border border-primary/40 px-3 py-1 text-sm hover:border-primary">
                    Explore {p!.displayName} →
                  </a>
                ))}
              </div>
            </div>
          )}
        </section>

        {plan.shared.length > 0 && (
          <section className="mt-8 rounded-lg border border-border bg-card p-5">
            <h2 className="font-serif text-2xl">Shared across functions</h2>
            <ul className="mt-2">
              {est.lines.filter((l) => l.owner === "shared").map((l) => {
                const covers = plan.shared.find((s) => s.id === l.id)?.covers ?? [];
                return <div key={l.id}><Line line={l} /><p className="-mt-2 pb-2 text-xs text-muted-foreground">Covers: {covers.map((c) => plan.functions.find((f) => f.id === c)?.label ?? c).join(", ")}</p></div>;
              })}
            </ul>
          </section>
        )}

        <PhotographyPanel plan={plan} fnId={fn.id} venueName={(id) => cat.venues.find((v) => v.id === id)?.name ?? id} />

        {est.blocking.length > 0 && (
          <section className="mt-6 rounded-lg border border-destructive/40 p-4 text-sm text-destructive" role="alert">
            {est.blocking.map((b) => <p key={b}>{b}</p>)}
          </section>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2 px-5 py-3">
          <div className="text-sm" data-testid="totals">
            <p className="text-xs sm:text-sm"><span className="text-price-catalogue">Catalogue</span> {rs(est.catalogueTotal)} · <span className="text-price-estimate">Your estimates</span> {rs(est.estimateTotal)}</p>
            <p className="font-medium">
              {est.complete ? "Total" : "Indicative so far"} {rs(est.indicativeTotal)}
              {!est.complete && <span className="text-price-quotation"> · incomplete{est.awaitingQuotation > 0 && ` (${est.awaitingQuotation} awaiting quotation)`}{est.unresolved > 0 && `, ${est.unresolved} need attention`}{est.unpriced > 0 && `, ${est.unpriced} not priced`}</span>}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={async () => { await navigator.clipboard?.writeText(absoluteShare).catch(() => {}); setCopied(true); }}>
            {copied ? "Link copied" : "Copy share link"}
          </Button>
        </div>
      </div>
    </SiteShell>
  );
}

/** Opens Photography's matching page with this plan; conditions are shown as the price list words them. */
export function PhotographyPanel({ plan, fnId, venueName }: { plan: EventPlan; fnId: string; venueName: (id: string) => string }) {
  const slot = plan.shared.find((s) => s.categoryId === "photography")?.photography;
  const conditions = slot ? PHOTOGRAPHY_CONFIG.catalogues[slot.catalogueVersion]?.conditions.filter((c) => slot.conditionIds.includes(c.conditionId)) : undefined;
  const link = outboundUrl(plan, {
    token: encodePlan(plan), activeFunction: fnId, planRef: planRefFor(plan), venueName,
    returnHost: returnHostFor(window.location.hostname, window.location.host),
  });
  return (
    <section className="mt-8 border-t border-border py-5" data-testid="photography-panel">
      <h2 className="font-serif text-2xl">Photography</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {slot ? `${slot.channel === "desk" ? "Through the Dignitas desk" : "Arranged directly with the studio"} · studio not yet confirmed.` : PHOTOGRAPHY_CONFIG.trusted.current ? "Choose a studio and package on our photography partner's site. You'll come back to this plan." : "The illustrative studio catalogue and partner return flow are not ready. No photography amount is assumed."}
      </p>
      {slot && (conditions?.length
        ? <ul className="mt-3 list-disc pl-5 text-sm">{conditions.map((c) => <li key={c.conditionId}>{c.text}</li>)}</ul>
        : <p className="mt-3 text-sm text-price-quotation">Booking conditions will show once the photography price list is available.</p>)}
      {!PHOTOGRAPHY_CONFIG.trusted.current ? <Button variant="outline" className="mt-4" disabled>Photography configuration pending</Button> : link.ok === true
        ? <Button asChild variant="outline" className="mt-4"><a href={link.url}>{slot ? "Change photography" : "Choose photography"}</a></Button>
        
        : <p className="mt-4 text-sm text-destructive">{(link as { reason: string }).reason === "contact-data" ? "Remove phone numbers or emails from your function names before choosing photography." : "This plan is too large to send to photography."}</p>}
    </section>
  );
}
