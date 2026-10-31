import { estimate, functionSubtotal } from "@/lib/planner/engine";
import { surfaceHref } from "@/lib/planner/hosts";
import type { Catalogue, EventPlan } from "@/lib/planner/types";

const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

export function PlanChip({ plan, activeId, token, cat }: { plan: EventPlan | null; activeId: string | null; token: string | null; cat: Catalogue }) {
  if (!plan) {
    return <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground" data-testid="plan-chip">No event plan yet</span>;
  }
  const fn = plan.functions.find((f) => f.id === activeId) ?? plan.functions[0];
  const venue = cat.venues.find((v) => v.id === fn.venueId);
  const space = venue?.spaces.find((s) => s.id === fn.spaceId);
  const est = estimate(plan, cat);
  return (
    <a
      href={surfaceHref({ page: "plan" }, { p: token, f: fn.id }, window.location.hostname)}
      data-testid="plan-chip"
      className="block min-w-0 max-w-full break-words rounded-sm border border-primary/40 bg-card px-3 py-1 text-xs hover:border-primary"
    >
      <span className="font-medium">{fn.label}</span> · {space?.name ?? venue?.name} · {rs(functionSubtotal(est, fn.id))} indicative · Open plan →
    </a>
  );
}
