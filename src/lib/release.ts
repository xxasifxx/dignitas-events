/**
 * Release readiness. The countdown ending is not permission to show practice
 * listings. A separate, reversible owner-controlled demonstration switch
 * temporarily allows labelled simulated listings on every host.
 */
export interface ReleaseContext { dev: boolean; reviewBuild: boolean; hostname: string }

/** No approved partner listings exist yet. Flip only when release readiness is signed off. */
export const PUBLIC_CATALOGUE_READY = false;

/** Temporary vendor demonstration. Set false to restore public restrictions. */
export const PUBLIC_DEMO_ENABLED = true;

export function isReviewHost(hostname: string) {
  const h = hostname.toLowerCase();
  return h === "localhost" || h === "127.0.0.1" ||
    (h.startsWith("id-preview--") && h.endsWith(".lovable.app")) ||
    h.endsWith(".lovableproject.com");
}

export type CatalogueSource = "practice" | "public" | "none";

export function catalogueSource(ctx: ReleaseContext, publicDemoEnabled = PUBLIC_DEMO_ENABLED): CatalogueSource {
  if (publicDemoEnabled || ctx.dev || ctx.reviewBuild || isReviewHost(ctx.hostname)) return "practice";
  return PUBLIC_CATALOGUE_READY ? "public" : "none";
}

export const currentReleaseContext = (): ReleaseContext => ({
  dev: import.meta.env.DEV,
  reviewBuild: import.meta.env.VITE_REVIEW_BUILD === "1",
  hostname: window.location.hostname,
});
