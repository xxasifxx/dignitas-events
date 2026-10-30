import { useEffect, useState } from "react";
import { catalogueSource, currentReleaseContext } from "@/lib/release";
import type { PracticeBundle } from "./practice";

export type CatalogueState =
  | { status: "loading" }
  | { status: "unavailable" }
  | { status: "ready"; data: PracticeBundle };

/** Loads listings only when release readiness allows. Public hosts never fetch practice data. */
export function useCatalogue(): CatalogueState {
  const [state, setState] = useState<CatalogueState>(() =>
    catalogueSource(currentReleaseContext()) === "practice" ? { status: "loading" } : { status: "unavailable" });
  useEffect(() => {
    if (state.status !== "loading") return;
    let live = true;
    import("./practice").then((m) => live && setState({ status: "ready", data: m.practice }));
    return () => { live = false; };
  }, [state.status]);
  return state;
}
