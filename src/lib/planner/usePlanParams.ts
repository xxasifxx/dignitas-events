import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { decodePlan, encodePlan, type DecodeResult } from "./codec";
import type { EventPlan } from "./types";

/** The link is the only plan store: ?p= holds the plan, ?f= the active function. */
export function usePlanParams() {
  const [params, setParams] = useSearchParams();
  const token = params.get("p");
  const decoded: DecodeResult = useMemo(() => decodePlan(token), [token]);
  const plan = decoded.ok ? decoded.plan : null;
  const requested = params.get("f");
  const activeId = plan ? (plan.functions.find((f) => f.id === requested)?.id ?? plan.functions[0].id) : null;
  const write = (next: EventPlan, f?: string | null) => {
    const q: Record<string, string> = { p: encodePlan(next) };
    const fn = f ?? activeId;
    if (fn) q.f = fn;
    setParams(q, { replace: true });
  };
  const setActive = (f: string) => { if (token) setParams({ p: token, f }, { replace: true }); };
  return { token, decoded, plan, activeId, write, setActive, clear: () => setParams({}, { replace: true }) };
}
