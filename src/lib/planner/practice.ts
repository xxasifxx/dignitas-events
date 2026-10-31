/**
 * LABELLED DEMONSTRATION DATA BUNDLE.
 * Loaded on demand by useCatalogue() when release readiness allows practice
 * data, including the owner's temporary public demonstration switch.
 */
import { FIXTURE_CATALOGUE, WORKED_EXAMPLE } from "./fixtures";
import { DEMO_CATALOGUE, DEMO_PAGES, DEMO_WEDDING, DEMO_OFFERS } from "./demo";
import type { ProviderPage } from "./pages";
import type { Offering } from "./types";
import venueHero from "@/assets/fixtures/venue-hero.jpg";
import venueArrival from "@/assets/fixtures/venue-arrival.jpg";
import venueLobby from "@/assets/fixtures/venue-lobby.jpg";
import venueHall from "@/assets/fixtures/venue-hall.jpg";
import venueLawn from "@/assets/fixtures/venue-lawn.jpg";
import decorHero from "@/assets/fixtures/decor-hero.jpg";
import decorEntrance from "@/assets/fixtures/decor-entrance.jpg";
import decorTables from "@/assets/fixtures/decor-tables.jpg";
import catering from "@/assets/demo/planner-catering.webp";
import sound from "@/assets/demo/planner-sound.webp";
import dhol from "@/assets/demo/planner-dhol.webp";
import kids from "@/assets/demo/planner-kids.webp";
import { EXTRA_STRIPS, SERVICE_LABELS } from "./visual";
import { expandedReview } from "./review-inventory";
import { REVIEW_PHOTOGRAPHY_CONFIG, REVIEW_STUDIOS, REVIEW_PACKAGES, chooseReviewPhotography, removePhotographyCoverage } from "./review-photography";

const supplements: Offering[] = EXTRA_STRIPS.filter((id) => id !== "lighting" && id !== "transport").map((categoryId) => ({ id: `review-${categoryId}`, providerId: "review-specialists", categoryId, label: SERVICE_LABELS[categoryId][0], scope: "per-function" as const, price: { kind: "quotation-required" as const } }));
const stories: Record<string, { image: string; summary: string; ur: string; includes: readonly string[] }> = {
  ...DEMO_OFFERS,
  ...expandedReview.stories,
  "darbar-family-menu": { ...DEMO_OFFERS["darbar-family-menu"], image: catering },
  "darbar-dinner-menu": { ...DEMO_OFFERS["darbar-dinner-menu"], image: catering },
  "signal-courtyard": { ...DEMO_OFFERS["signal-courtyard"], image: sound },
  "review-dholki": { image: dhol, summary: "Illustrative dhol team. Performers, duration and venue permission need a quotation.", ur: "مثالی ڈھول ٹیم۔ فنکار، وقت اور مقام کی اجازت کی تصدیق درکار۔", includes: ["Performers and duration to be agreed"] },
  "review-children": { image: kids, summary: "Illustrative inflatable hire. Size, supervision, power and safety arrangements require confirmation.", ur: "مثالی باؤنس ہاؤس۔ سائز، نگرانی، بجلی اور حفاظت کی تصدیق درکار۔", includes: ["Size, supervision and safety to be agreed"] },
};

