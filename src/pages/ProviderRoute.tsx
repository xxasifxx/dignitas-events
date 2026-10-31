import { useParams } from "react-router-dom";
import { ReleasePending } from "@/components/planner/ReleasePending";
import { useCatalogue } from "@/lib/planner/useCatalogue";
import NotFound from "./NotFound";
import VenuePage from "./VenuePage";
import DecorPage from "./DecorPage";
import MarketVenue from "./MarketVenue";
import MarketDecor from "./MarketDecor";

/** One entry for /venues/:slug, /decor/:slug and provider subdomains. */
export default function ProviderRoute({ slug: hostSlug, kind }: { slug?: string; kind?: "venue" | "decor" }) {
  const params = useParams();
  const slug = hostSlug ?? params.slug;
  const state = useCatalogue();
  if (state.status !== "ready") return <ReleasePending state={state} />;
  const page = state.data.pages.find((p) => p.slug === slug && (!kind || p.kind === kind));
  if (!page) return <NotFound />;
  if (page.kind === "venue" && page.slug === "darbar") return <MarketVenue page={page} data={state.data} />;
  if (page.kind === "decor" && page.slug === "aster") return <MarketDecor page={page} data={state.data} />;
  return page.kind === "venue" ? <VenuePage page={page} data={state.data} /> : <DecorPage page={page} data={state.data} />;
}
