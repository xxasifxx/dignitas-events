/**
 * Consumer side of the photography contract — PROVISIONAL.
 *
 * The contract is owned jointly with the photo-studio.online builder
 * (docs/build-plan.md §2). These seven fields are the planner's current
 * proposal. They stay provisional until both builders settle the contract and
 * test it end to end. Nothing here is a package schema: `options` and
 * `pricingBasis.unit` are carried as the contract sends them, and no pricing
 * unit (per-day or otherwise) is assumed for photography in general.
 */
export interface PhotographySelection {
  provider: string;
  package: string;
  coveredFunctions: string[];
  options: Record<string, unknown>;
  channel: "desk" | "self-serve";
  pricingBasis:
    | { kind: "catalogue"; unit: string; amount: number }
    | { kind: "customer-estimate"; amount: number }
    | { kind: "quotation-required" };
  catalogueVersion: string;
  /** True while the payload is a design-review fixture, not a live contract response. */
  simulatedSync?: boolean;
}

/**
 * What the referenced photography catalogue publishes for a package. A link
 * may only quote a catalogue amount that matches this entry exactly.
 */
export interface PhotographyCatalogueEntry {
  provider: string;
  package: string;
  catalogueVersion: string;
  /** The package's own declared billing terms. */
  pricingBasis: { kind: "catalogue"; unit: string; amount: number } | { kind: "quotation-required" };
}

export const PHOTOGRAPHY_CONTRACT_STATUS = "provisional" as const;