const PAGES: ProviderPage[] = [
  {
    kind: "venue", slug: "shahdin", providerId: "shahdin", venueId: "shahdin",
    displayName: "Shahdin Marquee", tagline: "Make room for your celebration.", location: "Lahore, Pakistan",
    hero: venueHero, accent: "345 48% 30%",
    sections: ["hero", "occasions", "chapters", "spaces", "visit", "hosting", "network"],
    chapters: [
      { title: "Arrival & Entrance", text: "A lit walkway and a covered drop-off, so guests arrive composed.", img: venueArrival },
      { title: "The Lobby", text: "A calm room for greeting family before the hall opens.", img: venueLobby },
      { title: "The Main Hall", text: "Chandeliers, a raised stage and seating for up to 700.", img: venueHall },
    ],
    spaces: {
      hall: { img: venueHall, summary: "Indoor hall with raised stage", features: ["Up to 700 guests", "Climate controlled", "Stage and bridal room"] },
      lawn: { img: venueLawn, summary: "Open lawn under string lights", features: ["Up to 400 guests", "Evening functions", "Weather cover on request"] },
    },
    hosting: [
      { title: "Arrival & Parking", text: "Valet and parking for about 250 cars." },
      { title: "Dining Arrangements", text: "In-house kitchen. Outside catering is not permitted." },
      { title: "Venue Access", text: "Step-free entrance and lift to the bridal room." },
      { title: "Event Layouts", text: "Round tables, theatre rows or a mixed layout." },
    ],
  },
  {
    kind: "decor", slug: "aster", providerId: "aster",
    displayName: "Aster Décor", tagline: "Floral settings. Thoughtful details. Celebrations to remember.", location: "Lahore, Pakistan",
    hero: decorHero, accent: "38 70% 40%",
    sections: ["hero", "galleries", "offerings", "comparison", "enquire"],
    galleries: [
      { title: "Stage & Floral Design", text: "Stages built around the couple's seat, in fresh roses and marigold.", img: decorHero },
      { title: "Entrances & Installations", text: "Floral tunnels and arches that set the pace of arrival.", img: decorEntrance },
      { title: "Tables & Finishing Touches", text: "Low centrepieces and brass candlelight that keep sightlines open.", img: decorTables },
    ],
    offeringDetails: {
      "aster-stage": { summary: "Full stage design for one function.", includes: ["Stage backdrop and frame", "Couple's seating", "Stage florals"], replaces: "Replaces the venue's standard stage dressing.", leavesInPlace: "Leaves hall lighting and table linen as the venue provides.", scale: "Stage up to 40 ft wide" },
      "aster-florals": { summary: "Florals for tables and the walkway.", includes: ["Table centrepieces", "Walkway arrangements"], replaces: "Replaces the venue's standard centrepieces.", leavesInPlace: "Leaves the stage as the venue provides.", scale: "Up to 50 tables" },
      "aster-entrance": { summary: "Entrance tunnel and stage together.", includes: ["Entrance floral tunnel", "Stage backdrop and seating", "Stage florals"], replaces: "Replaces the venue's entrance and stage dressing.", leavesInPlace: "Leaves table florals and linen as the venue provides.", scale: "Tunnel up to 60 ft" },
    },
  },
  {
    kind: "decor", slug: "rana", providerId: "rana",
    displayName: "Décor by Rana", tagline: "Heritage settings, made by hand.", location: "Sialkot, Pakistan",
    hero: decorTables, accent: "20 35% 32%",
    // A different business, a different order: work first, then a single enquiry.
    sections: ["hero", "offerings", "galleries", "enquire"],
    galleries: [
      { title: "Tables & Finishing Touches", text: "Hand-finished brass and seasonal stems.", img: decorTables },
      { title: "Entrances & Installations", text: "Candlelit walkways.", img: decorEntrance },
    ],
    offeringDetails: {
      "rana-heritage": { summary: "A heritage set designed for your function.", includes: ["Stage and seating", "Entrance", "Table finishing"], replaces: "Replaces the venue's stage, entrance and table dressing.", leavesInPlace: "Leaves hall lighting as the venue provides.", scale: "Quoted per design" },
    },
  },
];

export const practice = { catalogue: { ...DEMO_CATALOGUE,
  photographyConfig: REVIEW_PHOTOGRAPHY_CONFIG,
  providers: [...DEMO_CATALOGUE.providers, ...FIXTURE_CATALOGUE.providers.filter((p) => p.id !== "aster"), ...expandedReview.providers, { id: "review-specialists", displayName: "Illustrative specialist brief · unassigned", route: "dignitas-managed" as const }],
  venues: [...DEMO_CATALOGUE.venues, ...expandedReview.venues, ...FIXTURE_CATALOGUE.venues],
  rules: [...DEMO_CATALOGUE.rules, ...FIXTURE_CATALOGUE.rules],
  offerings: [...DEMO_CATALOGUE.offerings, ...expandedReview.offerings, ...FIXTURE_CATALOGUE.offerings, ...supplements],
}, photography: { studios: REVIEW_STUDIOS, packages: REVIEW_PACKAGES, choose: chooseReviewPhotography, removeCoverage: removePhotographyCoverage }, sample: DEMO_WEDDING, stories, legacySample: WORKED_EXAMPLE, pages: [...DEMO_PAGES, ...expandedReview.pages, ...PAGES.filter((p) => p.slug !== "aster")] };
export type PracticeBundle = typeof practice;
