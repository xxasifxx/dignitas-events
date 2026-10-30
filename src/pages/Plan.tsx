import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SiteShell, SimulatedBadge } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { decodePlan, encodePlan } from "@/lib/planner/codec";
import { estimate, functionSubtotal, type EstimateLine, type LineKind } from "@/lib/planner/engine";
import { FIXTURE_CATALOGUE as cat, WORKED_EXAMPLE } from "@/lib/planner/fixtures";
import type { EventPlan } from "@/lib/planner/types";
import { cn } from "@/lib/utils";

const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

const KIND_LABEL: Record<LineKind, string> = {
  catalogue: "Catalogue price",
  "customer-estimate": "Your estimate",
  "quotation-required": "Awaiting quotation",
  unresolved: "Needs attention",
};
const KIND_STYLE: Record<LineKind, string> = {
  catalogue: "border-price-catalogue/40 text-price-catalogue",
  "customer-estimate": "border-price-estimate/40 text-price-estimate",
  "quotation-required": "border-price-quotation/40 text-price-quotation",
  unresolved: "border-destructive/40 text-destructive",
};

const ERROR_TEXT = {
  "unsupported-version": "This plan link was made by a newer or older version of the planner.",
  malformed: "This plan link is incomplete or damaged. It may have been cut off when copied.",
  invalid: "This plan link contains information the planner cannot accept.",
} as const;

function Line({ line }: { line: EstimateLine }) {
  return (
    <li className="flex flex-wrap items-start justify-between gap-2 border-b border-border py-3 last:border-0" data-line={line.id}>
      <div className="min-w-0">
        <p className="font-medium">{line.label}</p>
        <p className="text-sm text-muted-foreground">{line.calculation}</p>
        <p className="text-xs text-muted-foreground">
          Source: {line.provenance.source === "photography-contract" ? "photography partner" : "catalogue"} · version {line.provenance.catalogueVersion}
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
  const [params, setParams] = useSearchParams();
  const token = params.get("p");
  const decoded = useMemo(() => decodePlan(token), [token]);
  const [copied, setCopied] = useState(false);

  const plan: EventPlan | null = decoded.ok === true ? decoded.plan : decoded.reason === "missing" ? WORKED_EXAMPLE : null;
  const update = (next: EventPlan) => setParams({ p: encodePlan(next) }, { replace: true });

  if (!plan) {
    const reason = (decoded.ok === false ? decoded.reason : "invalid") as keyof typeof ERROR_TEXT;
    return (
      <SiteShell>
        <main className="mx-auto max-w-xl px-5 py-16 text-center" role="alert">
          <h1 className="font-serif text-4xl">We couldn’t open this plan</h1>
          <p className="mt-4 text-muted-foreground">{ERROR_TEXT[reason]} Nothing has been changed or discarded. Ask the sender for a fresh link.</p>
          <Button className="mt-8" variant="outline" onClick={() => setParams({}, { replace: true })}>Open the sample plan instead</Button>
        </main>
      </SiteShell>
    );
  }

  const est = estimate(plan, cat);
  const shareUrl = `${window.location.origin}/plan?p=${encodePlan(plan)}`;
  const withFn = (id: string, fn: (f: EventPlan["functions"][number]) => void) => {
    const next = structuredClone(plan);
    fn(next.functions.find((f) => f.id === id)!);
    update(next);
  };

  return (
    <SiteShell>
      <main className="mx-auto max-w-3xl px-5 pb-40 pt-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-serif text-4xl">Your event plan</h1>
          {cat.simulated && <SimulatedBadge />}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">Prices shown are illustrative test figures, not approved provider prices.</p>

        {plan.functions.map((fn) => {
          const venue = cat.venues.find((v) => v.id === fn.venueId);
          const space = venue?.spaces.find((s) => s.id === fn.spaceId);
          return (
            <section key={fn.id} className="mt-10 rounded-lg border border-border bg-card p-5" data-function={fn.id}>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl capitalize">{fn.kind}</h2>
                  <p className="text-sm text-muted-foreground">{fn.date ?? "Date to be set"} · {space?.name ?? venue?.name ?? fn.venueId}{space && ` (up to ${space.capacity})`}</p>
                </div>
                <label className="text-sm">
                  Guests
                  <Input type="number" min={1} aria-label={`${fn.kind} guests`} className="mt-1 w-28" value={fn.guests}
                    onChange={(e) => { const g = parseInt(e.target.value, 10); if (g > 0) withFn(fn.id, (f) => { f.guests = g; }); }} />
                </label>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {fn.selections.map((sel, i) => {
                  const options = cat.offerings.filter((o) => o.categoryId === sel.categoryId && (!o.spaceIds || !fn.spaceId || o.spaceIds.includes(fn.spaceId)));
                  if (options.length < 2) return null;
                  return (
                    <label key={i} className="text-sm capitalize">
                      {sel.categoryId}
                      <select aria-label={`${fn.kind} ${sel.categoryId}`} className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 normal-case"
                        value={sel.offeringId} onChange={(e) => withFn(fn.id, (f) => { f.selections[i].offeringId = e.target.value; })}>
                        {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                      </select>
                    </label>
                  );
                })}
              </div>
              <ul className="mt-4">{est.lines.filter((l) => l.owner === fn.id).map((l) => <Line key={l.id} line={l} />)}</ul>
              <p className="mt-2 text-right text-sm">Priced items for this function: <span className="font-medium tabular-nums">{rs(functionSubtotal(est, fn.id))}</span></p>
            </section>
          );
        })}

        <section className="mt-10 rounded-lg border border-border bg-card p-5">
          <h2 className="font-serif text-2xl">Shared across functions</h2>
          <ul className="mt-2">
            {est.lines.filter((l) => l.owner === "shared").map((l) => {
              const covers = plan.shared.find((s) => s.id === l.id)?.covers ?? [];
              return <div key={l.id}><Line line={l} /><p className="-mt-2 pb-2 text-xs text-muted-foreground">Covers: {covers.map((c) => plan.functions.find((f) => f.id === c)?.kind ?? c).join(", ")}</p></div>;
            })}
          </ul>
        </section>

        {est.blocking.length > 0 && (
          <section className="mt-6 rounded-lg border border-destructive/40 p-4 text-sm text-destructive" role="alert">
            {est.blocking.map((b) => <p key={b}>{b}</p>)}
          </section>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 border-t border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="text-sm" data-testid="totals">
            <p><span className="text-price-catalogue">Catalogue</span> {rs(est.catalogueTotal)} · <span className="text-price-estimate">Your estimates</span> {rs(est.estimateTotal)}</p>
            <p className="font-medium">
              {est.complete ? "Total" : "Indicative so far"} {rs(est.indicativeTotal)}
              {!est.complete && <span className="text-price-quotation"> · incomplete{est.awaitingQuotation > 0 && ` (${est.awaitingQuotation} awaiting quotation)`}{est.unresolved > 0 && `, ${est.unresolved} need attention`}</span>}
            </p>
          </div>
          <Button variant="outline" onClick={async () => { await navigator.clipboard?.writeText(shareUrl).catch(() => {}); setCopied(true); }}>
            {copied ? "Link copied" : "Copy share link"}
          </Button>
        </div>
      </div>
    </SiteShell>
  );
}
