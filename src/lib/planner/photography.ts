/**
 * Consumer side of the shared photography contract.
 *
 * The schema is owned by the photo-studio.online builder (docs/build-plan.md §2).
 * This file only lists the seven fields the planner must round-trip. It is not a
 * package schema: `options` and `pricingBasis.unit` are carried as the contract
 * sends them, and no pricing unit (per-day or otherwise) is assumed.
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
