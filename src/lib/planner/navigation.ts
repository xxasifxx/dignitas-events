/** Shared contact-free navigation state, including pending décor-first interest. */
export function journeyHref(path: string, search: string, extra: Record<string, string | undefined> = {}) {
  const source = new URLSearchParams(search);
  const params = new URLSearchParams();
  for (const key of ["p", "f", "lang", "interest"]) { const value = source.get(key); if (value) params.set(key, value); }
  for (const [key, value] of Object.entries(extra)) { if (value) params.set(key, value); else params.delete(key); }
  return path + (params.size ? `?${params}` : "");
}
export const money = (amount: number) => `PKR ${amount.toLocaleString("en-PK")}`;