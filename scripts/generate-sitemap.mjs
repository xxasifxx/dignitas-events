import { writeFileSync } from "node:fs";
import { generateSitemap } from "./sitemap-entries.mjs";

writeFileSync(new URL("../public/sitemap.xml", import.meta.url), generateSitemap());