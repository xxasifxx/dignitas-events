import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { decodePlan, encodePlan, type DecodeResult } from "./codec";
import { processReturn } from "./photo-transport";
import { REJECT_TEXT } from "./photography";
import type { EventPlan } from "./types";

export type PlanNotice = { tone: "ok" | "warn" | "error"; text: string };

/**
 * The link is the only plan store: ?p= holds the plan, ?f= the active function.
 * A photography return adds ?ph= once; it is merged or rejected, then removed.
 */
export function usePlanParams() {
  const [params, setParams] = useSearchParams();
  const token = params.get("p");
  const ph = params.get("ph");
  const decoded: DecodeResult = useMemo(() => decodePlan(token), [token]);
  const plan = decoded.ok ? decoded.plan : null;
  const requested = params.get("f");
  const activeId = plan ? (plan.functions.find((f) => f.id === requested)?.id ?? plan.functions[0].id) : null;
  const [notice, setNotice] = useState<PlanNotice | null>(null);

  useEffect(() => {
    if (!ph || !token || !decoded.ok) return; // a plan that cannot load gets the broken-link page; nothing is merged
    const out = processReturn(token, ph);
    const f = activeId ?? undefined;
    const language = params.get("lang") === "ur" ? { lang: "ur" } : {};
    if (out.result === "merged") {
      setNotice(out.reconfirm
        ? { tone: "warn", text: "Photography was added, but some of its prices need reconfirming. They are not counted until you reopen photography." }
        : { tone: "ok", text: "Photography was added to your plan." });
      setParams({ p: out.token, ...(f ? { f } : {}), ...language }, { replace: true });
    } else if (out.result === "rejected") {
      // Plan and any earlier photography stay exactly as they were: p is kept byte for byte.
      setNotice({ tone: "error", text: `We didn't add the photography selection because ${REJECT_TEXT[out.reason]}. Your plan has not changed.` });
      setParams({ p: token, ...(f ? { f } : {}), ...language }, { replace: true });
    }
  }, [ph, token, decoded.ok, activeId, setParams]);

  useEffect(() => {
    if (decoded.ok && decoded.droppedLegacyPhotography) {
      setNotice({ tone: "warn", text: "This older link held a photography choice in a format we no longer use. Please choose photography again." });
    }
  }, [decoded]);

  const write = (next: EventPlan, f?: string | null) => {
    const q: Record<string, string> = { p: encodePlan(next) };
    if (params.get("lang") === "ur") q.lang = "ur";
    const fn = f ?? activeId;
    if (fn) q.f = fn;
    setParams(q, { replace: true });
  };
  // Read the latest params so a write in the same tick (e.g. adding a function) is not overwritten.
  const setActive = (f: string) => setParams((prev) => { const next = new URLSearchParams(prev); if (next.get("p")) next.set("f", f); return next; }, { replace: true });
  return { token, decoded, plan, activeId, write, setActive, notice, pendingReturn: !!ph, clear: () => setParams({}, { replace: true }) };
}
