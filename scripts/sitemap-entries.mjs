// Only the public entrance is indexable during the gated review release.
// Add routes when their public content is approved, never from practice data.
export const BASE_URL = "https://dignitas-events.com";
export const entries = [{ path: "/" }];

export function generateSitemap(pages = entries) {
  const escape = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((page) => `  <url><loc>${escape(BASE_URL + page.path)}</loc></url>`).join("\n")}\n</urlset>\n`;
}