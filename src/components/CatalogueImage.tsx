import { useState, type ImgHTMLAttributes } from "react";
import { responsiveImage } from "@/lib/responsive-images";
import { prefersSmallImages, type ConnectionHint } from "@/lib/image-policy";

/** One responsive photo request, not a placeholder followed by a full download. */
export function CatalogueImage({ src = "", alt, sizes = "(max-width: 767px) 100vw, (max-width: 1280px) 50vw, 640px", loading = "lazy", decoding = "async", ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const [small] = useState(() => prefersSmallImages((navigator as Navigator & { connection?: ConnectionHint }).connection));
  const image = responsiveImage(src);
  return <img {...props} src={image?.low ?? src} srcSet={small ? undefined : image?.srcSet} sizes={sizes} loading={loading} decoding={decoding} alt={alt} />;
}