/**
 * Per-business page manifests are data. Category templates supply the
 * sections; each business picks which appear and in what order.
 */
export type VenueSection = "hero" | "occasions" | "chapters" | "spaces" | "visit" | "hosting" | "network";
export type DecorSection = "hero" | "galleries" | "offerings" | "comparison" | "enquire";

interface Base {
  slug: string;
  providerId: string;
  displayName: string;
  tagline: string;
  location: string;
  hero: string;
  /** HSL triplet for this business's accent. */
  accent: string;
}

export interface VenuePage extends Base {
  kind: "venue";
  venueId: string;
  sections: VenueSection[];
  chapters: { title: string; text: string; img: string }[];
  spaces: Record<string, { img: string; summary: string; features: string[] }>;
  hosting: { title: string; text: string }[];
}

export interface OfferingDetail { summary: string; includes: string[]; replaces: string; leavesInPlace: string; scale: string }

export interface DecorPage extends Base {
  kind: "decor";
  sections: DecorSection[];
  galleries: { title: string; text: string; img: string }[];
  offeringDetails: Record<string, OfferingDetail>;
}

export type ProviderPage = VenuePage | DecorPage;
