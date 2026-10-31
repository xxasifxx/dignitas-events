import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { entries, generateSitemap } from "../../scripts/sitemap-entries.mjs";

describe("public sitemap release boundaries", () => {
  it("lists only the public entrance while listings remain unapproved", () => {
    expect(entries.map((entry) => entry.path)).toEqual(["/"]);
    expect(generateSitemap()).toContain("<loc>https://dignitas-events.com/</loc>");
  });
  it("excludes practice providers and individual plan URLs", () => {
    const xml = generateSitemap();
    expect(xml).not.toMatch(/darbar|shahdin|aster|rana|\/plan|\?p=/);
  });
  it("never invents last-modified dates", () => {
    expect(generateSitemap()).not.toContain("<lastmod>");
  });
  it("keeps the served sitemap in sync with the approved entries", () => {
    expect(readFileSync(new URL("../../public/sitemap.xml", import.meta.url), "utf8")).toBe(generateSitemap());
  });
});