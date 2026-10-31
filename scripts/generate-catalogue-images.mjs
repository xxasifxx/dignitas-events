import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

// Generate actual files once so preview and deployment serve identical variants.
const sources = new Set();
for (const name of await readdir("src/lib/planner")) {
  if (!name.endsWith(".ts") || name.endsWith(".test.ts")) continue;
  const code = await readFile(`src/lib/planner/${name}`, "utf8");
  for (const match of code.matchAll(/@\/assets\/((?:demo|fixtures)\/[^"']+\.(?:jpg|webp))/g)) sources.add(match[1]);
}
await mkdir("src/assets/responsive", { recursive: true });
const imports = [];
const entries = [];
let originalBytes = 0, lowBytes = 0;
for (const [index, source] of [...sources].sort().entries()) {
  const file = `src/assets/${source}`;
  const input = await readFile(file);
  originalBytes += input.length;
  const metadata = await sharp(input).metadata();
  imports.push(`import original${index} from ${JSON.stringify(`../${source}`)};`);
  const widths = [...new Set([160, 320, 640, 1280].map((width) => Math.min(width, metadata.width ?? width)))];
  const variants = [];
  for (const width of widths) {
    const name = `${source.replace(/\//g, "-").replace(/\.[^.]+$/, "")}-${width}.webp`;
    const bytes = await sharp(input).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 65, effort: 5 }).toBuffer();
    await writeFile(path.join("src/assets/responsive", name), bytes);
    imports.push(`import image${index}_${width} from ${JSON.stringify(`./${name}`)};`);
    variants.push(`image${index}_${width} + " ${width}w"`);
    if (width === 320) lowBytes += bytes.length;
  }
  const low = widths.includes(320) ? 320 : widths[0];
  entries.push(`  { original: original${index}, low: image${index}_${low}, srcSet: [${variants.join(", ")}].join(", ") }`);
}
await writeFile("src/assets/responsive/catalogue-images.ts", `${imports.join("\n")}\n\nexport const catalogueImages = [\n${entries.join(",\n")}\n];\n`);
console.log(`${sources.size} catalogue photos; 320px variants ${(lowBytes / 1024).toFixed(0)} KB vs ${(originalBytes / 1024).toFixed(0)} KB originals (${Math.round((1-lowBytes/originalBytes)*100)}% smaller).`);