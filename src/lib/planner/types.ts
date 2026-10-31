import type { PhotographyConfig, PhotographySlot } from "./photography";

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
  /** Supplied only by the lazy review bundle; never enables partner returns. */
  photographyConfig?: PhotographyConfig;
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

export const FUNCTION_KINDS: FunctionKind[] = ["baraat", "walima", "mehndi", "nikah", "corporate", "other"];

/** Part of a function with its own requirements, e.g. a women-only family block. IDs are Events-owned and stable. */
export interface Portion { id: string; label: string; womenOnly: boolean }

export interface PlanFunction {
  id: string;
  /** Derived from typeCode for our own pricing and wording. Never sent on the wire. */
  kind: FunctionKind;
  /** The customer's own type code, kept verbatim (e.g. "SAGGHI"). */
  typeCode: string;
  /** The customer's own name for the function. Wins for display. */
  label: string;
  date?: string; // YYYY-MM-DD
  dateTentative: boolean;
  venueId: string;
  spaceId?: string;
  guests: number;
  portions: Portion[];
  selections: Selection[];
}

export interface SharedLine {
  id: string;
  categoryId: string;
  covers: string[]; // function IDs
  selection?: Selection;
  /** Photography arrives through the shared contract instead of our catalogue. */
  photography?: PhotographySlot;
}

export interface EventPlan {
  context: { occasion: string; city: string };
  functions: PlanFunction[];
  shared: SharedLine[];
  /** Plan-level extension data owned by Events. Bounded; no contact data. */
  ext: Record<string, string | number | boolean>;
}
