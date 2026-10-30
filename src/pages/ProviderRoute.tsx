import { useParams } from "react-router-dom";
import { ReleasePending } from "@/components/planner/ReleasePending";
import { useCatalogue } from "@/lib/planner/useCatalogue";
import NotFound from "./NotFound";
import VenuePage from "./VenuePage";
import DecorPage from "./DecorPage";

/** One entry for /venues/:slug, /decor/:slug and provider subdomains. */
export default function ProviderRoute({ slug: hostSlug, kind }: { slug?: string; kind?: "venue" | "decor" }) {
  const params = useParams();
  const slug = hostSlug ?? params.slug;
  const state = useCatalogue();
  if (state.status !== "ready") return <ReleasePending state={state} />;
  const page = state.data.pages.find((p) => p.slug === slug && (!kind || p.kind === kind));
  if (!page) return <NotFound />;
  return page.kind === "venue" ? <VenuePage page={page} data={state.data} /> : <DecorPage page={page} data={state.data} />;
}
