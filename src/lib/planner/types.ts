import type { PhotographyCatalogueEntry, PhotographySelection } from "./photography";

export type Scope = "per-function" | "per-event" | "per-day" | "per-hour" | "per-guest" | "per-item";
export const SCOPES: Scope[] = ["per-function", "per-event", "per-day", "per-hour", "per-guest", "per-item"];

export type PriceBasis =
  | { kind: "catalogue"; amount: number; minimumGuests?: number }
  | { kind: "customer-estimate" }
  | { kind: "quotation-required" };

export interface Provider {
  id: string;
  displayName: string;
  route: "sovereign-direct" | "dignitas-managed";
}

export interface Space { id: string; name: string; capacity: number }
export interface Venue { id: string; providerId: string; name: string; city: string; spaces: Space[] }

export interface VenueCategoryRule {
  venueId: string;
  categoryId: string;
  outsidePolicy: "prohibited" | "conditions" | "open";
  roster: { providerId: string; standing: "exclusive" | "accepted" }[];
}

export interface Offering {
  id: string;
  providerId: string;
  categoryId: string;
  label: string;
  scope: Scope;
  price: PriceBasis;
  /** Only set when the provider declares it. No default. */
  operatorIncluded?: boolean;
  /** Spaces this offering is tied to (e.g. a hall's own menu). Absent = any space. */
  spaceIds?: string[];
}

export interface Catalogue {
  version: string;
  simulated: boolean;
  providers: Provider[];
  venues: Venue[];
  rules: VenueCategoryRule[];
  offerings: Offering[];
  /** Photography packages the plan may reference, used to verify quoted amounts. */
  photography: PhotographyCatalogueEntry[];
}

/** One choice inside a function or shared line. */
export interface Selection {
  categoryId: string;
  offeringId: string;
  /** Hours or items, for per-hour / per-item offerings. */
  quantity?: number;
  /** Unit amount the customer entered, for customer-estimate offerings. */
  customerAmount?: number;
}

export type FunctionKind = "baraat" | "walima" | "mehndi" | "nikah" | "corporate" | "other";

export interface PlanFunction {
  id: string;
  kind: FunctionKind;
  date?: string; // YYYY-MM-DD
  venueId: string;
  spaceId?: string;
  guests: number;
  selections: Selection[];
}

export interface SharedLine {
  id: string;
  categoryId: string;
  covers: string[]; // function IDs
  selection?: Selection;
  /** Photography arrives through the shared contract instead of our catalogue. */
  photography?: PhotographySelection;
}

export interface EventPlan {
  context: { occasion: string; city: string };
  functions: PlanFunction[];
  shared: SharedLine[];
}
