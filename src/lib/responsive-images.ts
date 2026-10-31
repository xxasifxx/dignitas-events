// Only catalogue photos are transformed; unused generation contact sheets stay out.
const originals = import.meta.glob<string>([
  "/src/assets/demo/*.{jpg,webp}", "/src/assets/fixtures/*.jpg",
  "!/src/assets/demo/catalogue-*.jpg",
], { eager: true, query: "?url", import: "default" });
const variants = import.meta.glob<string>([
  "/src/assets/demo/*.{jpg,webp}", "/src/assets/fixtures/*.jpg",
  "!/src/assets/demo/catalogue-*.jpg",
], { eager: true, query: "?w=160;320;640;1280&format=webp&quality=65&withoutEnlargement&as=srcset", import: "default" });

const images = new Map(Object.entries(originals).map(([path, url]) => {
  const srcSet = variants[path];
  const candidates = srcSet?.split(",").map((entry) => entry.trim()) ?? [];
  const low = candidates.find((entry) => entry.endsWith(" 320w")) ?? candidates[0];
  return [url, { srcSet, low: low?.split(" ")[0] ?? url }] as const;
}));

export function responsiveImage(src: string) { return images.get(src); }