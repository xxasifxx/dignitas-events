/**
 * Host routing. dignitas-events.com, www and each *.dignitas-events.com
 * provider subdomain are distinct origins, so the plan always travels in the
 * link (?p=) and the active function in ?f=. Nothing relies on storage.
 */
export const APEX_DOMAIN = "dignitas-events.com";

export type HostRoute = { kind: "apex" } | { kind: "provider"; slug: string };

export function resolveHost(hostname: string): HostRoute {
  const h = hostname.toLowerCase();
  if (h.endsWith(`.${APEX_DOMAIN}`)) {
    const sub = h.slice(0, -(APEX_DOMAIN.length + 1));
    if (sub && sub !== "www" && /^[a-z0-9-]+$/.test(sub)) return { kind: "provider", slug: sub };
  }
  return { kind: "apex" };
}

export const isProductionFamily = (hostname: string) => {
  const h = hostname.toLowerCase();
  return h === APEX_DOMAIN || h.endsWith(`.${APEX_DOMAIN}`);
};

export type Surface = { page: "plan" } | { page: "venue" | "decor"; slug: string };

export function surfaceHref(s: Surface, q: { p?: string | null; f?: string | null }, hostname: string, hash?: string): string {
  const qs = new URLSearchParams();
  if (q.p) qs.set("p", q.p);
  if (q.f) qs.set("f", q.f);
  const tail = (qs.toString() ? `?${qs}` : "") + (hash ? `#${hash}` : "");
  if (isProductionFamily(hostname)) {
    if (s.page === "plan") return `https://${APEX_DOMAIN}/plan${tail}`;
    return `https://${s.slug}.${APEX_DOMAIN}/${tail}`;
  }
  if (s.page === "plan") return `/plan${tail}`;
  return `/${s.page === "venue" ? "venues" : "decor"}/${s.slug}${tail}`;
}
