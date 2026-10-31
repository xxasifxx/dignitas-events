/** Shared contact-free navigation state, including pending décor-first interest. */
export function journeyHref(path: string, search: string, extra: Record<string, string | undefined> = {}, hostname?: string) {
  const source = new URLSearchParams(search);
  const params = new URLSearchParams();
  for (const key of ["p", "f", "lang", "interest", "occasion", "guests"]) {
    const value = source.get(key);
    if (!value) continue;
    if (key === "interest" && !/^[a-z0-9-]{1,64}$/.test(value)) continue;
    params.set(key, value);
  }
  for (const [key, value] of Object.entries(extra)) {
    if (key === "interest" && value && !/^[a-z0-9-]{1,64}$/.test(value)) { params.delete(key); continue; }
    if (value) params.set(key, value); else params.delete(key);
  }
  const encoded = params.toString();
  const query = encoded ? `?${encoded}` : "";
  if (hostname && (hostname === "dignitas-events.com" || hostname.endsWith(".dignitas-events.com"))) {
    const provider = /^\/(venues|decor)\/([a-z0-9-]+)$/.exec(path);
    return provider ? `https://${provider[2]}.dignitas-events.com/${query}` : `https://dignitas-events.com${path}${query}`;
  }
  return path + query;
}
export const money = (amount: number) => `PKR ${amount.toLocaleString("en-PK")}`;