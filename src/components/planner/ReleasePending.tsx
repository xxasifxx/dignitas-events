import { SiteShell } from "@/components/SiteShell";
import { PageLoader } from "@/components/PageLoader";
import type { CatalogueState } from "@/lib/planner/useCatalogue";

/** Shown on public hosts until an approved catalogue is released. */
export function ReleasePending({ state }: { state: CatalogueState }) {
  if (state.status === "loading") return <PageLoader />;
  return (
    <SiteShell>
      <main className="mx-auto max-w-xl px-5 py-20 text-center" data-testid="release-pending">
        <h1 className="font-serif text-4xl">Partner listings are on their way</h1>
        <p className="mt-4 text-muted-foreground">
          We publish venues and providers once each listing and its prices are confirmed. Until then, our desk can plan with you directly.
        </p>
        <a href="/" className="mt-8 inline-block text-sm underline underline-offset-4">Return to Dignitas</a>
      </main>
    </SiteShell>
  );
}
